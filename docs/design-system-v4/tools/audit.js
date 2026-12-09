const {chromium}=require('playwright');
const B='http://localhost:3000';
const pages=['/ckb','/ckb/search?q=zagros','/ckb/businesses','/ckb/business/zagros-restaurant','/ckb/nearby','/ckb/ai','/ckb/travel','/ckb/projects','/ckb/settings','/ckb/smartlife','/en','/en/search'];
(async()=>{const b=await chromium.launch();const out={cutSearch:[],covered:[],shadows:{}};
for(const w of [320,360,390]) for(const th of ['light','dark']){
 const c=await b.newContext({viewport:{width:w,height:740},colorScheme:th,isMobile:true,hasTouch:true});
 await c.addInitScript(()=>{try{localStorage.setItem('rega-consent','1')}catch{}});
 const p=await c.newPage();
 for(const u of pages){
  await p.goto(B+u,{waitUntil:'networkidle',timeout:120000}).catch(e=>out.covered.push(u+' load '+e.message));
  await p.waitForTimeout(300);
  await p.evaluate(()=>{document.documentElement.style.scrollBehavior='auto';window.scrollTo(0,document.documentElement.scrollHeight)});await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{
   const cv=document.createElement('canvas').getContext('2d');const res={cut:[],cov:[]};
   for(const i of document.querySelectorAll('input[placeholder]')){
     const cs=getComputedStyle(i);if(i.offsetParent===null||cs.visibility=='hidden')continue;
     const ps=getComputedStyle(i,'::placeholder').fontSize||cs.fontSize;cv.font=`${cs.fontStyle} ${cs.fontWeight} ${ps} ${cs.fontFamily}`;
     const avail=i.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
     const need=cv.measureText(i.placeholder).width;
     if(need>avail+0.5)res.cut.push(`${i.name||i.type}:"${i.placeholder}" @${ps} need ${need.toFixed(0)} avail ${avail.toFixed(0)}`);}
      const nav=document.querySelector('[data-testid="bottom-nav"]');
   if(nav&&getComputedStyle(nav).display!='none'){
     const rects=[nav.getBoundingClientRect(),...[...nav.querySelectorAll('span.rounded-full')].map(s=>s.getBoundingClientRect())];
     const top=Math.min(...rects.map(r=>r.top));
     for(const el of document.querySelectorAll('main *, footer *')){
       if(nav.contains(el))continue;
       const own=[...el.childNodes].some(n=>n.nodeType==3&&n.textContent.trim())||/^(A|BUTTON|INPUT|SELECT|TEXTAREA|IMG|svg)$/i.test(el.tagName);
       if(!own)continue;const cs=getComputedStyle(el);if(cs.visibility=='hidden'||cs.position=='fixed')continue;
       let rs=[];if(/^(A|BUTTON|INPUT|SELECT|TEXTAREA|IMG|svg)$/i.test(el.tagName))rs=[el.getBoundingClientRect()];else for(const n of el.childNodes)if(n.nodeType==3&&n.textContent.trim()){const g=document.createRange();g.selectNodeContents(n);rs.push(...g.getClientRects())}
       for(const e of rs){if(!e.width||!e.height)continue;
       if(rects.some(n=>e.bottom>n.top+1&&e.top<n.bottom-1&&e.right>n.left&&e.left<n.right)){res.cov.push(`${el.tagName}.${(el.className&&el.className.baseVal===undefined?el.className:'').toString().slice(0,40)} "${(el.textContent||'').trim().slice(0,30)}" bottom ${e.bottom.toFixed(0)} navtop ${top.toFixed(0)}`);break;}}
     }}
   return res;});
  r.cut.forEach(x=>out.cutSearch.push(`${w} ${th} ${u} ${x}`));
  if(r.cov.length)out.covered.push(`${w} ${th} ${u}: ${r.cov.length} e.g. ${r.cov.slice(0,3).join(' | ')}`);
 }
 await c.close();}
console.log(JSON.stringify(out,null,1));await b.close();})();
