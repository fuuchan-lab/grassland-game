// node cap.js test|full [shot ...]
const {chromium}=require('playwright');const fs=require('fs');
const G=require('path').resolve(__dirname,'../..'), OUT=process.cwd()+'/frames';
const MODE=process.argv[2]||'test', ONLY=process.argv.slice(3), FPS=20;
const SHOTS={player:5, oni:5.2, witch:5.2, mermaid:5.2, horse:3.8, ray:3.8, dolphin:3.8, world:4};
function stage(){ // ページ内: 場面の準備と撮影カメラ
  const V=THREE.Vector3, E=window.__E={};
  const flat=(minSea)=>{ for(let R=10;R<700;R+=6)for(let a=0;a<6.28;a+=.25){ const x=SPAWN.x+Math.cos(a)*R,z=SPAWN.z+Math.sin(a)*R,y=heightAt(x,z);
      if(y<WATER+1.5||y>12||seaD(x,z)>-40)continue; let ok=true; for(let b=0;b<6.28&&ok;b+=.5)for(const r of [3,7,12]){if(Math.abs(heightAt(x+Math.cos(b)*r,z+Math.sin(b)*r)-y)>r*.16)ok=false;}
      if(ok&&!trees.some(t=>Math.hypot(t.x-x,t.z-z)<11)&&!(typeof bambooAt==='function'&&bambooAt(x,z)>0)) return {x,z,y}; } return {x:SPAWN.x,z:SPAWN.z,y:heightAt(SPAWN.x,SPAWN.z)}; };
  const F=flat();
  const put=(x,z,yaw)=>{player.pos.set(x,heightAt(x,z)+EYE,z);player.vy=0;player.yaw=yaw||0;player.pitch=0;};
  const look=(c,px,py,pz,tx,ty,tz)=>{const g=heightAt(px,pz)+.35;c.position.set(px,Math.max(py,g),pz);c.up.set(0,1,0);c.lookAt(tx,ty,tz);};
  const orbit=(c,sx,sy,sz,a,r,h,ty)=>look(c,sx+Math.sin(a)*r,sy+h,sz+Math.cos(a)*r,sx,sy+ty,sz);
  const shore=()=>{ let s=null; for(let R=20;R<1200&&!s;R+=8)for(let a=0;a<6.28&&!s;a+=.2){const x=SPAWN.x+Math.cos(a)*R,z=SPAWN.z+Math.sin(a)*R;if(seaD(x,z)>25&&seaD(x,z)<40)s=[x,z];}
      let [px,pz]=s; for(let k=0;k<200&&seaD(px,pz)>-3;k++){px-=SEA_DIR.x;pz-=SEA_DIR.z;} return {x:px,z:pz}; };
  const mount=(h)=>{ ride.horse=h; EYE=2.55; if(h.ray){player.pos.set(h.x,h.fy+.22*h.baseScale+.95,h.z);} else if(h.dolphin){player.pos.set(h.x,Math.max(h.y+1.35,heightAt(h.x,h.z)+1.9),h.z);} else player.pos.set(h.x,h.y+2.2,h.z); player.vy=0; h.state='ridden'; h.air=false; };
  E.setup=(name)=>{
    for(const k in keys) keys[k]=false; E.fov=({player:60,oni:52,witch:48,mermaid:40,horse:62,dolphin:60})[name];
    if(name==='player'){ put(F.x,F.z,.6); viewMode=2; tod=.32; E.n=name;
      E.cam=(c,u)=>{const f=player.yaw+Math.PI,a=f+.9-u*1.3; orbit(c,player.pos.x,player.pos.y-EYE,player.pos.z,a,3.3-u*1.0,1.5,1.05);}; }
    if(name==='oni'){ tod=.728; viewMode=0; const o=makeOni(F.x,F.z,null); E.o=o; put(F.x,F.z+13,0); o.h=0;
      E.cam=(c,u)=>{const o=E.o; orbit(c,o.x,o.y,o.z,.55-u*.8,6.4-u*1.8,1.5+u*.3,1.7);}; }
    if(name==='witch'){ tod=.725; viewMode=0; put(F.x,F.z+11,0); const o=makeWitch(F.x,F.z); o.h=0; E.o=o; o.chantCd=1.2; o.cd=9;
      E.cam=(c,u)=>{const o=E.o; orbit(c,o.x,o.y,o.z,.75-u*.9,4.2-u*.9,1.25,1.15);}; }
    if(name==='mermaid'){ tod=.68; viewMode=0; const s=shore(); const mx=s.x+SEA_DIR.x*7,mz=s.z+SEA_DIR.z*7; put(s.x,s.z,Math.atan2(mx-s.x,mz-s.z)+Math.PI); E.o=makeMermaid(mx,mz,0);
      E.cam=(c,u)=>{const o=E.o,a=Math.atan2(-SEA_DIR.x,-SEA_DIR.z)+.7-u*1.2; orbit(c,o.x,Math.max(o.y,WATER-.2),o.z,a,3.3-u*.7,.85,.4);}; }
    if(name==='horse'){ tod=.34; viewMode=1; const h=makeHorse(F.x,F.z,-1); h.tamed=true; put(F.x,F.z,0); mount(h); keys.KeyW=true; keys.ShiftLeft=true;
      E.cam=(c,u)=>{const f=player.yaw+Math.PI,a=f+1.9-u*1.0; const h=ride.horse; orbit(c,h.x,h.y,h.z,a,4.9,1.8,1.5);}; }
    if(name==='ray'){ tod=.66; viewMode=1; const h=makeRay(F.x,F.z); h.fy=heightAt(F.x,F.z)+22; put(F.x,F.z,2.2); mount(h); keys.KeyW=true;
      E.cam=(c,u)=>{const h=ride.horse,a=player.yaw+2.4-u*1.5; const x=h.x+Math.sin(a)*6.2,z=h.z+Math.cos(a)*6.2; c.position.set(x,h.fy+2.6-u,z); c.up.set(0,1,0); c.lookAt(h.x,h.fy+.3,h.z);}; }
    if(name==='dolphin'){ tod=.36; viewMode=1; const s=shore(); const x=s.x+SEA_DIR.x*40,z=s.z+SEA_DIR.z*40; const h=makeDolphin(x,z,false); h.tamed=true; const yaw=Math.atan2(-SEA_DIR.z,SEA_DIR.x); put(x,z,yaw); mount(h); keys.KeyW=true; keys.ShiftLeft=true;
      keys.Space=true; E.tick=()=>{ for(const d of dolphins) if(d!==ride.horse&&d.jumpT>1.5) d.jumpT=rndS(.3,1.5); }; for(const [dx,pk] of [[-3.5,false],[4,true]]){const m=makeDolphin(x+dx,z+3,pk); m.tamed=true;}
      E.cam=(c,u)=>{const h=ride.horse,a=player.yaw+Math.PI+1.7-u*.9; const px=h.x+Math.sin(a)*6.5,pz=h.z+Math.cos(a)*6.5; c.position.set(px,Math.max(WATER+1.6,h.y+1.8),pz); c.up.set(0,1,0); c.lookAt(h.x,Math.max(h.y,WATER)+.5,h.z);}; }
    if(name==='world'){ tod=.705; viewMode=0; put(F.x,F.z,0);
      E.cam=(c,u)=>{const a=2.4+u*.5; c.position.set(F.x,F.y+9+u*14,F.z); c.up.set(0,1,0); c.lookAt(F.x+Math.sin(a)*40,F.y+7+u*6,F.z+Math.cos(a)*40);}; }
  };
  const R=renderer.render.bind(renderer);
  renderer.render=(s,c)=>{ if(s===scene&&c===camera&&E.cam){ if(viewMode===0) for(const k of c.children) k.visible=false; E.cam(c,E.u); const fov=E.fov||75; if(c.fov!==fov){c.fov=fov;c.updateProjectionMatrix();} c.updateMatrixWorld(true);} R(s,c); };
}
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  for(const [name,sec] of Object.entries(SHOTS)){
    if(ONLY.length&&!ONLY.includes(name))continue;
    const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,150)));
    await p.addInitScript(()=>{const rr=requestAnimationFrame.bind(window), pn=performance.now.bind(performance); let vt=0; window.__q=[]; window.__man=false;
      window.requestAnimationFrame=f=>window.__man?(window.__q.push(f),1):rr(f);
      performance.now=()=>window.__man?vt:pn(); window.__go=()=>{vt=pn();window.__man=true;}; window.__step=d=>{vt+=d;const q=window.__q.splice(0);for(const f of q)f(vt);};});
    await p.route(/^https?:/,r=>r.abort());
    await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(G+'/three.min.js'),contentType:'application/javascript'}));
    await p.goto('file://'+G+'/index.html#seed=32',{waitUntil:'load',timeout:120000});await p.waitForTimeout(1500);
    await p.click('#overlay .card #msg').catch(e=>errs.push('click'));await p.waitForTimeout(3000);
    await p.addStyleTag({content:'body>*:not(canvas){display:none!important}'});
    await p.evaluate(()=>window.__go());await p.waitForTimeout(1500);
    await p.evaluate(`(${stage.toString()})()`);
    await p.evaluate(n=>{__E.u=0;__E.setup(n);},name);
    const N=Math.round(sec*FPS), dir=OUT+'/'+name; fs.mkdirSync(dir,{recursive:true});
    const step=(u,shot)=>p.evaluate(([u,shot,dms])=>{__E.u=u;if(__E.tick)__E.tick();pstat.hp=pstat.maxHp||100;pstat.dead=false;if(__E.n==='x');__step(dms);return shot?renderer.domElement.toDataURL('image/jpeg',.92):null;},[u,shot,1000/FPS]);
    for(let i=0;i<8;i++){await step(0,false);await p.waitForTimeout(150);}
    const save=(d,f)=>fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));
    if(MODE==='test'){ for(let i=0;i<N;i++){const want=i===4||i===N>>1||i===N-1; const d=await step(i/(N-1),want); if(want)save(d,`${dir}/t${i===4?0:i===N-1?2:1}.jpg`);} }
    else for(let i=0;i<N;i++){const d=await step(i/(N-1),true);save(d,`${dir}/${String(i).padStart(4,'0')}.jpg`);}
    console.log(name,'done',errs.slice(0,4));await p.close();
  }
  await b.close();})();
