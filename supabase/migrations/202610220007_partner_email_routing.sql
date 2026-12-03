-- Team-page consultations are routed by a fixed partner email, not by a staff-table link.
-- To change who a partner's requests go to, edit partner_email_for_leader() in a new migration.

drop index if exists public.staff_members_leader_id_key;
alter table public.staff_members drop column if exists leader_id;

create or replace function public.partner_email_for_leader(leader text)
returns text
language sql
immutable
as $$
  select case leader
    when 'leader_nainit_savla' then 'anshuagrawal1901302@gmail.com'
    when 'leader_rajesh_k'     then 'anshuagrawal437@gmail.com'
    when 'leader_megha_d'      then 'agrawalsantu06@gmail.com'
    else null
  end;
$$;

revoke all on function public.partner_email_for_leader(text) from public;

-- Same trigger as before, but the partner is found by email on an active staff row.
-- No active staff row with that email leaves the ticket Open.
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
    where lower(email) = public.partner_email_for_leader(new.requested_leader_id)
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
