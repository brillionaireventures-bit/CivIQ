-- In-app article reader: stable article links, source rules, reader events.

-- 1) A stable id made from the story's address, for /news/:id links.
--    A trigger fills it, not a generated column: this table is published to
--    Realtime with REPLICA IDENTITY FULL, and newer Postgres versions refuse
--    updates to such a table when it has unpublished generated columns.
ALTER TABLE public.news_articles ADD COLUMN IF NOT EXISTS article_key TEXT;
ALTER TABLE public.news_articles ADD COLUMN IF NOT EXISTS author TEXT;

CREATE OR REPLACE FUNCTION public.set_article_key()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.article_key := pg_catalog.md5(NEW.url);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS news_articles_set_key ON public.news_articles;
CREATE TRIGGER news_articles_set_key
  BEFORE INSERT OR UPDATE ON public.news_articles
  FOR EACH ROW EXECUTE FUNCTION public.set_article_key();

UPDATE public.news_articles SET article_key = md5(url) WHERE article_key IS NULL;
ALTER TABLE public.news_articles ALTER COLUMN article_key SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_news_articles_article_key ON public.news_articles (article_key);

-- 2) What each publisher's terms let CivIQ do. A source with no row gets the
--    column defaults. Change a switch only with the publisher's permission.
CREATE TABLE IF NOT EXISTS public.licensed_sources (
  source TEXT PRIMARY KEY,
  allow_reader BOOLEAN NOT NULL DEFAULT true,       -- a CivIQ page between the link and the article
  allow_image BOOLEAN NOT NULL DEFAULT false,
  allow_full_text BOOLEAN NOT NULL DEFAULT false,
  allow_ai_summary BOOLEAN NOT NULL DEFAULT true,   -- rewriting the feed's description
  terms_url TEXT,
  notes TEXT,
  reviewed_at DATE
);
ALTER TABLE public.licensed_sources ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.licensed_sources FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.licensed_sources TO anon, authenticated;
GRANT ALL ON public.licensed_sources TO service_role;
DROP POLICY IF EXISTS "source rules readable by everyone" ON public.licensed_sources;
CREATE POLICY "source rules readable by everyone" ON public.licensed_sources FOR SELECT USING (true);

INSERT INTO public.licensed_sources (source, allow_reader, allow_ai_summary, terms_url, notes, reviewed_at) VALUES
  ('Fox News', false, false, 'https://www.foxnews.com/story/foxnews-com-rss-feeds.print',
   'Links must go straight to the article; feeds may not be edited; personal, non-commercial use.', '2026-12-30'),
  ('Al Jazeera', true, true, 'https://aljazeera.com/terms-and-conditions/',
   'Personal, non-commercial use; no framing; no image license.', '2026-12-30'),
  ('ProPublica', true, true, 'https://www.propublica.org/steal-our-stories',
   'No automatic republishing; images need permission.', '2026-12-30'),
  ('Stateline', true, true, 'https://stateline.org/republishing-guidelines',
   'CC BY-NC-ND 4.0; only photos credited to Stateline, with their own story.', '2026-12-30'),
  ('NPR', true, true, NULL, 'Terms not confirmed.', NULL),
  ('PBS NewsHour', true, true, NULL, 'Terms not confirmed.', NULL),
  ('CBS News', true, true, NULL, 'Terms not confirmed.', NULL),
  ('The Hill', true, true, NULL, 'Terms not confirmed.', NULL),
  ('Ballotpedia News', true, true, NULL, 'Terms not confirmed.', NULL)
ON CONFLICT (source) DO NOTHING;

-- Put back the publisher's own text where the AI rewrite is not allowed.
UPDATE public.news_articles a
SET summary = a.source_summary, source_summary = NULL, ai_summarized_at = NULL
FROM public.licensed_sources s
WHERE s.source = a.source AND NOT s.allow_ai_summary AND a.ai_summarized_at IS NOT NULL;

-- 3) Anonymous reader events. The app can add rows but never read them. No ZIP,
--    representative, device id or answer is stored.
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  event TEXT NOT NULL CHECK (event IN
    ('article_opened', 'full_story_clicked', 'returned_to_app', 'quiz_started_from_article')),
  article_key TEXT NOT NULL CHECK (article_key ~ '^[0-9a-f-]{32,36}$'),
  source TEXT CHECK (length(source) <= 80),
  platform TEXT NOT NULL CHECK (platform IN ('web', 'ios', 'android')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (event <> 'returned_to_app' OR platform <> 'web')
);
CREATE INDEX IF NOT EXISTS idx_analytics_events_event_time ON public.analytics_events (event, created_at DESC);
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.analytics_events FROM PUBLIC, anon, authenticated;
GRANT INSERT (event, article_key, source, platform) ON public.analytics_events TO anon, authenticated;
GRANT ALL ON public.analytics_events TO service_role;
DROP POLICY IF EXISTS "anyone can add an event" ON public.analytics_events;
CREATE POLICY "anyone can add an event" ON public.analytics_events FOR INSERT TO anon, authenticated WITH CHECK (true);
