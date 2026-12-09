const {chromium}=require('playwright');const fs=require('fs');
const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:1100}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/proto/index.html');await p.addScriptTag({content:axe});await p.waitForTimeout(300);
const screens=['home','search','nearby','biz','cats','account','ai'];
const go=async s=>{if(await p.locator('#app .scrim').count())await p.locator('#app button[data-close]').click();await p.locator('#app [data-nav="home"]:visible').first().click().catch(()=>{});
 if(s==='home')return; if(s==='biz'){await p.locator('#app [data-biz="1"]:visible').first().click();return}
 if(s==='ai'){await p.locator('#app [data-ai]:visible').first().click();return} if(s==='cats'){await p.locator('#app a[data-nav="cats"]:visible').first().click();return}
 await p.locator(`#app [data-nav="${s}"]:visible`).first().click()};
const out={runs:0,violations:{},viol:0,overflow:[],pillMiss:[],clipped:new Set(),small24:new Set(),small44:new Set(),targets:0,shots:[]};
for(const d of ['phone','tablet','desktop'])for(const th of ['light','dark'])for(const l of ['ckb','en']){
 await p.click('#d-'+d);await p.click('#t-'+th);await p.click('#l-'+l);await p.waitForTimeout(300);
 for(const s of screens){await go(s);await p.waitForTimeout(650);
  const r=await p.evaluate(async()=>{const res=await axe.run('#app',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
   const app=document.getElementById('app');const scr=app.querySelector('.scr')||app.firstElementChild;
   const ov=scr.scrollWidth>scr.clientWidth+1;const clip=[];for(const el of app.querySelectorAll('*')){if(![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;if(!el.getClientRects().length)continue;const cs=getComputedStyle(el);const tx=(el.textContent||'').trim().slice(0,20);if(el.scrollWidth>el.clientWidth+1&&cs.overflowX!=='visible'){clip.push('self:'+tx);continue}const r=el.getBoundingClientRect();let a=el.parentElement;while(a&&a!==app.parentElement){const ac=getComputedStyle(a);if(ac.overflowX!=='visible'){const ar=a.getBoundingClientRect();if(r.left<ar.left-1||r.right>ar.right+1){clip.push('anc:'+tx);break}}a=a.parentElement}}const pl=app.querySelector('.lg-nav-pill'),cb=app.querySelector('.lg-nav [aria-current]');let pm=false;if(pl&&cb){const a=pl.getBoundingClientRect(),c=cb.getBoundingClientRect(),x=c.left+c.width/2;pm=!(x>a.left&&x<a.right)}
   const els=[...app.querySelectorAll('button,a,input,select,label.lg-row')].filter(e=>!e.closest('label.lg-row')||e.matches('label')).filter(e=>{const c=e.getBoundingClientRect();return c.width>0&&c.height>0&&getComputedStyle(e).visibility!=='hidden'});
   const sm=els.map(e=>{return {m:Math.min(e.offsetWidth,e.offsetHeight),k:(e.className||e.tagName)+'|'+(e.getAttribute('aria-label')||e.textContent.trim().slice(0,24))}});
   return {v:res.violations.map(v=>({id:v.id,n:v.nodes.length,t:v.nodes[0]&&v.nodes[0].target.join(' ')})),ov,pm,clip,n:els.length,s24:sm.filter(x=>x.m<24).map(x=>x.k),s44:sm.filter(x=>x.m<44).map(x=>x.k)}});
  out.runs++;out.targets+=r.n;r.v.forEach(v=>{out.viol+=v.n;out.violations[v.id]=(out.violations[v.id]||[]).concat(`${d}/${th}/${l}/${s}: ${v.t}`)});
  r.clip.forEach(x=>out.clipped.add(`${d}/${l}/${s}: ${x}`));if(r.pm)out.pillMiss.push(`${d}/${th}/${l}/${s}`);if(r.ov)out.overflow.push(`${d}/${th}/${l}/${s}`);r.s24.forEach(x=>out.small24.add(x));r.s44.forEach(x=>out.small44.add(x));
  const key=`${d}-${th}-${l}-${s}`;if(['phone-light-ckb-home','phone-light-ckb-nearby','phone-light-ckb-biz','phone-dark-en-search','tablet-light-ckb-nearby','desktop-light-ckb-home','desktop-light-en-search','phone-light-ckb-ai'].includes(key)){await p.locator('#device').screenshot({path:`shots2/m-${key}.png`});out.shots.push(key)}
 }}
await p.click('#tab-compare');await p.waitForTimeout(100);await p.locator('.cmp').screenshot({path:'shots2/compare.png'});
out.clipped=[...out.clipped];out.small24=[...out.small24];out.small44=[...out.small44];out.errors=errs;
fs.writeFileSync('measure.json',JSON.stringify(out,null,1));
console.log(JSON.stringify({runs:out.runs,viol:out.viol,ids:Object.keys(out.violations),overflow:out.overflow.length,pillMiss:out.pillMiss,clipped:out.clipped.slice(0,30),nclip:out.clipped.length,targets:out.targets,s24:out.small24.length,s44:out.small44.slice(0,12),errors:errs}));
await b.close()})();
