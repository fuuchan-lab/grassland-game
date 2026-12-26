// patch124: ログイン・保存・設定のボタンを、形は長丸のまま半透過にする (v7.5 -> v7.6)
// 使い方: node patch124.js index.html   ※patch123適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '7.5';", "const GAME_VERSION = '7.6';");
rep('border:1px solid #d5dbe3;background:#fff;color:#1f2937;border-radius:999px;', 'border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.14);color:#fff;text-shadow:0 1px 3px #0009;border-radius:999px;');
rep('  .gbtn:hover{filter:brightness(.95)}', '  .cloud button.gbtn:hover,#setpanel button.gbtn:hover,#cloudline #setbtn:hover{background:rgba(255,255,255,.26)}');
rep('  .gbtn .gmark svg{width:100%;height:100%;padding:3px;box-sizing:border-box}', '  .gbtn .gmark svg{width:100%;height:100%;padding:3px;box-sizing:border-box}\n  .gbtn .gmark svg.glogo{background:#fff;border-radius:50%;padding:4px}');
fs.writeFileSync(f, t);
