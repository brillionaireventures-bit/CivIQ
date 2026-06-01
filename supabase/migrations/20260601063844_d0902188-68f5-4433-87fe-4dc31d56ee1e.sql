
-- Restrict direct access to quiz_questions (hides correct_answer & explanation)
REVOKE SELECT ON public.quiz_questions FROM anon, authenticated;

-- Drop any existing permissive SELECT policies
DROP POLICY IF EXISTS "Anyone can view quiz questions" ON public.quiz_questions;
DROP POLICY IF EXISTS "Authenticated users can view quiz questions" ON public.quiz_questions;
DROP POLICY IF EXISTS "quiz_questions_select" ON public.quiz_questions;

-- Public-safe view that excludes answer keys
CREATE OR REPLACE VIEW public.quiz_questions_public
WITH (security_invoker = true) AS
SELECT id, quiz_id, question_text, option_a, option_b, option_c, option_d,
       points, difficulty, source_url, order_index
FROM public.quiz_questions;

GRANT SELECT ON public.quiz_questions_public TO anon, authenticated;

-- Secure RPC for verifying an answer without exposing the key
CREATE OR REPLACE FUNCTION public.check_quiz_answer(_question_id uuid, _answer text)
RETURNS TABLE(is_correct boolean, explanation text, points integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (q.correct_answer = _answer) AS is_correct,
         q.explanation,
         COALESCE(q.points, 10) AS points
  FROM public.quiz_questions q
  WHERE q.id = _question_id;
$$;

REVOKE ALL ON FUNCTION public.check_quiz_answer(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_quiz_answer(uuid, text) TO authenticated;
