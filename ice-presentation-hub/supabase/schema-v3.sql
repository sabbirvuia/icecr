-- ICE Presentation Hub — v3: Schedule + Resources (semesters, courses, materials)
-- Run AFTER schema.sql. Additive and safe to re-run. Nothing is deleted.

-- 1. BATCHES (one batch now; ready for more later) ---------------------------
create table if not exists public.batches (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  current_semester int  not null default 2 check (current_semester between 1 and 12),
  created_at       timestamptz not null default now()
);
insert into public.batches (name, current_semester)
select 'ICE Batch', 2 where not exists (select 1 from public.batches);

alter table public.profiles add column if not exists batch_id uuid references public.batches(id);
update public.profiles
set batch_id = (select id from public.batches order by created_at limit 1)
where batch_id is null;

create or replace function public.my_batch() returns uuid
language sql stable security definer set search_path = public as $$
  select batch_id from public.profiles where id = (select auth.uid());
$$;

-- New logins join the (first) batch automatically.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, student_id, email, batch_id)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'full_name',''), split_part(new.email,'@',1)),
    nullif(new.raw_user_meta_data->>'student_id',''),
    new.email,
    (select id from public.batches order by created_at limit 1)
  )
  on conflict (id) do nothing;
  return new;
end $$;

-- 2. TABLES ---------------------------------------------------------------------
create table if not exists public.courses (
  id          uuid primary key default gen_random_uuid(),
  batch_id    uuid not null default public.my_batch() references public.batches(id) on delete cascade,
  semester_no int  not null check (semester_no between 1 and 12),
  code        text,
  title       text not null,
  type        text not null check (type in ('theory','lab')),
  teacher     text,
  created_at  timestamptz not null default now()
);

create table if not exists public.materials (
  id          uuid primary key default gen_random_uuid(),
  course_id   uuid not null references public.courses(id) on delete cascade,
  title       text not null,
  description text,
  order_no    int  not null default 0,
  created_at  timestamptz not null default now()
);

create table if not exists public.material_files (
  id           uuid primary key default gen_random_uuid(),
  material_id  uuid not null references public.materials(id) on delete cascade,
  file_name    text not null,
  storage_path text not null unique,
  file_size    bigint,
  mime_type    text,
  created_at   timestamptz not null default now()
);

create table if not exists public.schedule_items (
  id         uuid primary key default gen_random_uuid(),
  batch_id   uuid not null default public.my_batch() references public.batches(id) on delete cascade,
  course_id  uuid references public.courses(id) on delete cascade,
  type       text not null default 'other' check (type in
             ('quiz','class_test','assignment','lab_report','lab_viva','mid','final','class','notice','other')),
  title      text not null,
  topics     text,
  details    text,
  bring      text,
  due_date   date not null,
  due_time   time,
  created_at timestamptz not null default now()
);

create table if not exists public.routine_slots (
  id         uuid primary key default gen_random_uuid(),
  batch_id   uuid not null default public.my_batch() references public.batches(id) on delete cascade,
  course_id  uuid not null references public.courses(id) on delete cascade,
  weekday    smallint not null check (weekday between 0 and 6),   -- 0 = Sunday
  start_time time not null,
  end_time   time not null,
  room       text
);

-- Assignments and lab reports reuse the events + submissions system.
alter table public.events add column if not exists course_id uuid references public.courses(id) on delete cascade;
alter table public.events add column if not exists kind text not null default 'presentation';
alter table public.events drop constraint if exists events_kind_check;
alter table public.events add constraint events_kind_check check (kind in ('presentation','assignment','lab_report'));

create index if not exists idx_courses_batch    on public.courses(batch_id, semester_no);
create index if not exists idx_materials_course on public.materials(course_id, order_no);
create index if not exists idx_mfiles_material  on public.material_files(material_id);
create index if not exists idx_sched_batch      on public.schedule_items(batch_id, due_date);
create index if not exists idx_events_course    on public.events(course_id);

-- 3. HELPERS (after the tables they read) ----------------------------------------
create or replace function public.course_in_my_batch(target uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.courses where id = target and batch_id = public.my_batch());
$$;

create or replace function public.material_in_my_batch(target uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.materials m join public.courses c on c.id = m.course_id
                 where m.id = target and c.batch_id = public.my_batch());
$$;

-- 4. ROW LEVEL SECURITY ----------------------------------------------------------
alter table public.batches        enable row level security;
alter table public.courses        enable row level security;
alter table public.materials      enable row level security;
alter table public.material_files enable row level security;
alter table public.schedule_items enable row level security;
alter table public.routine_slots  enable row level security;

