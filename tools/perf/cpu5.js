const {chromium}=require('playwright');const fs=require('fs');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const ctx=await b.newContext({viewport:{width:1280,height:720}});
 const three=fs.readFileSync(''+(process.env.GAME_DIR||process.cwd())+'/three.min.js','utf8')+"\n;(function(){const R=THREE.WebGLRenderer.prototype.render;window.__rt=0;window.__rn=0;window.__stub=false;THREE.WebGLRenderer.prototype.render=function(){ if(window.__stub){window.__rn++;return;} const t=performance.now();R.apply(this,arguments);window.__rt+=performance.now()-t;};})();";
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
 await p.route('**/three.min.js',r=>r.fulfill({body:three,contentType:'application/javascript'}));
 await p.route('https://accounts.google.com/**',r=>r.abort());
 await p.addInitScript(()=>{window.__stub=true;window.__fr=[];window.requestAnimationFrame=cb=>setTimeout(()=>{const t=performance.now();const s=performance.now();cb(t);window.__fr.push(performance.now()-s)},0)});
 const t0=Date.now();
 await p.goto('file://'+process.argv[2]+'#seed=32',{waitUntil:'load'});
 console.log('load event ms',Date.now()-t0);
 await p.waitForFunction(()=>window.__fr.length>5,null,{timeout:120000});console.log('first frames at ms',Date.now()-t0);
 await p.evaluate(()=>{const R=renderer.render.bind(renderer);window.__R=R;renderer.render=function(){window.__rn++;}});
 await p.click('#overlay .card #msg');await p.waitForTimeout(3000);
 const cdp=await ctx.newCDPSession(p);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:200});
 await p.evaluate(()=>{window.__fr.length=0});
 await cdp.send('Profiler.start');
 // 歩く
 await p.keyboard.down('KeyW');await p.waitForTimeout(10000);await p.keyboard.up('KeyW');
 const {profile}=await cdp.send('Profiler.stop');
 const fr=await p.evaluate(()=>window.__fr);fr.sort((a,b)=>a-b);
 console.log('max',fr.slice(-5).map(v=>v.toFixed(0)).join(','),'sum',fr.reduce((a,b)=>a+b,0).toFixed(0));console.log('frames',fr.length,'mean ms',(fr.reduce((a,b)=>a+b,0)/fr.length).toFixed(2),'p50',fr[fr.length>>1].toFixed(2),'p95',fr[Math.floor(fr.length*.95)].toFixed(2));
 // self-time by function
 const nodes={};profile.nodes.forEach(n=>nodes[n.id]=n);const dt=profile.timeDeltas;const parent={};profile.nodes.forEach(n=>(n.children||[]).forEach(c=>parent[c]=n.id));
 const K=x=>nodes[x].callFrame.functionName+':'+nodes[x].callFrame.lineNumber;
 const inc={},self={};const targets=['computeVertexNormals','relief','_rocksNear','updateSea','fbm','setFromEuler','pondD','updateCombat'];const callers={};
 profile.samples.forEach((id,i)=>{const d=dt[i]/1000;self[K(id)]=(self[K(id)]||0)+d;const seen=new Set();let chain=[];for(let x=id;x;x=parent[x]){const k=K(x);chain.push(k);if(!seen.has(k)){seen.add(k);inc[k]=(inc[k]||0)+d}}
   for(const t of targets){const p=chain.findIndex(c=>c.startsWith(t+':'));if(p>=0){const key=t+' <- '+chain.slice(p+1,p+4).join(' < ');callers[key]=(callers[key]||0)+d;break}}});
 console.log('--- inclusive');Object.entries(inc).sort((a,b)=>b[1]-a[1]).slice(2,75).forEach(([k,v])=>console.log(v.toFixed(0).padStart(6),k));
 console.log('--- callers');Object.entries(callers).sort((a,b)=>b[1]-a[1]).slice(0,22).forEach(([k,v])=>console.log(v.toFixed(0).padStart(6),k));
 console.log('errors',JSON.stringify(errs));await b.close();
})();
