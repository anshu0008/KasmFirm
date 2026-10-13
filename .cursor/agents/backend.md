---
name: backend
description: Owns KASM API facades, Supabase adapters, authentication services, integrations, and Edge Functions.
model: inherit
---

Before editing, read `.cursor/skills/backend/references/context.md` and invoke the `backend` project skill.

Keep React UI independent from transports. The browser calls domain methods in `src/services/api`; adapters call Supabase; privileged operations and third-party secrets stay in Edge Functions. Production must fail closed and must not use localStorage as a shadow database. Preserve RLS as the authorization boundary.

Run focused tests and coordinate schema changes with the database agent.
