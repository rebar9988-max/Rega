# Rega24 — Calm Luxury 3D Liquid Glass 2026

Calm, premium and unmistakably Rega24: pearl-white glass, soft natural light and 3D depth, with the official red kept for the logo, the primary action and what is active. Nothing competes for the eye.

This system is extracted from the Rega24 codebase (`rebar9988-max/Rega`, `src/app/globals.css`, `src/components/ui/*`, `docs/BRAND-COLORS.md`) and then redesigned. The identity is unchanged: the logo's red `#d42a20`, the pearl ground, the ink, Vazirmatn for Kurdish, light and dark mode, RTL and LTR. What changes is the weight and the craft: the bevelled 3D buttons, stacked brand-tinted shadows and frosted tiles of the current site give way to one pearl glass panel per screen, quiet cards and one liquid-glass recipe used only where something floats.

**V4.1 (2026-12-09, owner approved)**: card shadows (`shadow-card`, `shadow-float`) 15% lighter, section spacing 10% tighter, every field hint shown in full (shrinks to ≥ 13px, then a short hint; the full hint stays as the field title), the phone tab bar never covers content (6.25rem end spacer), and the same tokens power production www.rega24.com with its real directory data.

**V4 (2026-12-04)** keeps the V3 layout (measured within ±2px) and answers the owner's review of V3: the large red bands become pearl glass panels; red is used only for identity, primary buttons and active states (red share of the screen, official artwork excluded: 20.6% → 2.4% light, 12.9% → 2.3% dark); buttons become soft 3D (`shadow-brand`, `shadow-soft3d`); the page ground is a deeper pearl `#f4f2ef` so white glass reads; light and dark share one calm palette.

**V3 (2026-12-04)** answers the owner's review of V2: lower headers (Home hero on phones 443 → 264px, inner title bands 178 → 160px, desktop header 70 → 58px), smaller and tidier cards (business card 148 → 119px, category wells 60 → 52px), no cut text anywhere (24 cut labels in V2 → 0, measured), more transparent glass with natural light and three-depth shadows, and dark mode held to the same checks as light. Quick actions now sit in a floating glass dock on the hero's edge; Rega24Travel and SmartLife get their own compact cards; filter chips wrap instead of scrolling off screen.

**V2 (2026-12-04)** answers the owner's review of V1 (82/100, glass 65/100): V1 had glass on a flat pearl ground, so it read as plain white cards, and too little red. V2 brings back the identity (ruby hero and title bands, official banner art, red nav selection) and rebuilds the glass (sheen-to-fill body, specular gradient rim, tinted glass on ruby, red aura behind content), adds purposeful motion and raises every touch target to 44px.

## Principles

1. **Content first, chrome last.** Results, names and actions are the picture. Decoration that does not help someone choose a business is removed.
2. **Red means Rega24 or "act here".** The official red appears only in the logo and artwork, the primary button, the search go button, the current nav item and the selected pin. Panels are pearl glass.
3. **Glass only when it floats.** Navigation, search, quick tiles on red, map controls and sheets are liquid glass. Cards and lists are solid `surface`. Text contrast is always measured at the glass's most transparent stop.
4. **Compact and honest.** Cards show five facts at most. No invented ratings, counts or reviews: an empty state says so (`reviews.none`).
5. **Kurdish first, every direction.** Layouts use logical properties only; Sorani (`ckb`, default), Arabic and Persian run RTL with Vazirmatn; numbers, times and Latin names are isolated LTR.
6. **Mobile first.** Designed at 390px, then 768px and 1280px. Thumb-zone navigation on phones, a glass header on desktop.

## What we took from the references (adapted, never copied)

| Pattern | Seen in | How Rega24 uses it |
| --- | --- | --- |
| Floating glass tab bar with a selected pill | Liquid-glass nav studies, Yelp, Apple Store | `GlassNav`: five labelled destinations, `selected-pill`, 22px radius, inset from the edges |
| Map with a glass search card and a rounded bottom sheet | Yelp, Google Maps, ride apps | `MapSheet`: category pins, glass locate control, sheet with peek/half/full |
| Filter chip row: filters · Sort ▾ · Open now · Price ▾ | Yelp, shops app | `FilterBar` with Rega24's own filters (sort, open now, category, radius) |
| Compact list row with thumbnail and honest "0 reviews" | Yelp, Raahi | `BusinessCard` with `reviews.none` and outline stars |
| Tinted icon wells for categories | Kanggo, Locale, ride app | `CategoryTile`: 14 real categories in `brand-soft` wells |
| Four-up action buttons on a profile | Shops app, Locale | `ActionGrid`: Call · Directions · Website · Share |
| Grouped settings and category lists with line icons | Yelp "More categories", shops profile | `ListGroup` |
| Large clear titles and air | Apple Store | Type scale `title-1` / `display`, 24–32px section gaps |
| Red hero with glass search and glass quick entries | Flourish, ride app | `HeroBand`: pearl glass panel, official wordmark chip, glass search, floating glass dock; red only on actions |

## Colour

