// patch154: 森の中の空き地をなくす（v2.0.1 -> v2.0.2）
//  木は水面+0.9m より低い所に生えない決まりだったので、森の平地の約半分（乾いた低い地面）が空いていた。森の木は水面+0.3m まで生やす
// 使い方: node patch154.js index.html   ※patch153適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '2.0.1';", "const GAME_VERSION = '2.0.2';");
rep("    ['2.0.1',", "    ['2.0.2','2026-12-29','森の中の不自然な空き地をなくした','Removed odd empty patches inside forests'],\n    ['2.0.1',");
rep("y > 40 || y < WATER+.9 || nearRuin(p.x,p.z,20)", "y > 40 || y < WATER + (p.base ? .9 : .3) || nearRuin(p.x,p.z,20)");
fs.writeFileSync(f, t); console.log('patch154 ok');
