# FilterBar
One filter row shared by Search, Nearby, Projects and Travel: chips that scroll, plus the List/Map segmented control.

- Built from `Chip` (`lg-chips` scroller) and `lg-seg` (segmented control, selected = `surface` pill + `shadow-xs`).
- Labels from `nearby.sort`, `nearby.openNow`, `nearby.allCategories`, `nearby.radius`, `nearby.list`, `nearby.map`.
- The result count (`nearby.results`) sits under the bar in `caption`/`muted`.
- Phones: List/Map moves into the floating glass toggle over the map instead of this row.
