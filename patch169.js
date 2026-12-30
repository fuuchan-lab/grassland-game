// v2.3.3: 赤のしるしが出る確率の下限を5%から10%に（上限40%はそのまま）
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('FAIL patch169 anchor count ' + n + ' ' + a.slice(0,80)); t = t.replace(a, ()=> b); }
rep("const GAME_VERSION = '2.3.2';", "const GAME_VERSION = '2.3.3';");
rep("['2.3.2','2026-12-30',", "['2.3.3','2026-12-30','釣りの赤いしるしが、小さい魚でも少し出やすくなった','The red fishing mark now appears a little more often on small fish'],\n    ['2.3.2','2026-12-30',");
rep("return Math.max(.05, Math.min(.4, (len - .15)*.6));", "return Math.max(.1, Math.min(.4, (len - .15)*.6));");
fs.writeFileSync(f, t); console.log('OK');
