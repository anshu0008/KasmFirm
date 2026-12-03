-- Daily report: a record of every ticket status change, plus the report settings.

create table if not exists public.consultation_events (
  id bigint generated always as identity primary key,
  consultation_id text not null,
  from_status text,
  to_status text not null,
  staff_id text references public.staff_members(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_consultation_events_created
  on public.consultation_events (created_at desc);

-- Only the service role (the report function) reads this. No client policies on purpose.
alter table public.consultation_events enable row level security;

-- Who did it: the signed-in employee, else the ticket's assignee (public submit has neither).
create or replace function public.log_consultation_event()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.consultation_events (consultation_id, from_status, to_status, staff_id)
    values (new.id, null, new.status, coalesce(public.current_staff_id(), new.assignee_staff_id));
  elsif new.status is distinct from old.status then
    insert into public.consultation_events (consultation_id, from_status, to_status, staff_id)
    values (new.id, old.status, new.status, coalesce(public.current_staff_id(), new.assignee_staff_id));
  end if;
  return null;
end;
$$;

drop trigger if exists log_consultation_event on public.consultations;
create trigger log_consultation_event
after insert or update on public.consultations
for each row execute function public.log_consultation_event();

-- Settings are edited by System Support through the existing app_settings policy.
-- time is Asia/Kolkata. The scheduler checks every 15 minutes.
insert into public.app_settings (key, value)
values ('daily_report', '{"enabled": true, "time": "18:00"}'::jsonb)
on conflict (key) do nothing;
