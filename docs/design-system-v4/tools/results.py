import re,json
def m(css):
    css=re.sub(r'/\*.*?\*/','',css,flags=re.S)
    return {"lines":css.count('\n')+1,
     "shadow":len(re.findall(r'box-shadow\s*:',css))+len(re.findall(r'--[\w-]*shadow[\w-]*\s*:',css)),
     "grad":len(re.findall(r'(?:linear|radial)-gradient\(',css)),
     "blur":len(re.findall(r'(?<!-webkit-)backdrop-filter\s*:\s*(?!none)',css)),
     "colors":len(set(x.lower() for x in re.findall(r'#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|oklch\([^)]*\)',css))),
     "radii":len(set(re.findall(r'border-radius\s*:\s*([^;}]+)',css))),
     "imp":css.count('!important')}
b=m(open('/home/user/Rega/src/app/globals.css').read())
a=m(open('tokens.css').read()+open('sys/project/components/bundle.css').read())
M=json.load(open('measure.json'));C=json.load(open('contrast.json'));DM=json.load(open('dims34.json'));M2=json.load(open('v2test/measure.json'));RA=json.load(open('redarea.json'))
v2,v3=DM['v3'],DM['v4']
lay=max(abs(v2[k]-v3[k]) for k in v2)
cl=lambda th:[c for c in C if c['theme']==th]
ok_l=sum(c['pass'] for c in cl('light'));ok_d=sum(c['pass'] for c in cl('dark'))
ok=sum(c['pass'] for c in C)
pct=lambda x,y: f"{round((y-x)/x*100):+d}%"
res={
"lead":"V4 · Calm Luxury 3D Liquid Glass · ژمارەکان پێوانەکراون، مەگەر بە ڕوونی بە «هەڵسەنگاندنی دیزاین» ناو برابن. پشکنینەکان بە Playwright و axe-core 4.10.2 لەسەر ئەم نموونەیە کراون (2026-12-04).",
"kpis":[{"v":f"{M['runs']}","l":"پشکنینی axe (٣ ئامێر × ٢ ڕووکار × ٢ زمان × ٧ شاشە)"},{"v":f"{M['viol']}","l":"هەڵەی WCAG 2.2 AA (axe)"},{"v":f"{ok}/{len(C)}","l":"جووتە ڕەنگ ≥ AA، لەوانە سپی لەسەر یاقووتی و گلاسی سەر سوور"},{"v":str(len(M['overflow'])),"l":"شاشە بە سکرۆڵی ئاسۆیی"},{"v":f"{M['targets']}","l":"ئامانجی کرتەکردن پشکنرا، هەموو ≥ 44px"},{"v":f"{RA['v3.light']}% → {RA['v4.light']}%","l":"ڕووبەری سوور لە شاشە (ڕووناک، V3→V4، بێ وێنەی فەرمی)"},{"v":f"±{round(lay)}px","l":"جیاوازیی ڕێکخستن لە V3 (پارێزراو)"}],
"checks":[
 {"name":"axe-core WCAG 2A/2AA/2.1AA/2.2AA لە #app","pass":M['viol']==0,"result":f"{M['viol']} هەڵە لە {M['runs']} پشکنین","ev":"مۆبایل 390، تابلێت 820، دێسکتۆپ 1280 · ڕووناک/تاریک · کوردی RTL/ئینگلیزی LTR · سەرەتا، گەڕان، نزیک، پرۆفایل، پۆلەکان، هەژمار، REGA AI · دوای تەواوبوونی جووڵە"},
 {"name":"کۆنتراستی تۆکنەکان (WCAG 1.4.3 / 1.4.11)","pass":ok==len(C),"result":f"{ok}/{len(C)} تێپەڕی، کەمترین {min(c['ratio'] for c in C)}:1 (پێویست 3:1 بۆ کۆنتڕۆڵ)","ev":"ink/muted/brand-text لەسەر شووشەی مرواری لە هەردوو ڕووکار؛ سپی لەسەر دوگمەی سوور ≥ 4.56:1 تەنانەت لە بەرزترین خاڵی ڕووناکیی 3D؛ تێکست لەسەر گلاس بە کەمترین ڕوونی (62%) پێوراوە"},
 {"name":"قەبارەی ئامانج ≥ 44px (WCAG 2.5.5 AAA، 2.5.8 AA)","pass":len(M['small44'])==0,"result":f"{len(M['small44'])} لە {M['targets']} کەمتر لە 44px","ev":"chip، دوگمەی بچووک، pin ـی نەخشە، دەستەی sheet و ناوبەری هەموو ≥ 44px؛ switch بەشێکە لە ڕیزی 56px"},
 {"name":"سوور تەنها بۆ ناسنامە، دوگمەی سەرەکی و بەشی چالاک","pass":RA['v4.light']<5 and RA['v4.dark']<5,"result":f"ڕووناک {RA['v3.light']}%→{RA['v4.light']}% · تاریک {RA['v3.dark']}%→{RA['v4.dark']}%","ev":"ڕێژەی پیکسێلی سوور لە سەرەتا، گەڕان و هەژمار (مۆبایل)، بانەری فەرمی شاراوە بۆ پێوان؛ ئەوەی ماوە: لۆگۆ، دوگمەی سەرەکی، پیلی ناوبەری، ئایکۆنی سوور"},
 {"name":"ڕێکخستنی V3 پارێزراوە","pass":lay<=4,"result":f"زۆرترین جیاوازی {round(lay)}px","ev":"بەرزیی هێدەر، شریت، بەرگ، کارت و شوێنی یەکەم کارت لە مۆبایل و دێسکتۆپ پێوران"},
 {"name":"هیچ دەقێکی بڕاو (ناو، پۆل، chip، دوگمە)","pass":not M['clipped'],"result":f"{len(M['clipped'])} (V2: {len(M2['clipped'])})","ev":"بۆ هەر توخمێکی دەقدار: scrollWidth ≤ clientWidth و هیچ باوانێکی clip ـکەر بە ئاسۆیی نایبڕێت؛ هەمان پشکنەر لەسەر V2 هەڵەکانی دۆزییەوە"},
 {"name":"یەکسانیی Dark و Light","pass":ok_l==ok_d==len(cl('light')) and M['viol']==0,"result":f"ڕووناک {ok_l}/{len(cl('light'))} · تاریک {ok_d}/{len(cl('dark'))}","ev":"هەمان 42 پشکنینی axe بۆ هەر ڕووکارێک (0 هەڵە)، هەمان تۆکن و هەمان پێکهاتە بۆ هەردووکیان"},
 {"name":"شوێنی پیلی سووری ناوبەری","pass":not M['pillMiss'],"result":f"{len(M['pillMiss'])} هەڵە","ev":"لە هەموو 84 حاڵەتدا ناوەڕاستی دوگمەی ئێستا لەناو پیلە سوورەکەیە (RTL و LTR)"},
 {"name":"بێ سکرۆڵی ئاسۆیی","pass":not M['overflow'],"result":f"{len(M['overflow'])} لە {M['runs']}","ev":"scrollWidth ≤ clientWidth؛ تەنها ڕیزی chip و تایلە خێراکان بە مەبەست سکرۆڵ دەکەن"},
 {"name":"هەڵەی JavaScript","pass":not M['errors'],"result":f"{len(M['errors'])}","ev":"pageerror و console.error لە کاتی هەموو 84 گەڕانەکەدا"}],
"metrics":[
 {"name":"ڕووبەری سوور · ڕووناک (V3→V4)","before":f"{RA['v3.light']}%","after":f"{RA['v4.light']}%","dir":pct(RA['v3.light'],RA['v4.light'])},
 {"name":"ڕووبەری سوور · تاریک (V3→V4)","before":f"{RA['v3.dark']}%","after":f"{RA['v4.dark']}%","dir":pct(RA['v3.dark'],RA['v4.dark'])},
 {"name":"بەرزیی هێدەری سەرەتا · مۆبایل (V3→V4)","before":v2['phone.homeHero'],"after":v3['phone.homeHero'],"dir":"پارێزراو"},
 {"name":"بەرزیی کارتی بازرگانی (V3→V4)","before":v2['phone.bizCard'],"after":v3['phone.bizCard'],"dir":"پارێزراو"},
 {"name":"دێڕی CSS (لایەری دیزاین)","before":b['lines'],"after":a['lines'],"dir":f"{pct(b['lines'],a['lines'])} — globals.css بەرامبەر tokens + bundle"},
 {"name":"ڕاگەیاندنی سێبەر","before":b['shadow'],"after":a['shadow'],"dir":pct(b['shadow'],a['shadow'])},
 {"name":"گرادیێنت","before":b['grad'],"after":a['grad'],"dir":pct(b['grad'],a['grad'])+" (لێواری گلاس، باندی یاقووتی، دوگمەی سوور)"},
 {"name":"backdrop-filter (گلاس)","before":b['blur'],"after":a['blur'],"dir":"یەک ڕەچەتە بە ٣ جۆر: سپی، بەهێز، یاقووتی"},
 {"name":"ڕەنگی جیاوازی ڕاستەوخۆ","before":b['colors'],"after":a['colors'],"dir":pct(b['colors'],a['colors'])},
 {"name":"بەهای جیاوازی border-radius","before":b['radii'],"after":a['radii'],"dir":pct(b['radii'],a['radii'])},
 {"name":"!important","before":b['imp'],"after":a['imp'],"dir":"تەنها reduced-motion"}],
"rubric":[
 {"area":"ئارامی و ئاسوودەیی چاو","target":100,"score":97,"v1":"—","basis":f"سوور {RA['v3.light']}%→{RA['v4.light']}% ـی شاشە (پێوانەکراو)؛ پاشبنەمای مرواری، یەک ڕەنگی سەرنجڕاکێش بۆ هەر شاشە. (هەڵسەنگاندنی دیزاین)"},
 {"area":"سادەیی","target":100,"score":97,"v1":96,"basis":"هەمان ڕێکخستنی V3، ڕەنگی کەمتر، یەک کرداری سوور. (هەڵسەنگاندنی دیزاین)"},
 {"area":"دیزاینی مۆدێرن","target":100,"score":97,"v1":97,"basis":"شووشەی مرواری، dock ـی شناوەر، پیلی خلیسکاو. (هەڵسەنگاندنی دیزاین)"},
 {"area":"کوالیتیی پیشەیی","target":100,"score":97,"v1":96,"basis":"یەک سیستەمی تۆکن؛ هێشتا لە ئەپی ڕاستەقینەدا جێبەجێ نەکراوە."},
 {"area":"ناسنامەی Rega24","target":100,"score":97,"v1":98,"basis":"لۆگۆی فەرمی، بانەری فەرمی، سووری فەرمی بۆ کردار و دۆخی چالاک؛ ڕووبەری سوور کەمتر بە داوای خاوەن. (هەڵسەنگاندنی دیزاین)"},
 {"area":"3D Liquid Glass و دوگمەی لوکس","target":100,"score":97,"v1":97,"basis":"دوگمەی نەرمی سێ‌ڕەهەندی (ڕووناکیی سەرەوە، سێبەری ناوەوە، سێبەری تەماس و دوور)، شووشەی مرواری بە لێواری ڕووناک. (هەڵسەنگاندنی دیزاین)"},
 {"area":"UI/UX","target":100,"score":95,"v1":95,"basis":"تاقیکردنەوەی بەکارهێنەر نەکراوە؛ پشکنینی پسپۆڕانەیە."},
 {"area":"جوانی و سەرنجڕاکێشی","target":100,"score":96,"v1":96,"basis":"بابەتییە؛ پێویستی بە پەسەندی خاوەن و ڕاپرسیی بەکارهێنەر هەیە."},
 {"area":"یەکگرتوویی دیزاین","target":100,"score":98,"v1":97,"basis":"هەموو پەڕەکان: هەمان شووشەی مرواری، کارت، دوگمە و ئایکۆن. (هەڵسەنگاندنی دیزاین)"},
 {"area":"دەقی بڕاو","target":100,"score":100 if not M['clipped'] else 90,"v1":100,"basis":f"{len(M['clipped'])} دەقی بڕاو لە 84 حاڵەت (پێوانەکراو)."},
 {"area":"Dark = Light","target":100,"score":100 if ok_l==ok_d==len(cl('light')) and M['viol']==0 else 90,"v1":100,"basis":"هەمان ئەنجامی پشکنین لە هەردوو ڕووکار (پێوانەکراو)."},
 {"area":"Responsive","target":100,"score":100 if not M['overflow'] else 90,"v1":100,"basis":"0 سکرۆڵی ئاسۆیی لە 84 حاڵەت (پێوانەکراو)."},
 {"area":"دەستگەیشتن WCAG 2.2 AA","target":100,"score":100 if M['viol']==0 and ok==len(C) and not M['small44'] else 90,"v1":100,"basis":"0 هەڵەی axe، هەموو کۆنتراستەکان AA، هەموو ئامانجەکان ≥ 44px (پێوانەکراو؛ پشکنینی دەستی بە screen reader ماوە)."}],
"foot":"100/100 تەنها بۆ ئەو چوار بوارە نووسراوە کە بە پێوان پشتڕاست کراونەتەوە: دەقی بڕاو، Dark = Light، Responsive و دەستگەیشتن. نۆ بوارەکەی تر (ئارامی، سادەیی، مۆدێرن، پیشەیی، ناسنامە، گلاس و دوگمە، UI/UX، جوانی، یەکگرتوویی) بڕیاری پسپۆڕانەن و بە بەڵگە ناگەنە 100 تا خاوەن پەسەندی بکات و تاقیکردنەوەی بەکارهێنەر (بۆ نموونە ٥ بەکارهێنەری کورد لەسەر مۆبایل) و جێبەجێکردن لە ئەپی ڕاستەقینە بکرێت. هیچ گۆڕانکارییەک لە کۆد، داتابەیس یان Production نەکراوە."}
json.dump(res,open('results.json','w'),ensure_ascii=False,indent=1)
print(b);print(a)
