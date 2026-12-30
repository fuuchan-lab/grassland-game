// ---------- 大きなデータの読み込み（patch151 が head に差し込む）----------
//  公開版は split_assets.js が人物モデル・画像・声を assets/ に分ける。1つの index.html だけで動かすとき（手元の確認）は、これまでどおり埋め込みのまま。
//  探す順: 端末の保存（Cache Storage）→ Google ドライブ（ログイン中で、速いと分かっているときだけ）→ サイト
window.ASSETS = (function(){
  var C = 'reimei-assets-1', M = window.__ASSETS || null, OFF = 'grass_drv_off', MIN = 100000, SLOW = 125000;      // MIN: ドライブに置く大きさの下限 / SLOW: これより遅ければ使わない（バイト/秒）
  var ok = !!M && 'caches' in window, inflight = {}, idx = null, idxOf = null, backing = false, timer = 0, stat = {device:0, drive:0, site:0, up:0};
  function get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function set(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
  function spare(a){ return a.s >= MIN && /^(vrm|voice|gym)_/.test(a.n); }                                               // ドライブに予備を置くのは、大きくて、起動の瞬間には要らないものだけ
  function slowNet(){ var c = navigator.connection; return !!c && (c.saveData || (c.effectiveType && c.effectiveType !== '4g')); }
  function wait(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  function b64(s){ var bin = atob(s), u = new Uint8Array(bin.length); for(var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; }
  async function fromDevice(u){ if(!ok) return null; try{ var r = await caches.match(u, {ignoreVary:true}); return r ? await r.arrayBuffer() : null; }catch(e){ return null; } }
  async function keep(u, ab){ if(!ok) return; try{ var c = await caches.open(C); if(!(await c.match(u, {ignoreVary:true}))) await c.put(u, new Response(ab, {headers:{'Content-Type':type(u)}})); }catch(e){} }
  function type(u){ return /\.png$/.test(u) ? 'image/png' : /\.jpg$/.test(u) ? 'image/jpeg' : /\.js$/.test(u) ? 'text/javascript' : /\.wav$/.test(u) ? 'audio/wav' : 'application/octet-stream'; }
  async function fromSite(u){
    for(var i = 0; ; i++){ try{ var r = await fetch(u); if(!r.ok) throw new Error(u + ' ' + r.status); return await r.arrayBuffer(); }catch(e){ if(i >= 2) throw e; await wait(800*(i + 1)); } }
  }
  // ---- Google ドライブ（2番目の置き場所）----
  function drive(){ var d = window.cloudApi && cloudApi.drive; return ok && d && d.ready() && window.crypto && crypto.subtle && !slowNet() && Date.now() > (+get(OFF) || 0) ? d : null; }
  function driveOff(){ set(OFF, String(Date.now() + 7*864e5)); }                                                    // 遅い・使えないときは、1週間は使わない
  function oops(e){ if(!e || e.message !== 'auth') driveOff(); return null; }                                              // ログインの期限切れは、ドライブが遅いわけではない（入り直せばまた使う）
  async function hash(ab){ var h = new Uint8Array(await crypto.subtle.digest('SHA-256', ab)), s = ''; for(var i = 0; i < 6; i++) s += ('0' + h[i].toString(16)).slice(-2); return s; }
  async function driveIdx(d){ if(!idx || idxOf !== d.key()){ idxOf = d.key(); idx = d.list(); } try{ return await idx; }catch(e){ idx = null; throw e; } }
  async function fromDrive(a){
    var d = drive(); if(!d || !spare(a)) return null;
    var f = (await driveIdx(d))[a.n]; if(!f || f.h !== a.h) return null;
    var t = performance.now(), ab = await d.get(f.id), sec = (performance.now() - t)/1000;
    if(ab.byteLength/sec < SLOW) driveOff();
    return (await hash(ab)) === a.h ? ab : null;                                                                       // 中身が違えば使わない
  }
  function info(u){ return M && M.find(function(a){ return a.u === u; }); }
  async function load(u){
    var ab = await fromDevice(u); if(ab){ stat.device++; return ab; }
    var a = info(u);
    if(a && spare(a) && drive()){                                                                                    // 4秒待って来なければサイトからも読み、先に来たほうを使う
      var dv = fromDrive(a).catch(oops);
      ab = await Promise.race([dv, wait(4000)]);
      if(!ab){ ab = await fromSite(u).catch(function(e){ return dv.then(function(x){ if(x) return x; throw e; }); }); stat.site++; } else stat.drive++;
    } else { ab = await fromSite(u); stat.site++; }
    keep(u, ab); return ab;
  }
  function bytes(src){                                                                                                 // 埋め込み（base64）でも assets/ のURLでも、中身を返す
    if(!/^assets\//.test(src)) return Promise.resolve().then(function(){ return b64(src); });
    return inflight[src] || (inflight[src] = load(src).finally(function(){ delete inflight[src]; }));
  }
  // 遊んでいる裏で、まだ端末にないものを1つずつ保存する。そのあと、ログイン中ならドライブにも置く
  async function fill(){
    if(!ok || slowNet()) return;
    var c = await caches.open(C), i, a, bad = 0;
    for(i = 0; i < M.length; i++){ a = M[i]; if(await c.match(a.u, {ignoreVary:true})) continue; try{ await bytes(a.u); }catch(e){ if(++bad > 2) break; } await wait(300); }
    var want = {}; M.forEach(function(x){ want[new URL(x.u, location.href).href] = 1; });
    (await c.keys()).forEach(function(r){ if(r.url.indexOf('/assets/') > 0 && !want[r.url]) c.delete(r); });          // 前の版のデータを片づける
    var p = location.pathname.replace(/index\.html$/, ''); if(!(await c.match(p))){ var r = await fetch(p); if(r.ok) await c.put(p, r); }
    await backup();
  }
  async function backup(){
    var d = drive(); if(!d || backing) return; backing = true;
    try{
      var ix = await driveIdx(d);
      for(var i = 0; i < M.length; i++){
        var a = M[i], f = ix[a.n]; if(!spare(a) || (f && f.h === a.h)) continue;
        if(!drive()){ await wait(5000); if(!drive()) return; }                                                          // セーブを送っている間は、待つ
        var ab = await fromDevice(a.u); if(!ab) continue;
        var t = performance.now(), id = await d.put(a.n, a.h, ab, f && f.id); ix[a.n] = {id:id, h:a.h}; stat.up++;
        if(ab.byteLength/((performance.now() - t)/1000) < SLOW/2){ driveOff(); return; }                              // 送るのが遅い回線では、続けない
        await wait(3000);
      }
    }catch(e){ console.warn('[assets] drive', e); oops(e); }
    finally{ backing = false; }
  }
  if(M && window.isSecureContext && 'serviceWorker' in navigator) addEventListener('load', function(){ navigator.serviceWorker.register('sw.js').catch(function(e){ console.warn('[sw]', e); }); });
  if(ok && navigator.storage && navigator.storage.persist && !/Firefox/.test(navigator.userAgent)) navigator.storage.persist().catch(function(){});       // 端末の保存を、空き容量の都合で消されにくくする（Firefox は確認の窓が出るので頼まない）
  if(M) addEventListener('load', function(){ setTimeout(function(){ fill().catch(function(){}); }, 15000); });
  return {bytes:bytes, fill:fill, backup:backup, later:function(){ clearTimeout(timer); timer = setTimeout(function(){ backup(); }, 20000); }, stat:stat};
})();
