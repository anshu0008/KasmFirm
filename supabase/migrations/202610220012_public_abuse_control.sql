-- Abuse control on the two public forms. Apply this AFTER the submit-consultation and
-- subscribe-newsletter functions are deployed: it closes the direct table inserts the website
-- used before, so the forms only work through those functions.

-- 1) Rate limit counters. One row per caller and form, reset when its window passes.
--    The caller key is a hash of the IP address, never the address itself.
create table if not exists public.rate_limit_hits (
  key text primary key,
  window_start timestamptz not null default now(),
  hits integer not null default 0
);

create index if not exists idx_rate_limit_hits_window on public.rate_limit_hits (window_start);

alter table public.rate_limit_hits enable row level security;
revoke all on public.rate_limit_hits from anon, authenticated;

-- Returns true while the caller is under the limit, false once it is over.
create or replace function public.rate_limit_hit(bucket text, max_hits integer, window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  current_hits integer;
begin
  -- Old counters are dead weight; clear them as we go.
  delete from public.rate_limit_hits where window_start < now() - interval '1 day';

  insert into public.rate_limit_hits as r (key, window_start, hits)
  values (bucket, now(), 1)
  on conflict (key) do update set
    window_start = case
      when r.window_start < now() - make_interval(secs => window_seconds) then now()
      else r.window_start
    end,
    hits = case
      when r.window_start < now() - make_interval(secs => window_seconds) then 1
      else r.hits + 1
    end
  returning hits into current_hits;

  return current_hits <= max_hits;
end;
$$;

revoke all on function public.rate_limit_hit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, integer, integer) to service_role;

-- 2) Close the direct public inserts. The functions write with the service role.
drop policy if exists "public submit consultations" on public.consultations;
drop policy if exists "public subscribe" on public.subscribers;

-- 3) The partner address was only ever for the browser to mail the partner. The server function
--    does that now, so the public lookup is removed. The address map itself stays server-side.
drop function if exists public.partner_notification_email(text);
revoke all on function public.partner_email_for_leader(text) from public, anon, authenticated;
grant execute on function public.partner_email_for_leader(text) to service_role;

notify pgrst, 'reload schema';
