// patch143: ドメインを変えても端末内のセーブを持ち越せるようにする（v1.1 -> v1.2）
//  旧ドメインの引っ越しページ（move/index.html）が #move=... で渡すセーブを、ゲームが始まる前に localStorage へ書く。
//  受け取るのは、FROM に挙げた自分の旧ドメインから移ってきたときだけ（だれかが作ったリンクでセーブを書き換えられないように）。
// 使い方: node patch143.js index.html   ※patch142適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '1.1';", "const GAME_VERSION = '1.2';");
rep('<title>レイメイ紡験譚</title>', `<script>
(function(){                                                          // 旧ドメインからの引っ越し（セーブの受け取り）
  var FROM = ['https://grassland.doitmyself.net'];
  var KEYS = ['grass_avatar','grass_avatar_slots','grass_designs','grass_skin','grass_eye','grass_bust','grass_best','grass_save','grass_lang','grass_ui','grass_cloud_ts','grass_cloud_dirty','grass_cloud_acct'];
  var m = location.hash.match(/(?:#|&)move=([A-Za-z0-9_-]+)/); if(!m) return;
  var seed = location.hash.match(/seed=(\\d+)/);
  history.replaceState(null, '', location.pathname + location.search + (seed ? '#seed=' + seed[1] : ''));
  var from = ''; try{ from = new URL(document.referrer).origin; }catch(e){}
  if(FROM.indexOf(from) < 0) return;
  try{
    var bin = atob(m[1].replace(/-/g,'+').replace(/_/g,'/')), u = new Uint8Array(bin.length); for(var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    var data = JSON.parse(new TextDecoder().decode(u));
    var keys = KEYS.filter(function(k){ return typeof data[k] === 'string'; });
    var mine = ['grass_avatar','grass_avatar_slots','grass_designs','grass_save'].some(function(k){ var v = localStorage.getItem(k); return v !== null && v !== data[k]; });
    if(mine && localStorage.getItem('grass_moved') === m[1]) return;           // 同じ内容は受け取り済み（このあと遊んだ分を戻さない）
    if(mine && !confirm('前のアドレスのセーブが届きました。\\n\\nOK：前のアドレスのセーブに置き換える\\nキャンセル：このアドレスのセーブをそのまま使う')){ localStorage.setItem('grass_moved', m[1]); return; }
    keys.forEach(function(k){ var v = data[k]; if(k === 'grass_best') v = String(Math.max(+v || 0, +localStorage.getItem(k) || 0)); localStorage.setItem(k, v); });
    localStorage.setItem('grass_moved', m[1]);
  }catch(e){ console.warn('[move]', e); }
})();
</script>
<title>レイメイ紡験譚</title>`);
fs.writeFileSync(f, t); console.log('OK');
