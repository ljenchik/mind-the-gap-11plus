-- Maths 11+ : step 3 (23 December 2026).
-- Lets a signed-in parent delete their own saved answers and finished sets.
-- The app uses this for Parents -> Account and plan -> "Delete everything".
-- Run once: Supabase -> SQL Editor -> New query -> paste -> Run. Safe to run again.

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
