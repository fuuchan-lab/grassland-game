// 時計と乱数を固定して、歩きながら生き物をまとめて動かし、全員の位置の指紋を比べる（旧版と同じになること）。使い方: node walkeq.js <html> [種] [コマ数]
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const three=fs.readFileSync((process.env.GAME_DIR||process.cwd())+'/three.min.js','utf8');
await p.route(/^https?:/,r=>r.request().url().includes('three.min.js')?r.fulfill({body:three,contentType:'application/javascript'}):r.abort());
await p.addInitScript(()=>{window.__q=[];window.__raf=window.requestAnimationFrame;window.requestAnimationFrame=cb=>{window.__q.push(cb);return 1};window.__now=1000;window.__pn=performance.now.bind(performance);performance.now=()=>window.__now;window.setInterval=()=>0;});
await p.goto('file://'+process.argv[2]+'#seed='+(process.argv[3]||32),{waitUntil:'load',timeout:100000});
await p.waitForTimeout(3000);
const r=await p.evaluate(N=>{
  let s=12345;const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
  renderer.render=()=>{};const step=()=>{window.__now+=33;const q=window.__q;window.__q=[];for(const f of q)f(window.__now);};
  Math.random=rnd;for(let i=0;i<3;i++)step();setPlaying(true);keys.KeyW=true;
  const L={onis,slimes,skeletons,goblins,spiders,flowers,matangos,crabs,rabbits,boars,horses,frogs};
  // 木の多い所から始める
  let best=null,bn=-1;for(let i=0;i<trees.length;i+=7){const a=trees[i];let n=0;for(const q of trees)if(Math.abs(q.x-a.x)<20&&Math.abs(q.z-a.z)<20)n++;if(n>bn){bn=n;best=a;}}
  player.pos.set(best.x+3,heightAt(best.x+3,best.z)+EYE,best.z);const F=new Float64Array(1),U=new Uint32Array(F.buffer);let h=2166136261>>>0;const add=v=>{F[0]=+v||0;h=Math.imul(h^U[0],16777619)>>>0;h=Math.imul(h^U[1],16777619)>>>0;};
  const at=[],T=[];for(let i=0;i<N;i++){pstat.hp=pstat.maxHp;if(i%120===60)player.yaw+=1.3;const a=window.__pn();step();T.push(window.__pn()-a);add(player.pos.x);add(player.pos.z);for(const k in L)for(const m of L[k]){add(m.x);add(m.z);}if(i%100===99)at.push(h.toString(16));}
  T.sort((a,b)=>a-b);return {start:[best.x|0,best.z|0,bn],at,n:Object.entries(L).map(([k,v])=>k+v.length).join(' '),trees:trees.length,mean:(T.reduce((a,b)=>a+b,0)/N).toFixed(2),p50:T[N>>1].toFixed(2),p95:T[N*.95|0].toFixed(2)};
},+(process.argv[4]||600));
console.log(JSON.stringify(r),errs.slice(0,3));await b.close();})();
