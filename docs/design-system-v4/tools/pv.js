const {chromium}=require('playwright');const fs=require('fs');const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:720,height:500}});let tot=0;
for(const c of fs.readdirSync('sys/project/components').filter(x=>!x.includes('.'))){for(const th of ['light','dark']){
await p.goto('file://'+process.cwd()+`/sys/project/components/${c}/preview.html`);await p.addStyleTag({path:'tokens.css'});await p.addStyleTag({path:'sys/project/components/bundle.css'});await p.evaluate(t=>document.documentElement.dataset.theme=t,th);await p.waitForTimeout(500);
await p.addScriptTag({content:axe});const r=await p.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(v=>v.id+':'+v.nodes.length));
tot+=r.length;if(r.length)console.log(c,th,r);if(['GlassNav','HeroBand','Cover'].includes(c)&&th==='light')await p.screenshot({path:`shots2/pv-${c}.png`,fullPage:true})}}
console.log('preview violations',tot);await b.close()})();
