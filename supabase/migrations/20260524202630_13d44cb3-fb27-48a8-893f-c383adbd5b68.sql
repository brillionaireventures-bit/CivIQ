CREATE TABLE public.tracked_votes (
  user_id uuid NOT NULL,
  bill_id text NOT NULL,
  bill_number text,
  bill_title text,
  scheduled_date timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, bill_id)
);

ALTER TABLE public.tracked_votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users read own tracked votes"
  ON public.tracked_votes FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "users insert own tracked votes"
  ON public.tracked_votes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "users delete own tracked votes"
  ON public.tracked_votes FOR DELETE
  USING (auth.uid() = user_id);