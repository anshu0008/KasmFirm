-- Private audit log: who assigned, claimed, rejected or completed a ticket, who changed staff
-- access, and every newsletter send. Rows are written by database triggers and by the send
-- functions. Nobody can read or change them through the app: RLS is on and there are no
-- policies, so only the service role and the SQL editor can see them.
-- Personal details of clients are not copied here. A row names the action, the record id, and
-- the staff member who did it.

create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  actor_staff_id text,
  actor_email text,
  action text not null,
  entity text not null,
  entity_id text,
  detail jsonb not null default '{}'::jsonb
);

create index if not exists idx_audit_log_created on public.audit_log (created_at desc);
create index if not exists idx_audit_log_entity on public.audit_log (entity, entity_id);

alter table public.audit_log enable row level security;
revoke all on public.audit_log from anon, authenticated;

-- Writes one row. The actor is the signed-in employee. When nobody is signed in (the clock, an
-- Edge Function using the service role, the SQL editor) the actor columns stay empty, which
-- reads as "system".
create or replace function public.write_audit(
  action_name text,
  entity_name text,
  record_id text,
  detail_json jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  actor_id text;
  actor_mail text;
begin
  select id, email into actor_id, actor_mail
  from public.staff_members
  where auth_user_id = auth.uid()
  limit 1;

  insert into public.audit_log (actor_staff_id, actor_email, action, entity, entity_id, detail)
  values (actor_id, actor_mail, action_name, entity_name, record_id, coalesce(detail_json, '{}'::jsonb));
end;
$$;

revoke all on function public.write_audit(text, text, text, jsonb) from public, anon, authenticated;

-- Tickets: assign, claim, reject, complete, archive, delete.
create or replace function public.audit_consultation_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  action_name text;
begin
  if tg_op = 'DELETE' then
    perform public.write_audit('consultation.deleted', 'consultation', old.id, jsonb_build_object('status', old.status));
    return old;
  end if;

  if new.status is not distinct from old.status
     and new.assignee_staff_id is not distinct from old.assignee_staff_id then
    return new;
  end if;

  action_name := case
    when new.status = 'Assigned' then 'consultation.assigned'
    when new.status = 'Pending' then 'consultation.claimed'
    when new.status = 'Completed' then 'consultation.completed'
    when new.status = 'Archived' then 'consultation.archived'
    when new.status = 'Open' and old.status in ('Assigned', 'Pending') then 'consultation.rejected'
    else 'consultation.updated'
  end;

  perform public.write_audit(
    action_name,
    'consultation',
    new.id,
    jsonb_build_object(
      'from', old.status,
      'to', new.status,
      'assignee_staff_id', new.assignee_staff_id,
      'previous_assignee_staff_id', old.assignee_staff_id
    )
  );
  return new;
end;
$$;

drop trigger if exists audit_consultation_change on public.consultations;
create trigger audit_consultation_change
after update or delete on public.consultations
for each row execute function public.audit_consultation_change();

-- Staff: added, role changed, made inactive or active, removed.
create or replace function public.audit_staff_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    perform public.write_audit('staff.added', 'staff', new.id,
      jsonb_build_object('email', new.email, 'role', new.role));
    return new;
  end if;

  if tg_op = 'DELETE' then
    perform public.write_audit('staff.removed', 'staff', old.id,
      jsonb_build_object('email', old.email, 'role', old.role));
    return old;
  end if;

  if new.role is distinct from old.role then
    perform public.write_audit('staff.role_changed', 'staff', new.id,
      jsonb_build_object('email', new.email, 'from', old.role, 'to', new.role));
  end if;
  if new.status is distinct from old.status then
    perform public.write_audit('staff.status_changed', 'staff', new.id,
      jsonb_build_object('email', new.email, 'from', old.status, 'to', new.status));
  end if;
  return new;
end;
$$;

drop trigger if exists audit_staff_change on public.staff_members;
create trigger audit_staff_change
after insert or update or delete on public.staff_members
for each row execute function public.audit_staff_change();

-- Newsletters: a person scheduling or changing a schedule. The sends themselves are written by
-- the send functions, which know whether it was a person pressing Dispatch Now or the clock.
create or replace function public.audit_newsletter_schedule()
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
     or old.cadence is distinct from new.cadence then
    perform public.write_audit('newsletter.scheduled', 'newsletter', new.id,
      jsonb_build_object('scheduled_at', new.scheduled_at, 'cadence', new.cadence));
  end if;
  return new;
end;
$$;

drop trigger if exists audit_newsletter_schedule on public.newsletters;
create trigger audit_newsletter_schedule
after insert or update on public.newsletters
for each row execute function public.audit_newsletter_schedule();

notify pgrst, 'reload schema';
