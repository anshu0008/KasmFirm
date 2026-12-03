# KASM & Co. Portal — Product and Engineering Context

**Status:** Pre-release hardened (MUI-only, Resend Edge Functions, fail-closed prod)  
**Document owner:** Product and engineering leads  
**Last reviewed:** 4 December 2026  
**Authority:** This document describes implemented behavior and approved target architecture. Code and migrations must be changed together when this contract changes.

## Quick Context Map (Read Only What You Need)

- **Public website UI & routes:** `src/pages/public/CONTEXT.md`
- **Admin portal, `Kasm*` components & workflows:** `src/pages/admin/CONTEXT.md`
- **API facade, React Query & Supabase client:** `src/services/CONTEXT.md`
- **Supabase migrations, RLS, Edge Functions & Resend email:** `supabase/CONTEXT.md`

## 1. Product purpose

KASM & Co. is an ICAI-registered Chartered Accountancy firm (FRN 148920W) serving corporate finance leaders, founders, family offices, NRIs, and regulated businesses. The portal has two surfaces:

1. A public site that establishes trust, explains services, publishes regulatory analysis, captures consultations, and grows the newsletter audience.
2. An authenticated staff portal that manages inquiries, articles, newsletters, subscribers, media, staff, and operational settings.

The portal is not a client document vault, accounting system, payment system, or source of formal tax/legal advice. Those capabilities require separate security and compliance design.

## 2. Outcomes and success measures

- Visitors can understand a relevant practice area and contact the firm without ambiguity.
- Consultation and subscription records are reliably captured without exposing personal data.
- Authorized staff can publish insights and operate communications according to role.
- Newsletter delivery is auditable and never exposes provider secrets to browsers.
- Public pages remain responsive, accessible, and indexable.
- Releases pass automated lint, tests, build, and critical-flow checks.

Business owners should define numeric targets for qualified inquiries, response time, subscriber growth, publication cadence, and conversion before analytics work is added.

## 3. Personas and journeys

### External personas

- CFO/finance leader: audit, tax, GST, FEMA, transfer-pricing, and governance support.
- Founder/scale-up: incorporation, DPIIT, ESOP, diligence, and fundraising readiness.
- Family office/HNWI/NRI: cross-border tax, repatriation, and reporting.
- Reader/prospect: timely regulatory analysis and newsletter updates.

### Internal roles

- Managing Partner: all modules and staff/security administration.
- Senior Partner: operational modules, publishing, and broadcasts; no security configuration by default.
- Associate CA: draft/edit insights and manage media; no publish or broadcast permission.

### Primary journeys

1. Discover firm → inspect service → book consultation.
2. Submit contact inquiry → create consultation record → notify the firm.
3. Subscribe → create/reactivate subscriber → receive compliant broadcasts.
4. Find/search insight → read detail → share or request consultation.
5. Authenticate with Google → resolve active staff profile → enter authorized admin modules.
6. Draft/review/publish insight according to permission.
7. Draft newsletter → authorized broadcast through Edge Function → persist provider result.
8. Triage consultation → update notes/status through the canonical lifecycle.

## 4. Functional scope

### Public routes

- `/`: brand, services, industries, FAQs, insight preview, consultation/newsletter CTAs.
- `/about`: firm history, leadership, values, and professional standards.
- `/services` and `/services/:slug`: practice catalog and detail.
- `/insights` and `/insights/:slug`: published content discovery and reading.
- `/contact`: office details and general inquiry.
- `/unsubscribe`: newsletter opt-out endpoint/page (foundation requirement).
- Unknown routes render a real 404 response view rather than silently redirecting.

### Admin routes

- `/admin/login`
- `/admin`
- `/admin/insights`, `/admin/insights/new`, `/admin/insights/edit/:id`
- `/admin/newsletters`, `/admin/newsletters/new`, `/admin/newsletters/edit/:id`
- `/admin/subscribers`
- `/admin/consultations`
- `/admin/media`
- `/admin/settings`

Client route guards improve UX. Supabase RLS and Edge Functions are the authorization boundary.

## 5. Canonical domain contracts

### Consultation

Lifecycle: `New → In Progress → Contacted → Completed`; `Archived` may be entered from any managed state. Required public fields are name, email, phone, service, and message/intent. Notes are staff-only.

### Subscriber

Statuses: `Active`, `Unsubscribed`. Email is normalized lowercase and unique. Production must support consent/source attribution and self-service unsubscribe. Double opt-in and retention policy remain product decisions.

### Insight

Statuses: `Draft`, `Scheduled`, `Published`, `Archived`. Canonical fields include title, slug, summary, body content, category, structured author, publish time, read-time minutes, hero image, tags, featured flag, firm take, key implications, daily-take flag, SEO title, and SEO description.

Public access requires `Published` and `publish_at <= now()`.

### Newsletter

Statuses: `Draft`, `Scheduled`, `Sending`, `Sent`, `Failed`. Canonical content is plain text plus sanitized HTML generated by the trusted service. Provider IDs and aggregate delivery metrics are persisted only from provider responses/webhooks; fabricated open/click rates are prohibited.

### Staff and permissions

Identity is the Supabase Auth user UUID. `staff_members.auth_user_id` is unique and an active profile is required. Roles provide defaults; sensitive operations also check explicit permissions:

- `publish_insights`
- `broadcast_newsletters`
- `manage_subscribers`
- `manage_consultations`
- `manage_settings`
- `manage_staff_roles`

## 6. Architecture

```text
Browser
  ├─ React public/admin SPA
  ├─ Supabase anon client
  └─ Edge Functions (Resend)
         │
         ▼
Supabase
  ├─ Auth (Google OAuth)
  ├─ PostgreSQL + RLS
  ├─ Storage policies
  └─ Edge Functions
       ├─ newsletter-broadcast → Resend
       ├─ newsletter-scheduler → Resend
       └─ unsubscribe
```

