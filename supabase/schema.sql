-- ICE Presentation Hub — schema v2
-- Run the whole file once in Supabase → SQL Editor.
-- Safe to re-run. If it finds the old v1 tables (batches, teams, ...) it
-- converts your existing CR accounts and then REMOVES the v1 tables.

create extension if not exists pgcrypto;

-- 1. PROFILES -------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null,
  student_id  text,
  email       text,
  role        text not null default 'member' check (role in ('cr','co_cr','member')),
  created_at  timestamptz not null default now()
);
alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists role  text not null default 'member';
alter table public.profiles drop constraint if exists profiles_student_id_key;
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('cr','co_cr','member'));

-- 2. MIGRATE FROM v1 (only runs if the old tables exist) -------------------
do $$
begin
  if to_regclass('public.batch_members') is not null then
    execute $q$ update public.profiles p set role = 'cr'
                where exists (select 1 from public.batch_members bm
                              where bm.user_id = p.id and bm.role = 'cr') $q$;
  end if;
  if to_regclass('public.department_admins') is not null then
    execute $q$ update public.profiles p set role = 'cr'
                where exists (select 1 from public.department_admins d
                              where d.user_id = p.id) $q$;
  end if;

  if to_regclass('public.batch_members') is not null then
    drop policy if exists "slide_objects_read_batch_members" on storage.objects;
    drop policy if exists "slide_objects_upload_team_leader" on storage.objects;
    drop policy if exists "slide_objects_delete_team_leader" on storage.objects;
    drop table if exists public.submissions       cascade;
    drop table if exists public.team_members      cascade;
    drop table if exists public.teams             cascade;
    drop table if exists public.events            cascade;
    drop table if exists public.batch_members     cascade;
    drop table if exists public.department_admins cascade;
    drop table if exists public.batches           cascade;
    drop function if exists public.is_department_admin() cascade;
    drop function if exists public.is_batch_member(uuid)  cascade;
    drop function if exists public.is_batch_cr(uuid)      cascade;
    drop function if exists public.is_team_member(uuid)   cascade;
    drop function if exists public.is_team_leader(uuid)   cascade;
  end if;
end $$;

-- Make sure every existing login has a profile and an email.
insert into public.profiles (id, full_name, email)
select u.id,
       coalesce(nullif(u.raw_user_meta_data->>'full_name',''), split_part(u.email,'@',1)),
       u.email
from auth.users u
on conflict (id) do nothing;
update public.profiles p set email = u.email from auth.users u
where u.id = p.id and p.email is null;

-- 3. EVENTS & SUBMISSIONS ---------------------------------------------------
create table if not exists public.events (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text,
  deadline    timestamptz,
  status      text not null default 'open' check (status in ('open','closed')),
  created_by  uuid references public.profiles(id) on delete set null,
  created_at  timestamptz not null default now()
);

create table if not exists public.submissions (
  id           uuid primary key default gen_random_uuid(),
  event_id     uuid not null references public.events(id)   on delete cascade,
  member_id    uuid not null references public.profiles(id) on delete cascade,
  file_name    text not null,
  storage_path text not null unique,
  file_size    bigint not null check (file_size > 0 and file_size <= 52428800),
  uploaded_at  timestamptz not null default now(),
  unique (event_id, member_id)            -- one file per member per event (replaceable)
);
create index if not exists idx_submissions_event on public.submissions(event_id);

-- 4. HELPERS ------------------------------------------------------------------
create or replace function public.is_cr() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles
                 where id = (select auth.uid()) and role in ('cr','co_cr'));   -- main CR and co-CR
$$;

create or replace function public.event_accepts_uploads(target_event uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.events
                 where id = target_event and status = 'open'
                   and (deadline is null or deadline > now()));
$$;

-- New login (created from the site or the dashboard) -> profile, always 'member'.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, student_id, email)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'full_name',''), split_part(new.email,'@',1)),
    nullif(new.raw_user_meta_data->>'student_id',''),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- 5. ROW LEVEL SECURITY -------------------------------------------------------
alter table public.profiles    enable row level security;
alter table public.events      enable row level security;
alter table public.submissions enable row level security;

drop policy if exists "profiles_read"   on public.profiles;
drop policy if exists "profiles_select_authenticated" on public.profiles;
drop policy if exists "profiles_update_self" on public.profiles;
-- Read-only from the browser. Roles/names are changed only by the CR through /api/members.
create policy "profiles_read" on public.profiles for select to authenticated using (true);

drop policy if exists "events_read"  on public.events;
drop policy if exists "events_write" on public.events;
create policy "events_read"  on public.events for select to authenticated using (true);
create policy "events_write" on public.events for all    to authenticated
  using (public.is_cr()) with check (public.is_cr());

drop policy if exists "subs_read"   on public.submissions;
drop policy if exists "subs_insert" on public.submissions;
drop policy if exists "subs_update" on public.submissions;
drop policy if exists "subs_delete" on public.submissions;
create policy "subs_read"   on public.submissions for select to authenticated
  using (member_id = (select auth.uid()) or public.is_cr());
create policy "subs_insert" on public.submissions for insert to authenticated
  with check (member_id = (select auth.uid()) and public.event_accepts_uploads(event_id));
create policy "subs_update" on public.submissions for update to authenticated
  using      (member_id = (select auth.uid()) and public.event_accepts_uploads(event_id))
  with check (member_id = (select auth.uid()) and public.event_accepts_uploads(event_id));
create policy "subs_delete" on public.submissions for delete to authenticated
  using (public.is_cr()
         or (member_id = (select auth.uid()) and public.event_accepts_uploads(event_id)));

-- 5b. API PERMISSIONS ---------------------------------------------------------
-- Newer Supabase projects do not expose tables to the browser API by default.
grant usage on schema public to anon, authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.events      to authenticated;
grant select, insert, update, delete on public.submissions to authenticated;
grant all on public.profiles, public.events, public.submissions to service_role;
grant usage on schema public to service_role;

-- 6. STORAGE ------------------------------------------------------------------
-- Private bucket. Path: {event_id}/{member_id}/{timestamp}-{file}.pptx
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('presentations', 'presentations', false, 52428800,
        array['application/vnd.openxmlformats-officedocument.presentationml.presentation'])
on conflict (id) do update set
  public = false,
  file_size_limit = 52428800,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "pres_read"   on storage.objects;
drop policy if exists "pres_upload" on storage.objects;
drop policy if exists "pres_delete" on storage.objects;
create policy "pres_read" on storage.objects for select to authenticated
  using (bucket_id = 'presentations'
         and (public.is_cr() or (storage.foldername(name))[2] = (select auth.uid())::text));
create policy "pres_upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'presentations'
    and (storage.foldername(name))[2] = (select auth.uid())::text
    and public.event_accepts_uploads(((storage.foldername(name))[1])::uuid));
create policy "pres_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'presentations'
    and (public.is_cr()
         or ((storage.foldername(name))[2] = (select auth.uid())::text
             and public.event_accepts_uploads(((storage.foldername(name))[1])::uuid))));

-- 7. FIRST CR (only needed on a brand-new project) -------------------------------
-- Create the user in Authentication → Users, then run:
--   update public.profiles set role = 'cr' where email = 'YOUR-CR-EMAIL';
