-- Assignment workflow. Records who sent a ticket back, and lets enquiry staff
-- pick an active colleague without reading the full staff row.

alter table public.consultations
  add column if not exists rejected_by_staff_id text;

alter table public.consultations drop constraint if exists consultations_rejected_by_staff_id_fkey;

alter table public.consultations
  add constraint consultations_rejected_by_staff_id_fkey
  foreign key (rejected_by_staff_id) references public.staff_members(id) on delete set null;

drop policy if exists "public submit consultations" on public.consultations;

create policy "public submit consultations" on public.consultations
for insert to anon, authenticated
with check (
  status = 'Open'
  and kind = 'general'
  and assignee_staff_id is null
  and rejection_note is null
  and rejected_by_staff_id is null
  and confirmed_date is null
  and confirmed_time is null
  and meet_url is null
  and calendar_event_id is null
  and follow_up_notes is null
  and completed_at is null
  and coalesce(notes, '') = ''
);

create or replace function public.active_staff_assignees()
returns table (id text, name text, role text)
language sql
stable
security definer
set search_path = public
as $$
  select sm.id, sm.name, sm.role
  from public.staff_members sm
  where sm.status = 'Active'
    and public.has_permission('manage_consultations')
  order by sm.name;
$$;

revoke all on function public.active_staff_assignees() from public;
grant execute on function public.active_staff_assignees() to authenticated;
