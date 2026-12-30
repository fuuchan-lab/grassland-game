// v2.3.1: 画質がぼやけないように（画面の細かさは下げない）。集落どうしの距離を離す
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('FAIL patch177 anchor count ' + n + ' ' + a.slice(0,80)); t = t.replace(a, ()=> b); }
rep("const GAME_VERSION = '2.3';", "const GAME_VERSION = '2.3.1';");
rep("['2.5.1','2026-12-30',", "['2.3.1','2026-12-30','画面がぼやけにくくなった。集落どうしが、これまでより離れた','The picture is sharper, and villages are now farther apart'],\n    ['2.5.1','2026-12-30',");

// ---- 画素の細かさは、どの段階でも 1.25 より下げない（ふつうは 1.5）（自動で下げるのは、影・草の量・見える距離だけ）
rep("{pr:.65, sh:0,    se:1, fog:.6,  ob:.45, grass:.35},", "{pr:1.25,sh:0,    se:1, fog:.6,  ob:.45, grass:.35},");
rep("{pr:.8,  sh:1024, se:3, fog:.75, ob:.6, grass:.55},", "{pr:1.25,sh:1024, se:3, fog:.75, ob:.6, grass:.55},");
rep("{pr:1,   sh:1024, se:2, fog:.9,  ob:.8, grass:.8},", "{pr:1.5, sh:1024, se:2, fog:.9,  ob:.8, grass:.8},");
rep("{pr:1.25,sh:2048, se:1, fog:1,   ob:1, grass:1},", "{pr:1.5, sh:2048, se:1, fog:1,   ob:1, grass:1},");
rep("{pr:1.6, sh:2048, se:1, fog:1,   ob:1, grass:1},", "{pr:1.75,sh:2048, se:1, fog:1,   ob:1, grass:1},");

// ---- 集落: となりの区画（まわり8つ）にも候補があるときは、くじの小さいほうだけを建てる
rep("const _vilCache = new Map();\nfunction cellVillage(cx, cz){", "const _vilCache = new Map();\nfunction _vilSeed(cx, cz){                                                // 集落の候補の中心（建てられない土地なら null）\n  const R = k => cellRand(cx, cz, 200+k); if(R(0) >= .22) return null;\n  const px = (cx + .2 + R(1)*.6)*CELL, pz = (cz + .2 + R(2)*.6)*CELL;\n  return relief(px,pz,true) < 1.5 && riverLat(px,pz) > RIVER_W+28 && Math.hypot(px-SPAWN.x, pz-SPAWN.z) > 45 && Math.hypot(px-RUIN.x, pz-RUIN.z) > 70 ? {px, pz, lot:cellRand(cx, cz, 260)} : null;\n}\nfunction _vilWins(cx, cz){\n  const me = _vilSeed(cx, cz); if(!me) return false;\n  for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){ if(!i && !j) continue; const o = _vilSeed(cx+i, cz+j); if(o && o.lot < me.lot) return false; }\n  return true;\n}\nfunction cellVillage(cx, cz){");
rep("  if(R(0) < .22){\n    const px = (cx + .2 + R(1)*.6)*CELL", "  if(_vilWins(cx, cz)){\n    const px = (cx + .2 + R(1)*.6)*CELL");
fs.writeFileSync(f, t); console.log('OK');
