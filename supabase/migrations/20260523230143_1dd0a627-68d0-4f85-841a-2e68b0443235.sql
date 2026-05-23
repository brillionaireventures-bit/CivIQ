
-- 1) Explicit restrictive SELECT denial on emails (waitlist)
CREATE POLICY "emails not readable"
ON public.emails
AS RESTRICTIVE
FOR SELECT
TO public
USING (false);

-- 2) Realtime channel authorization: restrict topic subscriptions
ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users can subscribe to own notification channel"
ON realtime.messages
FOR SELECT
TO authenticated
USING (
  realtime.topic() = ('notif-' || auth.uid()::text)
);

CREATE POLICY "users can send to own notification channel"
ON realtime.messages
FOR INSERT
TO authenticated
WITH CHECK (
  realtime.topic() = ('notif-' || auth.uid()::text)
);
