const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage();await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(''+(process.env.GAME_DIR||process.cwd())+'/three.min.js'),contentType:'application/javascript'}));
await p.goto('file://'+process.argv[2]+'#seed=32',{waitUntil:'load',timeout:120000});await p.waitForTimeout(1000);
console.log(JSON.stringify(await p.evaluate(()=>{
 const T={};const wrap=(n)=>{const f=eval(n);const w=function(){const t0=performance.now();const r=f.apply(this,arguments);T[n]=(T[n]||0)+performance.now()-t0;return r;};eval(n+'=w');};
 for(const n of ['buildPlayerRig','_mmDress','_mmStars','_mmTail','_mmShape','_headRatio','_mmSlim']) wrap(n);
 for(let i=0;i<3;i++) makeMermaid(player.pos.x+5,player.pos.z,i%3);
 const o={};for(const k in T)o[k]=+(T[k]/3).toFixed(1);return o;})));await b.close();})();
