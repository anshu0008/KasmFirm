-- Each employee connects their own Google Calendar. The refresh token never
-- leaves the service-role path. Authenticated clients only see connection status.

create table if not exists public.staff_calendar_connections (
  staff_id text primary key references public.staff_members(id) on delete cascade,
  google_email text not null,
  refresh_token text not null,
  connected_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.staff_calendar_oauth_states (
  state text primary key,
  staff_id text not null references public.staff_members(id) on delete cascade,
  expires_at timestamptz not null
);

alter table public.staff_calendar_connections enable row level security;
alter table public.staff_calendar_oauth_states enable row level security;

create or replace function public.my_calendar_status()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  sid text;
  connected_email text;
  connected_at timestamptz;
begin
  select id into sid
  from public.staff_members
  where auth_user_id = auth.uid()
    and status = 'Active'
  limit 1;

  if sid is null then
    return jsonb_build_object('connected', false);
  end if;

  select google_email, staff_calendar_connections.connected_at
    into connected_email, connected_at
  from public.staff_calendar_connections
  where staff_id = sid;

  if connected_email is null then
    return jsonb_build_object('connected', false);
  end if;

  return jsonb_build_object(
    'connected', true,
    'googleEmail', connected_email,
    'connectedAt', connected_at
  );
end;
$$;

create or replace function public.disconnect_my_calendar()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  sid text;
begin
  select id into sid
  from public.staff_members
  where auth_user_id = auth.uid()
    and status = 'Active'
  limit 1;

  if sid is null then
    return jsonb_build_object('connected', false);
  end if;

  delete from public.staff_calendar_connections where staff_id = sid;
  delete from public.staff_calendar_oauth_states where staff_id = sid;
  return jsonb_build_object('connected', false);
end;
$$;

revoke all on function public.my_calendar_status() from public;
revoke all on function public.disconnect_my_calendar() from public;
grant execute on function public.my_calendar_status() to authenticated;
grant execute on function public.disconnect_my_calendar() to authenticated;
