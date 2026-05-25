-- Quizzes system
create table public.quizzes (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  category text,
  difficulty text check (difficulty in ('Easy','Medium','Hard','Expert')),
  quiz_type text check (quiz_type in (
    'civic_education','news_based','vote_based',
    'rep_based','weekly_challenge','daily_fact','election_prep'
  )),
  source_type text,
  source_id text,
  points_per_question int default 10,
  bonus_points_perfect int default 50,
  time_limit_seconds int,
  is_active bool default true,
  generated_by text default 'system',
  created_at timestamptz default now()
);

create table public.quiz_questions (
  id uuid default gen_random_uuid() primary key,
  quiz_id uuid references public.quizzes on delete cascade,
  question_text text not null,
  option_a text not null,
  option_b text not null,
  option_c text not null,
  option_d text not null,
  correct_answer text check (correct_answer in ('a','b','c','d')),
  explanation text,
  points int default 10,
  difficulty text,
  source_url text,
  order_index int default 0
);

create table public.user_quiz_attempts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null,
  quiz_id uuid references public.quizzes on delete cascade,
  score int default 0,
  total_possible int default 0,
  percentage int default 0,
  time_taken_seconds int,
  completed bool default false,
  perfect_score bool default false,
  points_earned int default 0,
  started_at timestamptz default now(),
  completed_at timestamptz
);

create table public.user_quiz_answers (
  id uuid default gen_random_uuid() primary key,
  attempt_id uuid references public.user_quiz_attempts on delete cascade,
  question_id uuid references public.quiz_questions on delete cascade,
  user_answer text check (user_answer in ('a','b','c','d')),
  is_correct bool default false,
  time_taken_seconds int,
  points_earned int default 0
);

create table public.quiz_streaks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null unique,
  current_streak int default 0,
  longest_streak int default 0,
  last_quiz_date date,
  total_quizzes_completed int default 0,
  total_points_from_quizzes int default 0
);

alter table public.quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.user_quiz_attempts enable row level security;
alter table public.user_quiz_answers enable row level security;
alter table public.quiz_streaks enable row level security;

create policy "quizzes_select" on public.quizzes
  for select to authenticated using (is_active = true);

create policy "questions_select" on public.quiz_questions
  for select to authenticated using (true);

create policy "attempts_own" on public.user_quiz_attempts
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "answers_own" on public.user_quiz_answers
  for all to authenticated
  using (exists (
    select 1 from public.user_quiz_attempts a
    where a.id = attempt_id and a.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.user_quiz_attempts a
    where a.id = attempt_id and a.user_id = auth.uid()
  ));

create policy "streaks_own" on public.quiz_streaks
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Auto-create a quiz_streaks row for every new auth user.
create or replace function public.handle_new_quiz_streak()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.quiz_streaks (user_id) values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created_quiz_streak
  after insert on auth.users
  for each row execute function public.handle_new_quiz_streak();