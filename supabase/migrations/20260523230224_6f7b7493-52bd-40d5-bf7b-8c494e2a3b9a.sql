
DROP POLICY IF EXISTS "users can subscribe to own notification channel" ON realtime.messages;
DROP POLICY IF EXISTS "users can send to own notification channel" ON realtime.messages;

-- Allow subscribing to any channel EXCEPT 'notif-*' which is restricted to the owner.
CREATE POLICY "realtime read: public channels open, notif-* owner only"
ON realtime.messages
FOR SELECT
TO anon, authenticated
USING (
  CASE
    WHEN realtime.topic() LIKE 'notif-%'
      THEN auth.uid() IS NOT NULL
        AND realtime.topic() = ('notif-' || auth.uid()::text)
    ELSE true
  END
);

CREATE POLICY "realtime write: public channels open, notif-* owner only"
ON realtime.messages
FOR INSERT
TO anon, authenticated
WITH CHECK (
  CASE
    WHEN realtime.topic() LIKE 'notif-%'
      THEN auth.uid() IS NOT NULL
        AND realtime.topic() = ('notif-' || auth.uid()::text)
    ELSE true
  END
);
