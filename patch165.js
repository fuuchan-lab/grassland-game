// v2.2.7: 生き物の出現を0.9倍に（水の生き物・村人・侍・人魚・鶏はそのまま）。人魚は決まった海の場所にまとまって出る
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('FAIL patch165 anchor count ' + n + ' ' + a.slice(0,80)); t = t.replace(a, ()=> b); }
rep("const GAME_VERSION = '2.2.6';", "const GAME_VERSION = '2.2.7';");
rep("['2.2.6','2026-12-30',", "['2.2.7','2026-12-30','生き物の出る数を少し減らした。人魚は、決まった海の場所に集まって出る','Slightly fewer creatures appear. Mermaids now gather at particular spots in the sea'],\n    ['2.2.6','2026-12-30',");

// ---- 出る数を0.9倍に。上限の数が小さいので、場所ごとに切り上げ・切り下げを変えて、平均で0.9倍にする（世界を作る乱数は使わない）
rep("function updateCombat(dt, t){", "const SPAWN_RATE = .9;\nfunction _cap(n, k, x, z){ if(x === undefined){ x = Math.floor(player.pos.x/120); z = Math.floor(player.pos.z/120); } return Math.floor(n*SPAWN_RATE + sH(x|0, z|0, k)); }\nfunction _thin(list, k){                                      // はじめに並べた生き物（鳥・ちょう）を、均等に1割へらす\n  const drop = Math.floor(list.length*(1 - SPAWN_RATE) + sH(list.length, k, 7)); for(let i=drop-1;i>=0;i--){ const j = Math.floor((i + .5)*list.length/drop), o = list[j]; scene.remove(o.g); list.splice(j, 1); } }\nvar _thinned = false;\nfunction updateCombat(dt, t){\n  if(!_thinned){ _thinned = true; _thin(birds, 81); _thin(butterflies, 82); }");
rep("if(nearRb < 9 && rabbitT <= 0)", "if(nearRb < _cap(9, 83) && rabbitT <= 0)");
rep("if(nearBo < 4 && boarT <= 0)", "if(nearBo < _cap(4, 84) && boarT <= 0)");
rep("if(nearFl < 4 && flowerT <= 0)", "if(nearFl < _cap(4, 85) && flowerT <= 0)");
rep("if(nearSl < 6 && slimeT <= 0)", "if(nearSl < _cap(6, 86) && slimeT <= 0)");
rep("if(DAY < .2 && alive < 5 && skelTimer <= 0)", "if(DAY < .2 && alive < _cap(5, 87) && skelTimer <= 0)");
rep("if(near < 2 && bearT <= 0)", "if(near < _cap(2, 88) && bearT <= 0)");
rep("if(near < 8 && matT <= 0)", "if(near < _cap(8, 89) && matT <= 0)");
rep("if(n < 8){ const s = rndS((c.sm || 0) + 8, c.L - 3)", "if(n < _cap(8, 90, c.bx, c.bz)){ const s = rndS((c.sm || 0) + 8, c.L - 3)");
rep("const want = Math.min(3, 1 + Math.floor(v.houses.length/4));", "const want = _cap(Math.min(3, 1 + Math.floor(v.houses.length/4)), 91, v.x, v.z);");
rep("if(near >= 8) return;\n  for(let i=0;i<90;i++){", "if(near >= _cap(8, 92)) return;\n  for(let i=0;i<90;i++){");
rep("if(witches.filter(o=>!o.dead).length >= 2) return;", "if(witches.filter(o=>!o.dead).length >= _cap(2, 93)) return;");
rep("if(near >= 4) return;\n  if(nightNow && Math.random() < .38){", "if(near >= _cap(4, 94)) return;\n  if(nightNow && Math.random() < .38*SPAWN_RATE){");
rep("if(near >= 3) return;\n  for(let k=0;k<80;k++){", "if(near >= _cap(3, 95)) return;\n  for(let k=0;k<80;k++){");
rep("if(bedSheep.filter(c => !c.dead).length < BS_MAX) spawnBedSheepNear();", "if(bedSheep.filter(c => !c.dead).length < _cap(BS_MAX, 96)) spawnBedSheepNear();");
rep("if(sH(i,j,1) > .6 || webBroken.has(key)", "if(sH(i,j,1) > .6*SPAWN_RATE || webBroken.has(key)");

