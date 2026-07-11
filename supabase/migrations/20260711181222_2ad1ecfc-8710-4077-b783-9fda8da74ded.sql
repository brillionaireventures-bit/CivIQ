
DROP POLICY IF EXISTS "owner can unreact" ON public.bill_reactions;

CREATE POLICY "device owner can unreact"
ON public.bill_reactions
FOR DELETE
USING (device_id = current_setting('request.headers', true)::json->>'x-device-id');
