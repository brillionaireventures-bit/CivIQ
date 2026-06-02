-- Lock down SECURITY DEFINER functions: revoke broad EXECUTE
-- handle_new_quiz_streak is a trigger function and should never be invoked directly
REVOKE EXECUTE ON FUNCTION public.handle_new_quiz_streak() FROM PUBLIC, anon, authenticated;

-- check_quiz_answer should only be callable by signed-in users
REVOKE EXECUTE ON FUNCTION public.check_quiz_answer(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.check_quiz_answer(uuid, text) TO authenticated;