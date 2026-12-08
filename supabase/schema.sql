-- Run in the Supabase SQL editor on a new project.
create extension if not exists pgcrypto;

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);
create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  topic text not null,
  title text not null,
  position integer not null,
  content jsonb not null default '{}'::jsonb,
  published boolean not null default false
);
create table public.quizzes (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  title text not null
);
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  type text not null check (type in ('multiple_choice', 'multiple_select', 'true_false', 'drag_drop', 'matching', 'cli')),
  prompt text not null,
  options jsonb not null default '[]'::jsonb,
  answer jsonb not null,
  explanation text not null,
  best_practice text,
  position integer not null
);
create table public.progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  completed_at timestamptz,
  score numeric check (score between 0 and 100),
  primary key (user_id, lesson_id)
);
create table public.badges (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text not null
);
create table public.user_badges (
  user_id uuid not null references auth.users(id) on delete cascade,
  badge_id uuid not null references public.badges(id) on delete cascade,
  earned_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);
create table public.streaks (
  user_id uuid primary key references auth.users(id) on delete cascade,
  current_days integer not null default 0 check (current_days >= 0),
  last_study_date date
);
create table public.flashcards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  front text not null,
  back text not null,
  favorite boolean not null default false,
  difficult boolean not null default false,
  next_review_at timestamptz,
  interval_days integer not null default 0 check (interval_days >= 0)
);
create table public.exam_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  score numeric not null check (score between 0 and 100),
  question_count integer not null check (question_count > 0),
  duration_seconds integer not null check (duration_seconds >= 0),
  topic_results jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
-- The current prototype synchronizes its complete client-side progress here.
create table public.user_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.users enable row level security;
alter table public.lessons enable row level security;
alter table public.quizzes enable row level security;
alter table public.questions enable row level security;
alter table public.progress enable row level security;
alter table public.badges enable row level security;
alter table public.user_badges enable row level security;
alter table public.streaks enable row level security;
alter table public.flashcards enable row level security;
alter table public.exam_results enable row level security;
alter table public.user_progress enable row level security;

create policy "users manage own profile" on public.users for all to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "read published lessons" on public.lessons for select to anon, authenticated using (published);
create policy "read published quizzes" on public.quizzes for select to anon, authenticated using (exists (select 1 from public.lessons where lessons.id = quizzes.lesson_id and lessons.published));
create policy "read published questions" on public.questions for select to anon, authenticated using (exists (select 1 from public.quizzes join public.lessons on lessons.id = quizzes.lesson_id where quizzes.id = questions.quiz_id and lessons.published));
create policy "users manage own lesson progress" on public.progress for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "read badges" on public.badges for select to anon, authenticated using (true);
create policy "users manage own badges" on public.user_badges for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users manage own streak" on public.streaks for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users manage own flashcards" on public.flashcards for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users manage own exam results" on public.exam_results for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users manage own synced progress" on public.user_progress for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Explicit Data API privileges for projects that do not grant access automatically.
grant usage on schema public to anon, authenticated;
grant select on public.lessons, public.quizzes, public.questions, public.badges to anon, authenticated;
grant select, insert, update, delete on public.users, public.progress, public.user_badges, public.streaks, public.flashcards, public.exam_results, public.user_progress to authenticated;
