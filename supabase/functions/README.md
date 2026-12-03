# Supabase Edge Functions

Deploy:

```sh
supabase functions deploy newsletter-broadcast
supabase functions deploy unsubscribe --no-verify-jwt
supabase functions deploy calendar-oauth-start
supabase functions deploy calendar-oauth-callback --no-verify-jwt
supabase functions deploy calendar-meet
supabase functions deploy daily-report --no-verify-jwt
supabase functions deploy newsletter-scheduler --no-verify-jwt
supabase functions deploy submit-consultation --no-verify-jwt
supabase functions deploy subscribe-newsletter --no-verify-jwt
supabase functions deploy staff-notice
```

`newsletter-broadcast` shares its sending code with `newsletter-scheduler` through `_shared/newsletter.ts`, so redeploy both whenever that file changes.

Set secrets:

```sh
supabase secrets set RESEND_API_KEY=re_xxx
supabase secrets set RESEND_FROM_EMAIL="KASM & Co. <enquiries@notifications.kasm.co.in>"
supabase secrets set PUBLIC_SITE_URL=https://kasm.co.in
supabase secrets set ALLOWED_ORIGIN=https://kasm.co.in
supabase secrets set GOOGLE_CALENDAR_CLIENT_ID=your-google-oauth-client-id
supabase secrets set GOOGLE_CALENDAR_CLIENT_SECRET=your-google-oauth-client-secret
supabase secrets set CRON_SECRET=a-long-random-string
supabase secrets set RECAPTCHA_SECRET=your-recaptcha-v3-secret-key
```

## Public forms: spam check and rate limit

`submit-consultation` and `subscribe-newsletter` replace the browser's direct database inserts. Both are public (`--no-verify-jwt`), both rate limit by hashed IP (5 enquiries and 10 signups an hour), and both score the visit with reCAPTCHA v3 when `RECAPTCHA_SECRET` is set. With no secret the score check is skipped, so set it before launch. The minimum score is 0.5; change it with `RECAPTCHA_MIN_SCORE`.

`staff-notice` sends the claim confirmation to the client and the rejection notice to the firm mailbox. It requires a signed-in staff member with `manage_consultations`.

`submit-consultation` saves the ticket, then emails the firm mailbox, the client, and the partner the client asked for through Resend. A mail that fails never removes the ticket. Until a domain is verified in Resend, only your own Resend account address can receive mail, so client and partner notices will report as not sent.

Order of rollout:

1. Deploy both functions and set the secrets.
2. Put the reCAPTCHA **site** key in the site's build as `VITE_RECAPTCHA_SITE_KEY`, and rebuild the site.
3. Run `supabase/migrations/202610220012_public_abuse_control.sql`. It removes the old direct inserts, so run it only after steps 1 and 2.

## Daily report scheduler

`daily-report` is deployed with `--no-verify-jwt` because the scheduler is not a signed-in user. It accepts either the `x-cron-secret` header (the scheduler) or a signed-in user with `manage_settings` (the "Send test report" button). It decides whether today's report is due, so the scheduler only has to call it every 15 minutes.

Run this once in the Supabase SQL editor after the function is deployed. Replace `YOUR_CRON_SECRET` with the same value you set as `CRON_SECRET`. It is not a migration because it contains the secret.

```sql
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule(
  'kasm-daily-report',
  '*/15 * * * *',
  $$
  select net.http_post(
    url := 'https://gkvcpyvzqzqoxomirysp.supabase.co/functions/v1/daily-report',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', 'YOUR_CRON_SECRET'),
    body := '{}'::jsonb
  );
  $$
);
```

To stop the job: `select cron.unschedule('kasm-daily-report');`

## Newsletter scheduler

`newsletter-scheduler` sends every newsletter whose status is Scheduled and whose time has passed, records Sent or Failed, and moves weekly and monthly letters to their next date. It uses the same `CRON_SECRET`. Run this once, with the same secret value as above:

```sql
select cron.schedule(
  'kasm-newsletter-scheduler',
  '*/15 * * * *',
  $$
  select net.http_post(
    url := 'https://gkvcpyvzqzqoxomirysp.supabase.co/functions/v1/newsletter-scheduler',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', 'YOUR_CRON_SECRET'),
    body := '{}'::jsonb
  );
  $$
);
```

To stop it: `select cron.unschedule('kasm-newsletter-scheduler');`

Limits to know about:

- A letter with an uploaded file is sent one email at a time (Resend's batch call cannot carry attachments), about two a second. That is roughly 250 subscribers inside one function run. Letters without a file go in batches of 100 and are much faster.
- Resend test mode (no verified domain) only delivers to the Resend account owner, so a real send to subscribers needs a verified domain.

`SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are supplied by the Supabase runtime. Broadcast and test functions require a valid user JWT and verify server-side permissions. Unsubscribe is public but requires the subscriber's unguessable UUID token.

For local development, use `supabase functions serve` with a local secrets file that is excluded from git.
