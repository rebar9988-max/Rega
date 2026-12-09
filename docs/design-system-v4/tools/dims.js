const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const out={};
for(const [k,f] of [['v3','v3/index.html'],['v4','proto/index.html']]){const p=await b.newPage({viewport:{width:1600,height:1100}});
await p.goto('file://'+process.cwd()+'/'+f);await p.waitForTimeout(600);const r={};
const h=async(sel)=>p.evaluate(s=>{const e=[...document.querySelectorAll('#app '+s)].find(x=>x.offsetHeight);return e?e.offsetHeight:null},sel);
for(const d of ['phone','desktop']){await p.click('#d-'+d);await p.waitForTimeout(700);
 r[d+'.homeHero']=await h('.home-hero');r[d+'.firstBiz']=await p.evaluate(()=>{const e=[...document.querySelectorAll('#app .lg-biz')].find(x=>x.offsetHeight);return e.getBoundingClientRect().top/ (document.getElementById('scaler').getBoundingClientRect().width/document.getElementById('scaler').offsetWidth)-document.getElementById('app').getBoundingClientRect().top/(document.getElementById('scaler').getBoundingClientRect().width/document.getElementById('scaler').offsetWidth)});
 r[d+'.bizCard']=await h('.lg-biz');r[d+'.catWell']=await h('.lg-cat-well');
 if(d==='desktop')r['desktop.header']=await h('.dhead');
 await p.locator('#app [data-nav="search"]:visible').first().click();await p.waitForTimeout(700);r[d+'.band']=await h('.band');
 await p.locator('#app [data-biz="2"]:visible').first().click();await p.waitForTimeout(700);r[d+'.cover']=await h('.pcover');
 await p.locator('#app [data-nav="home"]:visible').first().click();await p.waitForTimeout(500);}
out[k]=r;await p.close()}
console.log(JSON.stringify(out));require('fs').writeFileSync('dims34.json',JSON.stringify(out));await b.close()})();
