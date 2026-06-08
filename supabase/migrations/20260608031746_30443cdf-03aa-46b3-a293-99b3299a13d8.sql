
-- Bill reactions (anonymous, device-scoped) and bill comments (anonymous)
CREATE TABLE public.bill_reactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id text NOT NULL,
  device_id text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('agree','disagree','like')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (bill_id, device_id, kind)
);
CREATE INDEX bill_reactions_bill_idx ON public.bill_reactions(bill_id);

GRANT SELECT, INSERT, DELETE ON public.bill_reactions TO anon, authenticated;
GRANT ALL ON public.bill_reactions TO service_role;
ALTER TABLE public.bill_reactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "reactions readable by everyone" ON public.bill_reactions FOR SELECT USING (true);
CREATE POLICY "anyone can react" ON public.bill_reactions FOR INSERT WITH CHECK (
  device_id IS NOT NULL AND length(device_id) BETWEEN 6 AND 128
);
CREATE POLICY "owner can unreact" ON public.bill_reactions FOR DELETE USING (true);

CREATE TABLE public.bill_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id text NOT NULL,
  device_id text NOT NULL,
  author_name text,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX bill_comments_bill_idx ON public.bill_comments(bill_id, created_at DESC);

GRANT SELECT, INSERT ON public.bill_comments TO anon, authenticated;
GRANT ALL ON public.bill_comments TO service_role;
ALTER TABLE public.bill_comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "comments readable by everyone" ON public.bill_comments FOR SELECT USING (true);
CREATE POLICY "anyone can comment" ON public.bill_comments FOR INSERT WITH CHECK (
  device_id IS NOT NULL AND length(device_id) BETWEEN 6 AND 128
  AND body IS NOT NULL AND length(body) BETWEEN 1 AND 2000
);

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.bill_reactions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.bill_comments;
