# SearchBar
The glass search capsule: the first control on Home, Search, Nearby and Travel.

- `lg-search lg-glass`: 56px pill, liquid glass (`glass-sheen` → `glass-fill`, specular rim, `blur-glass` 24px, `shadow-float`), the same on pearl bands and on content. The go button is the soft 3D red 44px disc.
- Input 16px (no iOS zoom), placeholder `muted` (AA on glass). Submit is a 40px red disc inside the end of the capsule.
- Uses the real copy keys: `home.searchPlaceholder`, `nearby.searchPlaceholder`, `travel.searchPlaceholder`.
- Desktop: lives in the glass header at up to 560px wide; phones: full width minus the 16px gutter.
