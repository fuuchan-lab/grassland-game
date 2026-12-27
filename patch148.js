// patch148: 公開した版が新しくなったら、ホーム画面に追加して使っている人にも届くようにする（v1.6 -> v1.7）
//  起動時・アプリに戻ったとき・30分ごとに version.json を読み、新しければ読み直す。
//  遊び始めたあとは勝手に読み直さず（セーブしていない分が消えるため）、「更新」ボタンを出す。
//  version.json は publish_icons.sh が公開先の index.html から作る。
// 使い方: node patch148.js index.html   ※patch147適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '1.6';", "const GAME_VERSION = '1.7';");
rep("    ['1.6','2026-12-27',", "    ['1.7','2026-12-27','ホーム画面に追加して使っていても、新しい版に更新されるように','Home screen app now updates itself to new versions'],\n    ['1.6','2026-12-27',");
rep('<title>レイメイ紡験譚</title>', `<title>レイメイ紡験譚</title>
<script>
(function(){                                                          // 新しい版の確認
  if(location.protocol.indexOf('http') !== 0) return;
  if(/[?&]v=/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash);   // 読み直しに使った印を消す
  var started = false, busy = false;
  setInterval(function(){ try{ if(playing) started = true; }catch(e){} }, 500);
  function newer(a, b){ a = String(a).split('.'); b = String(b).split('.'); for(var i = 0; i < Math.max(a.length, b.length); i++){ var d = (+a[i] || 0) - (+b[i] || 0); if(d) return d > 0; } return false; }
  function go(v){ try{ sessionStorage.setItem('grass_upd', v); }catch(e){} location.replace(location.pathname + '?v=' + encodeURIComponent(v) + location.hash); }
  function banner(v){
    if(document.getElementById('updbtn')) return;
    var en = false; try{ en = localStorage.getItem('grass_lang') === 'en'; }catch(e){}
    var b = document.createElement('button'); b.id = 'updbtn'; b.type = 'button';
    b.textContent = en ? 'New version v' + v + ' — tap to update (unsaved progress is lost)' : '新しい版 v' + v + ' があります。押すと更新（セーブしていない分は消えます）';
    b.style.cssText = 'position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top));transform:translateX(-50%);z-index:1001;max-width:92vw;padding:8px 14px;border:0;border-radius:20px;background:#ffd27a;color:#241800;font-size:13px;font-weight:700;cursor:pointer';
    ['click','mousedown','mouseup','pointerdown','pointerup','touchstart','touchend','keydown'].forEach(function(n){ b.addEventListener(n, function(e){ e.stopPropagation(); }); });
    b.addEventListener('click', function(){ go(v); });
    document.body.appendChild(b);
  }
  function check(){
    if(busy || document.visibilityState === 'hidden') return; busy = true;
    fetch('version.json?t=' + Date.now(), {cache:'no-store'}).then(function(r){ return r.ok ? r.json() : null; }).then(function(j){
      busy = false; if(!j || !j.version || !document.body || !newer(j.version, GAME_VERSION)) return;
      var tried = null; try{ tried = sessionStorage.getItem('grass_upd'); }catch(e){}
      if(!started && tried !== j.version) go(j.version); else banner(j.version);     // 読み直しても古いままのとき（配信の遅れ）は繰り返さない
    }).catch(function(){ busy = false; });
  }
  addEventListener('load', check); addEventListener('pageshow', check); document.addEventListener('visibilitychange', check); setInterval(check, 30*60*1000);
})();
</script>`);
fs.writeFileSync(f, t); console.log('OK');
