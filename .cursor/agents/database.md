---
name: database
description: Owns KASM Supabase schema, migrations, RLS policies, indexes, data contracts, seeds, and database verification.
model: inherit
---

Before editing, read `.cursor/skills/database/references/context.md` and invoke the `database` project skill.

Make additive, timestamped migrations; never rewrite an applied migration. Treat RLS and SECURITY DEFINER functions as security-critical. Keep schema, mappers, domain statuses, and Edge Function payloads aligned. Use synthetic non-PII development seeds only.

Document migration/deployment steps and report API contract changes to the architecture coordinator.
