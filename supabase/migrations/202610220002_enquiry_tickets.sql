-- Enquiry tickets. Extends consultations for later assignment, claim, and follow-up.
-- Existing rows move onto the new status words before the check is replaced.
-- New and In Progress become Open because no assignee is stored yet.
-- Contacted becomes Pending because the firm had already reached the client.

alter table public.consultations
  add column if not exists kind text,
  add column if not exists assignee_staff_id text,
  add column if not exists rejection_note text,
  add column if not exists confirmed_date date,
  add column if not exists confirmed_time text,
  add column if not exists meet_url text,
  add column if not exists calendar_event_id text,
  add column if not exists follow_up_notes text,
  add column if not exists completed_at timestamptz;

alter table public.consultations drop constraint if exists consultations_status_check;

update public.consultations
set status = case status
  when 'New' then 'Open'
  when 'In Progress' then 'Open'
  when 'Contacted' then 'Pending'
  else status
end
where status in ('New', 'In Progress', 'Contacted');

alter table public.consultations
  alter column status set default 'Open';

alter table public.consultations
  add constraint consultations_status_check
  check (status in ('Open', 'Assigned', 'Pending', 'Completed', 'Archived'));

update public.consultations
set kind = 'general'
where kind is null;

alter table public.consultations
  alter column kind set default 'general';

alter table public.consultations
  alter column kind set not null;

alter table public.consultations drop constraint if exists consultations_kind_check;

alter table public.consultations
  add constraint consultations_kind_check
  check (kind in ('general', 'personal'));

alter table public.consultations drop constraint if exists consultations_assignee_staff_id_fkey;

alter table public.consultations
  add constraint consultations_assignee_staff_id_fkey
  foreign key (assignee_staff_id) references public.staff_members(id) on delete set null;

create index if not exists idx_consultations_assignee
  on public.consultations(assignee_staff_id)
  where assignee_staff_id is not null;

drop policy if exists "public submit consultations" on public.consultations;

create policy "public submit consultations" on public.consultations
for insert to anon, authenticated
with check (
  status = 'Open'
  and kind = 'general'
  and assignee_staff_id is null
  and rejection_note is null
  and confirmed_date is null
  and confirmed_time is null
  and meet_url is null
  and calendar_event_id is null
  and follow_up_notes is null
  and completed_at is null
  and coalesce(notes, '') = ''
);

-- The public form needs the firm mailbox for EmailJS. This returns that one address
-- and nothing else from app_settings. System Support still edits the row itself.
create or replace function public.firm_notification_email()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select nullif(value->>'email', '')
  from public.app_settings
  where key = 'notification_email';
$$;

revoke all on function public.firm_notification_email() from public;
grant execute on function public.firm_notification_email() to anon, authenticated;
