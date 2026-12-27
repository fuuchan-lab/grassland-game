const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(''+(process.env.GAME_DIR||process.cwd())+'/three.min.js'),contentType:'application/javascript'}));
await p.goto('file://'+process.argv[2]+'#seed=32',{waitUntil:'load',timeout:120000});await p.waitForTimeout(1500);
const res=await p.evaluate(()=>{
  // 海の深い点を探す
  let pt=null;for(let i=0;i<4000&&!pt;i++){const a=Math.random()*6.28,r=60+Math.random()*400;const x=player.pos.x+Math.cos(a)*r,z=player.pos.z+Math.sin(a)*r;if(seaD(x,z)>20&&WATER-heightAt(x,z)>6&&WATER-heightAt(x+8,z)>6&&WATER-heightAt(x-8,z)>6&&WATER-heightAt(x,z+8)>6&&WATER-heightAt(x,z-8)>6)pt={x,z};}
  if(!pt) return 'no sea point';
  const out=[]; player.pos.set(pt.x-30,player.pos.y,pt.z+30);
  for(const sc of [.8,1.6,2.6]) for(const big of [false]){
    for(const c of dolphins.slice()){scene.remove(c.g);} dolphins.length=0;
    const ch=[...chunks.values()][0]; ch.rocks=ch.rocks||[];
    const rock={x:pt.x,z:pt.z,y:WATER-3-sc*.3,sc,dead:false,big:false}; const saveR=_rocksNear;
    const near=[rock]; 
    const d=makeDolphin(pt.x-7,pt.z); d.h=Math.PI/2; d.v=3; d.tamed=false; d.tt=99; d.tx=pt.x+30; d.tz=pt.z; d.breathT=1e9; d.jumpT=1e9; d.y=WATER-3; d.leader=null;
    ch.rocks.push(rock); chunks.set('__t',{rocks:[rock],cx:Math.floor(pt.x/CHUNK),cz:Math.floor(pt.z/CHUNK)});
    let minPen=1e9;
    for(let i=0;i<600;i++){ dolphinAll(1/30,i/30); rockBlockAll(); d.y=WATER-3; d.g.position.y=d.y;
      const half=DOL_L*.5*d.baseScale*.92,sx=Math.sin(d.h),sz=Math.cos(d.h);
      for(const s of [0,half,-half]){const px=d.x+sx*s,pz=d.z+sz*s;const R=sc*.85;const dd=Math.hypot(px-rock.x,pz-rock.z);minPen=Math.min(minPen,dd-R);} }
    chunks.delete('__t'); ch.rocks.pop();
    out.push({sc,minClear:+minPen.toFixed(2),alive:!d.gone});
  }
  return out;});
console.log(JSON.stringify(res),errs);await b.close();})();
