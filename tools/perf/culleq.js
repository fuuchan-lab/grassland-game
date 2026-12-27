// 視界の判定（patch144）の有無で、描いた画面が画素まで同じかを調べる。使い方: node tools/perf/culleq.js <index.htmlの絶対パス> [種]
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const ctx=await b.newContext({viewport:{width:640,height:360}});
 await ctx.addInitScript(()=>{window.requestAnimationFrame=cb=>setTimeout(()=>cb(performance.now()),30)});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
 await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync((process.env.GAME_DIR||process.cwd())+'/three.min.js'),contentType:'application/javascript'}));
 await p.route('https://accounts.google.com/**',r=>r.abort());
 await p.goto('file://'+process.argv[2]+'#seed='+(process.argv[3]||'32'),{waitUntil:'load'});
 await p.waitForFunction(()=>typeof _ucDone!=='undefined'&&_ucDone&&chunks.size>10,null,{timeout:200000});
 await p.click('#overlay .card #msg');await p.waitForTimeout(5000);
 const r=await p.evaluate(()=>{
  const list=[];scene.traverse(o=>{if(o.userData.ciOn)list.push(o)});
  const gl=renderer.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight;
  let shadowTri=0;
  const draw=on=>{for(const o of list){o.userData.ciOn=on;o.frustumCulled=on;} renderer.render(scene,camera);const px=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,px);return {px,tri:renderer.info.render.triangles,calls:renderer.info.render.calls};};
  const out=[];const q=camera.quaternion.clone(),pos=camera.position.clone();
  for(let i=0;i<8;i++){
    camera.position.copy(pos);camera.quaternion.copy(q);camera.rotateOnWorldAxis(new THREE.Vector3(0,1,0),i*Math.PI/4);camera.updateMatrixWorld();
    for(const c of chunks.values())c.group.visible=true;
    const a=draw(false),c=draw(true);let diff=0;for(let k=0;k<a.px.length;k++)if(a.px[k]!==c.px[k])diff++;
    out.push({yaw:i*45,diff,triBefore:a.tri,triAfter:c.tri,callsBefore:a.calls,callsAfter:c.calls});
  }
  return {meshes:list.length,out};
 });
 console.log('meshes',r.meshes);r.out.forEach(o=>console.log(JSON.stringify(o)));console.log('errors',JSON.stringify(errs));await b.close();
})();
