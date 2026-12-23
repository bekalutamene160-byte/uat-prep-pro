-- Tables for the two planned AI features. Additive only: safe to run before they are built.
-- RLS is on with no policies, so only server code (service role) can access them.

-- Feature 1: question verifier. A person approves every change.
create table if not exists public.question_reviews (
  id           bigint generated always as identity primary key,
  question_id  text        not null,
  model        text        not null,
  model_answer text,
  confidence   real,
  problem      text        not null,
  reasoning    text,
  status       text        not null default 'pending' check (status in ('pending','accepted','dismissed')),
  created_at   timestamptz not null default now(),
  unique (question_id, model)
);

-- Feature 2: tutor. Cache by question and chosen option, plus a daily limit per student.
create table if not exists public.tutor_explanations (
  question_id text        not null,
  choice      smallint    not null check (choice between 0 and 3),
  explanation text        not null,
  model       text        not null,
  created_at  timestamptz not null default now(),
  primary key (question_id, choice)
);

create table if not exists public.ai_usage (
  user_email text    not null,
  day        date    not null default current_date,
  requests   integer not null default 0,
  primary key (user_email, day)
);

alter table public.question_reviews   enable row level security;
alter table public.tutor_explanations enable row level security;
alter table public.ai_usage           enable row level security;
