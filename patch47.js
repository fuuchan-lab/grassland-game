// patch47: 村の規模を2〜3倍（家 8〜24軒・村人も増える）。v3.4（patch46 = 高速化・v3.3 のあとに当てる）
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 60)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '3.3';", "const GAME_VERSION = '3.4';");
rep("n = 3 + Math.floor(R(3)*8);                    // 軒数は 3〜10", "n = 8 + Math.floor(R(3)*17);                   // 軒数は 8〜24（以前の約2.5倍）");
rep("for(let tries=0; tries<500 && houses.length<n; tries++){", "for(let tries=0; tries<1800 && houses.length<n; tries++){");
fs.writeFileSync(f, t);
