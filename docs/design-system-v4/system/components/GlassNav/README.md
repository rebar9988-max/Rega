# GlassNav
Floating adaptive-glass bottom navigation for phones and tablets: five destinations, always labelled.

- `lg-nav lg-glass`: 64px (`nav-height`), 28px radius, liquid glass (`glass-sheen` → `glass-fill-strong`, specular rim), inset 12px from the screen edges and above the home indicator (`env(safe-area-inset-bottom)`).
- Items, in this order: Home (`nav.home`), Search (`nav.search`), Nearby (`nav.nearby`), Projects (`nav.projectsShort`), Account (`nav.account`). REGA AI, Travel and SmartLife are reached from Home and the header, not the bar.
- Current item: `aria-current="page"` with a white icon and label on the solid red `lg-nav-pill` (`brand` → `brand-hover`, `shadow-brand`); others `muted`. The pill glides with `--i` (item index) on `inset-inline-start`, so it moves the right way in RTL and LTR (`dur-slow`, `ease-glide`).
- Content scrolls under it: give scroll containers `padding-bottom: calc(nav-height + 24px)`.
- Desktop (≥1000px): replaced by the glass top header with the same five destinations plus REGA AI.
- Reduced transparency: `glass-fill-strong`, no blur.
