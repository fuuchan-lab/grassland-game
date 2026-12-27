const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(''+(process.env.GAME_DIR||process.cwd())+'/three.min.js'),contentType:'application/javascript'}));
await p.goto('file://'+process.argv[2]+'#seed=32',{waitUntil:'load',timeout:120000});await p.waitForTimeout(1000);
console.log(JSON.stringify(await p.evaluate(()=>{
 const h=(set)=>{let x=2166136261>>>0;for(const a of set){const u=new Uint32Array(a.buffer.slice(a.byteOffset,a.byteOffset+(a.byteLength&~3)));for(let i=0;i<u.length;i++){x=Math.imul(x^u[i],16777619)>>>0;}}return x.toString(16);};
 const geo=(root)=>{const arr=[];root.traverse(o=>{if(o.geometry&&o.geometry.attributes){for(const k of ['position','normal','uv','skinIndex','skinWeight']){const a=o.geometry.attributes[k];if(a)arr.push(a.array);} if(o.geometry.index)arr.push(o.geometry.index.array);}});return arr;};
 const out={};
 out.player=h(geo(playerRig.root));
 const m1=makeMermaid(player.pos.x+5,player.pos.z,1); const m2=makeMermaid(player.pos.x+9,player.pos.z,1);
 out.mm1=h(geo(m1.g)); out.mm2=h(geo(m2.g)); out.same=out.mm1===out.mm2;
 // 衣装パーツの頂点（どれか1つ）
 const pc=Object.keys(m2.rig.pieces||{});out.pieces=pc.length;out.pcs=h(pc.flatMap(k=>{const m=m2.rig.pieces[k].mesh;return [m.geometry.attributes.position.array,m.geometry.attributes.skinWeight.array];}));
 out.texshare=(m1.rig.mats[0].map===m2.rig.mats[0].map);
 return out;})),errs);await b.close();})();
