# Public Website Context (`src/pages/public/`)

## Stack & Styling Rules
- **UI library:** Native `@mui/material` (`Card`, `Button`, `Box`, `Stack`, `Typography`) + `KasmIcon` from `src/components/common/package`. **No Tailwind** (removed).
- **Do NOT use `KasmButton` or `KasmCard` on public pages** — `KasmButton` strips `sx`/`style` and locks 36px height; `KasmCard` forces 4px radius and wraps children in `CardContent`.
- **Action buttons:** `borderRadius: '4px'`, `disableElevation`, `px: 2.5`, `py: 1.25`, `whiteSpace: 'nowrap'`.
- **Flat cards (no idle elevation):** Import `marketingCardSx` (flat `boxShadow: 'none'`, crisp border) and `marketingCardHoverSx` (subtle lift on hover — only for interactive cards where desired) from `src/components/layout/publicRhythm.jsx`.
- **Theme:** Light bg `#f4f6fb`, Dark bg `#0e1424`, Brand navy `#131b2e`, Primary `#00288e`, Gold `#D4AF37`.
- **Dark navy surfaces:** Always use `GoldEyebrow` from `publicRhythm.jsx` (explicit `#D4AF37`) and explicit light text colors (`#ffffff`, `#cbd5e1`).

## Routes & Key Files
- `/` → `Home.jsx` (Hero, Practice Capabilities, Industries `16:10` full-bleed cards, Insights preview, Daily Takes + Weekly Wrap, Testimonials, FAQ `KasmAccordian`, Newsletter).
- `/about` → `About.jsx` (Firm story, Raipur offices, Leadership team with partner consultation triggers).
- `/services`, `/services/:slug` → `Services.jsx`, `ServiceDetail.jsx` (Practice area catalog & deep-dive; uses `KasmDropdownInput` for badge filter).
- `/insights`, `/insights/:slug` → `Insights.jsx`, `InsightDetail.jsx`
  - `Insights.jsx`: Unified search/sort/category-count filter bar, non-duplicated Featured Insight, `InsightCard` grid, `DailyTakeCard` list + `WeeklyMarketWrapCard`, Newsletter banner.
  - `InsightDetail.jsx`: Top reading progress bar, left-aligned header, 2-column layout (`minmax(0, 1fr) 310px`), sticky right sidebar (`On this page` + `Need guidance`) hidden below `lg`, flat cards, no About the Author card.
- `/contact` → `Contact.jsx` (Direct inquiry form with `KasmDropdownInput` + Raipur office cards).
- `/privacy`, `/terms`, `/ethics` → `LegalDocument.jsx`.
- `/unsubscribe` → `Unsubscribe.jsx` (Token-based newsletter unsubscribe).
- `*` → `NotFound.jsx`.

## Shared Public Components
- Layout & rhythm: `src/components/layout/PublicLayout.jsx`, `Navbar.jsx`, `Footer.jsx`, `publicRhythm.jsx`.
- Insight cards: `src/components/insights/InsightCard.jsx`, `DailyTakeCard.jsx`, `WeeklyMarketWrapCard.jsx`.
- Helpers: `src/utils/resolveAuthor.js` (safe author normalization), `src/components/ui/Skeleton.jsx` (keep public skeletons synced with page layouts).
- Consultation modal: `src/components/common/BookConsultationModal.jsx` via `useConsultationModal()`.
