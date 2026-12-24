-- Maths 11+ : database steps 2 and 3 together (23 December 2026).
-- Paste ALL of this into Supabase -> SQL Editor -> New query, then press Run. Safe to run again.

-- Adds:
--   attempts   one row for every answer a child gives (practice, papers, tests)
--   sessions   one row for every finished practice set, paper, test or Initial assessment
--   feedback   problems reported on a question, and general feedback from parents
--   views for you (only you can read them, in the Supabase dashboard):
--     question_report   every question: how often answered, % right first time, average time, reports
--     part_report       every topic part: the same, so you can see which parts are too hard or too easy
--     paper_report      every paper: average score and how many finished it
--     new_feedback      feedback still to read
-- Children are never named here: child_id is the app's own short id (for example "k3x9"), and parents who
-- have not signed in are known only by a random device id.

create table if not exists public.attempts (
  id          bigint generated always as identity primary key,
  user_id     uuid default auth.uid() references auth.users (id) on delete cascade,  -- empty if not signed in
  device_id   text not null check (length(device_id) between 6 and 40),
  child_id    text not null default '' check (length(child_id) <= 40),
  question_id text not null check (length(question_id) between 1 and 60),
  part        text check (length(part) <= 60),          -- topic part, for example "Add and subtract"
  mode        text not null check (mode in ('practice', 'mistakes', 'paper', 'retake', 'test', 'today')),
  paper       text check (length(paper) <= 60),         -- for example "Paper 7"
  answer      text check (length(answer) <= 200),       -- what the child typed or tapped; empty if not answered
  correct     boolean not null,
  try_no      smallint not null default 1 check (try_no between 1 and 2),
  secs        smallint check (secs between 0 and 3600),
  created_at  timestamptz not null default now()
);
create index if not exists attempts_question on public.attempts (question_id);
create index if not exists attempts_user_child on public.attempts (user_id, child_id, created_at desc);

create table if not exists public.sessions (
  id          bigint generated always as identity primary key,
  user_id     uuid default auth.uid() references auth.users (id) on delete cascade,
  device_id   text not null check (length(device_id) between 6 and 40),
  child_id    text not null default '' check (length(child_id) <= 40),
  kind        text not null check (kind in ('practice', 'mistakes', 'paper', 'retake', 'test', 'today', 'assessment', 'times-tables', 'past-paper')),
  name        text check (length(name) <= 80),           -- topic or paper name
  marks       smallint, total smallint, answered smallint,
  secs        integer check (secs between 0 and 20000),
  details     jsonb check (pg_column_size(details) < 20000),   -- for example the Initial assessment score for each part
  created_at  timestamptz not null default now()
);
create index if not exists sessions_user_child on public.sessions (user_id, child_id, created_at desc);

create table if not exists public.feedback (
  id          bigint generated always as identity primary key,
  user_id     uuid default auth.uid() references auth.users (id) on delete set null,
  device_id   text check (length(device_id) <= 40),
  child_id    text check (length(child_id) <= 40),
  question_id text check (length(question_id) <= 60),   -- empty for general feedback
  kind        text not null default 'question' check (kind in ('question', 'app')),
  message     text not null check (length(message) between 1 and 1000),
  screen      text check (length(screen) <= 40),
  status      text not null default 'new' check (status in ('new', 'fixed', 'no change')),
  created_at  timestamptz not null default now()
);

-- Row-level security: anyone using the app may add rows, but only for themselves.
-- A signed-in parent can read back their own rows. Nobody can change or delete other people's rows.
alter table public.attempts enable row level security;
alter table public.sessions enable row level security;
alter table public.feedback enable row level security;

drop policy if exists "add own attempts" on public.attempts;
drop policy if exists "read own attempts" on public.attempts;
create policy "add own attempts" on public.attempts for insert to anon, authenticated with check (user_id is null or user_id = auth.uid());
create policy "read own attempts" on public.attempts for select to authenticated using (user_id = auth.uid());

drop policy if exists "add own sessions" on public.sessions;
drop policy if exists "read own sessions" on public.sessions;
create policy "add own sessions" on public.sessions for insert to anon, authenticated with check (user_id is null or user_id = auth.uid());
create policy "read own sessions" on public.sessions for select to authenticated using (user_id = auth.uid());

