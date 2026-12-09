# CategoryTile
Compact icon tile for the 14 real Rega24 categories (from `prisma/seed-data/categories.ts`).

- `lg-cat`: 56px `brand-soft` well with radius 18px and a 26px line icon in `brand-text`, label 13px/600 under it (two lines max).
- Grid: 4 columns on phones, 7 on desktop (`repeat(n, minmax(0,1fr))`, 4px gap). No card, no shadow: the well is the shape.
- Hover lifts the well 2px. Whole tile is the link (≥ 44px target).
- Icons are one family: 24×24 viewBox, 1.8 stroke, round caps and joins, `currentColor`. No emoji, no photos.
