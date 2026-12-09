import json,base64,re,os,sys
sys.path.insert(0,'.')
from icons import I,CATS
B='/home/user/Rega/public/brand/'
d=lambda f,m: f'data:{m};base64,'+base64.b64encode(open(B+f,'rb').read()).decode()
IMG={"wordmark":d('rega24-header-wordmark-240.webp','image/webp'),"badge":d('rega24-badge-96.webp','image/webp'),"badgeSm":d('rega24-badge-192.webp','image/webp'),"banner":"data:image/webp;base64,"+base64.b64encode(open('banner-crop.webp','rb').read()).decode()}
tok=open('tokens.css').read()
dark=re.search(r'\[data-theme="dark"\]\{(.*?)\}',tok,re.S).group(1)
tok+='\n@media (prefers-color-scheme:dark){:root:not([data-theme]){'+dark+'}}\n.app[dir="ltr"]{font-family:var(--font-sans);line-height:1.5}\n'
bun=open('sys/project/components/bundle.css').read()
ic=lambda n: f'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{I[n]}"/></svg>'
FS='box-shadow:inset 0 1px 0 rgb(255 255 255 / .9), 0 1px 2px rgb(43 8 5 / .08), 0 18px 36px -18px rgb(43 8 5 / .38)'
tile=lambda n,l,feat=False: (f'<div style="border-radius:22px;padding:14px 6px;display:grid;justify-items:center;gap:6px;font:600 12px/1.4 Vazirmatn,sans-serif;text-align:center;'+
 ('background:linear-gradient(165deg,#c8111a 0%,#a90b10 60%,#85070b 100%);color:#fff;border:1px solid rgb(255 255 255 / .55);box-shadow:inset 0 1px 0 rgb(255 255 255 / .35), inset 0 -2px 0 rgb(0 0 0 / .14), 0 20px 36px -18px rgb(150 9 13 / .8)' if feat else
  f'background:linear-gradient(180deg,rgb(255 255 255 / .96) 0%,rgb(255 255 255 / .82) 100%);color:#a52119;border:1px solid rgb(255 255 255 / .95);{FS}')+f'">{ic(n)}<span style="color:{"#fff" if feat else "#171f29"}">{l}</span></div>')
card=lambda n,l: f'<div style="display:flex;gap:12px;align-items:center;padding:14px;border-radius:22px;border:1px solid rgb(255 255 255 / .95);background:linear-gradient(180deg,#fff 0%,#fff 70%,#f8f6f6 100%);{FS}"><span style="display:grid;place-items:center;width:64px;height:64px;border-radius:14px;background:#f7f7f8;color:#a52119">{ic(n)}</span><span><b style="display:block;font:700 15px/1.5 Vazirmatn">{l}</b><span style="font:13px Vazirmatn;color:#676b72">هێشتا هیچ هەڵسەنگاندنێک نییە</span></span></div>'
BEFORE=f'''<div style="position:absolute;inset:0;overflow:hidden;direction:rtl;font-family:Vazirmatn,sans-serif;background:radial-gradient(80% 40% at 50% 0%,rgb(212 20 26 / .06),transparent 70%),#f8f7f6">
<div style="background:radial-gradient(70% 160% at 85% -30%,rgb(255 255 255 / .07),transparent 60%),linear-gradient(180deg,#c20f16 0%,#b30d13 100%);padding-bottom:10px">
<div style="height:34px;display:flex;align-items:center;justify-content:space-between;padding:0 24px;color:#fff;font:600 14px DM Sans;direction:ltr"><span>9:41</span><span>●●● ▮</span></div>
<div style="margin:0 10px;border-radius:24px;border:1px solid rgb(255 255 255 / .38);background:linear-gradient(180deg,rgb(255 255 255 / .12),rgb(255 255 255 / .05));box-shadow:inset 0 1px 0 rgb(255 255 255 / .45),inset 0 -1px 0 rgb(255 255 255 / .1),0 18px 40px -22px rgb(43 8 5 / .85);padding:8px 16px;display:flex;justify-content:flex-end"><span style="display:grid;place-items:center;width:44px;height:44px;border-radius:14px;color:#fff;background:rgb(255 255 255 / .14)"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></span></div></div>
<div style="background:radial-gradient(70% 90% at 0% 110%,rgb(255 80 80 / .16),transparent 60%),linear-gradient(180deg,#b30d13 0%,#9c0a0f 55%,#85070b 100%);border-end-start-radius:28px;border-end-end-radius:28px;padding:18px 16px 46px;color:#fff;text-align:center">
<img src="{IMG['badgeSm']}" alt="" style="width:76px;height:76px;border-radius:18px;box-shadow:0 0 0 1px rgb(255 255 255 / .55),0 8px 18px -8px rgb(43 8 5 / .8)">
<h2 style="margin:12px 0 0;font:700 25px/1.45 Vazirmatn;text-shadow:0 2px 14px rgb(70 4 6 / .45)">هەموو بازرگانییەکان، خزمەتگوزارییەکان و شوێنەکان لە یەک شوێن</h2></div>
<div style="margin:-28px 16px 0;position:relative;border-radius:18px;border:1px solid rgb(255 255 255 / .95);background:linear-gradient(180deg,rgb(255 255 255 / .97),rgb(255 255 255 / .9));box-shadow:inset 0 1px 0 #fff,0 2px 8px rgb(70 4 6 / .2),0 28px 56px -24px rgb(70 4 6 / .75);display:flex;align-items:center;gap:8px;padding:8px 8px 8px 14px;color:#676b72;font-size:14px"><span style="flex:1;padding-inline-start:6px">بازرگانی، خزمەتگوزاری یان شارێک بگەڕێ...</span><span style="padding:10px 16px;border-radius:999px;color:#fff;font-weight:600;background-image:linear-gradient(180deg,#d42a20,#9b1f15);box-shadow:inset 0 1px 0 rgb(255 255 255 / .24),inset 0 -2px 0 rgb(0 0 0 / .14),0 8px 18px -10px rgb(212 42 32 / .7)">گەڕان</span></div>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:22px 16px 0">{tile("plane","گەشت و گواستنەوە",True)}{tile("legal","یاسایی")}{tile("food","چێشتخانە")}{tile("health","تەندروستی")}{tile("auto","ئۆتۆمبێل")}{tile("beauty","جوانکاری")}</div>
<div style="padding:22px 16px 0;display:grid;gap:12px"><b style="font:700 19px Vazirmatn;color:#171f29">بازرگانییە نزیکەکان</b>{card("food","چێشتخانەی نموونە")}{card("legal","ڕاوێژکاریی یاسایی نموونە")}</div></div>'''
def build(results=None):
    s=open('proto_src.html').read()
    s=s.replace('/*TOKENS*/',tok).replace('/*BUNDLE*/',bun)
    s=s.replace('/*ICONS*/null',json.dumps(I)).replace('/*CATS*/null',json.dumps(CATS,ensure_ascii=False)).replace('/*IMG*/null',json.dumps(IMG)).replace('/*RESULTS*/null',json.dumps(results,ensure_ascii=False) if results else 'null')
    s=s.replace("/*BEFORE*/''",json.dumps(BEFORE,ensure_ascii=False))
    os.makedirs('proto',exist_ok=True); open('proto/index.html','w').write(s); print('built',len(s)//1024,'KB')
if __name__=='__main__':
    r=json.load(open('results.json')) if len(sys.argv)>1 else None
    build(r)
