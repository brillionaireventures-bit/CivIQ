
-- 1) api_cache: drop permissive write policies, revoke anon/authenticated writes
DROP POLICY IF EXISTS "cache write" ON public.api_cache;
DROP POLICY IF EXISTS "cache update" ON public.api_cache;

REVOKE INSERT, UPDATE, DELETE ON public.api_cache FROM anon, authenticated, PUBLIC;
GRANT SELECT ON public.api_cache TO anon, authenticated;
GRANT ALL ON public.api_cache TO service_role;

-- 2) quiz_questions: revoke direct SELECT from authenticated; access goes through the public view
DROP POLICY IF EXISTS "questions_select" ON public.quiz_questions;
REVOKE SELECT ON public.quiz_questions FROM anon, authenticated, PUBLIC;
GRANT SELECT ON public.quiz_questions TO service_role;

-- Ensure the safe view is readable
GRANT SELECT ON public.quiz_questions_public TO anon, authenticated;
