CREATE TABLE public.api_cache (
  cache_key  text PRIMARY KEY,
  payload    jsonb NOT NULL,
  expires_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX api_cache_expires_at_idx ON public.api_cache (expires_at);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.api_cache TO anon, authenticated;
GRANT ALL ON public.api_cache TO service_role;
ALTER TABLE public.api_cache ENABLE ROW LEVEL SECURITY;
CREATE POLICY "cache read" ON public.api_cache FOR SELECT USING (true);
CREATE POLICY "cache write" ON public.api_cache FOR INSERT WITH CHECK (true);
CREATE POLICY "cache update" ON public.api_cache FOR UPDATE USING (true);