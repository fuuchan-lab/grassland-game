// patch130: タイトル画面のQRコードをやめ（プライバシーポリシーのページへ移した）、タイトル画面ではアイテムスロットを出さない。
// 利用規約へのリンクと、共有・検索用のページ情報を足す。版は 8.1 のまま。
// 使い方: node patch130.js index.html   ※patch129適用済みに対して実行
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
const mod = n => fs.readFileSync(path.join(__dirname, n), 'utf8');
// QRコード
rep('<div class="seedrow"><canvas id="seedqr" width="1" height="1"></canvas><div class="seed" id="seed"></div></div>', '<div class="seed" id="seed"></div>');
rep('.seedrow{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:14px}\n  .seedrow canvas{width:76px;height:76px;flex:none;border-radius:6px;image-rendering:pixelated;box-shadow:0 1px 6px #0006}\n  .seed{font-size:12px;letter-spacing:.12em;opacity:.7;text-shadow:0 1px 4px #0008;text-align:left}',
    '.seed{margin-top:14px;font-size:12px;letter-spacing:.12em;opacity:.7;text-shadow:0 1px 4px #0008}');
rep("\n" + mod('qr_lib.js') + "\n" + mod('qr_life.js'), '');
// タイトル画面（一時停止の画面も同じ）とキャラクター作成の画面では、アイテムスロットを出さない
rep('  .seed{margin-top:14px;', '  #overlay:not([style*="none"]) ~ #hotbar, body:has(#creator[style*="block"]) #hotbar{display:none !important}\n  .seed{margin-top:14px;');
// 利用規約へのリンク
const terms = '<a href="https://www.doitmyself.net/grassland/terms.html" target="_blank" rel="noopener" onclick="event.stopPropagation()" onpointerdown="event.stopPropagation()" onmousedown="event.stopPropagation()" onkeydown="event.stopPropagation()">利用規約</a>';
rep('プライバシーポリシー</a></div>', 'プライバシーポリシー</a>　' + terms + '</div>');
rep("'プライバシーポリシー':'Privacy Policy',", "'プライバシーポリシー':'Privacy Policy', '利用規約':'Terms',");
// 共有・検索用のページ情報
const desc = '剣を一本持って、果てのない草原へ。村、竹林、海、洞窟をめぐり、夜には鬼が出る。インストール不要、無料で遊べる3Dブラウザゲームです。';
rep('<title>異世界冒険譚</title>', `<title>異世界冒険譚</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="https://grassland.doitmyself.net/">
<link rel="icon" href="https://www.doitmyself.net/grassland/img/icon.png">
<meta property="og:title" content="異世界冒険譚 — ブラウザで遊べる3D冒険ゲーム">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://grassland.doitmyself.net/">
<meta property="og:image" content="https://www.doitmyself.net/grassland/img/hero.jpg">
<meta name="twitter:card" content="summary_large_image">`);
// 画面が低いときの縦スクロールバーは、中央のカードの横ではなく画面の右端に出す
rep('#overlay .card{max-height:100vh;overflow-y:auto}', '#overlay{overflow-y:auto}\n  #overlay .card{margin:auto}');
fs.writeFileSync(f, t);
