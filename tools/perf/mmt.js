const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage();await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(''+(process.env.GAME_DIR||process.cwd())+'/three.min.js'),contentType:'application/javascript'}));
await p.goto('file://'+process.argv[2]+'#seed=32',{waitUntil:'load',timeout:120000});await p.waitForTimeout(1000);
console.log(JSON.stringify(await p.evaluate(()=>{const r=[];for(let i=0;i<4;i++){const t0=performance.now();makeMermaid(player.pos.x+5,player.pos.z,i%3);r.push(+(performance.now()-t0).toFixed(0));}
 const T={};for(const k of ['_mmDress','_mmStars','buildPlayerRig','_mmTail','_mmShape']){const f=window[k]||eval(k);}
 return r;})));await b.close();})();
