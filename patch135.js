// patch135: アプリアイコン・favicon を入れ、タイトル画面のQRコードを戻す（v8.5 -> v8.6）
//  ・アイコン: 夕暮れの草原で剣が回って斬る絵（icons/）。favicon と iOS のホーム画面アイコンは data URI で埋め込む（外部へ取りに行かない）。
//    Android などのホーム画面用の manifest と大きいアイコンは、公開先（gh-pages）の直下に置く（publish_icons を参照）。
//  ・QR: タイトル画面の「ワールド番号」の左に、そのワールドへ入れるURLのQRコードを出す（patch129 と同じ。patch134 が外していたものを戻す）
// 使い方: node patch135.js index.html   ※patch134適用済みに対して実行。icons/ と qr_lib.js / qr_life.js が同じフォルダに必要
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
const mod = n => fs.readFileSync(path.join(__dirname, n), 'utf8');
const uri = n => 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'icons', n)).toString('base64');
rep("const GAME_VERSION = '8.5';", "const GAME_VERSION = '8.6';");
// --- アイコン ---
rep('<link rel="icon" href="https://www.doitmyself.net/grassland/img/icon.png">',
    '<link rel="icon" type="image/png" sizes="32x32" href="' + uri('favicon-32.png') + '">\n' +
    '<link rel="icon" type="image/png" sizes="16x16" href="' + uri('favicon-16.png') + '">\n' +
    '<link rel="apple-touch-icon" href="' + uri('apple-touch-icon.png') + '">\n' +
    '<link rel="manifest" href="manifest.webmanifest">\n' +
    '<meta name="theme-color" content="#2a2170">');
// --- QR（タイトル画面）---
rep('<div class="seed" id="seed"></div>', '<div class="seedrow"><canvas id="seedqr" width="1" height="1"></canvas><div class="seed" id="seed"></div></div>');
rep('.seed{margin-top:14px;font-size:12px;letter-spacing:.12em;opacity:.7;text-shadow:0 1px 4px #0008}',
    '.seedrow{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:14px}\n  .seedrow canvas{width:76px;height:76px;flex:none;border-radius:6px;image-rendering:pixelated;box-shadow:0 1px 6px #0006}\n  .seed{font-size:12px;letter-spacing:.12em;opacity:.7;text-shadow:0 1px 4px #0008;text-align:left}');
rep("document.getElementById('seed').textContent = `ワールド番号 ${SEED}（同じ世界に入るには、URLの末尾に #seed=${SEED} を付ける）`;",
    "document.getElementById('seed').textContent = `ワールド番号 ${SEED}（同じ世界に入るには、URLの末尾に #seed=${SEED} を付ける）`;\n" + mod('qr_lib.js') + "\n" + mod('qr_life.js'));
fs.writeFileSync(f, t);
