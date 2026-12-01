-- ICE Presentation Hub — v4: Co-CR role
-- Run AFTER schema.sql and schema-v3.sql. Safe to re-run. Nothing is deleted.
--
-- Roles:  cr (main CR: everything, incl. Members)  |  co_cr (everything except Members)  |  member
-- is_cr() is used by every content policy (events, courses, materials, schedule, routine,
-- storage), so a co-CR automatically gets the same content powers as the main CR.
-- Member management (create, reset password, change roles, delete) is enforced separately
-- in /api/members, which only accepts the main CR.

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('cr','co_cr','member'));

create or replace function public.is_cr() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles
                 where id = (select auth.uid()) and role in ('cr','co_cr'));
$$;
