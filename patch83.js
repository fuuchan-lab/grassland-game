// patch83: 描画を軽くする (v6.1.1 -> v6.2)。中身は perf.js
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '6.1.1';", "const GAME_VERSION = '6.2';");
fs.writeFileSync(f, h);
