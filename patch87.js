// patch87: 火矢は矢の攻撃力＋炎上5秒（水で消える）/ 生物は障害物を回り込む / 体力バーが残る不具合を直す (v6.4.2 -> v6.4.3)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '6.4.2';", "const GAME_VERSION = '6.4.3';");

// ---- 火矢: 威力は普通の矢と同じ。当たると5秒間燃える（1秒ごとに1ダメージ）。水に入ると消える ----
rep("const FARROW_MANA = 25, FARROW_MULT = 1.5;", "const FARROW_MANA = 25, BURN_SEC = 5, BURN_DMG = 1;");
rep("dmg:fire ? Math.round(bowDmg(p)*FARROW_MULT*10)/10 : bowDmg(p),", "dmg:bowDmg(p),");
rep("if(hit){ damageCreature(hit, a.dmg, true);", "if(hit){ damageCreature(hit, a.dmg, true); if(a.fire) ignite(hit);");
rep("function updateArrows(dt){", `const burning = new Map();                                                 // 生物 → 炎上の状態
let _flameGeo = null, _flameMats = null;
const _inWater = c => c.y !== undefined && c.y < WATER - .05 && heightAt(c.x, c.z) < WATER - .15;
function ignite(c){
  if(c.dead || c.gone || c.hp === undefined || c.x === undefined || ['rock','web','sea','rfish','koi','mermaid','crayfish','dolphin'].includes(c.kind) || _inWater(c)) return;
  let b = burning.get(c);
  if(!b){
    if(!_flameGeo){ _flameGeo = new THREE.ConeGeometry(.8, 2.8, 6, 1, true).translate(0, .7, 0); _flameMats = [0xff5a10, 0xffa020, 0xffe070].map(col => new THREE.MeshBasicMaterial({color:col, transparent:true, opacity:.6, blending:THREE.AdditiveBlending, depthWrite:false})); }
    const g = new THREE.Group(); for(let i=0;i<12;i++) g.add(new THREE.Mesh(_flameGeo, _flameMats[i % 3])); scene.add(g);
    burning.set(c, b = {g, tick:1, ph:Math.random()*6});
  }
  b.left = BURN_SEC;
}
function updateBurn(dt){
  if(!playing || bagOpen) return;
  for(const [c, b] of burning){
    const wet = _inWater(c);
    if(c.dead || c.gone || wet || b.left <= 0){ if(wet && !c.dead) burst(centerOf(c), 0xdfe8f0, 10, 1.6); scene.remove(b.g); burning.delete(c); continue; }
    b.left -= dt; b.tick -= dt; b.ph += dt;
    const p = centerOf(c), r = radiusOf(c); b.g.position.copy(p);
    b.g.children.forEach((m, i)=>{ const u = (b.ph*1.7 + i*.618) % 1, a = i*2.4 + b.ph*.7, s = (.04 + r*.1)*(1 - u*.7); m.position.set(Math.cos(a)*r*.55, -r*.4 + u*r*1.5, Math.sin(a)*r*.55); m.scale.set(s, s*(1.1 + .25*Math.sin(b.ph*17 + i)), s); });
    if(b.tick <= 1e-6){ b.tick += 1; c.hp = Math.max(0, +(c.hp - BURN_DMG).toFixed(2)); c.barT = Math.max(c.barT || 0, 2); popText(p, '-' + BURN_DMG, '#ff9a40'); if(c.hp <= 0) killCreature(c); }
  }
}
function updateArrows(dt){`);
rep("\n  updateArrows(dt);\n", "\n  updateArrows(dt); updateBurn(dt);\n");

// ---- 体力バー: 一覧から外れた相手（壊れた岩、消えた生物など）のバーを片づける ----
rep("for(const c of targetsList().concat(slimes.filter(s=>s.dead),", "const _barList = targetsList().concat(slimes.filter(s=>s.dead),");
rep("onis.filter(s=>s.dead))){\n    if(!(c.barT > 0))", "onis.filter(s=>s.dead));\n  { const seen = new Set(_barList); for(const [c, b] of bars) if(!seen.has(c) || c.gone){ b.remove(); bars.delete(c); } }\n  for(const c of _barList){\n    if(!(c.barT > 0))");

