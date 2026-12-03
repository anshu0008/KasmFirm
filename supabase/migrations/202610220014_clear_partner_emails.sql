-- Public partner addresses are unset until each official address is known.
-- Sign-in stays on the personal Google account. The only known pair is
-- system-support@kasm.co.in, which forwards to anshuagrawal1901302@gmail.com.
-- That pair is not a team-page leader, so it is not returned here.

create or replace function public.partner_email_for_leader(leader text)
returns text
language sql
immutable
as $$
  select null::text;
$$;
