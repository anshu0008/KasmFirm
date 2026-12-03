# Admin Portal Context (`src/pages/admin/`)

## Architecture & UI Rules
- **Shell:** `src/components/layout/AdminLayout.jsx` (280px dark navy `#131b2e` drawer + 64px toolbar + `maxWidth: 1200` scrollable main).
- **Components:** Uses the internal `Kasm*` design system (`src/components/common/package/`): `KasmButton`, `KasmCard`, `KasmSectionCard`, `KasmInput`, `KasmDropdownInput`, `KasmPopper`, `KasmModal`, `KasmTable`, `KasmTableRowActions`, `KasmPagination`, `KasmChip`, `KasmSnackbar`, `KasmAlert`, `KasmIcon`.
- **Dropdowns:** `KasmDropdownInput` → `KasmPopper` (no scroll-close hook; closes on click-away, selection, Escape, or opening another dropdown).
- **Auth & Permissions:** `src/context/AuthContext.jsx` (`useAuth`, `hasPermission`). UI guards are convenience only; Supabase RLS is the real boundary.
- **External links:** Always use `window.open(url, '_blank', 'noopener,noreferrer')`.
- **Detail modals:** Store record ID (e.g. `selectedInquiryId`) and derive the record from React Query data so modals never show stale snapshots.

## Routes & Screens
- `/admin/login` → `AdminLogin.jsx` (Google OAuth login; gated by `hook_before_user_created`).
- `/admin` → `AdminHome.jsx` (Dashboard metrics, assigned tickets, Google Calendar connect, quick actions).
- `/admin/insights` → `AdminInsights.jsx` (Table, search, status/category filters, publish/archive/delete).
- `/admin/insights/new`, `/admin/insights/edit/:id` → `AdminInsightEditor.jsx` (Article composer, media library picker, author selector, status/publish scheduling).
- `/admin/media` → `AdminMedia.jsx` (Drag-and-drop Supabase Storage upload + CDN URL registration; uses `mediaQuery.isFetching` on Refresh).
- `/admin/newsletters` → `AdminNewsletters.jsx` (Campaign list, status filters).
- `/admin/newsletters/new`, `/admin/newsletters/edit/:id` → `AdminNewsletterEditor.jsx` (Composer, cadence/schedule, audience segment, article picker, broadcast).
- `/admin/subscribers` → `AdminSubscribers.jsx` (Subscriber list, status filter, add/remove).
- `/admin/consultations` → `AdminConsultations.jsx` (Ticket pipeline: `Open → Assigned → Pending → Completed → Archived`; workflow dialogs in `src/components/admin/ConsultationWorkflow.jsx`).
- `/admin/settings` → `AdminSettings.jsx` (Staff directory, invite/role management, daily report schedule).

## Shared Admin Helpers
- `src/components/admin/ConsultationWorkflow.jsx` (`useConsultationWorkflow` hook + Assign/Claim/Reject/Complete modals).
- `src/components/common/AdminFilterChips.jsx` (Toolbar status filter chips).
- `src/hooks/usePagedList.js` (Client-side pagination helper).
- `src/utils/portalErrors.js` (`friendlyPortalError`).
