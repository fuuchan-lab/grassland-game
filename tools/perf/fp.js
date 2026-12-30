// usage: node fp.js <html> [seed]  -> world fingerprint
const {chromium}=require('playwright');const fs=require('fs');
const file=process.argv[2], seed=process.argv[3]||'32';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const ctx=await b.newContext({viewport:{width:640,height:360}});
 await ctx.addInitScript(()=>{const r=window.requestAnimationFrame;window.requestAnimationFrame=cb=>setTimeout(()=>cb(performance.now()),30)});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(''+(process.env.GAME_DIR||process.cwd())+'/three.min.js'),contentType:'application/javascript'}));
 await p.route('https://accounts.google.com/**',r=>r.abort());
 await p.goto('file://'+file+'#seed='+seed,{waitUntil:'load'});
 await p.waitForFunction(()=>typeof _ucDone!=='undefined' && _ucDone && chunks.size>10,null,{timeout:200000});
 await p.waitForFunction(()=>typeof _vrm!=='undefined'&&_vrm.man&&_vrm.wom,null,{timeout:200000});
 await p.waitForTimeout(1500);
 const r=await p.evaluate(()=>{
  let h=2166136261>>>0;const mix=u=>{h^=u;h=Math.imul(h,16777619)>>>0};
  const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);
  const lit=o=>o.geometry===STICK_GEO||STONE_GEOS.includes(o.geometry);
  const num=v=>{f64[0]=v;mix(u32[0]);mix(u32[1])};
  const arr=a=>{ if(!a) return mix(7); const u=new Uint32Array(a.buffer,a.byteOffset,a.byteLength>>2); for(let i=0;i<u.length;i++) mix(u[i]); };
  const out={};
  // 1 高さ
  h=2166136261>>>0; for(let x=-1800;x<=1800;x+=37.3) for(let z=-1800;z<=1800;z+=37.3){ num(heightAt(x,z)); num(forestAt(x,z)); num(seaD(x,z)); } out.hgrid=h.toString(16);
  h=2166136261>>>0; for(let x=-60;x<=60;x+=1.7) for(let z=-60;z<=60;z+=1.7){ num(heightAt(x,z)); num(heightBase(x,z)); num(hillMask(x,z)); } out.hnear=h.toString(16);
  // 地物
  h=2166136261>>>0; for(let x=-1500;x<=1500;x+=170) for(let z=-1500;z<=1500;z+=170){ for(const u of ruinsNear(x,z)){num(u.x);num(u.z);num(u.y)} for(const v of villagesNear(x,z)){num(v.x);num(v.z);num(v.houses.length)} for(const c of cavesNear(x,z)){num(c.ex);num(c.ez);num(c.L)} for(const q of pondsNear(x,z)){num(q.x);num(q.r)} num(pathDist(x,z)); } out.feat=h.toString(16);
  // チャンク
  h=2166136261>>>0; const keys=[...chunks.keys()].sort(); out.nchunks=keys.length;
  for(const k of keys){ const c=chunks.get(k); mix(k.length); const g=c.terrain.geometry; arr(g.attributes.position.array); if(g.attributes.color) arr(g.attributes.color.array); if(g.attributes.normal) arr(g.attributes.normal.array);
    c.group.traverse(o=>{ if(lit(o)) return; if(o.isInstancedMesh){ mix(o.count); arr(o.instanceMatrix.array.subarray(0,o.count*16)); if(o.instanceColor) arr(o.instanceColor.array.subarray(0,o.count*3)); } else if(o.isMesh&&o!==c.terrain&&!lit(o)){ mix(1); arr(o.geometry.attributes.position.array);} });
    for(const q of [...(c.sticks||[]),...(c.stones||[])]){ num(q.x);num(q.z);num(q.y);mix(q.id.length); if(q.mesh) q.mesh.updateMatrix(); for(const v of (q.m||q.mesh.matrix).elements) num(v); }mix(c.trees?c.trees.length:0); mix(c.rocks?c.rocks.length:0); }
  out.chunks=h.toString(16);
  h=2166136261>>>0; for(const k of ['man','wom']){ const ud=_vrm[k].userData; mix(k.length); for(const key of Object.keys(ud).sort()){ const v=ud[key]; mix(key.length); if(Array.isArray(v)){ mix(v.length); for(const it of v){ if(it&&it.geo){ arr(it.geo.attributes.position.array); if(it.geo.index) mix(it.geo.index.count); mix(it.bone?it.bone.length:0);} } } else if(v&&typeof v==='object'&&!(v.isObject3D)){ for(const kk of Object.keys(v).sort()){ const a=v[kk]; if(Array.isArray(a)) for(const it of a){ if(it&&it.geo) arr(it.geo.attributes.position.array);} } } } }
  out.vrm=h.toString(16); out.udkeys=Object.keys(_vrm.man.userData).join(',');
  out.tris=renderer.info.render.triangles; out.calls=renderer.info.render.calls;
  return out;
 });
 console.log(JSON.stringify(r),'errors',JSON.stringify(errs));
 await b.close();
})();
