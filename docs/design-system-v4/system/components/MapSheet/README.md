# MapSheet
Full-bleed map with category pins, glass map controls and a glass bottom sheet holding the results.

- Pins (`lg-pin`): 44px teardrop, `surface` with the category icon in `brand-text`; selected = 52px red with a white rim, a short pop and a ring that pulses three times (`aria-pressed="true"`). Each pin is a labelled button.
- Map controls (locate, list/map, fullscreen): 44px glass discs at the top end corner.
- Sheet (`lg-sheet lg-glass-strong`): `radius-xl` top corners, a 44px handle button that expands the sheet (`aria-expanded`), result count, then BusinessCards. Snap points: half and full.
- Desktop: the sheet becomes a 400px start-side panel; the map fills the rest.
- Map paints read `map-land`, `map-park`, `map-water`, `map-road`, so the map follows light/dark. Live MapLibre styles read the same CSS tokens at runtime.
- Location copy and privacy line: `nearby.useLocation`, `nearby.privacy`.
