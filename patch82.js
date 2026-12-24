// patch82: テストワールドに素朴な釣り竿と普通の釣り竿を両方用意 (v6.1 -> v6.1.1)。中身は testworld.js
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '6.1';", "const GAME_VERSION = '6.1.1';");
fs.writeFileSync(f, h);
