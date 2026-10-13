-- KASM foundation schema and authorization boundary.
-- Apply to a new project or reconcile existing prototype tables before production.

create extension if not exists pgcrypto;

create table if not exists public.staff_members (
  id text primary key default ('staff_' || gen_random_uuid()::text),
  auth_user_id uuid unique references auth.users(id) on delete cascade,
  email text unique not null,
  name text not null,
  role text not null default 'Associate CA'
    check (role in ('Managing Partner', 'Senior Partner', 'Associate CA')),
  permissions text[] not null default '{}',
  avatar_url text,
  status text not null default 'Active' check (status in ('Active', 'Inactive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.consultations (
  id text primary key default ('con_' || gen_random_uuid()::text),
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (char_length(email) <= 320),
  phone text not null check (char_length(phone) between 7 and 30),
  company text,
  service_interested_in text not null,
  preferred_date date,
  preferred_time text,
  message text,
  status text not null default 'New'
    check (status in ('New', 'In Progress', 'Contacted', 'Completed', 'Archived')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subscribers (
  id text primary key default ('sub_' || gen_random_uuid()::text),
  email text unique not null check (email = lower(email) and char_length(email) <= 320),
  status text not null default 'Active' check (status in ('Active', 'Unsubscribed')),
  source text not null default 'Website Form',
  consent_at timestamptz not null default now(),
  subscribed_at timestamptz not null default now(),
  unsubscribed_at timestamptz,
  unsubscribe_token uuid not null default gen_random_uuid()
);

create table if not exists public.insights (
  id text primary key default ('ins_' || gen_random_uuid()::text),
  title text not null,
  slug text unique not null,
  summary text not null,
  content text not null,
  category text not null,
  author jsonb not null default '{"name":"KASM Editorial Desk","role":"Chartered Accountants"}',
  status text not null default 'Draft'
    check (status in ('Draft', 'Scheduled', 'Published', 'Archived')),
  publish_at timestamptz,
  read_time_minutes integer not null default 5 check (read_time_minutes > 0),
  featured_image text,
  tags text[] not null default '{}',
  featured boolean not null default false,
  firm_take text,
  key_implications jsonb not null default '[]',
  is_daily_take boolean not null default false,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.newsletters (
  id text primary key default ('nl_' || gen_random_uuid()::text),
  title text,
  subject text not null,
  preview_text text,
  content_html text,
  content_text text not null,
  audience text not null default 'All Active Subscribers',
  status text not null default 'Draft'
    check (status in ('Draft', 'Scheduled', 'Sending', 'Sent', 'Failed')),
  scheduled_at timestamptz,
  sent_at timestamptz,
  recipient_count integer not null default 0,
  provider_batch_id text,
  error_message text,
  tags text[] not null default '{}',
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.media (
  id text primary key default ('med_' || gen_random_uuid()::text),
  title text not null,
  url text not null,
  size text,
  category text not null default 'General',
  file_path text,
  uploaded_at timestamptz not null default now(),
  uploaded_by uuid references auth.users(id)
);

create table if not exists public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

create index if not exists idx_consultations_status_created
  on public.consultations(status, created_at desc);
create index if not exists idx_subscribers_status on public.subscribers(status);
create index if not exists idx_insights_publication
  on public.insights(status, publish_at desc);
create index if not exists idx_newsletters_status on public.newsletters(status);
create index if not exists idx_staff_auth_user on public.staff_members(auth_user_id);

create or replace function public.is_active_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.staff_members
    where auth_user_id = auth.uid() and status = 'Active'
  );
$$;

create or replace function public.has_permission(permission_name text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.staff_members
    where auth_user_id = auth.uid()
      and status = 'Active'
      and (
        role = 'Managing Partner'
        or permission_name = any(permissions)
        or (role = 'Senior Partner' and permission_name = any(array[
          'view_dashboard', 'manage_insights', 'publish_insights', 'manage_media',
          'manage_newsletters', 'broadcast_newsletters', 'manage_subscribers',
          'manage_consultations'
        ]))
        or (role = 'Associate CA' and permission_name = any(array[
          'manage_insights', 'manage_media'
        ]))
      )
  );
$$;

revoke all on function public.is_active_staff() from public;
revoke all on function public.has_permission(text) from public;
grant execute on function public.is_active_staff() to authenticated;
grant execute on function public.has_permission(text) to authenticated;

alter table public.staff_members enable row level security;
alter table public.consultations enable row level security;
alter table public.subscribers enable row level security;
alter table public.insights enable row level security;
alter table public.newsletters enable row level security;
alter table public.media enable row level security;
alter table public.app_settings enable row level security;

drop policy if exists "staff read own profile" on public.staff_members;
create policy "staff read own profile" on public.staff_members
for select to authenticated
using (auth_user_id = auth.uid() or public.has_permission('manage_staff_roles'));

drop policy if exists "managing partners manage staff" on public.staff_members;
create policy "managing partners manage staff" on public.staff_members
for all to authenticated
using (public.has_permission('manage_staff_roles'))
with check (public.has_permission('manage_staff_roles'));

drop policy if exists "public submit consultations" on public.consultations;
create policy "public submit consultations" on public.consultations
for insert to anon, authenticated
with check (status = 'New' and coalesce(notes, '') = '');

drop policy if exists "staff manage consultations" on public.consultations;
create policy "staff manage consultations" on public.consultations
for all to authenticated
using (public.has_permission('manage_consultations'))
with check (public.has_permission('manage_consultations'));

drop policy if exists "public subscribe" on public.subscribers;
create policy "public subscribe" on public.subscribers
for insert to anon, authenticated
with check (status = 'Active' and unsubscribed_at is null);

drop policy if exists "staff manage subscribers" on public.subscribers;
create policy "staff manage subscribers" on public.subscribers
for all to authenticated
using (public.has_permission('manage_subscribers'))
with check (public.has_permission('manage_subscribers'));

drop policy if exists "public read published insights" on public.insights;
create policy "public read published insights" on public.insights
for select to anon, authenticated
using (status = 'Published' and publish_at <= now());

drop policy if exists "staff manage insights" on public.insights;
create policy "staff manage insights" on public.insights
for all to authenticated
using (public.has_permission('manage_insights'))
with check (
  public.has_permission('manage_insights')
  and (status <> 'Published' or public.has_permission('publish_insights'))
);

drop policy if exists "staff manage newsletters" on public.newsletters;
create policy "staff manage newsletters" on public.newsletters
for all to authenticated
using (public.has_permission('manage_newsletters'))
with check (public.has_permission('manage_newsletters'));

drop policy if exists "staff manage media" on public.media;
create policy "staff manage media" on public.media
for all to authenticated
using (public.has_permission('manage_media'))
with check (public.has_permission('manage_media'));

drop policy if exists "authorized staff manage settings" on public.app_settings;
create policy "authorized staff manage settings" on public.app_settings
for all to authenticated
using (public.has_permission('manage_settings'))
with check (public.has_permission('manage_settings'));

-- Storage bucket creation is idempotent. Objects are publicly readable because
-- published insight images are public; only authorized staff may upload/change.
insert into storage.buckets (id, name, public)
values ('insight-images', 'insight-images', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "public read insight images" on storage.objects;
create policy "public read insight images" on storage.objects
for select to public using (bucket_id = 'insight-images');

drop policy if exists "staff upload insight images" on storage.objects;
create policy "staff upload insight images" on storage.objects
for insert to authenticated
with check (bucket_id = 'insight-images' and public.has_permission('manage_media'));

drop policy if exists "staff update insight images" on storage.objects;
create policy "staff update insight images" on storage.objects
for update to authenticated
using (bucket_id = 'insight-images' and public.has_permission('manage_media'))
with check (bucket_id = 'insight-images' and public.has_permission('manage_media'));

drop policy if exists "staff delete insight images" on storage.objects;
create policy "staff delete insight images" on storage.objects
for delete to authenticated
using (bucket_id = 'insight-images' and public.has_permission('manage_media'));
