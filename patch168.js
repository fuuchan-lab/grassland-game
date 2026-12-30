// v2.3.2: 釣りは遠くへ投げるほど、合わせる回数が増える（6mごとに+1）
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('FAIL patch168 anchor count ' + n + ' ' + a.slice(0,80)); t = t.replace(a, ()=> b); }
rep("const GAME_VERSION = '2.3.1';", "const GAME_VERSION = '2.3.2';");
rep("['2.3.1','2026-12-30',", "['2.3.2','2026-12-30','釣りは、遠くに投げるほど合わせる回数が増える','The farther you cast, the more hits you need to land the fish'],\n    ['2.3.1','2026-12-30',");
rep("s.need = len < .55 ? 1 : len < .9 ? 2 : 3;", "s.need = (len < .55 ? 1 : len < .9 ? 2 : 3) + Math.floor(Math.hypot(s.x - s.from.x, s.z - s.from.z)/6);");
fs.writeFileSync(f, t); console.log('OK');
