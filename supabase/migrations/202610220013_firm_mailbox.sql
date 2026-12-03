-- Firm notices go to the Workspace inbox. The sender is a Resend secret, not this address.
insert into public.app_settings (key, value)
values ('notification_email', jsonb_build_object('email', 'audit@kasm.co.in'))
on conflict (key) do update
set value = excluded.value,
    updated_at = now();
