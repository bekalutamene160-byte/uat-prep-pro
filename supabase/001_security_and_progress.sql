-- Run once in the Supabase SQL editor, AFTER deploying this code.
create table if not exists public.question_answers (
  user_email  text        not null,
  question_id text        not null,
  track       text        not null,
  subject_id  text        not null,
  is_correct  boolean     not null,
  answered_at timestamptz not null default now(),
  primary key (user_email, question_id)
);

-- Lock every table: enable RLS and remove existing policies.
-- The app's server uses the service role key, which bypasses RLS.
do $$
declare t text; p record;
begin
  foreach t in array array['questions','purchases','users','user_roles','attempts','subject_mastery','question_answers'] loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('alter table public.%I enable row level security', t);
    for p in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
      execute format('drop policy %I on public.%I', p.policyname, t);
    end loop;
  end loop;
end $$;
