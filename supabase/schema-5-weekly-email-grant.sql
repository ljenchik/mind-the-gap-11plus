-- Maths 11+: lets the weekly email (Netlify, with the service key) read each family's saved progress.
-- Safe to run more than once. Run in Supabase → SQL Editor.
grant select on public.family to service_role;
