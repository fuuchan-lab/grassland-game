// patch123: 「今すぐ保存」「設定」「ログイン」のボタンを、Google のボタンと同じ見た目（白い丸型＋アイコン）にして、横に並べる (v7.4 -> v7.5)
// 使い方: node patch123.js index.html   ※patch122適用済みに対して実行。動きは cloud_life.js / settings_life.js（patch119・120 が取り込む）
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '7.4';", "const GAME_VERSION = '7.5';");
rep('  .cloud button.gbtn,#setpanel button.gbtn{', '  .cloud button.gbtn,#setpanel button.gbtn,#cloudline #setbtn{margin:0;cursor:pointer;');
rep('  .gbtn .gtext{font-size:11px;font-weight:400;line-height:1.2}', `  .gbtn .gtext{font-size:11px;font-weight:400;line-height:1.2}
  .gbtn .gtext.one{font-size:13px}
  .gbtn:hover{filter:brightness(.95)}
  .gbtn:focus-visible{outline:3px solid #ffd27a;outline-offset:2px}
  #cloudline{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 10px;margin:8px 0}
  #cloudline #cloudbar{display:contents}
  #cloudline .cloudst{order:9;flex-basis:100%;font-size:12px;min-height:1.4em}`);
fs.writeFileSync(f, t);
