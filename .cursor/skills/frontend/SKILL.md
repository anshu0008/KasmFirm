---
name: frontend
description: Implements and reviews KASM React UI, React Query state, reusable components, accessibility, and responsive behavior. Use for files under src/pages, src/components, src/context, src/theme, and src/services/query.
---

# KASM Frontend

Read `references/context.md` before editing.

1. Keep server state in TanStack Query; keep temporary form/view state local.
2. UI calls `src/services/api` or query hooks, never Supabase adapters directly.
3. Prefer composition, providers, and focused hooks over multi-level prop drilling.
4. Build repeated bordered panels/cards on `SurfaceCard`; preserve domain-specific card components.
5. Keep labels/config in source modules and mock records in `src/data/mockData.js`.
6. Verify loading, empty, error, mobile, keyboard, and reduced-motion behavior.
7. Run ESLint and relevant tests after edits.

Update `references/context.md` when frontend architecture or known gaps change.
