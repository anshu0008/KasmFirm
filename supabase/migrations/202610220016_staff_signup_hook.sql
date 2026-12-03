-- Refuse a brand-new login unless that email is already an Active staff row.
-- This runs only when the login is first created. Later sign-ins are still
-- checked by the portal and by row level security.
-- After this file is applied, turn the hook on in the dashboard:
-- Authentication, Hooks, Before user created, Postgres, public.hook_before_user_created.
-- Leave "Allow new users to sign up" on. The staff list is the gate.

create or replace function public.hook_before_user_created(event jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  signup_email text := lower(btrim(coalesce(event->'user'->>'email', '')));
begin
  if signup_email <> '' and exists (
    select 1
    from public.staff_members
    where lower(btrim(email)) = signup_email
      and status = 'Active'
  ) then
    return '{}'::jsonb;
  end if;

  return jsonb_build_object(
    'error', jsonb_build_object(
      'http_code', 403,
      'message', 'This sign-in is not on the active staff list.'
    )
  );
end;
$$;

revoke all on function public.hook_before_user_created(jsonb) from public;
grant execute on function public.hook_before_user_created(jsonb) to supabase_auth_admin;
revoke execute on function public.hook_before_user_created(jsonb) from anon, authenticated;
