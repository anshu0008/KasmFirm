# Supabase Backend & Email Context (`supabase/`)

## Architecture
- **Database:** PostgreSQL with Row Level Security (RLS) as the sole authorization boundary.
- **Email:** All transactional & broadcast emails go through **Resend** inside Supabase Edge Functions (`RESEND_API_KEY` stored in Supabase secrets). EmailJS is deprecated/removed.
- **CORS (`supabase/functions/_shared/http.ts`):** Defaults to `https://kasm.co.in` (no `*` fallback). Localhost origins are opt-in via `ALLOW_LOCALHOST_CORS=true`.

## Migrations (`supabase/migrations/`)
Apply in chronological order (`202610210001` → `202610220016`), **except** `202610220012_public_abuse_control.sql` must be applied **last** (after `submit-consultation` and `subscribe-newsletter` Edge Functions are deployed and `VITE_RECAPTCHA_SITE_KEY` is live).
- Core tables: `staff_members`, `insights`, `media_assets`, `newsletters`, `subscribers`, `consultations`, `calendar_connections`, `audit_log`, `portal_settings`.
- Auth gate: `hook_before_user_created()` blocks new Google signups unless the email exists as an `Active` row in `staff_members`. Enable in Supabase Dashboard → Authentication → Hooks → Before User Created.

## Edge Functions (`supabase/functions/`)
- **Public (`--no-verify-jwt`):**
  - `submit-consultation` — Verifies reCAPTCHA v3, IP-hash rate limit, inserts ticket, emails client & requested partner via Resend.
  - `subscribe-newsletter` — Verifies reCAPTCHA v3, IP-hash rate limit, inserts/reactivates subscriber.
  - `unsubscribe` — Token-verified one-click newsletter unsubscribe.
  - `calendar-oauth-callback` — Handles Google OAuth redirect and stores refresh token.
- **Staff JWT required:**
  - `newsletter-broadcast` — Sends campaign via Resend (requires `broadcast_newsletters`).
  - `staff-notice` — Sends claim/rejection/notification emails via Resend (requires `manage_consultations`).
  - `calendar-oauth-start` & `calendar-meet` — Initiates Google Calendar OAuth and creates Google Meet invites.
- **Scheduled (`pg_cron` + `CRON_SECRET`):**
  - `daily-report` — Sends daily ticket summary email.
  - `newsletter-scheduler` — Dispatches due scheduled newsletters.

## Required Supabase Secrets
`RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `PUBLIC_SITE_URL`, `ALLOWED_ORIGIN`, `RECAPTCHA_SECRET`, `CRON_SECRET`, `GOOGLE_CALENDAR_CLIENT_ID`, `GOOGLE_CALENDAR_CLIENT_SECRET`.
See `supabase/functions/README.md` for deploy commands and `pg_cron` SQL.
