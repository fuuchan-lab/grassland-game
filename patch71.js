// patch71: 倒れる向きは最後の攻撃の角度・大きくてなだらかな山・スタート地点のバイオームがランダム・青いフライングレイ (v5.2 -> v5.3)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '5.2';", "const GAME_VERSION = '5.3';");
// --- 倒れる向き: 最後に食らった攻撃の向きを覚えておく ---
rep("  c.hp = Math.max(0, +(c.hp - dmg).toFixed(2)); c.barT = 4;\n", "  c.hp = Math.max(0, +(c.hp - dmg).toFixed(2)); c.barT = 4;\n  { const hx = c.x - player.pos.x, hz = c.z - player.pos.z, hd = Math.hypot(hx, hz) || 1; c._hit = {x:hx/hd, z:hz/hd}; }\n");
rep("function _samHit(T, dmg){ damageCreature(T, dmg);", "function _samHit(T, dmg, by){ damageCreature(T, dmg); if(by){ const hx = T.x - by.x, hz = T.z - by.z, hd = Math.hypot(hx, hz) || 1; T._hit = {x:hx/hd, z:hz/hd}; }");
rep("_samHit(T, _SAM_ATK); }", "_samHit(T, _SAM_ATK, o); }");
rep("_samHit(c, _SAM_SP); }", "_samHit(c, _SAM_SP, o); }");
rep("function _vilHurt(o, dmg){", "function _vilHurt(o, dmg, by){");
rep("  if(o.dead || o.gone) return; o.hp -= dmg;", "  if(o.dead || o.gone) return; o.hp -= dmg; if(by){ const hx = o.x - by.x, hz = o.z - by.z, hd = Math.hypot(hx, hz) || 1; o._hit = {x:hx/hd, z:hz/hd}; }");
{ const n = h.split('_vilHurt(e.vl, o.atk)').length - 1; if(n !== 2) throw new Error('oni hits x' + n); h = h.split('_vilHurt(e.vl, o.atk)').join('_vilHurt(e.vl, o.atk, o)'); }
// --- 山: 大きく、なだらかに、高く（高さ 42〜102m、裾野の半径 100〜170m）---
rep("if(R(1) < .5) c.push({x:(cx+R(3))*CELL, z:(cz+R(4))*CELL, r:40+R(2)*35, h:22+R(5)*28, m:true});            // 山（高さ22〜50m、なだらかな裾野）",
    "if(R(1) < .28) c.push({x:(cx+R(3))*CELL, z:(cz+R(4))*CELL, r:100+R(2)*70, h:(100+R(2)*70)*(.42+R(5)*.18), m:true});      // 山（高さ42〜102m、広くなだらかな裾野）");
rep("s *= smooth(RIVER_W*.7, RIVER_W*2, riverLat(x,z));\n    for(const p of pondsNear(x,z)) s *= smooth(p.r, p.r*1.9, pondD(p, x, z));",
    "s *= smooth(RIVER_W*.7, RIVER_W*2 + s*1.6, riverLat(x,z));      // 高い山ほど、谷や裾野を広くとる（崖にしない）\n    for(const p of pondsNear(x,z)) s *= smooth(p.r, Math.max(p.r*1.9, Math.min(150, p.r*1.9 + s*1.2)), pondD(p, x, z));\n    if(s > 0) s *= smooth(40, 40 + s*1.6, SEA_COAST - (SEA_DIR.x*x + SEA_DIR.z*z));      // 海へ向かってもゆるやかに下る");
