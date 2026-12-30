-- News comes only from RSS feeds, checked every 5 minutes.

-- 1) One row per feed: what to send so an unchanged feed is skipped, and
--    whether it is healthy. Only the edge function (service role) uses it.
CREATE TABLE IF NOT EXISTS public.news_feed_status (
  url TEXT PRIMARY KEY,
  source TEXT NOT NULL,
  etag TEXT,
  last_modified TEXT,
  last_checked_at TIMESTAMPTZ,
  last_success_at TIMESTAMPTZ,
  last_new_story_at TIMESTAMPTZ,
  last_error TEXT
);
ALTER TABLE public.news_feed_status ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.news_feed_status FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.news_feed_status TO service_role;

-- 2) Country and topic lookups use tags.
CREATE INDEX IF NOT EXISTS idx_news_articles_tags ON public.news_articles USING GIN (tags);

-- 3) Titles saved by the old parser still hold HTML codes such as &quot;.
UPDATE public.news_articles
SET title = replace(replace(replace(replace(replace(title,
  '&quot;', '"'), '&#039;', ''''), '&#8217;', '’'), '&#8216;', '‘'), '&amp;', '&')
WHERE title LIKE '%&%;%';

-- 4) Every 5 minutes instead of hourly.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'fetch-news-hourly') THEN
    PERFORM cron.unschedule('fetch-news-hourly');
  END IF;
END $$;
SELECT cron.schedule('fetch-news', '*/5 * * * *', $$SELECT public.invoke_scheduled_function('fetch-news-background')$$);
