// v2.4.2: 赤のしるしを押した後は、抽選を一往復分休む（続けて出すぎないように）
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('FAIL patch173 anchor count ' + n + ' ' + a.slice(0,80)); t = t.replace(a, ()=> b); }
rep("const GAME_VERSION = '2.4.1';", "const GAME_VERSION = '2.4.2';");
rep("['2.4.1','2026-12-30',", "['2.4.2','2026-12-30','釣りの赤いしるしが、続けて出すぎないようにした','The red fishing mark no longer comes back so quickly'],\n    ['2.4.1','2026-12-30',");
rep("if(red && Math.abs(s.u - s.red.x) <= .058) s.red = null;", "if(red && Math.abs(s.u - s.red.x) <= .058){ s.red = null; s.trip = -2; }      // 押した後は抽選を一往復分休む");
fs.writeFileSync(f, t); console.log('OK');
