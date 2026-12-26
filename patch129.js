// patch129: タイトル画面の「ワールド番号」の左に、そのワールドへ入れるURLのQRコードを出す（v8.0 -> v8.1）
// 使い方: node patch129.js index.html   ※patch128適用済みに対して実行。qr_lib.js / qr_life.js が同じフォルダに必要
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
const mod = n => fs.readFileSync(path.join(__dirname, n), 'utf8');
rep("const GAME_VERSION = '8.0';", "const GAME_VERSION = '8.1';");
rep('<div class="seed" id="seed"></div>', '<div class="seedrow"><canvas id="seedqr" width="1" height="1"></canvas><div class="seed" id="seed"></div></div>');
rep('.seed{margin-top:14px;font-size:12px;letter-spacing:.12em;opacity:.7;text-shadow:0 1px 4px #0008}',
    '.seedrow{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:14px}\n  .seedrow canvas{width:76px;height:76px;flex:none;border-radius:6px;image-rendering:pixelated;box-shadow:0 1px 6px #0006}\n  .seed{font-size:12px;letter-spacing:.12em;opacity:.7;text-shadow:0 1px 4px #0008;text-align:left}');
rep("document.getElementById('seed').textContent = `ワールド番号 ${SEED}（同じ世界に入るには、URLの末尾に #seed=${SEED} を付ける）`;",
    "document.getElementById('seed').textContent = `ワールド番号 ${SEED}（同じ世界に入るには、URLの末尾に #seed=${SEED} を付ける）`;\n" + mod('qr_lib.js') + "\n" + mod('qr_life.js'));
fs.writeFileSync(f, t);
