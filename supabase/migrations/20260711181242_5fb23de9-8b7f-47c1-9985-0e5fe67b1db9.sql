
DROP POLICY IF EXISTS "device owner can unreact" ON public.bill_reactions;

-- No direct DELETE allowed; go through RPC that verifies device_id
CREATE OR REPLACE FUNCTION public.remove_bill_reaction(_bill_id text, _device_id text, _kind text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  DELETE FROM public.bill_reactions
  WHERE bill_id = _bill_id
    AND device_id = _device_id
    AND kind = _kind;
$$;

REVOKE ALL ON FUNCTION public.remove_bill_reaction(text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.remove_bill_reaction(text, text, text) TO anon, authenticated;
