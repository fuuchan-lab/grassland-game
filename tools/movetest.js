// 引っ越し（move/index.html → patch143）の動きを確かめる。使い方: NODE_PATH=$(npm root -g) node tools/movetest.js （index.html を作ったあとで）
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');
const OLD='https://grassland.doitmyself.net/', NEW='https://reimei.doitmyself.net/';
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const game=fs.readFileSync(path.join(R,'index.html'),'utf8'), head=game.slice(0, game.indexOf('<title>'));   // 受け取りの部分だけを試す
  async function ctx(){ const c=await b.newContext(); await c.route('**/*',r=>{const u=r.request().url(); if(u.startsWith(OLD)) return r.fulfill({contentType:'text/html; charset=utf-8',body:u.includes('seedonly')?'<p>old</p>':fs.readFileSync(path.join(R,'move/index.html'),'utf8')}); if(u.startsWith(NEW)) return r.fulfill({contentType:'text/html; charset=utf-8',body:head+'<title>t</title>'}); return r.abort();}); return c; }
  const put=async(p,url,o)=>{await p.goto(url+'seedonly');await p.evaluate(o=>{for(const k in o)localStorage.setItem(k,o[k])},o);};
  const get=p=>p.evaluate(()=>({url:location.href,save:localStorage.getItem('grass_save'),av:localStorage.getItem('grass_avatar'),best:localStorage.getItem('grass_best'),sess:localStorage.getItem('grass_cloud_sess')}));
  const data={grass_save:'{"seed":32,"memo":"村"}',grass_avatar:'{"a":1}',grass_best:'50',grass_cloud_sess:'secret'};
  const move=async(p,h='')=>{await p.goto(OLD+h);await p.waitForURL(u=>u.href.startsWith(NEW));await p.waitForLoadState();};
  { const c=await ctx(),p=await c.newPage(); await put(p,OLD,data); await move(p,'#seed=32'); console.log('移る',JSON.stringify(await get(p))); await c.close(); }
  for(const ok of [true,false]){ const c=await ctx(),p=await c.newPage(); let asked=0; p.on('dialog',d=>{asked++; ok?d.accept():d.dismiss();}); await put(p,OLD,data); await p.goto(NEW+'x'); await p.evaluate(()=>{localStorage.setItem('grass_save','{"seed":1}');localStorage.setItem('grass_best','90')}); await move(p); const r=await get(p); await move(p); console.log('新しい側にもあり', ok?'置き換える':'そのまま', JSON.stringify(r), '2回目の後の確認回数', asked); await c.close(); }
  { const c=await ctx(),p=await c.newPage(); const s=Buffer.from(JSON.stringify(data)).toString('base64url'); await p.goto(NEW+'#move='+s+'&seed=5'); console.log('直接のリンクは無視',JSON.stringify(await get(p))); await c.close(); }
  await b.close();
})();
