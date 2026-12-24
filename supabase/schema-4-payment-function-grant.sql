-- Maths 11+: lets the payment function (Netlify, with the service key) write a parent's plan.
-- Needed on Supabase projects where new tables are not opened to the service role by themselves.
-- Safe to run more than once. Run in Supabase → SQL Editor.
grant select, insert, update, delete on public.access to service_role;
