// v2.4.1: 赤のしるしは、一度出たら次は反対の端に出る（魚が変わっても続く）
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('FAIL patch172 anchor count ' + n + ' ' + a.slice(0,80)); t = t.replace(a, ()=> b); }
rep("const GAME_VERSION = '2.4';", "const GAME_VERSION = '2.4.1';");
rep("['2.4','2026-12-30',", "['2.4.1','2026-12-30','釣りの赤いしるしは、左右の端に交互に出る','The red fishing mark now alternates between the two ends of the meter'],\n    ['2.4','2026-12-30',");
rep("s.red = {x: s.u < .5 ? .95 : .05, left: 2}; Snd.sfx('swing');", "const S = fsState(); S.redX = S.redX ? (S.redX > .5 ? .05 : .95) : (s.u < .5 ? .95 : .05);\n  s.red = {x: S.redX, left: 2}; Snd.sfx('swing');");
rep("針から遠いほうの端に出し、", "最初は針から遠いほう、次からは前と反対の端に出し、");
fs.writeFileSync(f, t); console.log('OK');
