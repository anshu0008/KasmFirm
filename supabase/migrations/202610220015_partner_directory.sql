-- Public partners are Nitin Agrawal and Sunny Maskara.
-- The function returns the Google sign-in address so the ticket can be assigned.
-- The firm address on the website is the one clients see; Google forwards that mail.

create or replace function public.partner_email_for_leader(leader text)
returns text
language sql
immutable
as $$
  select case leader
    when 'leader_nitin_agrawal' then 'canitin.skyauto@gmail.com'
    when 'leader_sunny_maskara' then 'sunnymaskara@gmail.com'
    else null
  end;
$$;

insert into public.staff_members (id, email, name, role, status)
values
  ('staff_nitin_agrawal', 'canitin.skyauto@gmail.com', 'Nitin Agrawal', 'Managing Partner', 'Active'),
  ('staff_sunny_maskara', 'sunnymaskara@gmail.com', 'Sunny Maskara', 'Managing Partner', 'Active')
on conflict (email) do nothing;
