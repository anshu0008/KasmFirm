# Data & Services Layer Context (`src/services/`)

## Request Flow
`UI Component` → `TanStack Query hook (src/services/query/)` → `api facade (src/services/api/index.js)` → `Supabase adapter (src/services/supabase/)` or `Edge Function`.

## Key Files
- `src/services/api/index.js` — Single API facade (`api.insights`, `api.media`, `api.newsletters`, `api.subscribers`, `api.consultations`, `api.staff`, `api.settings`, `api.calendar`, `api.auth`).
  - **Fail-closed in production:** Outside explicit dev demo mode (`VITE_ENABLE_DEMO_MODE=true` in `import.meta.env.DEV`), missing Supabase config throws an error — **never** falls back silently to `localStorage`.
- `src/services/supabase/client.js` — Singleton Supabase client (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
- `src/services/supabase/supabaseService.js` — Direct PostgREST/Storage queries and Edge Function invocations.
- `src/services/query/queryKeys.js` — Centralized TanStack Query cache keys.
- `src/services/query/useInsights.js` — Public & admin insight queries (`useInsights`, `useInsight`).
- `src/services/query/useApiQueries.js` — Active hooks for consultations, assignees, media, newsletters, subscribers, staff, calendar, and mutations.
- `src/services/consultations/documents.js` & `ticketWorkflow.js` — File validation (`DOCUMENT_ACCEPT`, `validateDocument`) and completion field checks.
- `src/services/recaptcha.js` — reCAPTCHA v3 token helper (`VITE_RECAPTCHA_SITE_KEY`).
- `src/services/functionErrors.js` — Edge Function error message extractor.

## Rules
- Never put `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, or `GOOGLE_CALENDAR_CLIENT_SECRET` in `VITE_*` env vars or browser code.
- Always invalidate matching `queryKeys` in mutation `onSuccess` handlers.
