---
name: database
description: Implements and reviews KASM Supabase migrations, RLS, indexes, seed strategy, and schema-to-application contracts. Use for supabase/migrations and database mapping changes.
---

# KASM Database

Read `references/context.md` before editing.

1. Add timestamped migrations; never edit a migration already applied remotely.
2. Enable RLS and define explicit policies for every new table.
3. Keep statuses, nullability, JSON shapes, and mappers aligned with domain contracts.
4. Add indexes for actual filter/order paths and paginate unbounded lists.
5. Use synthetic, non-PII seeds and keep demo browser data separate from SQL seeds.
6. Test anonymous, staff, privileged, and denied RLS paths.
7. Document deploy, rollback, and generated-type steps.

Update `references/context.md` when schema or known gaps change.
