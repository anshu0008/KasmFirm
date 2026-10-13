# Backend context

## Runtime architecture
- Supabase Postgres + Auth + Storage + Edge Functions is the backend.
- `src/services/api/index.js` is the UI-facing facade and demo-mode router.
- `src/services/supabase/supabaseService.js` is the browser Supabase adapter.
- Resend is invoked only through Edge Functions.
- EmailJS remains an interim browser notification integration for consultation/contact.

## Security invariants
- Production must fail closed; demo mode requires `VITE_ENABLE_DEMO_MODE=true` in development.
- Never place service-role or Resend secrets in browser variables.
- RLS and Edge Function permission checks are authoritative.
- Do not persist TanStack Query caches or production PII to localStorage.

## Current contracts and gaps
- Newsletter broadcast/test and unsubscribe are Edge Functions.
- AuthContext and unsubscribe now use the API facade rather than direct adapters.
- `src/services/api/index.js` remains large and should be split by domain without changing its public contract.
- Admin settings still contains transport/config concerns and needs a dedicated facade.
- Consultation notification should eventually move from EmailJS to an Edge Function.
