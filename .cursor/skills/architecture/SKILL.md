---
name: architecture
description: Coordinates KASM changes spanning frontend, backend, and database, including contracts, sequencing, parallel ownership, and context maintenance. Use for cross-layer features and foundation refactors.
---

# KASM Architecture

Read these before deciding boundaries:
- `../frontend/references/context.md`
- `../backend/references/context.md`
- `../database/references/context.md`
- `references/context.md`

1. Classify data as catalog content, demo fixture, domain constant, or production record.
2. Preserve the flow UI → query hooks → API facade → adapter/Edge Function → Supabase.
3. Split parallel work by ownership and avoid overlapping files without isolated worktrees.
4. Define API/schema contracts and acceptance checks before cross-layer implementation.
5. Keep secrets server-side, RLS authoritative, and production fail-closed.
6. Update each affected context file after verified architectural changes.
7. Run lint, tests, build, and focused browser/database checks.
