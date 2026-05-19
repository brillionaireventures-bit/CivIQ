
-- Extensions for scheduled jobs
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- ===== news_articles =====
CREATE TABLE public.news_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT,
  url TEXT NOT NULL UNIQUE,
  image_url TEXT,
  category TEXT,
  published_at TIMESTAMPTZ,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_news_articles_published_at ON public.news_articles (published_at DESC NULLS LAST);
CREATE INDEX idx_news_articles_created_at ON public.news_articles (created_at DESC);

ALTER TABLE public.news_articles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "news readable by everyone" ON public.news_articles FOR SELECT USING (true);

-- ===== votes_live =====
CREATE TABLE public.votes_live (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  congress INT,
  bill_number TEXT,
  bill_title TEXT,
  bill_summary TEXT,
  vote_date TIMESTAMPTZ,
  result TEXT,
  yea_count INT,
  nay_count INT,
  category TEXT,
  bioguide_id TEXT,
  rep_name TEXT,
  rep_party TEXT,
  rep_state TEXT,
  rep_vote TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX idx_votes_live_dedupe
  ON public.votes_live (congress, bill_number, bioguide_id, vote_date);
CREATE INDEX idx_votes_live_vote_date ON public.votes_live (vote_date DESC NULLS LAST);
CREATE INDEX idx_votes_live_bioguide ON public.votes_live (bioguide_id);

ALTER TABLE public.votes_live ENABLE ROW LEVEL SECURITY;
CREATE POLICY "votes readable by everyone" ON public.votes_live FOR SELECT USING (true);

-- ===== notifications =====
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  read BOOLEAN NOT NULL DEFAULT false,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_notifications_user_created ON public.notifications (user_id, created_at DESC);
CREATE INDEX idx_notifications_user_unread ON public.notifications (user_id, read);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users read own notifications" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "users update own notifications" ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id);

-- ===== follows =====
CREATE TABLE public.follows (
  user_id UUID NOT NULL,
  bioguide_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, bioguide_id)
);
CREATE INDEX idx_follows_bioguide ON public.follows (bioguide_id);

ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users read own follows" ON public.follows
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "users insert own follows" ON public.follows
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "users delete own follows" ON public.follows
  FOR DELETE USING (auth.uid() = user_id);

-- ===== Realtime publication =====
ALTER TABLE public.news_articles REPLICA IDENTITY FULL;
ALTER TABLE public.votes_live REPLICA IDENTITY FULL;
ALTER TABLE public.notifications REPLICA IDENTITY FULL;

ALTER PUBLICATION supabase_realtime ADD TABLE public.news_articles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.votes_live;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