- **Ground and text.** `bg` (pearl `#f8f7f6`), `surface` (white), `surface-2` (recessed), `ink` (`#171f29`), `muted` (`#61656c`). Dark theme keeps the current site's graphite oklch neutrals.
- **Brand.** `brand` `#d42a20` with `brand-ink` white (5.06:1). `brand-text` is the red used for text and icons on surfaces (`#a52119` light, `#ef8a83` dark). `brand-soft` tints selected chips and icon wells. The logo tones `brand-glow`, `brand-deep`, `brand-deeper`, `brand-night` and `logo-surface` are kept for artwork, the hero edge and the browser theme colour only.
- **Pearl and glass (V4).** `pearl-top` / `pearl-bottom` paint the panels at the top of each screen. `glass-sheen` → `glass-fill` is the glass body, `glass-rim` / `glass-edge` its specular rim, `glass-glint` the natural light, `light` and a faint `aura` the light in the page ground. Removed in V4: `hero-start`, `hero-end`, `glass-on-brand`, `glass-on-brand-edge`.
- **Status.** `success` (open, saved), `warning` (closing soon), `danger` (errors). Each always pairs with words or an icon; `danger` is never shown without an error message, so it cannot be confused with brand red.
- **Maps.** `map-land`, `map-park`, `map-water`, `map-road`: soft and desaturated so red pins carry the meaning.
- **Contrast (verified).** 84 text/background pairs checked in both themes, including `ink`, `muted` and `brand-text` on both pearl tones, white on the primary button's top light, and `muted` on glass over pearl: all ≥ 4.5:1 for text and ≥ 3:1 for control edges.

## Liquid glass (V3)

One recipe, three tints:

- **Body:** `linear-gradient(glass-sheen → glass-fill)`: 86% → 62% white by day, graphite 62% → 60% by night, so the page shows through. `glass-fill-strong` (88% / 84%) where text sits on busy content: nav, sheets, search on a ruby band.
- **Natural light:** a `glass-glint` radial highlight pooled at the top-start corner of every glass surface; the page ground carries `light` (warm daylight, cool moonlight at night) and the red `aura`.
- **Rim:** a 1px gradient border, `glass-rim` → `glass-edge` → `glass-rim` at 135°, so the lit corners catch light.
- **Depth (3D):** `shadow-float` = inner top light, inner lower glint, a contact shadow and a long ambient shadow tinted with the logo's night ruby; plus an inner `glass-depth` shade at the bottom that gives the glass thickness. Cards get the same light from above: `card-top` → `surface` and a `card-hi` top highlight.
- **Blur:** `blur(var(--blur-glass)) saturate(180%)` (24px; sheets 28px).
- Contrast is measured at the most transparent stop, without the glint.
- `prefers-reduced-transparency: reduce` → solid `glass-fill-strong`, no blur.
- **Soft 3D buttons:** primary red with an 8% top light and `shadow-brand`; secondary, icon buttons and dock wells in pearl with `shadow-soft3d`; pressing sinks them 1px.
- Never on cards, never glass-on-glass, never under body text longer than one line, never on the official artwork.

## Typography

- **Kurdish, Arabic, Persian:** Vazirmatn (`font-rtl`), weights 400–700, no letter-spacing, generous line height (body 16/28). Styles `display-rtl` … `caption-rtl`.
- **Latin:** DM Sans for text (`font-sans`), Plus Jakarta Sans for titles (`font-display`). Styles `display` … `caption`.
- Seven sizes only; 12px is the floor; inputs are always 16px. Sentence case for every label.
- Self-host in production (the app already ships the three `@fontsource-variable` packages); previews load the same faces from Google Fonts.

## Space, radius, elevation, motion

- 4px grid: `space-1` … `space-12`. Phone gutter 16px, tablet 24px, desktop 32px, content max `content-max` 1240px.
- Radius: 8 (`radius-xs`), 12 inputs (`radius-sm`), 16 cards (`radius-md`), 22 nav (`radius-lg`), 28 sheets and hero (`radius-xl`), pill for buttons and chips.
- Elevation: `shadow-xs` (chips), `shadow-card` (cards), `shadow-float` (glass), `shadow-brand` (red elements that float: primary button, nav pill, selected pin).
- Motion: `dur-fast` 140ms for press (buttons scale to .97, cards to .985) and toggles; `dur-base` 220ms for colour and hover lift; `dur-slow` 380ms for screen enter (content rises 12px, staggered 30ms), sheets rising and the nav pill gliding with `ease-glide` (a small liquid overshoot). The selected pin pops and its ring pulses three times, then stops. All motion stops under `prefers-reduced-motion`.

## Layout by device

| | Phone (< 600px) | Tablet (600–999px) | Desktop (≥ 1000px) |
| --- | --- | --- | --- |
| Navigation | Floating `GlassNav` (red gliding pill) at the bottom | Floating `GlassNav`, 520px wide, centred | Glass top header: logo, five destinations, search, REGA AI, account |
| Home categories | 4 columns | 7 columns | 7 columns |
| Business lists | 1 column | 2 columns | List beside the map, or 3 columns |
| Nearby | Map + bottom sheet | Map + 360px side sheet | Map + 400px side panel |
| Profile | Single column, sticky CTA | Two columns | Content + sticky action card |

