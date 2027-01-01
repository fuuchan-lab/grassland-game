// Play ストア用のスマホ画面の画像（1080x1920）。使い方: node android/make_screens.js （index.html を作ってから）
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..'),OUT=path.join(__dirname,'store/screens');
(async()=>{fs.mkdirSync(OUT,{recursive:true});const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const lang=process.argv[2]||'ja',only=process.argv[3];
const c=await b.newContext({viewport:{width:360,height:640},deviceScaleFactor:3,hasTouch:true,isMobile:true}),p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:/,r=>r.request().url().includes('three.min.js')?r.fulfill({body:fs.readFileSync(R+'/three.min.js'),contentType:'application/javascript'}):r.abort());
await p.addInitScript(l=>{localStorage.setItem('grass_lang',l);localStorage.setItem('grass_ui','phone');localStorage.setItem('grass_quality','mid');let vt=1000;window.__q=[];window.requestAnimationFrame=f=>window.__q.push(f);performance.now=()=>vt;window.__step=(n,draw)=>{for(let i=0;i<n;i++){vt+=40;if(window.__R)renderer.render=(draw&&i===n-1)?window.__R:()=>{};const q=window.__q.splice(0);for(const f of q)f(vt);}};},lang);
await p.goto('file://'+R+'/index.html#seed=32',{waitUntil:'load',timeout:90000});await p.waitForTimeout(2500);
await p.evaluate(()=>{window.__step(2,true);window.__R=renderer.render.bind(renderer);Object.assign(inv,{equipped:true});_gq.cur=Object.assign({},_gq.cur,{pr:3});renderer.setPixelRatio(3);
 const V={};window.__sc={
  title(){},
  field(){setPlaying(true);tod=.36;viewMode=1;let a=null;for(const t of trees){const x=t.x+9,z=t.z+9;if(heightAt(x,z)>2&&heightAt(x,z)<14&&seaD(x,z)<-60&&!trees.some(q=>Math.hypot(q.x-x,q.z-z)<7)){a={x,z};break;}}__sc.put(a.x,a.z,2.3);const h=makeHorse(a.x-Math.sin(2.3)*9+2.2,a.z-Math.cos(2.3)*9,-1);h.tamed=true;},
  village(){tod=.45;viewMode=1;let best=null;for(let R=0;R<1600&&!best;R+=60)for(let a=0;a<6.28&&!best;a+=.3){const v=villagesNear(SPAWN.x+Math.cos(a)*R,SPAWN.z+Math.sin(a)*R)[0];if(v)best=v;}const a=.6;__sc.put(best.x+Math.sin(a)*best.r*.55,best.z+Math.cos(a)*best.r*.55,a);},
  oni(){tod=.715;viewMode=1;const P=__sc.home;__sc.put(P.x,P.z,0);const o=makeOni(P.x+1.6,P.z-7,null);o.h=0;},
  bag(){tod=.4;Object.assign(inv,{stick:12,stone:9,string:6,mana:34});toggleBag(true);},
  put(x,z,yaw){player.pos.set(x,heightAt(x,z)+EYE,z);player.vy=0;player.yaw=yaw;player.pitch=-.08;mouse.y=.08;if(!__sc.home)__sc.home={x,z};}};});
let i=0;for(const [n,f] of [['title',2],['field',14],['village',30],['oni',12],['bag',4]]){i++;if(only&&only!==n&&!(n==='field'))continue;
 await p.evaluate(([n])=>{__sc[n]();},[n]);for(let k=0;k<3;k++){await p.evaluate(f=>__step(f,false),f);await p.waitForTimeout(250);}
 await p.evaluate(()=>{pstat.hp=pstat.maxHp;toastEl.classList.remove('show');flashEl.style.display='none';__step(2,true);});
 await p.screenshot({path:OUT+'/'+lang+'_'+i+'_'+n+'.jpg',type:'jpeg',quality:88,timeout:60000,animations:'disabled'});console.log(n);}
console.log(errs);await b.close();})();