drop policy if exists "add feedback" on public.feedback;
create policy "add feedback" on public.feedback for insert to anon, authenticated with check ((user_id is null or user_id = auth.uid()) and status = 'new');

grant insert on public.attempts, public.sessions, public.feedback to anon, authenticated;
grant select on public.attempts, public.sessions to authenticated;

-- A signed-in parent's questions to look at again: wrong at the last try and not answered right since.
create or replace function public.my_missed_questions(p_child text default '', p_limit int default 50)
returns table (question_id text, part text, last_tried timestamptz, times_wrong bigint)
language sql stable security invoker set search_path = public as $$
  with mine as (
    select question_id, part, correct, created_at,
           row_number() over (partition by question_id order by created_at desc) as rn
    from attempts where user_id = auth.uid() and child_id = coalesce(p_child, '')
  )
  select m.question_id, m.part, m.created_at, (select count(*) from mine x where x.question_id = m.question_id and not x.correct)
  from mine m where m.rn = 1 and not m.correct
  order by m.created_at desc limit least(greatest(p_limit, 1), 200);
$$;
grant execute on function public.my_missed_questions(text, int) to authenticated;

-- Views for you. They are not open to the app (no grants), so only the dashboard can read them.
create or replace view public.question_report as
  select question_id, max(part) as part,
         count(*) filter (where try_no = 1) as answered,
         round(100.0 * count(*) filter (where try_no = 1 and correct) / nullif(count(*) filter (where try_no = 1), 0)) as pct_right_first_time,
         round(100.0 * count(*) filter (where try_no = 2 and correct) / nullif(count(*) filter (where try_no = 2), 0)) as pct_right_second_try,
         round(avg(secs) filter (where try_no = 1)) as avg_secs,
         (select count(*) from feedback f where f.question_id = a.question_id) as reports
  from attempts a group by question_id;

create or replace view public.part_report as
  select part, count(*) filter (where try_no = 1) as answered, count(distinct coalesce(user_id::text, device_id) || child_id) as children,
         round(100.0 * count(*) filter (where try_no = 1 and correct) / nullif(count(*) filter (where try_no = 1), 0)) as pct_right_first_time,
         round(avg(secs) filter (where try_no = 1)) as avg_secs
  from attempts where mode in ('practice', 'today', 'mistakes') group by part order by pct_right_first_time;

create or replace view public.paper_report as
  select name as paper, kind, count(*) as finished, round(avg(100.0 * marks / nullif(total, 0))) as avg_pct,
         round(avg(secs) / 60.0) as avg_minutes
  from sessions where kind in ('paper', 'retake', 'assessment') group by name, kind order by name;

create or replace view public.new_feedback as
  select created_at, kind, question_id, message, screen from feedback where status = 'new' order by created_at desc;

revoke all on public.question_report, public.part_report, public.paper_report, public.new_feedback from anon, authenticated;

-- ===== step 3 =====
-- Lets a signed-in parent delete their own saved answers and finished sets.
-- The app uses this for Parents -> Parent's account -> "Delete account".

grant delete on public.attempts to authenticated;
grant delete on public.sessions to authenticated;

drop policy if exists "delete own attempts" on public.attempts;
create policy "delete own attempts" on public.attempts for delete to authenticated using (user_id = auth.uid());

drop policy if exists "delete own sessions" on public.sessions;
create policy "delete own sessions" on public.sessions for delete to authenticated using (user_id = auth.uid());

-- "Delete account" in the app: removes the parent's sign-in itself (the email address).
-- Their saved progress, answers, finished sets and plan record go with it.
create or replace function public.delete_my_account() returns void
language sql security definer set search_path = ''
as $$ delete from auth.users where id = auth.uid(); $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ===== rights on the first tables (added 23 December 2026) =====
-- A signed-in parent may read, save and delete their own row. The rules of step 1 still limit each parent to their own row.
grant select, insert, update, delete on public.family to authenticated;
grant select on public.access to authenticated;
