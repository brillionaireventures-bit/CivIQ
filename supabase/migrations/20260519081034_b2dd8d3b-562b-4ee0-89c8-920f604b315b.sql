create table public.emails (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  source text not null default 'landing_launch_notify',
  created_at timestamptz not null default now()
);

alter table public.emails enable row level security;

create policy "anyone can join waitlist"
  on public.emails for insert
  to anon, authenticated
  with check (email is not null);