The application uses `src/services/api/index.js` as its data facade and `src/services/supabase/supabaseService.js` as the PostgreSQL model adapter.

### Runtime modes

- Production: Supabase is required. Admin/PII reads and privileged writes fail closed. No local session or secret-based browser fallback is permitted.
- Demo/development: seed data and local storage can demonstrate UI behavior when explicitly enabled with `VITE_ENABLE_DEMO_MODE=true`. Demo data must never contain real PII and demo mode must be visibly identified.

## 7. Security and privacy requirements

- Google OAuth plus active staff membership is the only production admin login.
- No simulated account picker, automatic partner fallback, or localStorage-authenticated production session.
- Public policies permit only constrained consultation/subscription insertion and published insight reads.
- Staff policies require `auth.uid()` membership and role/permission checks.
- Resend key is an Edge Function secret; it must never be prefixed `VITE_`.
- Email body content is escaped/sanitized before dispatch.
- Subscriber export and staff/security changes require authorization and should be audit logged.
- Real PII must not be cached in localStorage.
- Rate limiting, CAPTCHA/turnstile, retention, consent wording, and incident response must be completed before broad public launch.
- Supabase service-role keys never enter the browser.

## 8. Repository and technology

- React 19, Vite 6, React Router 7
- Tailwind CSS 4, Material UI 9
- Supabase JS 2
- TanStack Query 5
- Vitest, React Testing Library, ESLint

Key locations:

- `src/App.jsx`: providers and route composition.
- `src/context/AuthContext.jsx`: session/profile projection and UI permissions.
- `src/services/api/index.js`: app-facing operations.
- `src/services/supabase/`: client and model adapters.
- `src/types/index.js`: canonical enums and normalization helpers.
- `supabase/migrations/`: deployable schema/RLS.
- `supabase/functions/`: trusted integrations.

There is no Node/Express server in the approved architecture.

## 9. Content ownership

- Versioned code: core services, offices, leadership, FAQ, brand constants.
- Database: consultations, subscribers, insights, newsletters, media metadata, staff.
- Storage: uploaded publication images/documents.
- Secrets: deployment/Edge Function secret stores only.

Canonical firm identity, leadership names, offices, telephone numbers, and email addresses require stakeholder verification before production. Privacy, Terms, and ICAI ethics links must point to approved legal pages.

## 10. Operations

### Initial environment

1. Create Supabase project.
2. Apply all files in `supabase/migrations` in order.
3. Configure Google OAuth and allowed redirects.
4. Sign in once and insert/approve the first `staff_members` row using the Auth UUID.
5. Create the `insight-images` bucket and apply storage policy.
6. Deploy Edge Functions and set `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `PUBLIC_SITE_URL`, and allowed CORS origins.
7. Configure browser variables from `.env.example`.
8. Run lint, tests, build, and the critical-flow checklist.

### Critical-flow checklist

- Published insight list/detail is public; draft content is denied.
- Consultation/subscription can be submitted but not publicly enumerated.
- Unknown/non-staff Google account is denied.
- Associate cannot publish; unauthorized staff cannot broadcast.
- Newsletter call fails without valid JWT and succeeds for authorized role.
- Sign-out and expired sessions remove admin access.
- Production failure never silently writes PII to local storage.

## 11. Quality requirements

- Responsive behavior at mobile, tablet, and desktop widths.
- Keyboard-operable menus/forms/dialogs with visible focus.
- Labels, validation errors, icon names, loading, empty, and failure states are announced.
- Route-level title/description/canonical data; Organization structured data; robots and sitemap.
- Route-level code splitting and sensible caching.
- Tests cover validators, model adapters, permission decisions, lifecycle transitions, and privileged dispatch.
- CI runs clean install, lint, tests, and build.

## 12. Current limitations and decisions

- SPA rendering limits dynamic article SEO. Prerender/SSR is a follow-up architecture decision.
- The shared vendor/application entry chunk remains approximately 854 kB minified (259 kB gzip); route pages are split, but MUI and shared dependencies require a later bundle-budget pass.
- Enquiry, claim, reject, and newsletter mail are sent by Edge Functions.
- Automatic scheduling requires Supabase Cron/queue design; a `Scheduled` value alone does not send/publish.
- Resend webhooks and verifiable delivery analytics are not yet part of the foundation.
- The testimonial carousel, client portal, payments, WhatsApp, document exchange, and AI features are future work, not current functionality.
- The current external image dependencies should be replaced or approved for production reliability/privacy.

## 13. Prioritized roadmap

1. Foundation: secure RLS/Auth/Edge Functions, normalize contracts, tests/CI, accessibility and SEO baseline.
2. Operations: unsubscribe, consent/audit trail, scheduler, Resend webhooks, legal pages.
3. Product/UI: validated navigation/content redesign, testimonials decision, richer CMS preview and editorial review.
4. New products: client document portal, payments, WhatsApp reminders, analytics, optional AI assistance after separate threat/privacy reviews.

Any new feature must identify its persona, acceptance criteria, data classification, authorization rule, failure behavior, observability, and test strategy before implementation.

## 14. Foundation verification record

On 12 October 2026 the local release gate completed successfully:

- ESLint: passed with zero warnings.
- Vitest: 3 files, 13 tests passed.
- Vite production build: passed.
- Dependency audit: zero known vulnerabilities.
- IDE diagnostics: no errors in changed source/configuration files.
- Browser smoke: home landmarks and skip link rendered; hardened admin login rendered; unknown routes displayed the dedicated 404 view.

Live Supabase OAuth, RLS, Storage, Resend delivery, and unsubscribe execution require deployment credentials and must be exercised in the target Supabase project before release.
