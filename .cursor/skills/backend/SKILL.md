---
name: backend
description: Implements and reviews KASM API facades, Supabase adapters, authentication, integrations, and Edge Functions. Use for src/services, src/context/AuthContext.jsx, and supabase/functions.
---

# KASM Backend

Read `references/context.md` before editing.

1. Keep `src/services/api` as the UI-facing domain boundary.
2. Keep Supabase query/mapping details in the Supabase adapter.
3. Use Edge Functions for service-role access, secrets, bulk email, and public token workflows.
4. Production fails closed; demo fallbacks require explicit development demo mode.
5. Never expose service-role or Resend secrets through `VITE_` variables.
6. RLS is authoritative; client permissions only control UX.
7. Add contract/error-path tests and run focused lint/tests.

Update `references/context.md` when service contracts or known gaps change.
