// 同じ種・同じ乱数で、海の生き物とイルカを一定フレーム進め、位置の指紋を比べる
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(''+(process.env.GAME_DIR||process.cwd())+'/three.min.js'),contentType:'application/javascript'}));
await p.goto('file://'+process.argv[2]+'#seed=32',{waitUntil:'load',timeout:120000});await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{
  let s=12345;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
  // 海へ移動
  let pt=null;for(let i=0;i<40000&&!pt;i++){const a=Math.random()*6.28,r=30+Math.random()*2500;const x=player.pos.x+Math.cos(a)*r,z=player.pos.z+Math.sin(a)*r;if(seaD(x,z)>15&&WATER-heightAt(x,z)>5)pt={x,z};}
  player.pos.set(pt.x,WATER+1,pt.z);
  for(const m of seaMobs.slice()){scene.remove(m.g);} seaMobs.length=0; for(const c of dolphins.slice()){scene.remove(c.g);} dolphins.length=0;
  for(let i=0;i<90;i++){ updateSeaAll(1/30,i/30,true); dolphinAll(1/30,i/30); rockBlockAll(); }
  const h=a=>{let x=2166136261>>>0;for(const v of a){const w=new Float64Array([v]);const u=new Uint32Array(w.buffer);x=Math.imul(x^u[0],16777619)>>>0;x=Math.imul(x^u[1],16777619)>>>0;}return x.toString(16);};
  const sig=[];for(const m of seaMobs)sig.push(m.x,m.z,m.y,m.h,m.v);for(const d of dolphins)sig.push(d.x,d.z,d.y,d.h);
  return {n:seaMobs.length,nd:dolphins.length,fp:h(sig)};});
console.log(JSON.stringify(r),errs);await b.close();})();
