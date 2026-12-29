// patch153: 森のシダと笹を増やす（v2.0 -> v2.0.1）。本数は forest_life.js（patch152 が取り込む）
// 使い方: node patch153.js index.html   ※patch152適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '2.0';", "const GAME_VERSION = '2.0.1';");
rep("    ['2.0',", "    ['2.0.1','2026-12-29','森のシダと笹を増やした','Denser ferns and sasa in forests'],\n    ['2.0',");
fs.writeFileSync(f, t); console.log('patch153 ok');