// ---- 人魚: 海を240mの区画に分け、その一部にある「人魚の集まる場所」にだけ、まとまって出る
rep("function updateMermaids(dt, t){", "const MM_AREA = 240, MM_HOME = 16, _mmSpots = new Map();\nfunction mmSpot(i, j){\n  const key = i + ',' + j; let s = _mmSpots.get(key); if(s !== undefined) return s;\n  s = null;\n  if(sH(i, j, 101) < .65) for(let k=0;k<40;k++){ const x = (i + sH(i, j, 102 + k*2))*MM_AREA, z = (j + sH(i, j, 103 + k*2))*MM_AREA, sd = seaD(x, z); if(sd > 8 && sd < 60 && WATER - heightAt(x, z) > 1.4){ s = {x, z, key}; break; } }\n  _mmSpots.set(key, s); return s;\n}\nfunction _mmGather(L){                                          // 近くの集まる場所に、3〜6人（場所ごとに決まった人数）\n  const px = player.pos.x, pz = player.pos.z, ci = Math.floor(px/MM_AREA), cj = Math.floor(pz/MM_AREA);\n  for(let i=ci-1;i<=ci+1;i++) for(let j=cj-1;j<=cj+1;j++){\n    const s = mmSpot(i, j); if(!s || Math.hypot(s.x - px, s.z - pz) > 150) continue;\n    let have = L.filter(o=> !o.dead && o.home && o.home.key === s.key).length; const want = 3 + Math.floor(sH(i, j, 104)*4);\n    for(let k=0;k<80 && have < want;k++){ const a = Math.random()*6.283, r = Math.random()*MM_HOME*.8, x = s.x + Math.cos(a)*r, z = s.z + Math.sin(a)*r;\n      if(seaD(x, z) < 3 || WATER - heightAt(x, z) < 1.4 || Math.hypot(x - px, z - pz) < NO_SPAWN) continue;\n      makeMermaid(x, z).home = s; return true; }                  // 1回に1人ずつ（作るのが重いので）\n  }\n}\nfunction updateMermaids(dt, t){");
rep("S.sp -= dt; if(S.sp > 0) return; S.sp = 9;\n  if(L.filter(o=>!o.dead).length >= 3 || seaD(player.pos.x, player.pos.z) < -130) return;\n  for(let k=0;k<50;k++){ const a = Math.random()*6.283, r = NO_SPAWN + Math.random()*60, x = player.pos.x + Math.cos(a)*r, z = player.pos.z + Math.sin(a)*r;\n    if(seaD(x, z) < 3 || WATER - heightAt(x, z) < 1.4) continue;\n    makeMermaid(x, z); return; }",
  "S.sp -= dt; if(S.sp > 0) return; S.sp = 9;\n  if(seaD(player.pos.x, player.pos.z) < -130) return;\n  if(_mmGather(L)) S.sp = .5;");
// 泳ぐときは、集まる場所のまわりにとどまる
rep("if(Math.hypot(o.tx - o.x, o.tz - o.z) < 1.5 || !_mmWet(o.tx, o.tz)){ const a = Math.random()*6.28, r = 4 + Math.random()*14, x = o.x + Math.cos(a)*r, z = o.z + Math.sin(a)*r; if(_mmWet(x, z)){",
  "if(o.home && Math.hypot(o.x - o.home.x, o.z - o.home.z) > MM_HOME && _mmWet(o.home.x, o.home.z)){ o.tx = o.home.x; o.tz = o.home.z; }\n    if(Math.hypot(o.tx - o.x, o.tz - o.z) < 1.5 || !_mmWet(o.tx, o.tz)){ const a = Math.random()*6.28, r = 4 + Math.random()*14, x = o.x + Math.cos(a)*r, z = o.z + Math.sin(a)*r; if(_mmWet(x, z) && (!o.home || Math.hypot(x - o.home.x, z - o.home.z) < MM_HOME)){");
fs.writeFileSync(f, t); console.log('OK');
