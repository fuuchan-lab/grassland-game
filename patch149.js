// patch149: 題名の表記を「レイメイ紡険譚」に直す（v1.7 -> v1.7.1）
// 使い方: node patch149.js index.html   ※patch148適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '1.7';", "const GAME_VERSION = '1.7.1';");
rep("    ['1.7','2026-12-27',", "    ['1.7.1','2026-12-28','題名の表記を「レイメイ紡険譚」に修正','Fixed a kanji in the Japanese title'],\n    ['1.7','2026-12-27',");
fs.writeFileSync(f, t); console.log('OK');
