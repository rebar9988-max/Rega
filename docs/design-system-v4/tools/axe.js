const {chromium}=require('playwright');const fs=require('fs');
const axe=fs.readFileSync('/home/user/Rega/node_modules/axe-core/axe.min.js','utf8');
const pages=['/ckb','/ckb/search?q=zagros','/ckb/businesses','/ckb/business/zagros-restaurant','/ckb/nearby','/ckb/ai','/ckb/travel','/ckb/projects','/ckb/settings','/ckb/smartlife','/ckb/login','/en','/en/search','/de/businesses'];
(async()=>{const b=await chromium.launch();const out=[];let runs=0;
for(const [w,h] of [[390,844],[1440,900]]) for(const th of ['light','dark']){
 const c=await b.newContext({viewport:{width:w,height:h}});await c.addInitScript(t=>{localStorage.setItem('rega-theme',t);localStorage.setItem('rega-consent','1')},th);const p=await c.newPage();
 for(const u of pages){await p.goto('http://localhost:3000'+u,{waitUntil:'networkidle'});await p.waitForTimeout(400);
  await p.addScriptTag({content:axe});
  const r=await p.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});return r.violations.map(v=>v.id+':'+v.nodes.length+' '+v.nodes.slice(0,2).map(n=>n.target.join(' ')+' '+(n.any[0]?.message||'')).join(' || '))});
  runs++;r.forEach(x=>out.push(`${w} ${th} ${u} ${x}`));}
 await c.close();}
console.log('runs',runs,'violations',out.length);console.log(out.join('\n').slice(0,6000));await b.close();})();
