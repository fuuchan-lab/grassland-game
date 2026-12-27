const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(''+(process.env.GAME_DIR||process.cwd())+'/three.min.js'),contentType:'application/javascript'}));
await p.goto('file://'+process.argv[2]+'#seed=32',{waitUntil:'load',timeout:120000});await p.waitForTimeout(1000);
console.log(JSON.stringify(await p.evaluate(()=>{
 let a=777;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 let x=2166136261>>>0;const mix=v=>{x=Math.imul(x^(Math.round(v*1e4)|0),16777619)>>>0;};
 // 地上にウサギとザリガニを用意
 for(let i=0;i<4;i++){makeRabbit(player.pos.x+6+i*3,player.pos.z+4);makeCray(player.pos.x-6-i*3,player.pos.z+5);} const nr=rabbits.length; let nc=0;
 for(let f=0;f<400;f++){ update(1/60); for(const r of rabbits){mix(r.x);mix(r.y);mix(r.z);} if(1)for(const s of crayfish){mix(s.x);mix(s.y);mix(s.z);nc++;} }
 return {nr,nc,h:x.toString(16)};})),errs);await b.close();})();