drop policy if exists "batches_read"   on public.batches;
drop policy if exists "batches_update" on public.batches;
create policy "batches_read"   on public.batches for select to authenticated using (id = public.my_batch());
create policy "batches_update" on public.batches for update to authenticated
  using (public.is_cr() and id = public.my_batch()) with check (public.is_cr() and id = public.my_batch());

drop policy if exists "courses_read"  on public.courses;
drop policy if exists "courses_write" on public.courses;
create policy "courses_read"  on public.courses for select to authenticated using (batch_id = public.my_batch());
create policy "courses_write" on public.courses for all to authenticated
  using (public.is_cr() and batch_id = public.my_batch())
  with check (public.is_cr() and batch_id = public.my_batch());

drop policy if exists "materials_read"  on public.materials;
drop policy if exists "materials_write" on public.materials;
create policy "materials_read"  on public.materials for select to authenticated
  using (public.course_in_my_batch(course_id));
create policy "materials_write" on public.materials for all to authenticated
  using (public.is_cr() and public.course_in_my_batch(course_id))
  with check (public.is_cr() and public.course_in_my_batch(course_id));

drop policy if exists "mfiles_read"  on public.material_files;
drop policy if exists "mfiles_write" on public.material_files;
create policy "mfiles_read"  on public.material_files for select to authenticated
  using (public.material_in_my_batch(material_id));
create policy "mfiles_write" on public.material_files for all to authenticated
  using (public.is_cr() and public.material_in_my_batch(material_id))
  with check (public.is_cr() and public.material_in_my_batch(material_id));

drop policy if exists "sched_read"  on public.schedule_items;
drop policy if exists "sched_write" on public.schedule_items;
create policy "sched_read"  on public.schedule_items for select to authenticated using (batch_id = public.my_batch());
create policy "sched_write" on public.schedule_items for all to authenticated
  using (public.is_cr() and batch_id = public.my_batch())
  with check (public.is_cr() and batch_id = public.my_batch());

drop policy if exists "routine_read"  on public.routine_slots;
drop policy if exists "routine_write" on public.routine_slots;
create policy "routine_read"  on public.routine_slots for select to authenticated using (batch_id = public.my_batch());
create policy "routine_write" on public.routine_slots for all to authenticated
  using (public.is_cr() and batch_id = public.my_batch())
  with check (public.is_cr() and batch_id = public.my_batch());

-- 5. API PERMISSIONS ---------------------------------------------------------------
grant select, update on public.batches to authenticated;
grant select, insert, update, delete on
  public.courses, public.materials, public.material_files,
  public.schedule_items, public.routine_slots to authenticated;
grant all on public.batches, public.courses, public.materials, public.material_files,
  public.schedule_items, public.routine_slots to service_role;

-- 6. STORAGE --------------------------------------------------------------------------
-- Course materials: private; only the CR writes; the batch reads. Path: {course_id}/{material_id}/{file}
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('course-files', 'course-files', false, 52428800, null)
on conflict (id) do update set public = false, file_size_limit = 52428800, allowed_mime_types = null;

drop policy if exists "course_read"   on storage.objects;
drop policy if exists "course_write"  on storage.objects;
drop policy if exists "course_delete" on storage.objects;
create policy "course_read" on storage.objects for select to authenticated
  using (bucket_id = 'course-files'
         and public.course_in_my_batch(((storage.foldername(name))[1])::uuid));
create policy "course_write" on storage.objects for insert to authenticated
  with check (bucket_id = 'course-files' and public.is_cr()
              and public.course_in_my_batch(((storage.foldername(name))[1])::uuid)
              and name !~* '\.(exe|bat|cmd|msi|scr|com|vbs|ps1|jar|apk|sh|dll)$');
create policy "course_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'course-files' and public.is_cr()
         and public.course_in_my_batch(((storage.foldername(name))[1])::uuid));

-- Submissions (presentations, assignments, lab reports): any file type, except dangerous ones.
update storage.buckets set allowed_mime_types = null where id = 'presentations';
drop policy if exists "pres_upload" on storage.objects;
create policy "pres_upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'presentations'
    and (storage.foldername(name))[2] = (select auth.uid())::text
    and public.event_accepts_uploads(((storage.foldername(name))[1])::uuid)
    and name !~* '\.(exe|bat|cmd|msi|scr|com|vbs|ps1|jar|apk|sh|dll)$');
