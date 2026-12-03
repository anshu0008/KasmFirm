-- Follow-up, completion, and one private meeting document per ticket.

alter table public.consultations
  add column if not exists review_notes text,
  add column if not exists document_path text,
  add column if not exists document_name text,
  add column if not exists document_size bigint,
  add column if not exists document_type text;

-- The public form still may only create a plain Open ticket.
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
  and review_notes is null
  and follow_up_notes is null
  and completed_at is null
  and document_path is null
  and document_name is null
  and document_size is null
  and document_type is null
  and coalesce(notes, '') = ''
);

-- Id of the active staff row that belongs to the signed-in user.
create or replace function public.current_staff_id()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select id
  from public.staff_members
  where auth_user_id = auth.uid()
    and status = 'Active'
  limit 1;
$$;

revoke all on function public.current_staff_id() from public;
grant execute on function public.current_staff_id() to authenticated;

-- The assigned employee can read and work their own ticket even without the
-- firm-wide manage_consultations permission.
drop policy if exists "assignee reads own consultations" on public.consultations;
create policy "assignee reads own consultations" on public.consultations
for select to authenticated
using (assignee_staff_id is not null and assignee_staff_id = public.current_staff_id());

drop policy if exists "assignee updates own consultations" on public.consultations;
create policy "assignee updates own consultations" on public.consultations
for update to authenticated
using (assignee_staff_id is not null and assignee_staff_id = public.current_staff_id())
with check (assignee_staff_id is null or assignee_staff_id = public.current_staff_id());

-- Private bucket. Nothing here is publicly readable. Downloads use short-lived signed URLs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'consultation-documents',
  'consultation-documents',
  false,
  10485760,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/png',
    'image/jpeg'
  ]
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Objects live at <ticket id>/<file>. Access follows the ticket.
create or replace function public.can_use_consultation_document(object_name text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_permission('manage_consultations')
    or exists (
      select 1
      from public.consultations c
      where c.id = (string_to_array(object_name, '/'))[1]
        and c.assignee_staff_id is not null
        and c.assignee_staff_id = public.current_staff_id()
    );
$$;

revoke all on function public.can_use_consultation_document(text) from public;
grant execute on function public.can_use_consultation_document(text) to authenticated;

drop policy if exists "staff read consultation documents" on storage.objects;
create policy "staff read consultation documents" on storage.objects
for select to authenticated
using (bucket_id = 'consultation-documents' and public.can_use_consultation_document(name));

drop policy if exists "staff upload consultation documents" on storage.objects;
create policy "staff upload consultation documents" on storage.objects
for insert to authenticated
with check (bucket_id = 'consultation-documents' and public.can_use_consultation_document(name));

drop policy if exists "staff delete consultation documents" on storage.objects;
create policy "staff delete consultation documents" on storage.objects
for delete to authenticated
using (bucket_id = 'consultation-documents' and public.can_use_consultation_document(name));
