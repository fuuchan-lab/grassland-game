// 版の更新（patch148）を確かめる。使い方: node tools/updatetest.js （index.html を作ったあとで）
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');
const URL0='https://reimei.doitmyself.net/';
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const game=fs.readFileSync(path.join(R,'index.html'),'utf8'), cur=game.match(/const GAME_VERSION = '([\d.]+)'/)[1];
  const script=game.slice(game.indexOf('(function(){                                                          // 新しい版の確認'));
  const part=script.slice(0, script.indexOf('</script>'));                       // 確認の部分だけを軽いページで試す
  async function run(name, pub, start){
    const c=await b.newContext(); let loads=0;
    await c.route('**/*', r=>{ const u=r.request().url(); if(u.includes('version.json')) return r.fulfill({contentType:'application/json', body:JSON.stringify({version:pub})});
      if(u.startsWith(URL0)){ loads++; return r.fulfill({contentType:'text/html; charset=utf-8', body:`<meta charset="utf-8"><script>const GAME_VERSION='${cur}'; let playing=${start}; ${part}</script><p>game</p>`}); } return r.abort(); });
    const p=await c.newPage(); if(start){ await p.addInitScript(()=>{ const f=window.fetch; window.fetch=(...a)=>new Promise(r=>setTimeout(r,900)).then(()=>f(...a)); }); }
    await p.goto(URL0+'#seed=32'); await p.waitForTimeout(2500);
    console.log(name, '読み込み', loads, '回  URL', p.url(), ' ボタン', await p.evaluate(()=>{ const e=document.getElementById('updbtn'); return e ? e.textContent : null; })); await c.close();
  }
  await run('同じ版', cur, false); await run('古い番号', '1.0', false); await run('新しい版（開いた直後）', '99.0', false); await run('新しい版（遊んでいる途中）', '99.0', true);
  await b.close();
})();
