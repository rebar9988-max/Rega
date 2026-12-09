import json
C=lambda n,l,d,u:{"name":n,"value":{"light":l,"dark":d},"usage":u}
colors=[
C("bg","#f4f2ef","oklch(0.16 0.012 265)","Page ground: pearl white by day, deep graphite by night. Kept from the current site (--bg)."),
C("surface","#ffffff","oklch(0.2 0.014 265)","Cards, sheets, list groups. Text on it: ink, muted, brand-text."),
C("surface-2","#f3f2f1","oklch(0.245 0.015 265)","Recessed fills: chip fill, icon wells, inputs at rest, skeletons."),
C("ink","#171f29","oklch(0.96 0.005 265)","Primary text and icons on bg, surface, surface-2 and glass-fill (>= 13:1)."),
C("muted","#61656c","oklch(0.74 0.015 265)","Secondary text: meta lines, captions, placeholders. AA on bg, surface and surface-2 in both themes."),
C("line","#e6e8eb","oklch(0.31 0.015 265)","Hairlines between rows and around cards. Decorative only: never the only boundary of a control."),
C("line-strong","#8a8f96","oklch(0.52 0.015 265)","Control borders (inputs, outlined chips): >= 3:1 against surface."),
C("brand","#d42a20","#d42a20","Official Rega24 red from the logo. Primary action fill, active nav state, selected pin, progress. White text on it is 5.06:1."),
C("brand-hover","#bf261d","#bf261d","Hover/pressed fill of brand actions."),
C("brand-ink","#ffffff","#ffffff","Text and icons on brand, brand-deep and the hero band."),
C("brand-text","#a52119","#ef8a83","Red text and icons on content surfaces (links, selected chip label, prices). AA in both themes."),
C("brand-soft","#fcefee","#3a1210","Tint behind selected chips, icon wells of categories, empty-state disc."),
C("brand-glow","#e53832","#e53832","Logo highlight. Decoration and large text on deep red only."),
C("brand-deep","#9b1f15","#9b1f15","Hero band lower edge, pressed CTA, banner shadow tone."),
C("brand-deeper","#6b120a","#6b120a","Browser theme colour, deepest band tone."),
C("brand-night","#2b0805","#2b0805","Darkest logo edge; shadow tint only."),
C("logo-surface","#dc0201","#dc0201","Backing behind official artwork only. Never a UI fill."),
C("glass-fill","rgba(255, 255, 255, 0.62)","rgba(26, 29, 36, 0.6)","Lower stop of the liquid glass body (nav, search, map controls, sheets). Text contrast is verified against this, the most transparent stop."),
C("glass-sheen","rgba(255, 255, 255, 0.86)","rgba(64, 68, 80, 0.62)","Upper stop of the liquid glass body: the light that pools at the top edge."),
C("glass-fill-strong","rgba(255, 255, 255, 0.88)","rgba(26, 29, 36, 0.84)","Glass where text sits on busy content (map sheet body) and the reduced-transparency fallback."),
C("glass-rim","rgba(255, 255, 255, 0.98)","rgba(255, 255, 255, 0.3)","Bright end of the specular rim (top-start corner)."),
C("glass-edge","rgba(255, 255, 255, 0.45)","rgba(255, 255, 255, 0.08)","Quiet end of the specular rim."),
C("pearl-top","#ffffff","oklch(0.26 0.014 265)","Top stop of the pearl glass panels (Home hero, title bands, profile cover, account header). Replaces the large red fields of V1–V3."),
C("pearl-bottom","#f2efec","oklch(0.215 0.013 265)","Bottom stop of the pearl glass panels: a warm pearl by day, a soft graphite by night."),
C("aura","rgba(212, 42, 32, 0.05)","rgba(212, 42, 32, 0.1)","Ambient red light behind content, so the glass always has colour to refract. Decorative only."),
C("glass-glint","rgba(255, 255, 255, 0.75)","rgba(255, 255, 255, 0.1)","Natural light: a soft highlight pooled at the top-start of every glass surface."),
C("glass-depth","rgba(43, 8, 5, 0.06)","rgba(0, 0, 0, 0.35)","Inner lower shade that gives glass its thickness."),
C("card-top","#ffffff","oklch(0.235 0.015 265)","Top stop of cards: light falls from above, so cards are a touch lighter at the top."),
C("card-hi","rgba(255, 255, 255, 1)","rgba(255, 255, 255, 0.07)","1px inner top highlight on cards and wells."),
C("light","rgba(255, 248, 240, 0.9)","rgba(120, 140, 200, 0.08)","Ambient daylight (light) or cool moonlight (dark) at the top-start of the page. Decorative only."),
C("selected-pill","rgba(23, 31, 41, 0.07)","rgba(255, 255, 255, 0.12)","Selected segment in segmented controls. The nav selection is solid brand."),
C("scrim","rgba(23, 31, 41, 0.4)","rgba(0, 0, 0, 0.55)","Behind modal sheets and dialogs."),
C("success","#137a3a","#5fd18a","Open now, saved, verified states. Always with a text label."),
C("warning","#8f5600","#f2b54a","Closing soon / opens soon. Always with a text label."),
C("danger","#b3261e","#ff8a80","Errors and destructive actions. Distinct from brand by always pairing an icon and words."),
C("sun","oklch(0.78 0.16 75)","oklch(0.82 0.14 82)","Filled rating stars only."),
C("map-land","#eef0ec","#1d2026","Illustrative map ground."),
C("map-park","#dde9d6","#20302a","Map parks."),
C("map-water","#cfe0ea","#1a2a38","Map water."),
C("map-road","#ffffff","#2c3038","Map roads."),
]
S=lambda n,v,u:{"name":n,"value":v,"usage":u}
tokens={"name":"Rega24 — Calm Luxury 3D Liquid Glass 2026","version":4,
"meta":{"source":"github","repo":"rebar9988-max/Rega","ref":"claude/design-system-extraction-b3ax2w","paths":{"tokens":["src/app/globals.css"],"docs":["docs/BRAND-COLORS.md","docs/DESIGN_SYSTEM.md","CLAUDE.md"],"assets":["public/brand"]},"components":{"Button":"src/components/ui/Button.tsx","Chip":"src/components/ui/Badge.tsx","EmptyState":"src/components/ui/EmptyState.tsx","Rating":"src/components/ui/Rating.tsx","PageHeader":"src/components/ui/PageHeader.tsx"},"synced":"2026-12-04","note":"Brand reds, ink, pearl ground, fonts and dark-theme neutrals are extracted from the code; glass, map, status and spacing scales are the new Luxury Adaptive Glass layer."},
"color":{"themes":[{"id":"light","name":"Light"},{"id":"dark","name":"Dark"}],"tokens":colors},
"type":{"fonts":[],
 "families":{"rtl":"\"Vazirmatn\", \"Vazirmatn Variable\", Tahoma, system-ui, sans-serif","sans":"\"DM Sans\", \"DM Sans Variable\", \"Vazirmatn\", system-ui, sans-serif","display":"\"Plus Jakarta Sans\", \"Plus Jakarta Sans Variable\", \"DM Sans\", \"Vazirmatn\", system-ui, sans-serif"},
 "groups":[
  {"name":"Kurdish and Arabic script","family":"rtl","styles":[
   {"name":"display-rtl","fontSize":"30px","lineHeight":"44px","fontWeight":700,"sample":"هەموو خزمەتگوزارییەکان لە یەک شوێن","usage":"One per screen: home hero, profile name on desktop."},
   {"name":"title-1-rtl","fontSize":"24px","lineHeight":"36px","fontWeight":700,"sample":"بازرگانییە نزیکەکان","usage":"Screen titles."},
   {"name":"title-2-rtl","fontSize":"19px","lineHeight":"30px","fontWeight":700,"sample":"پۆلەکان","usage":"Section headings."},
   {"name":"headline-rtl","fontSize":"16px","lineHeight":"26px","fontWeight":600,"sample":"چێشتخانە و کافێ","usage":"Card titles, list row titles."},
   {"name":"body-rtl","fontSize":"16px","lineHeight":"28px","fontWeight":400,"sample":"بازرگانی و خزمەتگوزارییەکانی دەوروبەرت، ڕیزکراو بەپێی دووری.","usage":"Running text. Never lighter than 400, no letter-spacing."},
   {"name":"label-rtl","fontSize":"14px","lineHeight":"22px","fontWeight":600,"sample":"ئێستا کراوەیە","usage":"Buttons, chips, nav labels."},
   {"name":"caption-rtl","fontSize":"12px","lineHeight":"20px","fontWeight":500,"sample":"هێشتا هیچ هەڵسەنگاندنێک نییە","usage":"Meta lines. Smallest size allowed."}]},
  {"name":"Latin","family":"sans","styles":[
   {"name":"display","family":"display","fontSize":"34px","lineHeight":"40px","fontWeight":800,"letterSpacing":"-0.02em","sample":"All services in one place","usage":"One per screen."},
   {"name":"title-1","family":"display","fontSize":"26px","lineHeight":"32px","fontWeight":700,"letterSpacing":"-0.01em","sample":"Businesses nearby","usage":"Screen titles."},
   {"name":"title-2","family":"display","fontSize":"20px","lineHeight":"26px","fontWeight":700,"sample":"Categories","usage":"Section headings."},
   {"name":"headline","fontSize":"16px","lineHeight":"22px","fontWeight":600,"sample":"Food & Restaurants","usage":"Card and row titles."},
   {"name":"body","fontSize":"16px","lineHeight":"24px","fontWeight":400,"sample":"Businesses and services around you, sorted by distance.","usage":"Running text; inputs are always 16px."},
   {"name":"label","fontSize":"14px","lineHeight":"20px","fontWeight":600,"sample":"Open now","usage":"Buttons, chips, nav labels."},
   {"name":"caption","fontSize":"12px","lineHeight":"16px","fontWeight":500,"sample":"No reviews yet","usage":"Meta lines. Smallest size allowed."}]}]},
"spacing":{"tokens":[S("space-1","4px","Icon-to-label gap inside chips."),S("space-2","8px","Gap between chips; inner gap in rows."),S("space-3","12px","Card inner padding (compact); grid gap on phones."),S("space-4","16px","Screen gutter on phones; card padding."),S("space-5","20px","Section gap inside a card group."),S("space-6","24px","Gap between sections on phones; gutter on tablets."),S("space-8","32px","Gap between sections on desktop; desktop gutter."),S("space-12","48px","Hero padding on desktop."),S("tap-min","44px","Minimum hit area of every interactive element: buttons (small ones too), chips, nav items, icon buttons, pins, rows and links."),S("nav-height","64px","Floating glass nav height."),S("content-max","1240px","Max content width on desktop.")]},
"radius":{"tokens":[S("radius-xs","8px","Icon wells inside chips, small thumbnails."),S("radius-sm","12px","Inputs, category icon wells, map controls."),S("radius-md","16px","Cards, list groups, tiles."),S("radius-lg","22px","Floating glass nav, search capsule on desktop."),S("radius-xl","28px","Bottom sheets (top corners), hero band lower corners."),S("radius-pill","999px","Buttons, chips, segmented controls, nav selection pill.")]},
"shadow":{"note":"Light and quiet: one contact layer plus one soft ambient layer. No glossy 3D, no stacked brand glows.","tokens":[
 {"name":"shadow-xs","value":{"light":"0 1px 2px rgba(23, 31, 41, 0.06)","dark":"0 1px 2px rgba(0, 0, 0, 0.4)"},"usage":"Chips, small controls on surface."},
 {"name":"shadow-card","value":{"light":"0 1px 2px rgba(23, 31, 41, 0.034), 0 6px 20px -12px rgba(23, 31, 41, 0.119)","dark":"0 1px 2px rgba(0, 0, 0, 0.297), 0 8px 24px -14px rgba(0, 0, 0, 0.51)"},"usage":"Cards and list groups at rest."},
 {"name":"shadow-float","value":{"light":"inset 0 1px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 0 rgba(255, 255, 255, 0.35), 0 1px 1px rgba(43, 8, 5, 0.051), 0 6px 12px -6px rgba(43, 8, 5, 0.119), 0 22px 44px -20px rgba(43, 8, 5, 0.289)","dark":"inset 0 1px 0 rgba(255, 255, 255, 0.16), inset 0 -1px 0 rgba(255, 255, 255, 0.04), 0 1px 1px rgba(0, 0, 0, 0.425), 0 6px 12px -6px rgba(0, 0, 0, 0.425), 0 22px 44px -18px rgba(0, 0, 0, 0.68)"},"usage":"Liquid glass: inner top light, inner lower glint, a contact shadow and a long ambient shadow (three depths)."},
 {"name":"shadow-brand","value":{"light":"inset 0 1px 0 rgba(255, 255, 255, 0.38), inset 0 -2px 4px rgba(107, 18, 10, 0.35), 0 1px 2px rgba(107, 18, 10, 0.3), 0 10px 22px -10px rgba(212, 42, 32, 0.5)","dark":"inset 0 1px 0 rgba(255, 255, 255, 0.3), inset 0 -2px 4px rgba(0, 0, 0, 0.35), 0 1px 2px rgba(0, 0, 0, 0.5), 0 10px 22px -10px rgba(0, 0, 0, 0.75)"},"usage":"Soft 3D red: primary buttons, the nav selection pill, the selected pin. Inner top light, inner lower shade, contact and ambient shadow."},
 {"name":"shadow-soft3d","value":{"light":"inset 0 1px 0 rgba(255, 255, 255, 1), inset 0 -2px 3px rgba(43, 8, 5, 0.06), 0 1px 2px rgba(43, 8, 5, 0.08), 0 8px 18px -10px rgba(43, 8, 5, 0.22)","dark":"inset 0 1px 0 rgba(255, 255, 255, 0.09), inset 0 -2px 3px rgba(0, 0, 0, 0.3), 0 1px 2px rgba(0, 0, 0, 0.5), 0 8px 18px -10px rgba(0, 0, 0, 0.7)"},"usage":"Soft 3D pearl: secondary buttons, icon buttons, dock wells."},
 {"name":"shadow-cta","value":{"light":"0 6px 16px -8px rgba(212, 42, 32, 0.55)","dark":"0 6px 16px -8px rgba(0, 0, 0, 0.7)"},"usage":"Primary brand button only."}]},
"blur":{"note":"backdrop-filter radius of the glass layer; always paired with saturate(180%).","tokens":[S("blur-glass","24px","Nav, search, map controls, tinted glass on ruby."),S("blur-sheet","28px","Bottom sheets and dialogs.")]},
"duration":{"note":"Motion timing values (no motion family exists, so kept as plain values).","tokens":[S("dur-fast","140ms","Hover, press, chip toggle."),S("dur-base","220ms","Nav pill slide, sheet snap, screen fade."),S("dur-slow","380ms","Screen enter, sheet rise, nav pill glide."),S("ease-standard","cubic-bezier(0.2, 0.8, 0.2, 1)","Fades, presses, colour changes."),S("ease-glide","cubic-bezier(0.32, 1.25, 0.5, 1)","Nav pill and selected pin: a small, liquid overshoot.")]}}
json.dump(tokens,open('sys/project/tokens.json','w'),ensure_ascii=False,indent=1)
# tokens.css for prototype/tests (same compile rule as the system page)
def val(t,th): v=t["value"]; return v if isinstance(v,str) else v.get(th,v["light"])
out=[":root,[data-theme=\"light\"]{"]
out+= [f"--{t['name']}:{val(t,'light')};" for t in colors+tokens["shadow"]["tokens"]]
out+=["}","[data-theme=\"dark\"]{"]+[f"--{t['name']}:{val(t,'dark')};" for t in colors+tokens["shadow"]["tokens"]]+["}",":root{"]
for f in ["spacing","radius","blur","duration"]: out+=[f"--{t['name']}:{t['value']};" for t in tokens[f]["tokens"]]
for k,v in tokens["type"]["families"].items(): out.append(f"--font-{k}:{v};")
out.append("}")
open('tokens.css','w').write("\n".join(out))
print(len(colors),"colors ok")
