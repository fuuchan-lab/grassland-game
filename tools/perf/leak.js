// 長く歩いたときに、使い終わった形（GPU のバッファ）がたまらないかを調べる。画面には描かずに、時計を進めて 2.4km 歩く。使い方: node leak.js <index.htmlの絶対パス>
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:160,height:90}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__now=1000;performance.now=()=>window.__now;window.__raf=[];window.requestAnimationFrame=f=>{window.__raf.push(f);return 1;};
 const P=WebGL2RenderingContext.prototype;for(const k of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','clear'])P[k]=()=>{};
 window.__n=0;window.__mb=0;let cur={};const cb=P.createBuffer,db=P.deleteBuffer,bb=P.bindBuffer,bd=P.bufferData;P.createBuffer=function(){window.__n++;return cb.call(this);};P.bindBuffer=function(t,x){cur[t]=x;return bb.call(this,t,x);};
 P.bufferData=function(t,d,...a){const x=cur[t],s=d.byteLength??d;if(x){window.__mb+=s-(x._s||0);x._s=s;}return bd.call(this,t,d,...a);};P.deleteBuffer=function(x){window.__n--;if(x)window.__mb-=x._s||0;return db.call(this,x);};});
await p.route(/^https?:/,r=>/three.min/.test(r.request().url())?r.fulfill({body:fs.readFileSync((process.env.GAME_DIR||process.cwd())+'/three.min.js'),contentType:'application/javascript'}):r.abort());
await p.goto('file://'+process.argv[2]+'#seed=32',{waitUntil:'load',timeout:120000});await p.waitForTimeout(2000);
await p.evaluate(()=>{window.__step=n=>{for(let i=0;i<n;i++){window.__now+=50;const q=window.__raf;window.__raf=[];for(const f of q)f(window.__now);}};setPlaying(true);pstat.hp=pstat.maxHp=1e9;__step(20);});
for(let k=0;k<=6;k++){ if(k) await p.evaluate(()=>{for(let i=0;i<200;i++){player.pos.x+=2;if(i%5==0)player.yaw+=1;player.pos.y=heightAt(player.pos.x,player.pos.z)+3;pstat.hp=1e9;__step(2);}});
 console.log((k*.4).toFixed(1)+'km',JSON.stringify(await p.evaluate(()=>({形:renderer.info.memory.geometries,バッファ:__n,MB:+(__mb/1e6).toFixed(1)}))));}
console.log('errors',errs);await b.close();})();
