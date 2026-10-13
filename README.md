# KASM & Co. Portal

Public website and internal publishing/operations portal for KASM & Co. Chartered Accountants.

## Current status

The public experience and admin workflows are implemented. Production deployment requires the Supabase migration, Google OAuth, Edge Function secrets, and an authorized staff record. Local storage is a demo/development fallback only and must not be used for production client or subscriber data.

## Stack

- React 19, Vite 6, React Router 7
- Tailwind CSS 4 and Material UI
- Supabase Auth, PostgreSQL, Row Level Security, Storage, and Edge Functions
- EmailJS for consultation notifications
- Resend through authenticated Supabase Edge Functions for newsletters

## Local setup

1. Install Node.js 22 or newer.
2. Copy `.env.example` to `.env.local`.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Run the migration in `supabase/migrations`.
5. Configure Google OAuth in Supabase and add the local/admin callback URLs.
6. Add the signed-in user to `public.staff_members`.
7. Set Edge Function secrets documented in `supabase/functions/README.md`.

```sh
npm ci
npm run dev
```

The development server runs at `http://localhost:3000`.

## Scripts

```sh
npm run dev
npm run lint
npm run test
npm run build
npm run clean
```

## Security model

- Public visitors may read published insights and submit consultations/subscriptions.
- Admin access requires a valid Supabase session and an active `staff_members` record.
- Roles and privileged actions are enforced by PostgreSQL RLS and Edge Functions; UI guards are convenience controls only.
- Resend secrets never use a `VITE_` variable and never enter the browser bundle.
- Production admin and PII operations fail closed when Supabase is unavailable.

Do not commit `.env.local`, service-role keys, Resend keys, or EmailJS private credentials. Rotate any Resend key that has previously been included in a browser build.

## Repository guide

- `PROJECT_CONTEXT.md` — authoritative product, architecture, data, security, and roadmap context
- `src/services/api` — application data facade and explicit demo fallback behavior
- `src/services/supabase` — browser client and row/model adapters
- `supabase/migrations` — versioned schema and RLS
- `supabase/functions` — trusted newsletter operations
- `src/pages/public` — public site
- `src/pages/admin` — authenticated operations portal

## Release gate

A release is acceptable only when lint, tests, and build pass, RLS has been applied, OAuth allow/deny has been tested, and newsletter sending is verified through the Edge Function. See `PROJECT_CONTEXT.md` for the full validation checklist and known limitations.
