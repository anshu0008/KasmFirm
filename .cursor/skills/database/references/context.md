# Database context

## Authoritative files
- Foundation schema/RLS: `supabase/migrations/202610120001_foundation.sql`.
- Edge Functions: `supabase/functions/`.
- JS mappers: `src/services/supabase/supabaseService.js`.
- Domain statuses/normalizers: `src/types/index.js`.

## Current model
- Tables: staff_members, consultations, subscribers, insights, newsletters, media, app_settings.
- Helpers: `is_active_staff()` and `has_permission(text)`.
- Storage bucket: `insight-images`.

## Known gaps
- No generated Supabase types, SQL seed, local Supabase config, or automated RLS CI tests.
- Lists are unpaginated and several tables lack automatic `updated_at` triggers.
- No audit-event ledger or newsletter delivery-event model.
- Insight `newsSource`/`newsDate` and newsletter mock metrics are not persisted.
- Public resubscribe and audience-aware/chunked broadcast require explicit contracts.

## Rules
- Add migrations rather than editing the foundation migration after deployment.
- Treat demo browser fixtures as non-authoritative and never seed PII.
