# Architecture context

## Target flow
`React UI → TanStack Query hooks → API facade → Supabase adapter or Edge Function → PostgreSQL/RLS`

## Data classification
- Catalog/versioned content: services, industries, FAQs, leadership, offices.
- Demo fixtures: insights, newsletters, subscribers, consultations, media, synthetic staff.
- Domain constants: statuses, permissions, transitions, categories.
- Production records: Supabase only; never sourced from `mockData.js`.

## Ownership
- Frontend: pages, components, contexts, query hooks, theme.
- Backend: API facade, adapters, auth/integrations, Edge Functions.
- Database: migrations, RLS, indexes, SQL contracts.
- Architecture coordinator: cross-layer contracts, ordering, context, acceptance checks.

## Foundation decisions
- Keep Vite SPA + Supabase; do not add an Express server.
- Keep `src/data/mockData.js` as the stable import barrel.
- Use context only for genuinely cross-tree UI state (auth and consultation modal).
- Use shared UI primitives for visual structure and domain components for behavior/content.

## Next scale milestones
1. Migrate remaining admin server state to query hooks.
2. Split the monolithic API facade by domain.
3. Add pagination, generated DB types, RLS tests, audit events, and safe seed tooling.
4. Add reliable background scheduling/delivery tracking before scheduled newsletters scale.
