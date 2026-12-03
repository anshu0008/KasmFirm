-- Team-page consultations: a client picks a partner and the ticket is raised
-- already assigned to that partner's staff login.

alter table public.staff_members
  add column if not exists leader_id text;

create unique index if not exists staff_members_leader_id_key
  on public.staff_members (leader_id)
  where leader_id is not null;

alter table public.consultations
  add column if not exists requested_leader_id text;

-- The browser only says which team-page profile was chosen. This trigger decides
-- the status and assignee, so a crafted request cannot assign a ticket to anyone else.
-- If the partner has no active staff login, the ticket stays Open.
create or replace function public.route_new_consultation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_staff text;
begin
  new.requested_leader_id := nullif(btrim(coalesce(new.requested_leader_id, '')), '');
  new.assignee_staff_id := null;
  new.status := 'Open';
  new.kind := 'general';

  if new.requested_leader_id is not null then
    new.kind := 'personal';

    select id into target_staff
    from public.staff_members
    where leader_id = new.requested_leader_id
      and status = 'Active'
    limit 1;

    if target_staff is not null then
      new.status := 'Assigned';
      new.assignee_staff_id := target_staff;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists route_new_consultation on public.consultations;
create trigger route_new_consultation
before insert on public.consultations
for each row execute function public.route_new_consultation();

-- Row-level security is checked after the trigger, so the policy describes the two
-- shapes the trigger can produce.
drop policy if exists "public submit consultations" on public.consultations;

create policy "public submit consultations" on public.consultations
for insert to anon, authenticated
with check (
  (
    (status = 'Open' and assignee_staff_id is null and kind = 'general' and requested_leader_id is null)
    or (status = 'Open' and assignee_staff_id is null and kind = 'personal' and requested_leader_id is not null)
    or (status = 'Assigned' and assignee_staff_id is not null and kind = 'personal' and requested_leader_id is not null)
  )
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
