-- ICE Presentation Hub — v5: Announcements, unread tracking, push alerts
-- Run AFTER schema.sql and schema-v3.sql. Safe to re-run. NOTHING is deleted.
--
--   announcements        what the CR / Co-CR post (members read)
--   announcement_reads   each person's "read up to here" mark (drives the unread badge)
--   push_subscriptions   phones/computers that turned on push alerts (server-only table)

-- 0. CATCH-UP ------------------------------------------------------------------------
-- The routine form already saves the faculty initials; make sure the column exists.
alter table public.routine_slots add column if not exists teacher_ini text;

-- 1. ANNOUNCEMENTS --------------------------------------------------------------------
create table if not exists public.announcements (
  id          uuid primary key default gen_random_uuid(),
  batch_id    uuid not null default public.my_batch() references public.batches(id) on delete cascade,
  title       text check (title is null or char_length(title) <= 120),
  body        text not null check (char_length(body) between 1 and 2000),
  created_by  uuid references public.profiles(id) on delete set null,
  created_at  timestamptz not null default now(),
  edited_at   timestamptz,          -- set by the trigger below when title/body change
  pushed_at   timestamptz           -- set by /api/push once the push alert went out (server only)
);
create index if not exists idx_announcements_batch on public.announcements(batch_id, created_at desc);

create or replace function public.touch_announcement() returns trigger
language plpgsql as $$
begin
  if new.title is distinct from old.title or new.body is distinct from old.body then
    new.edited_at := now();
  end if;
  return new;
end $$;

drop trigger if exists trg_touch_announcement on public.announcements;
create trigger trg_touch_announcement before update on public.announcements
for each row execute function public.touch_announcement();

alter table public.announcements enable row level security;

drop policy if exists "announcements_read"   on public.announcements;
drop policy if exists "announcements_insert" on public.announcements;
drop policy if exists "announcements_update" on public.announcements;
drop policy if exists "announcements_delete" on public.announcements;

-- Everyone in the batch reads. Only CR / Co-CR write, and an author can only post as themselves.
create policy "announcements_read" on public.announcements for select to authenticated
  using (batch_id = public.my_batch());
create policy "announcements_insert" on public.announcements for insert to authenticated
  with check (public.is_cr() and batch_id = public.my_batch() and created_by = (select auth.uid()));
create policy "announcements_update" on public.announcements for update to authenticated
  using      (public.is_cr() and batch_id = public.my_batch())
  with check (public.is_cr() and batch_id = public.my_batch());
create policy "announcements_delete" on public.announcements for delete to authenticated
  using (public.is_cr() and batch_id = public.my_batch());

-- Column-level grants: the browser can write only title/body (and created_by on insert).
-- created_at, edited_at and pushed_at cannot be forged from the browser.
revoke all on public.announcements from anon, authenticated;
grant select, delete on public.announcements to authenticated;
grant insert (title, body, created_by) on public.announcements to authenticated;
grant update (title, body) on public.announcements to authenticated;
grant all on public.announcements to service_role;

-- 2. READ TRACKING -----------------------------------------------------------------------
create table if not exists public.announcement_reads (
  user_id      uuid primary key references public.profiles(id) on delete cascade,
  last_read_at timestamptz not null default now()
);
alter table public.announcement_reads enable row level security;

drop policy if exists "reads_select" on public.announcement_reads;
drop policy if exists "reads_insert" on public.announcement_reads;
drop policy if exists "reads_update" on public.announcement_reads;
create policy "reads_select" on public.announcement_reads for select to authenticated
  using (user_id = (select auth.uid()));
create policy "reads_insert" on public.announcement_reads for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "reads_update" on public.announcement_reads for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

revoke all on public.announcement_reads from anon;
grant select, insert, update on public.announcement_reads to authenticated;
grant all on public.announcement_reads to service_role;

-- 3. PUSH SUBSCRIPTIONS (server-only) --------------------------------------------------------
-- One row per device. RLS is on with NO policies and no grants for the browser roles, so the
-- browser cannot read or write it; only /api/push (service-role key) can.
create table if not exists public.push_subscriptions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  endpoint    text not null unique,
  p256dh      text not null,
  auth        text not null,
  user_agent  text,
  created_at  timestamptz not null default now()
);
create index if not exists idx_push_user on public.push_subscriptions(user_id);

alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon, authenticated;
grant all on public.push_subscriptions to service_role;

-- 4. LIVE UPDATES -------------------------------------------------------------------------------
-- Lets the app show a new announcement the moment it is posted (Supabase Realtime).
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                     where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'announcements') then
    alter publication supabase_realtime add table public.announcements;
  end if;
end $$;
