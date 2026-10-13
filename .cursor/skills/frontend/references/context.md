# Frontend context

## Stack and entry points
- React 19, Vite 6, React Router 7, MUI 9, Tailwind 4.
- `src/App.jsx` owns providers and lazy routes.
- `src/components/layout/PublicLayout.jsx` owns the global consultation provider.
- `src/context/AuthContext.jsx` owns authenticated staff UX.

## State rules
- TanStack Query client: `src/services/queryClient.js`.
- Query keys/hooks: `src/services/query/`.
- Server data must flow through query hooks backed by `src/services/api`.
- Form fields, filters, dialogs, and transient UI remain local state.

## UI rules
- Shared surface primitive: `src/components/ui/SurfaceCard.jsx`.
- Content loading uses `src/components/ui/Skeleton.jsx`. Button submit states keep a small progress indicator.
- Domain cards compose it; do not force tables/editors into card abstractions.
- Global MUI TextField overrides in `src/theme/theme.js` are intentional.
- Global scrollbar and focus/reduced-motion rules live in `src/index.css`.

## Data and current gaps
- `src/data/mockData.js` is the public barrel for catalog/demo fixtures.
- Leadership and offices are centralized there.
- Published insight pages use React Query.
- Remaining admin pages still need incremental migration from effect-driven fetching to query hooks.
