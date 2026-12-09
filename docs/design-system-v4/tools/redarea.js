const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const res={};
for(const [k,f] of [['v3','v3/index.html'],['v4','proto/index.html']]){for(const th of ['light','dark']){const p=await b.newPage({viewport:{width:1400,height:1100}});
await p.goto('file://'+process.cwd()+'/'+f);await p.waitForTimeout(500);await p.click('#t-'+th);await p.waitForTimeout(500);let tot=0,red=0,dims={};
for(const s of ['home','search','account']){await p.locator(`#app [data-nav="${s}"]:visible`).first().click();await p.waitForTimeout(700);
 const r=await p.evaluate(async()=>{const app=document.getElementById('app');
  // hide official artwork so only UI colour is counted
  app.querySelectorAll('.art').forEach(e=>e.style.visibility='hidden');return 1});
 const buf=await p.locator('#device').screenshot();
 const px=await p.evaluate(async(b64)=>{const img=new Image();img.src='data:image/png;base64,'+b64;await img.decode();const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);const d=x.getImageData(0,0,c.width,c.height).data;let t=0,r=0;for(let i=0;i<d.length;i+=4){t++;const R=d[i],G=d[i+1],B=d[i+2];if(R>110&&R-G>70&&R-B>60)r++}return [t,r]},buf.toString('base64'));
 tot+=px[0];red+=px[1];await p.evaluate(()=>document.querySelectorAll('#app .art').forEach(e=>e.style.visibility=''))}
res[k+'.'+th]=+(red/tot*100).toFixed(1);await p.close()}}
console.log(JSON.stringify(res));require('fs').writeFileSync('redarea.json',JSON.stringify(res));await b.close()})();
