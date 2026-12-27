const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(''+(process.env.GAME_DIR||process.cwd())+'/three.min.js'),contentType:'application/javascript'}));
await p.goto('file://'+process.argv[2]+'#seed=32',{waitUntil:'load',timeout:120000});await p.waitForTimeout(1000);
console.log(JSON.stringify(await p.evaluate(()=>{
 let a=12345;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 let x=2166136261>>>0;const mix=v=>{x=Math.imul(x^(Math.round(v*1e4)|0),16777619)>>>0;};
 DAY=1;const n0=birds.length;
 const t0=performance.now();
 for(let f=0;f<600;f++){updateBirds(1/60,f/60);for(const b of birds){mix(b.pos.x);mix(b.pos.y);mix(b.pos.z);mix(b.yaw);}}
 return {n:n0,h:x.toString(16),ms:+(performance.now()-t0).toFixed(0)};})),errs);await b.close();})();