// ---- 障害物の回り込み: 進む先が木・壁・岩なら、向きをずらして進む。回る側はしばらく変えない ----
rep("function wadeOK(x, z, nx, nz, chasing){", `function _inHouse(x, z, h){ const D = HOUSE_DIM[h.type], c = Math.cos(h.yaw), s = Math.sin(h.yaw), dx = x - h.x, dz = z - h.z; return Math.abs(dx*c - dz*s) < D.hx*h.s && Math.abs(dx*s + dz*c) < D.hz*h.s; }
function _obstAt(x, z, rad, o){
  // 回り込みの途中で戸口から入り込まないように: 自分もプレイヤーもいない家の中は、進めない場所として扱う
  if(o) for(const v of villagesNear(x, z)) for(const h of v.houses){ if(Math.abs(x - h.x) > 12 || Math.abs(z - h.z) > 12) continue; if(_inHouse(x, z, h) && !_inHouse(o.x, o.z, h) && !_inHouse(player.pos.x, player.pos.z, h)) return true; }
  for(const tr of trees){ const dx = x - tr.x; if(dx > 4 || dx < -4) continue; const dz = z - tr.z, m = tr.r + rad; if(dx*dx + dz*dz < m*m) return true; }
  const q = {x, z}; resolveRuin(q); return Math.abs(q.x - x) + Math.abs(q.z - z) > .03;
}
function detourDir(o, a0, rad, ok, st){                                   // 進める向きを返す（どこにも進めなければ null）
  const look = rad + .7;
  const free = a => { const s = Math.sin(a), c = Math.cos(a); return !_obstAt(o.x + s*look*.55, o.z + c*look*.55, rad, o) && !_obstAt(o.x + s*look, o.z + c*look, rad, o) && ok(o.x + s*st, o.z + c*st); };
  if(free(a0)) return a0;
  const now = performance.now(); if(!(o._avT > now)) o._av = 0;
  const first = o._av || (Math.random() < .5 ? 1 : -1);
  for(let i=1;i<=12;i++){
    const k = o._av ? (i <= 6 ? i : i - 6) : Math.ceil(i/2), side = o._av ? (i <= 6 ? first : -first) : (i % 2 ? first : -first), a = a0 + side*k*.45;
    if(free(a)){ o._av = side; o._avT = now + 1500; return a; }
  }
  return null;
}
function mobStep(o, nx, nz, rad, ok){                                     // (nx,nz) へ1歩。回り込んだときは o._avA にその向き
  const dx = nx - o.x, dz = nz - o.z, st = Math.hypot(dx, dz); o._avA = null; if(st < 1e-6) return true;
  const a0 = Math.atan2(dx, dz), a = detourDir(o, a0, rad, ok, st); if(a === null) return false;
  if(a !== a0) o._avA = a;
  o.x += Math.sin(a)*st; o.z += Math.cos(a)*st; return true;
}
function wadeOK(x, z, nx, nz, chasing){`);
const wade = (o, flag)=> `mobStep(${o}, nx, nz, RAD, (a, b)=> wadeOK(${o}.x, ${o}.z, a, b, ${flag}))`;
// 骸骨
rep("if(wadeOK(s.x,s.z,nx,nz,s.aggro)){ s.x = nx; s.z = nz; }\n  }\n  const q", `${wade('s', 's.aggro').replace('RAD', '.4')}; if(s._avA !== null) face = s._avA;\n  }\n  const q`);
// イノシシ
rep("if(wadeOK(b.x,b.z,nx,nz,b.state === 'charge' || b.state === 'gore')){ b.x = nx; b.z = nz; } else if(b.state === 'wander') b.tt = 0;",
  `if(!${wade('b', "b.state === 'charge' || b.state === 'gore'").replace('RAD', '.55')}){ if(b.state === 'wander') b.tt = 0; } else if(b._avA !== null) face = b._avA;`);
// 花の魔物とゴブリン（同じ書き方が2か所）
{ const a = "if(wadeOK(s.x,s.z,nx,nz,s.aggro)){ s.x = nx; s.z = nz; } else s.tt = 0;"; if(h.split(a).length !== 3) throw new Error('flower/goblin anchor');
  h = h.split(a).join(`if(!${wade('s', 's.aggro').replace('RAD', '.5')}) s.tt = 0; else if(s._avA !== null) face = s._avA;`); }
