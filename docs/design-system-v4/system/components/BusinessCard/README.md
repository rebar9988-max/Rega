# BusinessCard
Compact business row for lists, carousels and map sheets: thumbnail, name, meta, honest rating, two tags.

- `lg-card lg-biz`: 72px thumbnail (the business photo when stored, else the category icon on `surface-2`), name `headline`, meta line `caption`/`muted` = category · city · distance.
- Rating uses `Rating`: with no reviews it says `reviews.none` ("No reviews yet") with outline stars. Never a placeholder score.
- Up to two tags (open state, verified). Everything else lives on the profile.
- `shadow-card` at rest; the whole card is one button/link with a 16px `radius-md`.
- Replaces the 22px-radius glossy listing card with `float-shadow` of the current home.
