-- System Support owns configuration. Business roles no longer receive those permissions.
-- Apply after 202610120001_foundation.sql. Do not edit the foundation file.

alter table public.staff_members drop constraint if exists staff_members_role_check;
alter table public.staff_members
  add constraint staff_members_role_check
  check (role in ('Managing Partner', 'Senior Partner', 'Associate CA', 'System Support'));

create index if not exists idx_staff_email on public.staff_members (email);

create or replace function public.has_permission(permission_name text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.staff_members
    where auth_user_id = auth.uid()
      and status = 'Active'
      and (
        (
          role = 'System Support'
          and permission_name = any(array['manage_settings', 'manage_staff_roles'])
        )
        or (
          permission_name <> all(array['manage_settings', 'manage_staff_roles'])
          and (
            role = 'Managing Partner'
            or permission_name = any(permissions)
            or (role = 'Senior Partner' and permission_name = any(array[
              'view_dashboard', 'manage_insights', 'publish_insights', 'manage_media',
              'manage_newsletters', 'broadcast_newsletters', 'manage_subscribers',
              'manage_consultations'
            ]))
            or (role = 'Associate CA' and permission_name = any(array[
              'manage_insights', 'manage_media'
            ]))
          )
        )
      )
  );
$$;

revoke all on function public.has_permission(text) from public;
grant execute on function public.has_permission(text) to authenticated;

-- First sign-in attaches this login to the staff row that already has the same email.
-- It changes only auth_user_id, and only when that column is still empty.
create or replace function public.link_my_staff_profile()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  linked public.staff_members;
begin
  if auth.uid() is null or caller_email = '' then
    return null;
  end if;

  update public.staff_members
  set auth_user_id = auth.uid(),
      updated_at = now()
  where email = caller_email
    and status = 'Active'
    and (auth_user_id is null or auth_user_id = auth.uid())
  returning * into linked;

  if linked.id is null then
    return null;
  end if;

  return jsonb_build_object(
    'id', linked.id,
    'auth_user_id', linked.auth_user_id,
    'email', linked.email,
    'name', linked.name,
    'role', linked.role,
    'permissions', linked.permissions,
    'avatar_url', linked.avatar_url,
    'status', linked.status,
    'created_at', linked.created_at
  );
end;
$$;

revoke all on function public.link_my_staff_profile() from public;
grant execute on function public.link_my_staff_profile() to authenticated;
