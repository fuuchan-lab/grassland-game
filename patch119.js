// patch119: Google ログインで、アバター・デザイン・ハイスコア・セーブ（つづきから）を Google ドライブに保存 (v7.0 -> v7.1)
// 使い方: node patch119.js index.html   ※patch118適用済みに対して実行。cloud_life.js が同じフォルダに必要
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
const cloud = fs.readFileSync(path.join(__dirname, 'cloud_life.js'), 'utf8');
rep("const GAME_VERSION = '7.0';", "const GAME_VERSION = '7.1';");
// GAME_VERSION の宣言の直後に、保存の部品を入れる（画面の部品はこの前に読み込み済み）
rep("// 更新のたびに 0.1 ずつ上げる（1.0 → 1.1 → 1.2 …）", "// 更新のたびに 0.1 ずつ上げる（1.0 → 1.1 → 1.2 …）\n" + cloud);
// タイトル画面と、キャラクター作成の画面に、ログインの欄を足す
rep('<div id="avsum"></div>', '<div id="avsum"></div>\n  <div id="cloudbar" class="cloud"></div>');
rep('<div class="note">アバターは自動で保存され、バージョンが変わっても引き継がれます</div>', '<div class="row"><span>クラウド</span><div id="cloudrow" class="cloud"></div></div>\n    <div class="note">アバターは自動で保存され、バージョンが変わっても引き継がれます</div>');
rep('  #avsum{margin:6px 0 4px;font-size:13px;opacity:.9}', '  #avsum{margin:6px 0 4px;font-size:13px;opacity:.9}\n  .cloud{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 8px;margin:4px 0;font-size:12px}\n  .cloud button{font:inherit;padding:5px 10px;border-radius:8px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.12);color:inherit;cursor:pointer}\n  .cloud button:disabled{opacity:.5;cursor:default}\n  .cloud .cloudst{opacity:.85}\n  .cloud .cloudst.err{color:#ff9a8a;opacity:1}');
fs.writeFileSync(f, t);