// クモ
rep("if(wadeOK(s.x,s.z,nx,nz,!!s.target)){ s.x = nx; s.z = nz; } }", `${wade('s', '!!s.target').replace('RAD', '.45')}; if(s._avA !== null) face = s._avA; }`);
// クマ
rep("if(wadeOK(b.x,b.z,nx,nz,b.state !== 'wander')){ b.x = nx; b.z = nz; } else if(b.state === 'wander') b.tt = 0;",
  `if(!${wade('b', "b.state !== 'wander'").replace('RAD', '.65')}){ if(b.state === 'wander') b.tt = 0; } else if(b._avA !== null) face = b._avA;`);
// マタンゴ
rep("if(wadeOK(m.x,m.z,nx,nz,!pstat.dead && (Math.hypot(player.pos.x - m.x, player.pos.z - m.z) < 13 || m.provoked))){ m.x = nx; m.z = nz; } else m.tt = 0; }",
  `if(!${wade('m', '!pstat.dead && (Math.hypot(player.pos.x - m.x, player.pos.z - m.z) < 13 || m.provoked)').replace('RAD', '.35')}) m.tt = 0; else if(m._avA !== null) face = m._avA; }`);
// 魔女（顔の向きは変えない）
rep("if(ok(nx, nz)){ o.x = nx; o.z = nz; } else if(ok(nx, o.z)) o.x = nx; else if(ok(o.x, nz)) o.z = nz; else { o.side = -o.side; o.dash = 0; o.wwait = 0; } }",
  "if(!mobStep(o, nx, nz, .35, ok)){ o.side = -o.side; o.dash = 0; o.wwait = 0; } }");
// 赤鬼
rep("if(ok(nx,nz)){ o.x = nx; o.z = nz; } else if(ok(nx,o.z)) o.x = nx; else if(ok(o.x,nz)) o.z = nz; else o.wwait = 0;",
  "if(!mobStep(o, nx, nz, .7*bs, ok)) o.wwait = 0; else if(o._avA !== null) o.h = o._avA;");
// カニ
rep("if((crabOK(nx, nz) || (heightAt(nx, nz) > WATER - 1.1 && seaD(nx, nz) < 20)) && seaD(nx, nz) > -SAND_W - 16){ c.x = nx; c.z = nz; } else spd = 0;",
  "if(!mobStep(c, nx, nz, .9, (a, b)=> (crabOK(a, b) || (heightAt(a, b) > WATER - 1.1 && seaD(a, b) < 20)) && seaD(a, b) > -SAND_W - 16)) spd = 0;");
rep("if(crabOK(nx, nz)) { c.x = nx; c.z = nz; } else { spd = 0; c.tt = 0; }", "if(!mobStep(c, nx, nz, .9, crabOK)) { spd = 0; c.tt = 0; }");
// 馬（乗っていないとき）
rep("if(heightAt(nx,nz) > WATER+.3){ h.x = nx; h.z = nz; } else { h.t = 0; h.v = 0; }",
  "if(!mobStep(h, nx, nz, .9, (a, b)=> heightAt(a, b) > WATER+.3)){ h.t = 0; h.v = 0; } else if(h._avA !== null) face = h._avA;");
// ウサギ（跳ぶ先を選ぶ）
rep("if(heightAt(tx,tz) > WATER+.35){ r.hopTo = {x:tx, z:tz}; r.hopU = 0; r.hopAng = ang; } else { r.h += 2.4; r.pause = .1; }",
  "const ha = detourDir(r, ang, .3, (a, b)=> heightAt(a, b) > WATER+.35, r.hopDist);\n      if(ha !== null){ r.hopTo = {x:r.x + Math.sin(ha)*r.hopDist, z:r.z + Math.cos(ha)*r.hopDist}; r.hopU = 0; r.hopAng = ha; if(ha !== ang) r.h = ha; } else { r.h += 2.4; r.pause = .1; }");
// スライム（跳ぶ先を選ぶ）
rep("const nx = s.x + Math.sin(ang)*dist, nz = s.z + Math.cos(ang)*dist, ny = heightAt(nx,nz);",
  "{ const da = detourDir(s, ang, .45, (a, b)=> heightAt(a, b) > WATER - 1.1, dist); if(da !== null) ang = da; }\n      const nx = s.x + Math.sin(ang)*dist, nz = s.z + Math.cos(ang)*dist, ny = heightAt(nx,nz);");
fs.writeFileSync(f, h);
