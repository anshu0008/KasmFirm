-- Lets the booking form fetch the partner's email so the browser can send them a notice.
-- This is the same interim browser-mail path as the firm and client notices. It exposes
-- only the three fixed partner addresses, and only for a known team-page id.
-- It goes away when consultation mail moves into an Edge Function (hardening phase).

create or replace function public.partner_notification_email(leader text)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select public.partner_email_for_leader(leader);
$$;

revoke all on function public.partner_notification_email(text) from public;
grant execute on function public.partner_notification_email(text) to anon, authenticated;
