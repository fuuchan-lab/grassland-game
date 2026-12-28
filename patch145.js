// patch145: 更新履歴を見られるようにする（v1.3 -> v1.4）
//  タイトル画面の「更新履歴」を押すと開く。版を上げる patch では、HISTORY の先頭に1行（日本語・英語）を足すこと。
// 使い方: node patch145.js index.html   ※patch144適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '1.3';", "const GAME_VERSION = '1.4';");
rep('>遊び方</a>', '>遊び方</a>　<a href="#" id="histlink">更新履歴</a>');
rep("'遊び方':'How to play',", "'遊び方':'How to play', '更新履歴':'Version history',");
rep('  #privlink{margin:4px 0 8px;font-size:12px}', `  #privlink{margin:4px 0 8px;font-size:12px}
  #histbox{position:fixed;inset:0;z-index:1000;background:#000a;display:flex;align-items:center;justify-content:center;padding:16px}
  #histbox>div{background:#1d1a4a;color:#fff;border-radius:12px;max-width:480px;width:100%;max-height:100%;overflow-y:auto;padding:16px 20px;font-size:14px;line-height:1.6;text-align:left;touch-action:pan-y}
  #histbox h2{margin:0 0 8px;font-size:18px}#histbox h3{margin:12px 0 2px;font-size:15px;color:#ffd27a}#histbox h3 small{color:#ccc;font-weight:normal}#histbox p{margin:0}
  #histbox button{display:block;margin:16px auto 0;padding:8px 28px;font-size:14px;border-radius:8px;border:0;cursor:pointer}`);
rep('<div id="gamever"></div>', `<div id="gamever"></div>
<script>
(function(){                                                          // 更新履歴の画面（新しい版が上）
  var HISTORY = [
    ['1.4','2026-12-27','更新履歴を見られるようにした','Added this version history'],
    ['1.3','2026-12-27','画面の外の草花などを描かないようにして軽くした','Lighter drawing: plants outside the view are skipped'],
    ['1.2','2026-12-27','アドレスが変わっても、端末のセーブを引き継げるようにした','Saves on your device carry over when the address changes'],
    ['1.1','2026-12-27','アドレスを reimei.doitmyself.net に変更','Moved to reimei.doitmyself.net'],
    ['1.0','2026-12-27','スマホで視点が勝手に回る不具合を修正。版の番号を1.0から数え直し','Fixed the view turning by itself on phones; version numbers restart at 1.0'],
    ['9.1','2026-12-27','題名を「レイメイ紡険譚」に変更','Renamed to Reimei Chronicle'],
    ['8.6–9.0','2026-12-27','アプリのアイコンを追加。起動と動きを軽くした','App icon added; faster startup and play'],
    ['8.0–8.5','2026-12-27','軽量化。ワールドのQRコードを追加。イルカが岩を突き抜けないように修正','Optimizations, world QR code, dolphins no longer pass through rocks']
  ];
  function close(){ var b = document.getElementById('histbox'); if(b) b.remove(); }
  function open(){
    close(); var en = false; try{ en = localStorage.getItem('grass_lang') === 'en'; }catch(e){}
    var box = document.createElement('div'); box.id = 'histbox';
    box.innerHTML = '<div role="dialog"><h2>' + (en ? 'Version history' : '更新履歴') + '</h2>' +
      HISTORY.map(function(h){ return '<h3>v' + h[0] + ' <small>' + h[1] + '</small></h3><p>' + h[en ? 3 : 2] + '</p>'; }).join('') +
      '<button type="button">' + (en ? 'Close' : '閉じる') + '</button></div>';
    ['click','mousedown','mouseup','pointerdown','pointerup','touchstart','touchend','keydown','wheel'].forEach(function(n){ box.addEventListener(n, function(e){ e.stopPropagation(); }); });
    box.addEventListener('click', function(e){ if(e.target === box || e.target.tagName === 'BUTTON') close(); });
    document.body.appendChild(box); box.querySelector('button').focus();
  }
  // タイトル画面はどこを押してもゲームが始まるので、ここで先に受け取って外へ伝えない
  ['click','mousedown','pointerdown','touchstart','keydown'].forEach(function(n){ window.addEventListener(n, function(e){
    if(n === 'keydown' && e.key === 'Escape' && document.getElementById('histbox')){ e.stopPropagation(); close(); return; }
    var id = e.target && e.target.id; if(id !== 'histlink') return;
    if(n === 'keydown' && e.key !== 'Enter') return;
    e.stopPropagation(); if(n === 'click' || n === 'keydown'){ e.preventDefault(); open(); }
  }, true); });
})();
</script>`);
fs.writeFileSync(f, t); console.log('OK');
