# Rega24 SmartLife / Welcome / Revenue Control Center — design notes

Scope: `/[locale]/smartlife`, `/[locale]/welcome`, `/dr/smartlife/*` (2026-12-02). The site header and the top
banner are **not touched** (owner instruction). These modules reuse the locked Rega24 design system in
`src/app/globals.css`; no global token, colour, font or layout was changed (CLAUDE.md §3).

## Tokens

| Spec token | Value requested | Implemented with (existing, locked) | Note |
| --- | --- | --- | --- |
| Primary Crimson | `#C91F24` | `--brand` `#d42a20`, text via `--brand-text` | Official REGA24 red kept; `--brand-text` is the AA text shade. |
| Pure Pearl Surface | `#FFFFFF` | `--surface` `#ffffff` | identical |
| Soft Canvas | `#F6F7F9` | `--bg` `#f8f7f6`, `--surface-2` | existing pearl ground |
| Deep Navy Ink | `#20242D` | `--ink` `#171f29` | existing ink, ≥ 4.5:1 on every surface |

Glass / soft-3D: the existing global rules (`globals.css`, "3D glass design" section) already give every
`rounded-[var(--radius-card)] … bg-surface` card the pearl falloff, edge and lift, with solid fallbacks. The new
modules use those classes, so they look identical to the rest of the site. **Light/dark:** the site's existing
theme switch is preserved (removing dark mode site-wide would change the locked identity); the new modules only
use theme tokens, so they render correctly in the light theme, which is the default.

## Rules followed

- RTL (`ckb` default, `ar`, `fa`) and LTR: logical utilities only (`ps-*`, `pe-*`, `ms-*`, `start-*`,
  `text-start`, `border-s-*`); German product names and numbers are isolated with `dir="ltr"` / `<bdi>`.
- One icon set: `src/features/smartlife/icons.tsx` (24×24 stroke, `currentColor`). No emoji, no cartoons.
- Partner marks: `PartnerBadge` shows a stored, owner-confirmed official asset, otherwise a neutral typographic
  wordmark. No third-party mark is traced, redrawn or recoloured.
- Grids: 3 columns on phones, 4–7 on wider screens; fixed-size boxes, no layout shift; no horizontal overflow
  except the deliberate, scroll-snapped Dealz strip.
- Accessibility: visible focus rings (`--ring`), `aria-pressed` / `role="switch"` states, labelled landmarks,
  `aria-live` calculator results, ≥ 40 px touch targets.
- Commercial disclosure ("Anzeige / Affiliate-Link", localized) next to every partner card and CTA;
  `rel="sponsored nofollow noopener"` on every partner link.
- Functional storage only (TDDDG § 25 (2) no. 2): `rega24.smartlife.saved.v1`, `rega24.smartlife.alerts.v1`,
  `rega24.welcome.checklist.v1`; consent choice in `rega24.consent.v1`.

## Figma

Not used in this change: the modules are built from the existing coded design system only.
