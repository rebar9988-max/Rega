# Rega24 — Calm Luxury 3D Liquid Glass 2026 (V4.1)

Owner-approved design system (2026-12-09) and the sources behind it. Production applies it through the final
"REGA24 V4" layer at the end of `src/app/globals.css`; no route, API, database or data change is involved.

| Folder | Contents |
| --- | --- |
| `system/` | Design-system project: `tokens.json` (light/dark), component previews and READMEs, `components/bundle.css` |
| `prototype/index.html` | Interactive prototype (phone, tablet, desktop; Sorani RTL and English LTR; light and dark) |
| `tools/` | Generators (`tokens.py`, `gen_system.py`, `build.py`) and checks (`contrast.py`, `measure.js`, `pv.js`, `audit.js`, `axe.js`) |
| `evidence/` | Recorded results of those checks |

## V4.1 changes shipped to www.rega24.com

- Card shadows 15% lighter (`--glass-shadow`, `--shadow`, banner search and category cards).
- Section spacing 10% tighter on the home page and inner title panels.
- Every field hint is shown in full: `src/components/shell/PlaceholderFit.tsx` shrinks it to at least 13px, then
  shows a short hint, and keeps the full hint as the field title.
- The phone tab bar never covers content: the page-end spacer matches the footer (6.25rem plus the safe area).
- Red only for identity, primary actions and active states: the featured travel tile and photo-less listing cards
  are pearl glass; buttons use the soft 3D red.
- Dark mode at the same quality as light: the home frame no longer forces light tokens onto the dark page.
- All content comes from the live directory (D1); the prototype's sample content is not shipped.

## Evidence

- `evidence/measure.json`: prototype, 84 states, 0 axe-core WCAG 2.2 AA violations, 0 overflow, 0 cut text,
  1,904 targets at least 44px, 0 JavaScript errors. `evidence/contrast.json`: 84 colour pairs pass.
- `evidence/site-audit-before.json` → `evidence/site-audit-local.json`: the real site built from this branch, 12 pages
  × 3 phone widths × 2 themes: cut search hints 30 → 0; content under the tab bar 0.
- `evidence/site-axe-local.txt`: the real site, 14 pages × 2 widths × 2 themes, 0 WCAG 2.2 AA violations.
- Production results after release are recorded in `PROJECT_MEMORY.md`.
