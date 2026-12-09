# Chip
Filter chips (toggle, 44px, wrap to a second row instead of scrolling off screen) and status tags (read-only, 24px) for search, filters and business state.

- Filter chip: `lg-chip`, `surface` + `line-strong` border; selected = `aria-pressed="true"`, `brand-soft` fill, `brand` border, `brand-text` label and a check icon (state is never colour alone).
- Filter bar order (all search, nearby and travel lists): filter icon chip · Sort ▾ · Open now · Category ▾ · Distance ▾. Wraps to a second row on phones, so no label is ever cut.
- Tags: `lg-tag` on `surface-2`. Open = `success` text + clock icon, closing/opening soon = `warning`, Verified = `brand-soft`/`brand-text` with a check. Tags always carry words.
- `lg-sample` marks demo content in prototypes. Production never shows sample data.
