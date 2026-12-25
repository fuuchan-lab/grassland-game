// patch98: 魔女の戦闘BGMを作り直す（中身は witch_bgm.js） (v6.6 -> v6.6.1)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8'); function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("GAME_VERSION = '6.6'", "GAME_VERSION = '6.6.1'");
fs.writeFileSync(f, h);
