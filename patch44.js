const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 60)); t = t.replace(a, () => b); }
// 村そのものの周囲でのモンスター湧き抑制をやめる（焚き火のまわりだけ抑制する）
rep("for(const v of villagesNear(x,z)) if(Math.hypot(x-v.x, z-v.z) < v.r + margin) return true; for(const c of camps)", "for(const c of camps)");
rep('const DAY_LEN = 300;', 'const DAY_LEN = 600;');       // 1日の長さを2倍に
fs.writeFileSync(f, t);