rep("if(y > 22) _cc.lerp(COL.rock, smooth(22, 40, y));", "if(y > 36) _cc.lerp(COL.rock, smooth(36, 62, y));");
rep("if(y > 40) _cc.lerp(COL.snow, smooth(40, 52, y));", "if(y > 66) _cc.lerp(COL.snow, smooth(66, 82, y));");
rep("if(y > 22) _ct.lerp(COL.tRock, smooth(22, 40, y));", "if(y > 36) _ct.lerp(COL.tRock, smooth(36, 62, y));");
rep("if(y > 40) _ct.lerp(COL.tSnow, smooth(40, 52, y));", "if(y > 66) _ct.lerp(COL.tSnow, smooth(66, 82, y));");
rep("else if(gy > 40){ const k = (gy - 40)/22;", "else if(gy > 66){ const k = Math.min(1, (gy - 66)/30);");
// --- スタート地点: 水の中を除いて、いろいろな地形からランダムに（世界の基準点 SPAWN はそのまま）---
rep("const player = {pos:new THREE.Vector3(SPAWN.x, 0, SPAWN.z), vy:0, onGround:true, yaw:Math.atan2(SPAWN.x, SPAWN.z), pitch:0};   // 中央を向いて開始",
`const START = (()=>{
  const dry = (x, z)=>{ const y = heightAt(x, z); return y > WATER + .5 && riverLat(x, z) > RIVER_W*.62 && houseDist(x, z) > 7 && Math.abs(heightAt(x + 2, z) - y) < 1.4 && Math.abs(heightAt(x, z + 2) - y) < 1.4 && !cavesNear(x, z).some(c=> Math.hypot(x - c.bx, z - c.bz) < c.BR + 8); };
  const B = [
    ['plain', (x, z)=> hillMask(x, z) < .05 && forestAt(x, z) < .1 && seaD(x, z) < -90],
    ['forest', (x, z)=> forestAt(x, z) > .75],
    ['hill', (x, z)=>{ const r = relief(x, z); return r > 5 && r < 16; }],
    ['mountain', (x, z)=>{ const r = relief(x, z); return r > 28 && r < 75; }],
    ['beach', (x, z)=>{ const d = seaD(x, z); return d > -34 && d < -4; }],
    ['river', (x, z)=>{ const d = riverLat(x, z); return d < RIVER_W + 3 && seaD(x, z) < -80; }]];
  const order = B.map(b=>[Math.random(), b]).sort((a, b)=> a[0] - b[0]).map(a=> a[1]);      // くじ引きの順に、見つかるまで探す
  for(const [biome, ok] of order) for(let i=0;i<1500;i++){
    const a = Math.random()*6.283, r = 40 + Math.random()*760, x = SPAWN.x + Math.cos(a)*r, z = SPAWN.z + Math.sin(a)*r;
    if(ok(x, z) && dry(x, z)) return {x, z, biome};
  }
  return {x:SPAWN.x, z:SPAWN.z, biome:'plain'};
})();
const player = {pos:new THREE.Vector3(START.x, 0, START.z), vy:0, onGround:true, yaw:Math.atan2(SPAWN.x - START.x, SPAWN.z - START.z) + Math.PI, pitch:0};   // はじまりの地（遺跡のある方）を向いて開始
updateChunks(START.x, START.z, 1e9);`);
rep("updateChunks(SPAWN.x, SPAWN.z, 1e9);                                   // 最初はスタート地点のまわりを一気に作る", "// 最初の地形は、スタート地点（START）が決まってから一気に作る");
// --- フライングレイ: 標高45m以上に出る。青い体 ---
rep("RAY_ALT = 35;", "RAY_ALT = 45;");
rep("heightAt(x, z) < RAY_ALT + 2) continue;", "heightAt(x, z) < RAY_ALT) continue;");
rep("gr.addColorStop(0, '#6a4c38'); gr.addColorStop(.18, '#3b2f22'); gr.addColorStop(.5, '#201b14'); gr.addColorStop(.82, '#3b2f22'); gr.addColorStop(1, '#6a4c38');   // 写真のエイ: 背は濃い茶褐色、翼のふちは赤みのある明るい茶",
    "gr.addColorStop(0, '#62b4f5'); gr.addColorStop(.18, '#2a78d6'); gr.addColorStop(.5, '#14489e'); gr.addColorStop(.82, '#2a78d6'); gr.addColorStop(1, '#62b4f5');   // 背は深い青、翼のふちは明るい青");
rep("gv.addColorStop(0, 'rgba(20,16,10,.3)'); gv.addColorStop(.45, 'rgba(20,16,10,0)'); gv.addColorStop(1, 'rgba(150,110,80,.28)');", "gv.addColorStop(0, 'rgba(8,20,60,.3)'); gv.addColorStop(.45, 'rgba(8,20,60,0)'); gv.addColorStop(1, 'rgba(110,190,255,.3)');");
rep("g2.addColorStop(0, dk ? 'rgba(10,8,5,.16)' : 'rgba(170,130,95,.1)');", "g2.addColorStop(0, dk ? 'rgba(5,15,50,.18)' : 'rgba(150,215,255,.16)');");
rep("rayHeadMat = new THREE.MeshPhongMaterial({color:0x2e281f, emissive:0x2e281f, emissiveIntensity:.35, specular:0x555048,", "rayHeadMat = new THREE.MeshPhongMaterial({color:0x1c56b0, emissive:0x1c56b0, emissiveIntensity:.35, specular:0x5578aa,");
rep("rayTailMat = new THREE.MeshPhongMaterial({color:0x151517, emissive:0x151517,", "rayTailMat = new THREE.MeshPhongMaterial({color:0x14305e, emissive:0x14305e,");
fs.writeFileSync(f, h);
