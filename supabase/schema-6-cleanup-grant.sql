-- Maths 11+: lets the monthly clean-up (Netlify, with the service key) delete old data, as the privacy policy promises.
-- It also deletes, once, the answers recorded before 24 December 2026 from devices with no account.
-- Safe to run more than once. Run in Supabase → SQL Editor.
grant select, delete on public.attempts, public.sessions, public.feedback to service_role;
grant select on public.family, public.access to service_role;
delete from public.attempts where user_id is null;
delete from public.sessions where user_id is null;
