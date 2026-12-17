-- Gemini helpers: news summaries, and scheduled jobs that call edge functions.

-- 1) News: keep the feed's own text, mark what the AI has summarized.
ALTER TABLE public.news_articles ADD COLUMN IF NOT EXISTS source_summary TEXT;
ALTER TABLE public.news_articles ADD COLUMN IF NOT EXISTS ai_summarized_at TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS idx_news_articles_ai_pending
  ON public.news_articles (created_at DESC) WHERE ai_summarized_at IS NULL;

-- 2) A random token, kept in Vault, that scheduled jobs send to edge functions.
--    Nobody needs to copy it: functions check it through verify_cron_token().
CREATE EXTENSION IF NOT EXISTS pgcrypto;
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM vault.secrets WHERE name = 'cron_token') THEN
    PERFORM vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'cron_token',
      'Bearer token pg_cron sends to scheduled edge functions');
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.verify_cron_token(token text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM vault.decrypted_secrets
    WHERE name = 'cron_token' AND decrypted_secret = token AND length(token) > 0
  );
$$;
REVOKE ALL ON FUNCTION public.verify_cron_token(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.verify_cron_token(text) TO service_role;

-- Calls one edge function with the Vault token. Used only by pg_cron.
CREATE OR REPLACE FUNCTION public.invoke_scheduled_function(fn text)
RETURNS bigint
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT net.http_post(
    url := 'https://cxqvzrcnpaieoifwnsfw.supabase.co/functions/v1/' || fn,
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_token')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 120000
  );
$$;
REVOKE ALL ON FUNCTION public.invoke_scheduled_function(text) FROM PUBLIC, anon, authenticated;

-- 3) Schedules (times are UTC). cron.schedule replaces a job with the same name.
SELECT cron.schedule('fetch-news-hourly', '5 * * * *', $$SELECT public.invoke_scheduled_function('fetch-news-background')$$);
SELECT cron.schedule('summarize-news-hourly', '25 * * * *', $$SELECT public.invoke_scheduled_function('ai-summarize-news')$$);
SELECT cron.schedule('pregenerate-world-daily', '0 9 * * *', $$SELECT public.invoke_scheduled_function('ai-pregenerate')$$);
