// 端末への保存・更新・ドライブの予備・画質の切り替えを確かめる。使い方: NODE_PATH=$(npm root -g) node tools/devicetest.js <publish_icons.sh 済みのフォルダ> [store|drive]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const D=path.resolve(process.argv[2]), PART=process.argv[3]||'', on=x=>!PART||PART===x, T={html:'text/html; charset=utf-8',js:'text/javascript',json:'application/json',png:'image/png',jpg:'image/jpeg'}; let hits=[], over={}, down=false;
const srv=http.createServer((q,r)=>{ const u=q.url.split('?')[0]; if(down){ q.socket.destroy(); return; } hits.push(q.url); const n=u==='/'?'index.html':u.slice(1); let b=over[n]; try{ b=b||fs.readFileSync(path.join(D,n)); }catch(e){ r.writeHead(404); return r.end(); } r.writeHead(200,{'Content-Type':T[n.split('.').pop()]||'application/octet-stream','Cache-Control':'no-store'}); r.end(b); });
const ok=(n,v,x)=>{ console.log(v?'OK ':'NG ',n,x===undefined?'':JSON.stringify(x)); if(!v) process.exitCode=1; };
process.on('unhandledRejection',e=>{ console.log('NG ',String(e).slice(0,400)); process.exit(1); });
srv.listen(0,async()=>{
  const U='http://localhost:'+srv.address().port+'/', b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const errs=[], vrm=p=>errs.length?Promise.reject(new Error(errs[0])):p.waitForFunction(()=>{ try{ return _vrm.done && !!_vrm.man && !!_vrm.wom; }catch(e){ return false; } },null,{timeout:60000,polling:300}).then(()=>p.evaluate(()=>{ window.__stop=true; }));
  const c=await b.newContext({viewport:{width:320,height:240}}), p=await c.newPage(); p.on('pageerror',e=>errs.push(String(e)));
  await c.addInitScript(()=>{ const q=window.requestAnimationFrame.bind(window); window.requestAnimationFrame=f=>window.__stop?0:q(f); });      // 人物モデルが出たら描画を止める（ソフトウェア描画では、ほかの処理が進まないため）
  const files=new Map(); let up=0, dl=0; const seen=[];                                                                     // Google ドライブの代わり
  await c.route(/googleapis\.com|google\.com|googleusercontent/, async r=>{ const q=r.request(), u=decodeURIComponent(q.url()); seen.push(q.method()+' '+u.slice(0,120));
    if(!u.includes('drive/v3')) return r.abort(); const J=o=>r.fulfill({contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify(o)});
    if(u.includes('/upload/')){ const B=q.postDataBuffer(); const s=B.indexOf('{'), e=B.indexOf('\r\n--',s), m=JSON.parse(B.slice(s,e)); if(!m.appProperties) return J({id:'save'}); const d=B.indexOf('\r\n\r\n',e)+4, body=B.slice(d,B.lastIndexOf('\r\n--')); up++; files.set('c_'+m.name,{id:'c_'+m.name,name:m.name,appProperties:m.appProperties,body}); return J({id:'c_'+m.name}); }
    if(u.includes('alt=media')){ dl++; const f=files.get(u.match(/files\/([^?]+)/)[1]); return f?r.fulfill({headers:{'Access-Control-Allow-Origin':'*'},body:f.body}):J({}); }
    if(u.includes('reimeiCache')) return J({files:[...files.values()].map(({body,...o})=>o)});
    return J({files:u.includes('mimeType')?[{id:'folder1'}]:[]}); });
  await p.goto(U+'#seed=32'); await vrm(p); ok('初回: 人物モデルが assets から読める',true);
  await p.evaluate(()=>navigator.serviceWorker.ready); await p.evaluate(()=>ASSETS.fill());
  const n=await p.evaluate(async()=>[(await (await caches.open('reimei-assets-1')).keys()).length,__ASSETS.length]); ok('裏で全部保存',n[0]===n[1]+1,n);
  if(on('store')){
  hits=[]; await p.reload(); await vrm(p); ok('2回目: サーバーに聞くのは版の番号だけ',hits.every(h=>/version\.json|sw\.js|favicon|icon|manifest/.test(h)),hits);
  down=true; await p.reload(); await vrm(p); ok('サーバーが落ちていても起動できる',true); down=false;
  const v=JSON.parse(fs.readFileSync(path.join(D,'version.json'))), nb='aaaaaaaaaa'; over['version.json']=JSON.stringify({...v,build:nb}); over['index.html']=fs.readFileSync(path.join(D,'index.html'),'utf8').replace(v.build,nb);
  await p.reload(); await p.waitForFunction(x=>window.__BUILD===x,nb,{timeout:60000}); await vrm(p); ok('番号が同じでも、中身が新しければ更新',true,p.url());
  await p.waitForTimeout(1500); await p.reload(); await vrm(p); ok('更新した版が端末に残る',await p.evaluate(()=>__BUILD)===nb);
  }
  if(on('drive')){
  await p.evaluate(()=>localStorage.setItem('grass_cloud_sess',JSON.stringify({token:'x',exp:Date.now()+36e5,email:'a',name:'a',picture:null}))); await p.reload(); await vrm(p); await p.waitForFunction(()=>cloudApi.drive.ready(),null,{timeout:15000,polling:300}).catch(async()=>ok('ドライブの準備',false,[await p.evaluate(()=>[cloudApi.info(),localStorage.getItem('grass_cloud_sess')]),seen]));
  await p.evaluate(()=>ASSETS.backup()); ok('ドライブに予備を置く',up>0&&files.size===up,[...files.keys()]);
  const g=await p.evaluate(async()=>{ const a=__ASSETS.find(x=>x.n==='voice_death0.wav'), h=__ASSETS.find(x=>x.n==='voice_cast0.wav'), C=await caches.open('reimei-assets-1'); await C.delete(a.u); const s0={...ASSETS.stat}; const l=(await ASSETS.bytes(a.u)).byteLength; await new Promise(r=>setTimeout(r,200)); return {l,want:a.s,d:ASSETS.stat.drive-s0.drive,site:ASSETS.stat.site-s0.site,back:!!(await C.match(a.u))}; });
  ok('端末にないとき、ドライブから戻す',g.l===g.want&&g.d===1&&g.site===0&&g.back,g);
  files.get('c_cache_voice_death0.wav').body=Buffer.alloc(229932); const bad=await p.evaluate(async()=>{ const a=__ASSETS.find(x=>x.n==='voice_death0.wav'); await (await caches.open('reimei-assets-1')).delete(a.u); const s=ASSETS.stat.site, ab=new Uint8Array(await ASSETS.bytes(a.u)); return [ab[0],ASSETS.stat.site-s]; }); ok('ドライブの中身が壊れていたら、サイトから読む',bad[0]===82&&bad[1]===1,bad);
  for(const m of ['low','mid','high','auto']) ok('画質 '+m,true,await p.evaluate(m=>{ qualitySet(m); perfRender(); return {lv:_gq.lv,pr:renderer.getPixelRatio(),shadow:sun.castShadow&&sun.shadow.mapSize.x,gl:renderer.getContext().getError()}; },m));
  }
  ok('エラーなし',!errs.length,errs); await b.close(); srv.close();
});
