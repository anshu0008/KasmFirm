-- Newsletter schedule (once, weekly, monthly) and an optional uploaded letter file.
-- scheduled_at stays the single "next send" moment. The scheduler sends every letter whose
-- status is Scheduled and whose scheduled_at has passed, then moves recurring letters forward.

-- Safety net: an older copy of the table may be missing columns the foundation migration defines.
-- The foundation migration used "create table if not exists", so a table that already existed
-- with an older shape kept that shape. These lines bring every column up to date.
alter table public.newsletters
  add column if not exists title text,
  add column if not exists subject text not null default '',
  add column if not exists preview_text text,
  add column if not exists content_html text,
  add column if not exists content_text text not null default '',
  add column if not exists status text not null default 'Draft',
  add column if not exists scheduled_at timestamptz,
  add column if not exists created_by uuid references auth.users(id),
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

-- The subscribers table can also be an older shape. Sending needs status and the unsubscribe
-- token to build each unsubscribe link, so make sure both exist (existing rows get a token).
alter table public.subscribers
  add column if not exists status text not null default 'Active',
  add column if not exists unsubscribe_token uuid not null default gen_random_uuid();

-- An older table can also limit status to Draft, Scheduled and Sent. Sending and Failed are
-- needed while a send runs and when it fails, so the check is replaced with the full list.
alter table public.newsletters drop constraint if exists newsletters_status_check;
alter table public.newsletters
  add constraint newsletters_status_check
  check (status in ('Draft', 'Scheduled', 'Sending', 'Sent', 'Failed'));

-- An older table may also require columns the app leaves empty (content_html is one). Only the
-- columns the app always fills in stay required; every other required column without a default
-- is made optional so a save cannot fail on it.
do $$
declare
  col record;
begin
  for col in
    select column_name
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'newsletters'
      and is_nullable = 'NO'
      and column_default is null
      and column_name not in ('id', 'subject', 'content_text', 'status')
  loop
    execute format('alter table public.newsletters alter column %I drop not null', col.column_name);
  end loop;
end $$;

alter table public.newsletters
  add column if not exists audience text not null default 'All Active Subscribers',
  add column if not exists sent_at timestamptz,
  add column if not exists recipient_count integer not null default 0,
  add column if not exists provider_batch_id text,
  add column if not exists error_message text,
  add column if not exists tags text[] not null default '{}';

alter table public.newsletters
  add column if not exists cadence text
    check (cadence is null or cadence in ('once', 'weekly', 'monthly')),
  add column if not exists send_weekday smallint
    check (send_weekday is null or send_weekday between 0 and 6),
  add column if not exists send_day smallint
    check (send_day is null or send_day between 1 and 28),
  add column if not exists send_time text
    check (send_time is null or send_time ~ '^[0-2][0-9]:[0-5][0-9]$'),
  add column if not exists attachment_path text,
  add column if not exists attachment_name text,
  add column if not exists attachment_size bigint,
  add column if not exists attachment_type text;

create index if not exists idx_newsletters_due
  on public.newsletters (scheduled_at)
  where status = 'Scheduled';

-- Scheduling is a broadcast, so it needs the broadcast permission. Without this a person with
-- only manage_newsletters could schedule a send and get around the broadcast permission.
-- The scheduler and the SQL editor have no signed-in user, so they are not blocked.
create or replace function public.guard_newsletter_schedule()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or new.status <> 'Scheduled' then
    return new;
  end if;

  if tg_op = 'INSERT'
     or old.status is distinct from new.status
     or old.scheduled_at is distinct from new.scheduled_at
     or old.cadence is distinct from new.cadence
     or old.send_weekday is distinct from new.send_weekday
     or old.send_day is distinct from new.send_day
     or old.send_time is distinct from new.send_time then
    if not public.has_permission('broadcast_newsletters') then
      raise exception 'Scheduling a newsletter needs the broadcast permission.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists guard_newsletter_schedule on public.newsletters;
create trigger guard_newsletter_schedule
before insert or update on public.newsletters
for each row execute function public.guard_newsletter_schedule();

-- Private bucket for an uploaded letter (PDF or Word). The send function reads it with the
-- service role and attaches it. Staff reach it only with a short-lived signed link.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'newsletter-files',
  'newsletter-files',
  false,
  5242880,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "staff read newsletter files" on storage.objects;
create policy "staff read newsletter files" on storage.objects
for select to authenticated
using (bucket_id = 'newsletter-files' and public.has_permission('manage_newsletters'));

drop policy if exists "staff upload newsletter files" on storage.objects;
create policy "staff upload newsletter files" on storage.objects
for insert to authenticated
with check (bucket_id = 'newsletter-files' and public.has_permission('manage_newsletters'));

drop policy if exists "staff delete newsletter files" on storage.objects;
create policy "staff delete newsletter files" on storage.objects
for delete to authenticated
using (bucket_id = 'newsletter-files' and public.has_permission('manage_newsletters'));

-- Make the API see the new columns straight away.
notify pgrst, 'reload schema';
