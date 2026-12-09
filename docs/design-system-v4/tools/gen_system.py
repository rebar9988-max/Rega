import os,json
from icons import I,ic,STAR,CATS
R='sys/project/components'
def card(name,group,h,body,readme,sub=""):
    os.makedirs(f'{R}/{name}',exist_ok=True)
    open(f'{R}/{name}/preview.html','w').write(f'<!-- @dsCard group="{group}" height={h}{" subtitle=\"%s\""%sub if sub else ""} -->\n<!DOCTYPE html><html lang="ckb"><head><meta charset="utf-8"><title>{name}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@700;800&family=Vazirmatn:wght@400;500;600;700&display=swap"><style>body{{margin:0;background:var(--bg)}}.wrap{{padding:20px;display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start}}.col{{display:grid;gap:12px;min-width:0}}</style></head><body>\n{body}\n</body></html>\n')
    open(f'{R}/{name}/README.md','w').write(readme.strip()+"\n")
biz=lambda name,cat,meta,tags: f'<div class="lg-card lg-biz" style="max-width:360px"><span class="lg-biz-thumb">{ic(cat)}</span><span><h3>{name}</h3><p class="lg-meta">{meta}</p><span class="lg-rating"><span class="lg-stars">{"".join(STAR(False) for _ in range(5))}</span><span class="none">{tags[0]}</span></span><span class="lg-biz-tags">{tags[1]}</span></span></div>'
card("Button","Actions",150,f'''<div class="lg wrap" dir="rtl"><button class="lg-btn lg-btn-primary">داواکاریی زیرەک</button><button class="lg-btn lg-btn-secondary">{ic("nav")}ڕێنوێنی</button><button class="lg-btn lg-btn-ghost">بینینی هەموو</button><button class="lg-btn lg-btn-primary" disabled>ناردن</button></div>
<div class="lg wrap" dir="ltr" style="padding-top:0"><button class="lg-btn lg-btn-primary">Smart Request</button><button class="lg-btn lg-btn-secondary">{ic("nav")}Directions</button><button class="lg-btn lg-btn-ghost">View all</button><button class="lg-btn lg-btn-primary lg-btn-sm">Send</button></div>
<div class="lg wrap lg-band" dir="rtl" style="border-radius:var(--radius-xl);margin:0 16px 16px"><button class="lg-btn lg-btn-primary">چوونەژوورەوە</button><button class="lg-btn lg-btn-secondary">دروستکردنی هەژمار</button></div>''',
"""# Button
Pill buttons for every action: one red primary per view, quiet secondary and ghost for the rest.

- **Primary** (`lg-btn lg-btn-primary`): soft 3D red: `brand` → `brand-hover` with an 8% light at the top (white label stays ≥ 4.56:1), `shadow-brand` (inner top light, inner lower shade, contact and ambient shadow). One per screen or sheet: the action the screen exists for.
- **Secondary** (`lg-btn-secondary`): soft 3D pearl: `card-top` → `surface`, a `line` → `line-strong` edge, `shadow-soft3d`. Directions, Call, Share.
- **Ghost** (`lg-btn-ghost`): `brand-text` label; "View all", inline actions.
- Size: every button is at least `tap-min` 44px tall; `lg-btn-sm` only narrows the padding and the label to 14px. Label 15px/600; in RTL the Vazirmatn label stays 600.
- Icon first, then label; directional icons get `.flip` so they mirror in RTL.
- Disabled: `disabled` attribute (45% opacity, no pointer). Never a grey primary.
- Press: the button sinks 1px (`translateY(1px) scale(.985)`) over `dur-fast`. Replaces the glossy `rega-control-primary` gradient + inset bevel of the current site: same red, soft natural depth, no bevel.
""")
card("Chip","Selection",170,f'''<div class="lg wrap" dir="rtl"><div class="lg-chips"><button class="lg-chip lg-chip-icon" aria-label="پاڵاوتن">{ic("sliders")}</button><button class="lg-chip">ڕیزکردن{ic("down")}</button><button class="lg-chip" aria-pressed="true">{ic("check")}ئێستا کراوەیە</button><button class="lg-chip">پۆل{ic("down")}</button></div></div>
<div class="lg wrap" style="padding-top:0"><span class="lg-tag lg-tag-open">{ic("clock")}Open · closes 18:00</span><span class="lg-tag lg-tag-soon">Closing soon</span><span class="lg-tag lg-tag-verified">{ic("check")}Verified</span><span class="lg-tag">Appointment only</span><span class="lg-sample">Sample</span></div>''',
"""# Chip
Filter chips (toggle, 44px, wrap to a second row instead of scrolling off screen) and status tags (read-only, 24px) for search, filters and business state.

- Filter chip: `lg-chip`, `surface` + `line-strong` border; selected = `aria-pressed="true"`, `brand-soft` fill, `brand` border, `brand-text` label and a check icon (state is never colour alone).
- Filter bar order (all search, nearby and travel lists): filter icon chip · Sort ▾ · Open now · Category ▾ · Distance ▾. Wraps to a second row on phones, so no label is ever cut.
- Tags: `lg-tag` on `surface-2`. Open = `success` text + clock icon, closing/opening soon = `warning`, Verified = `brand-soft`/`brand-text` with a check. Tags always carry words.
- `lg-sample` marks demo content in prototypes. Production never shows sample data.
""")
card("SearchBar","Search",190,f'''<div class="lg lg-backdrop wrap" dir="rtl" style="padding:28px 20px"><form class="lg-search lg-glass" style="width:100%;max-width:520px" onsubmit="return false"><span>{ic("search")}</span><input aria-label="گەڕان" placeholder="بازرگانی، خزمەتگوزاری یان شارێک بگەڕێ..."><button class="lg-icon-btn" aria-label="گەڕان">{ic("chev",flip=True)}</button></form>
<form class="lg-search lg-glass" dir="ltr" style="width:100%;max-width:520px" onsubmit="return false"><span>{ic("search")}</span><input aria-label="Search" placeholder="Search for a business, service or city ..."><button class="lg-icon-btn" aria-label="Search">{ic("chev",flip=True)}</button></form></div>''',
"""# SearchBar
The glass search capsule: the first control on Home, Search, Nearby and Travel.

- `lg-search lg-glass`: 56px pill, liquid glass (`glass-sheen` → `glass-fill`, specular rim, `blur-glass` 24px, `shadow-float`), the same on pearl bands and on content. The go button is the soft 3D red 44px disc.
- Input 16px (no iOS zoom), placeholder `muted` (AA on glass). Submit is a 40px red disc inside the end of the capsule.
- Uses the real copy keys: `home.searchPlaceholder`, `nearby.searchPlaceholder`, `travel.searchPlaceholder`.
- Desktop: lives in the glass header at up to 560px wide; phones: full width minus the 16px gutter.
""")
card("FilterBar","Search",120,f'''<div class="lg wrap" dir="ltr"><div class="lg-chips" style="width:100%"><button class="lg-chip lg-chip-icon" aria-label="Filters">{ic("sliders")}</button><button class="lg-chip">Nearest first{ic("down")}</button><button class="lg-chip" aria-pressed="true">{ic("check")}Open now</button><button class="lg-chip">All categories{ic("down")}</button><button class="lg-chip">Radius{ic("down")}</button><div class="lg-seg" style="margin-inline-start:auto"><button aria-pressed="true">List</button><button aria-pressed="false">Map</button></div></div></div>''',
"""# FilterBar
One filter row shared by Search, Nearby, Projects and Travel: chips that scroll, plus the List/Map segmented control.

- Built from `Chip` (`lg-chips` scroller) and `lg-seg` (segmented control, selected = `surface` pill + `shadow-xs`).
- Labels from `nearby.sort`, `nearby.openNow`, `nearby.allCategories`, `nearby.radius`, `nearby.list`, `nearby.map`.
- The result count (`nearby.results`) sits under the bar in `caption`/`muted`.
- Phones: List/Map moves into the floating glass toggle over the map instead of this row.
""")
card("GlassNav","Navigation",170,f'''<div class="lg lg-backdrop wrap" dir="rtl" style="padding:36px 20px;justify-content:center"><nav class="lg-nav lg-glass" aria-label="ناوبەری سەرەکی" style="width:100%;max-width:420px"><span class="lg-nav-pill" aria-hidden="true" style="--i:0"></span><a href="#" aria-current="page">{ic("home")}<span>سەرەتا</span></a><a href="#">{ic("search")}<span>گەڕان</span></a><a href="#">{ic("pin")}<span>نزیک</span></a><a href="#">{ic("briefcase")}<span>پڕۆژەکان</span></a><a href="#">{ic("user")}<span>هەژمار</span></a></nav></div>''',
"""# GlassNav
Floating adaptive-glass bottom navigation for phones and tablets: five destinations, always labelled.

- `lg-nav lg-glass`: 64px (`nav-height`), 28px radius, liquid glass (`glass-sheen` → `glass-fill-strong`, specular rim), inset 12px from the screen edges and above the home indicator (`env(safe-area-inset-bottom)`).
- Items, in this order: Home (`nav.home`), Search (`nav.search`), Nearby (`nav.nearby`), Projects (`nav.projectsShort`), Account (`nav.account`). REGA AI, Travel and SmartLife are reached from Home and the header, not the bar.
- Current item: `aria-current="page"` with a white icon and label on the solid red `lg-nav-pill` (`brand` → `brand-hover`, `shadow-brand`); others `muted`. The pill glides with `--i` (item index) on `inset-inline-start`, so it moves the right way in RTL and LTR (`dur-slow`, `ease-glide`).
- Content scrolls under it: give scroll containers `padding-bottom: calc(nav-height + 24px)`.
- Desktop (≥1000px): replaced by the glass top header with the same five destinations plus REGA AI.
- Reduced transparency: `glass-fill-strong`, no blur.
""")
card("CategoryTile","Discovery",250,'<div class="lg wrap" dir="rtl"><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;width:100%;max-width:440px">'+"".join(f'<a class="lg-cat" href="#"><span class="lg-cat-well">{ic(k)}</span>{c}</a>' for k,c,e in CATS[:8])+'</div></div>',
"""# CategoryTile
Compact icon tile for the 14 real Rega24 categories (from `prisma/seed-data/categories.ts`).

- `lg-cat`: 56px `brand-soft` well with radius 18px and a 26px line icon in `brand-text`, label 13px/600 under it (two lines max).
- Grid: 4 columns on phones, 7 on desktop (`repeat(n, minmax(0,1fr))`, 4px gap). No card, no shadow: the well is the shape.
- Hover lifts the well 2px. Whole tile is the link (≥ 44px target).
- Icons are one family: 24×24 viewBox, 1.8 stroke, round caps and joins, `currentColor`. No emoji, no photos.
""")
card("BusinessCard","Discovery",300,'<div class="lg wrap" dir="rtl"><div class="col">'+biz("چێشتخانەی نموونە","food","چێشتخانە و کافێ · بەرلین · ١٫٢ کم",["هێشتا هیچ هەڵسەنگاندنێک نییە",f'<span class="lg-tag lg-tag-open">{ic("clock")}کراوەیە</span><span class="lg-sample">نموونە</span>'])+'</div><div class="col" dir="ltr">'+biz("Sample Law Office","legal","Legal · Köln · 3.4 km",["No reviews yet",f'<span class="lg-tag lg-tag-verified">{ic("check")}Verified</span><span class="lg-sample">Sample</span>'])+'</div></div>',
"""# BusinessCard
Compact business row for lists, carousels and map sheets: thumbnail, name, meta, honest rating, two tags.

- `lg-card lg-biz`: 72px thumbnail (the business photo when stored, else the category icon on `surface-2`), name `headline`, meta line `caption`/`muted` = category · city · distance.
- Rating uses `Rating`: with no reviews it says `reviews.none` ("No reviews yet") with outline stars. Never a placeholder score.
- Up to two tags (open state, verified). Everything else lives on the profile.
- `shadow-card` at rest; the whole card is one button/link with a 16px `radius-md`.
- Replaces the 22px-radius glossy listing card with `float-shadow` of the current home.
""")
card("Rating","Discovery",120,f'''<div class="lg wrap" dir="ltr"><span class="lg-rating"><span class="lg-stars">{"".join(STAR(False) for _ in range(5))}</span><span class="none">No reviews yet</span></span><span class="lg-rating"><span class="lg-stars">{"".join(STAR(i<4) for i in range(5))}</span><b>4.0</b><span class="none">(12)</span><span class="lg-sample">Example values</span></span></div>''',
"""# Rating
Stars plus the number and count, or an explicit "No reviews yet".

- Filled stars use `sun` (fill and stroke); empty stars are `surface-2` with a `line-strong` outline.
- With `count = 0` show `reviews.none` in `muted`, never 0.0.
- Numbers are formatted per locale (`formatNumber`) and kept LTR inside RTL text.
- The second sample in the preview is a format example, not data.
""")
card("ActionGrid","Profile",130,f'''<div class="lg wrap" dir="rtl"><div class="lg-actions" style="width:100%;max-width:440px"><button class="lg-action">{ic("phone")}پەیوەندی</button><button class="lg-action">{ic("nav")}ڕێنوێنی</button><button class="lg-action">{ic("globe")}ماڵپەڕ</button><button class="lg-action">{ic("share")}هاوبەشکردن</button></div></div>''',
"""# ActionGrid
Four equal action buttons under a business name: Call, Directions, Website, Share.

- `lg-actions` (4 columns) of `lg-action`: 72px tall, `surface` + `line` border, icon in `brand-text`, label 13px/600.
- Copy: `nearby.call`, `nearby.directions`, website, share. Hide an action when its data is missing; do not grey it.
- Directions opens the platform map app; Call shows the number as text too (tel: links fail in some viewers).
""")
card("ListGroup","Navigation",280,f'''<div class="lg wrap" dir="rtl"><div class="col" style="width:100%;max-width:440px"><p class="lg-group-h">هەڵبژاردەکان</p><ul class="lg-card lg-list"><li><button class="lg-row"><span class="lg-row-ic">{ic("lang")}</span><span class="grow">زمان</span><span class="end">کوردی (سۆرانی)</span>{ic("chev",flip=True)}</button></li><li><label class="lg-row"><span class="lg-row-ic">{ic("moon")}</span><span class="grow">دۆخی تاریک</span><input type="checkbox" class="lg-switch" role="switch"></label></li><li><button class="lg-row"><span class="lg-row-ic">{ic("store")}</span><span class="grow">بۆ بازرگانان</span>{ic("chev",flip=True)}</button></li></ul></div></div>''',
"""# ListGroup
Inset grouped list for settings, account, categories and hours: icon, label, value, chevron or switch.

- `lg-card lg-list` with `lg-row` items (56px min), hairline `line` dividers, leading icon in a 36px `brand-soft` well (`lg-row-ic`), trailing value and chevron `muted`.
- Group heading `lg-group-h` (14px/600 `muted`) above each card; sentence case.
- Switch: native checkbox with `role="switch"` (`lg-switch`), on = `success`. Keyboard and forms work unchanged.
- Chevron mirrors in RTL (`.flip`).
""")
card("MapSheet","Maps",360,f'''<div class="lg" dir="rtl" style="position:relative;height:340px;overflow:hidden;background:var(--map-land)"><svg viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%"><rect width="400" height="340" fill="var(--map-land)"/><path d="M-10 250 C 90 210 160 290 410 190 L410 340 L-10 340Z" fill="var(--map-water)"/><rect x="250" y="40" width="110" height="80" rx="14" fill="var(--map-park)"/><g stroke="var(--map-road)" stroke-width="10" fill="none" stroke-linecap="round"><path d="M0 120 H400"/><path d="M140 0 V340"/><path d="M0 40 L400 200"/></g></svg>
<button class="lg-pin" aria-pressed="true" style="left:40%;top:38%" aria-label="چێشتخانەی نموونە">{ic("food")}</button><button class="lg-pin" style="left:72%;top:52%" aria-label="کلینیکی نموونە">{ic("health")}</button><button class="lg-pin" style="left:20%;top:62%" aria-label="گەراجی نموونە">{ic("auto")}</button>
<button class="lg-icon-btn lg-glass" style="position:absolute;top:12px;inset-inline-end:12px" aria-label="شوێنەکەم بەکاربهێنە">{ic("locate")}</button>
<div class="lg-sheet lg-glass-strong" style="position:absolute;inset-inline:0;bottom:0"><div class="lg-handle"></div><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b>٣ ئەنجام</b><span class="lg-sample">نموونە</span></div><div class="lg-card lg-biz"><span class="lg-biz-thumb">{ic("food")}</span><span><h3>چێشتخانەی نموونە</h3><p class="lg-meta">چێشتخانە و کافێ · ١٫٢ کم</p></span></div></div></div>''',
"""# MapSheet
Full-bleed map with category pins, glass map controls and a glass bottom sheet holding the results.

- Pins (`lg-pin`): 44px teardrop, `surface` with the category icon in `brand-text`; selected = 52px red with a white rim, a short pop and a ring that pulses three times (`aria-pressed="true"`). Each pin is a labelled button.
- Map controls (locate, list/map, fullscreen): 44px glass discs at the top end corner.
- Sheet (`lg-sheet lg-glass-strong`): `radius-xl` top corners, a 44px handle button that expands the sheet (`aria-expanded`), result count, then BusinessCards. Snap points: half and full.
- Desktop: the sheet becomes a 400px start-side panel; the map fills the rest.
- Map paints read `map-land`, `map-park`, `map-water`, `map-road`, so the map follows light/dark. Live MapLibre styles read the same CSS tokens at runtime.
- Location copy and privacy line: `nearby.useLocation`, `nearby.privacy`.
""")
card("HeroBand","Brand",260,f'''<div class="lg lg-aura" dir="rtl" style="padding:0 16px 16px"><section class="lg-hero" style="padding:20px 18px 22px"><h2 style="margin:0;font-size:26px;line-height:1.35">چی دەگەڕێیت؟</h2><p style="margin:0 0 14px;font-size:14px;color:var(--muted)">خزمەتگوزاری، بازرگانی، شوێن و زانیاری لەگەڵ REGA</p><form class="lg-search lg-glass" onsubmit="return false"><span>{ic("search")}</span><input aria-label="گەڕان" placeholder="بازرگانی، خزمەتگوزاری یان شارێک بگەڕێ..."><button class="lg-icon-btn" aria-label="گەڕان">{ic("chev",flip=True)}</button></form></section></div>''',
"""# HeroBand
Pearl glass panel at the top of every screen (Home hero, inner title bands, profile cover, account header). V4 replaces the large red fields of V1–V3.

- `lg-hero` / `lg-band`: `pearl-top` → `pearl-bottom` with natural `light` from the top start and a faint red `aura` at the top end; a light rim on the lower edge; `radius-xl` lower corners on phones, all corners on desktop.
- Text is `ink`, leads are `muted` (AA in both themes). Red appears only as the official wordmark chip, the primary button, the search go button and active states.
- Search on a band: `lg-glass` capsule. Buttons on a band: primary (red) for the main action, secondary (pearl) for the second.
- Home: official wordmark chip, AI and account buttons, title, one-line lead, search; the floating glass dock (Nearby, REGA AI, Projects) sits on its lower edge. Map screens have no band.
""")
print("components:",sorted(os.listdir(R)))