## Screen patterns

- **Home:** compact pearl hero (official wordmark chip, title, one-line lead, glass search; the official banner art beside the text on tablet and desktop) → floating glass dock on the hero's edge (Nearby, REGA AI, Projects) → Rega24Travel and SmartLife cards → the official banner art (phones) → categories → businesses nearby → ruby "For businesses" card with the official badge.
- **Search & filters:** pearl title band with back, title and glass search → `FilterBar` → result count → `BusinessCard` list; desktop shows the map beside the list.
- **Categories:** featured entries (Rega24Travel, SmartLife) then one `ListGroup` of all categories.
- **Business profile:** pearl cover with the category icon in a glass disc (or the stored photo), glass back/share/save buttons → a card overlapping the cover with name, category, city, open state, verified → `ActionGrid` → services → hours → reviews (empty state when none) → sticky red "Smart Request".
- **Projects & services:** same list grammar as Search with service price "from" and duration tags.
- **Nearby & maps:** `MapSheet`; the location privacy line (`nearby.privacy`) is always visible near "Use my location".
- **Rega24Travel and SmartLife:** sections of the same system: their own title and category set, the same search, chips, cards and glass nav. No separate visual language.
- **REGA AI:** a glass sheet over the current screen with the assistant title, an example prompt chip and the disclaimer (`ai.disclaimer`) always visible.
- **Account & settings:** pearl band with the guest avatar, Sign in (primary) and Create account (secondary), then `ListGroup`s: language, dark mode, saved, for businesses, legal links.
- **Forms:** one calm column, 48px inputs with visible labels, primary button at the end; errors in `danger` with a message under the field.

## Iconography

One line family: 24×24 viewBox, 1.8 stroke, round caps and joins, `currentColor`; 20px in rows, 22px in the nav, 26px in category wells. Directional icons mirror in RTL. No emoji, no clip art, no third-party marks redrawn. Partner and official logos appear only as stored, owner-confirmed artwork.

## Logo and brand assets

The official REGA24 artwork in `assets/Logos` is used as supplied: never recoloured, redrawn, stretched or placed on glass. The white wordmark goes on `brand` or darker; the badge is the app mark and favicon source.

## Accessibility (WCAG 2.2 AA)

- Contrast verified for every token pair above; focus ring 2px `brand` (white on red), offset 2px.
- Every interactive target ≥ 44px: buttons (small ones too), chips, nav items, icon buttons, map pins, the sheet handle, rows and links (WCAG 2.5.8 AA and 2.5.5 AAA). Nav items, pins and chips are buttons with labels.
- Verified on prototype V4: 0 cut text (every text element fits its box and no clipping ancestor cuts it), the same results in dark and light, and 0 axe-core WCAG 2.2 AA violations in 84 runs (3 devices × 2 themes × 2 languages × 7 screens, after motion settles), 0 horizontal overflow, 1,904 targets all ≥ 44px, the red nav pill under the current item in all 84 states, 0 JavaScript errors; 0 violations in the 13 component previews in both themes.
- State is never colour alone (check icon on selected chips, words on status tags).
- Reduced motion and reduced transparency are honoured. Landmarks: header, nav with `nav.primary`, main.

## What changed from the current site

| Current (globals.css) | Luxury Adaptive Glass 2026 |
| --- | --- |
| Ruby gradient band under a frosted header on every page | One pearl glass panel per screen with the content on it (title, search, actions); red only for identity and actions |
| Glossy gradient buttons with inset bevel | Red pill (`brand` → `brand-hover`), one inner light, a soft 3D shadow, no bevel |
| 3-layer warm shadows on every card, brand-tinted hover glows | `shadow-card` (2 layers, neutral) |
| 20–28px radii on tiles and cards | 16px cards, 22px nav, 28px sheets |
| Frosted header bar on red + frosted tiles + frosted listings | Liquid glass only where it floats: nav, search, glass dock on pearl, map controls, sheets |

## Not synced from code

- Fonts are not copied as files: the system names the hosted Google faces; production keeps the self-hosted `@fontsource-variable` packages.
- Components are hand-written from the code (`src/components/ui/Button.tsx`, `Badge.tsx`, `Rating.tsx`, `EmptyState.tsx`, `PageHeader.tsx`) and redesigned; previews are static renditions styled by `components/bundle.css`, not a React bundle.
- `color-mix()` tokens of the current CSS were resolved to exact values (`brand-text`, `brand-soft`, hover).
- Nothing in the production code was changed. Adopting this system in the app is a separate, owner-approved task.

## Prototype

The high-fidelity interactive prototype built from this system (phone, tablet, desktop; Kurdish and English; light and dark; before/after and measured scores) is a separate artifact: "Rega24 Calm Luxury 3D Liquid Glass V4" (with V3 → V4 measurements and scores).
