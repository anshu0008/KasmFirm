-- System Support can open every module. Managing Partners can add and manage staff.
-- Run this after 202610210001_system_support.sql.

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
        role = 'System Support'
        or (
          role = 'Managing Partner'
          and permission_name <> 'manage_settings'
        )
        or (
          permission_name <> all(array['manage_settings', 'manage_staff_roles'])
          and (
            permission_name = any(permissions)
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
