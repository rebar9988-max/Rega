import json,re,math
T=json.load(open('sys/project/tokens.json'))
col={t['name']:t['value'] for t in T['color']['tokens']}
def oklch(L,C,h):
    a=C*math.cos(math.radians(h)); b=C*math.sin(math.radians(h))
    l=(L+0.3963377774*a+0.2158037573*b)**3; m=(L-0.1055613458*a-0.0638541728*b)**3; s=(L-0.0894841775*a-1.2914855480*b)**3
    r=4.0767416621*l-3.3077115913*m+0.2309699292*s; g=-1.2684380046*l+2.6097574011*m-0.3413193965*s; bb=-0.0041960863*l-0.7034186147*m+1.7076147010*s
    f=lambda x: max(0,min(1, 1.055*x**(1/2.4)-0.055 if x>0.0031308 else 12.92*x))
    return [f(r),f(g),f(bb)],1
def parse(v):
    if v.startswith('#'): h=v[1:]; return [int(h[i:i+2],16)/255 for i in (0,2,4)],1
    if v.startswith('oklch'): L,C,h=map(float,re.findall(r'[\d.]+',v)); return oklch(L,C,h)
    n=list(map(float,re.findall(r'[\d.]+',v))); return [x/255 for x in n[:3]],n[3]
def lum(c): 
    f=lambda x: x/12.92 if x<=0.04045 else ((x+0.055)/1.055)**2.4
    return 0.2126*f(c[0])+0.7152*f(c[1])+0.0722*f(c[2])
def over(fg,bg):
    c,a=parse(fg); b,_=parse(bg) if isinstance(bg,str) else (bg,1)
    return [c[i]*a+b[i]*(1-a) for i in range(3)]
def ratio(a,b): la,lb=sorted([lum(a),lum(b)],reverse=True); return (la+0.05)/(lb+0.05)
pairs=[("ink","bg",4.5),("ink","surface",4.5),("ink","surface-2",4.5),("muted","bg",4.5),("muted","surface",4.5),("muted","surface-2",4.5),
("brand-text","surface",4.5),("brand-text","bg",4.5),("brand-text","brand-soft",4.5),("brand-ink","brand",4.5),("brand-ink","brand-hover",4.5),("brand-ink","brand-deep",4.5),
("success","surface",4.5),("warning","surface",4.5),("danger","surface",4.5),("line-strong","surface",3),("brand","surface",3),("ink","glass-fill:bg",4.5),("muted","glass-fill:bg",4.5),("ink","glass-fill:surface-2",4.5),("muted","glass-fill:surface-2",4.5),("ink","glass-fill-strong:brand",4.5),("muted","glass-fill-strong:brand",4.5),("ink","pearl-top",4.5),("muted","pearl-top",4.5),("brand-text","pearl-top",4.5),("ink","pearl-bottom",4.5),("muted","pearl-bottom",4.5),("brand-text","pearl-bottom",4.5),("muted","glass-fill:pearl-bottom",4.5),("ink","card-top",4.5),("muted","card-top",4.5),("brand-text","card-top",4.5),("ink","glass-glint:glass-fill-strong:bg",4.5),("muted","glass-fill-strong:map-water",4.5),("ink","glass-fill-strong:map-land",4.5),("muted","glass-fill-strong:map-land",4.5),("brand-text","glass-fill:bg",4.5),("ink","glass-fill:map-water",4.5),("muted","glass-fill:map-water",4.5),("ink","aura:bg",4.5),("muted","aura:bg",4.5)]
res=[];bad=0
for th in ['light','dark']:
    v={k:(x if isinstance(x,str) else x[th]) for k,x in col.items()}
    for fg,bg,need in pairs:
        if bg.count(':')==2: g1,g2,base=bg.split(':'); B=over(v[g1],over(v[g2],v[base]))
        elif ':' in bg: g,base=bg.split(':'); B=over(v[g],v[base])
        else: B=over(v[bg],'#000000') if not v[bg].startswith('rgba') else None
        F=over(v[fg],B)
        r=ratio(F,B); ok=r>=need; bad+=not ok
        res.append({"theme":th,"fg":fg,"bg":bg,"ratio":round(r,2),"min":need,"pass":ok})
json.dump(res,open('contrast.json','w'),indent=0)
for r in res:
    if not r['pass']: print("FAIL",r)
print(len(res),"pairs,",bad,"fail; min ratio",min(r['ratio'] for r in res))
