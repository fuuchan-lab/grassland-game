const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage();await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(''+(process.env.GAME_DIR||process.cwd())+'/three.min.js'),contentType:'application/javascript'}));
await p.goto('file://'+process.argv[2]+'#seed=32',{waitUntil:'load',timeout:120000});await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{
  const h=(arrs)=>{let x=2166136261>>>0;for(const a of arrs){const u=new Uint32Array(a.buffer,a.byteOffset,a.byteLength>>2);for(let i=0;i<u.length;i++){x=Math.imul(x^u[i],16777619)>>>0;}}return x.toString(16);};
  const out={};
  // 鯉
  let s=777;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
  out.nkoi=koi.length; const near=koi.filter(f=>!f.dead).slice(0,3);
  if(near.length){ player.pos.set(near[0].x+3,player.pos.y,near[0].z); }
  for(let i=0;i<120;i++) updateWater(1/30,i/30);
  const ka=[];for(const f of koi.slice(0,6)){for(const g of [f.body.geometry,f.fins.geometry]){ka.push(g.attributes.position.array,g.attributes.normal.array);}ka.push(new Float32Array([f.x,f.y,f.z,f.h,f.tailPh,f.finPh]));}
  out.koi=h(ka);
  // 人魚
  const hs=[];
  for(let n=0;n<2;n++){
    const o=makeMermaid(player.pos.x+5,player.pos.z,1);
    _mmShape(o.tail,s=>.35*Math.sin(s*3+n));
    hs.push(o.tail.body.geometry.attributes.position.array.slice(),o.tail.body.geometry.attributes.normal.array.slice(),o.tail.fluke.geometry.attributes.position.array.slice());
    const st=[];o.rig.by.torso.traverse(m=>{if(m.isMesh&&m.geometry&&m.geometry.attributes.position&&!m.isSkinnedMesh){st.push(m.geometry.attributes.position.array.slice(0,300),new Float32Array([m.position.x,m.position.y,m.position.z]));}});
    out['stars'+n]=st.length; hs.push(...st);
  }
  out.mm=h(hs);
  return out;});
console.log(JSON.stringify(r),errs);await b.close();})();
