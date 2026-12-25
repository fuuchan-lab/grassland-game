// patch90: 新しい生き物ベッドヒツジ（平原・目を閉じて睡眠帽・体力10・夜にFで9時間眠る・トウモロコシで10分ついてくる） (v6.5 -> v6.5.2)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '6.5';", "const GAME_VERSION = '6.5.2';");

const code = String.raw`
// ===== ベッドヒツジ: 平原にすむ。いつも目を閉じて、睡眠帽をかぶっている =====
const BS_HP = 10, BS_MAX = 4, BS_FOLLOW = 600, BS_SLEEP = 9/24;
const bedSheep = [];
let bsSpawnT = 1, _bsK = null, _bsHint = null;
// いくつもの形を、色を付けて1つにまとめる
function _bsMerge(parts){
  const pos = [], nor = [], col = [], c = new THREE.Color(), v = new THREE.Vector3(), nm = new THREE.Matrix3();
  for(const [geo, color, p, s, r] of parts){
    const g = geo.index ? geo.toNonIndexed() : geo, m = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r || [0,0,0]))), new THREE.Vector3(...(s || [1,1,1]))), P = g.attributes.position, N = g.attributes.normal;
    nm.getNormalMatrix(m); c.set(color);
    for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); }
  }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return out;
}
function bsKit(){
  if(_bsK) return _bsK;
  let seed = 11; const R = ()=> (seed = (seed*16807) % 2147483647)/2147483647;
  const ball = new THREE.SphereGeometry(1, 9, 7), fine = new THREE.SphereGeometry(1, 16, 12);
  const wool = ['#f4efe2', '#eee7d6', '#faf6ec'], skin = '#e8cbb4', dark = '#4a3b36', pink = '#e6a39a';
  const body = [[fine, wool[0], [0,.66,0], [.34,.31,.47]]];                       // もこもこの胴: 表面に小さな毛のかたまりを敷きつめる
  for(let i=0;i<120;i++){ const y = 1 - 2*(i + .5)/120, s = Math.sqrt(1 - y*y), a = i*2.39996, r = .085 + R()*.035;
    body.push([ball, wool[i % 3], [Math.cos(a)*s*.32, .66 + y*.29, Math.sin(a)*s*.45], [r, r, r]]); }
  body.push([ball, wool[2], [0,.74,-.5], [.12,.12,.11]]);
  const head = [[fine, skin, [0,0,.05], [.155,.175,.17]], [fine, skin, [0,-.055,.175], [.105,.085,.095]],
    [ball, pink, [0,-.025,.268], [.032,.022,.014]], [ball, dark, [0,-.085,.262], [.035,.006,.006]]];
  const lid = new THREE.TorusGeometry(.036, .0075, 5, 12, Math.PI);
  for(const s of [-1, 1]){
    head.push([lid, dark, [s*.074, .012, .202], [1,.7,1], [0, s*.38, Math.PI]]);                 // 閉じた目（下向きの弧）とまつ毛
    for(const k of [-1, 0, 1]) head.push([ball, dark, [s*.074 + k*.024, -.022 + Math.abs(k)*.006, .208 - Math.abs(k)*.004 - k*s*.006], [.004,.011,.004], [0, 0, -k*.4]]);
    head.push([ball, pink, [s*.105, -.045, .175], [.026,.017,.012], [0, s*.55, 0]]);             // ほお
    head.push([fine, skin, [s*.2, .005, .0], [.105,.042,.052], [0, 0, -s*.5]], [ball, pink, [s*.205, .005, .032], [.07,.022,.024], [0, 0, -s*.5]]);   // たれた耳
  }
  for(let i=0;i<9;i++){ const a = -1.2 + i*.3; head.push([ball, wool[i % 3], [Math.sin(a)*.13, .105 + Math.cos(a)*.035, .07], [.05,.045,.05]]); }        // 前髪の毛
  // 睡眠帽: しま模様の三角帽子が横へたれて、先に玉ぼんぼん
  const cur = new THREE.CatmullRomCurve3([[0,.12,.0],[0,.27,-.02],[.09,.36,-.06],[.23,.32,-.1],[.31,.19,-.11],[.33,.05,-.1]].map(p => new THREE.Vector3(...p))), N = 30, M = 16;
  const pos = [], col = [], idx = [], blue = new THREE.Color('#5a78c8'), white = new THREE.Color('#f2f0ea');
  for(let i=0;i<=N;i++){ const u = i/N, p = cur.getPointAt(u), T = cur.getTangentAt(u), a = new THREE.Vector3(0,0,1).cross(T).normalize(), b = new THREE.Vector3().crossVectors(T, a).normalize(), r = .148*Math.pow(1 - u, .85) + .022, c = Math.floor(i/3) % 2 ? white : blue;
    for(let j=0;j<=M;j++){ const t = j/M*6.28318, q = p.clone().addScaledVector(a, Math.cos(t)*r).addScaledVector(b, Math.sin(t)*r); pos.push(q.x, q.y, q.z); col.push(c.r, c.g, c.b); } }
  for(let i=0;i<N;i++) for(let j=0;j<M;j++){ const a = i*(M+1) + j, d = a + M + 1; idx.push(a, a+1, d, a+1, d+1, d); }
  const cap = new THREE.BufferGeometry(); cap.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cap.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); cap.setIndex(idx); cap.computeVertexNormals();
  head.push([cap, '#ffffff', [0,0,0]]);
  const headG = _bsMerge(head.slice(0, -1)), brim = _bsMerge([[new THREE.TorusGeometry(.14, .03, 8, 24), '#f2f0ea', [0,.13,0], [1,1,1], [Math.PI/2 - .12, 0, 0]], [fine, '#f2f0ea', [.335,.0,-.1], [.062,.062,.062]]]);
  const cyl = new THREE.CylinderGeometry(.052, .042, .4, 8);
  const leg = _bsMerge([[cyl, dark, [0,-.2,0]], [ball, wool[1], [0,0,0], [.085,.1,.085]], [ball, '#2c2422', [0,-.39,.012], [.052,.035,.062]]]);
  return _bsK = {body:_bsMerge(body), head:headG, cap, brim, leg, mat:new THREE.MeshLambertMaterial({vertexColors:true}), capMat:new THREE.MeshLambertMaterial({vertexColors:true, side:THREE.DoubleSide})};
}
function buildBedSheep(){
  const K = bsKit(), g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const mesh = (geo, mat)=>{ const m = new THREE.Mesh(geo, mat || K.mat); m.castShadow = true; return m; };
  body.add(mesh(K.body));
  const head = new THREE.Group(); head.position.set(0, .86, .5); head.add(mesh(K.head), mesh(K.cap, K.capMat), mesh(K.brim)); body.add(head);
  const legs = [[-.17,.24],[.17,.24],[-.17,-.24],[.17,-.24]].map(([x, z])=>{ const m = mesh(K.leg); m.position.set(x, .42, z); g.add(m); return m; });
  return {g, body, head, legs};
}
function makeBedSheep(x, z){
  const o = buildBedSheep(), sc = rndS(.95, 1.15); scene.add(o.g); o.g.scale.setScalar(sc);
  const c = {kind:'bedsheep', name:'ベッドヒツジ', hp:BS_HP, maxHp:BS_HP, dead:false, deadT:0, x, z, y:heightAt(x, z), h:rndS(0, 6.28), baseScale:sc, g:o.g, mesh:o.g, o, flash:0, kb:null, barT:0, follow:0, state:'doze', t:rndS(3, 9), fleeT:0, ph:rndS(0, 6.3), step:0, mv:0};
  o.g.position.set(x, c.y, z); bedSheep.push(c); return c;
}
function spawnBedSheepNear(){                                         // 平原に現れる（森の中・丘・水辺にはいない）
  for(let i=0;i<30;i++){
    const a = rndS(0, 6.283), d = rndS(NO_SPAWN, 90), x = player.pos.x + Math.cos(a)*d, z = player.pos.z + Math.sin(a)*d, y = heightAt(x, z);
    if(forestAt(x, z) > .2 || y < WATER + .7 || y > 20 || hillMask(x, z) > .5 || nearRuin(x, z, 14) || seaD(x, z) > -SAND_W || bedSheep.some(m => !m.dead && Math.hypot(m.x - x, m.z - z) < 8)) continue;
    return makeBedSheep(x, z);
  }
}
const bsOK = (x, z)=> heightAt(x, z) > WATER + .2;
function updateBedSheep(c, dt, t){
  const o = c.o;
  if(c.dead){ c.deadT += dt; const u = Math.min(1, c.deadT/.6); c.g.rotation.z = u*1.45; c.g.position.set(c.x, c.y + u*.3 - Math.max(0, c.deadT - 3)*.3, c.z); if(c.deadT > 5){ scene.remove(c.g); c.gone = true; } return; }
  c.t -= dt; c.fleeT = Math.max(0, c.fleeT - dt); c.flash = Math.max(0, c.flash - dt); c.follow = Math.max(0, c.follow - dt);
  const dx = player.pos.x - c.x, dz = player.pos.z - c.z, d = Math.hypot(dx, dz);
  let spd = 0, tx = null, tz = null;
  if(c.follow > 0){
    if(d > 120){ const x = player.pos.x + Math.sin(player.yaw)*14, z = player.pos.z + Math.cos(player.yaw)*14; if(bsOK(x, z)){ c.x = x; c.z = z; } }   // 置いていかれたら、後ろから追いつく
    if(d > 2.6){ tx = player.pos.x; tz = player.pos.z; spd = d > 9 ? 7.5 : 3.2; }
  } else if(c.fleeT > 0){ tx = c.x - dx; tz = c.z - dz; spd = 3.6; }
  else {
    if(c.t <= 0){ if(c.state === 'walk' || Math.random() < .55){ c.state = Math.random() < .5 ? 'lie' : 'doze'; c.t = rndS(6, 16); } else { c.state = 'walk'; c.t = rndS(2, 5); c.h = rndS(0, 6.28); } }
    if(c.state === 'walk'){ tx = c.x + Math.sin(c.h)*3; tz = c.z + Math.cos(c.h)*3; spd = .55; }
  }
  if(spd > 0){
    const st = spd*dt, goal = c.follow > 0 ? player.pos : null, ox = c.x, oz = c.z;
    if(mobStep(c, c.x + (tx - c.x)/(Math.hypot(tx - c.x, tz - c.z) || 1)*st, c.z + (tz - c.z)/(Math.hypot(tx - c.x, tz - c.z) || 1)*st, .42, bsOK, goal)){ const a = Math.atan2(c.x - ox, c.z - oz); if(Math.hypot(c.x - ox, c.z - oz) > 1e-5) c.h = a; }
    else { spd = 0; c.h += 2.2; c.t = 0; }
  }
  if(c.kb){ c.kb.t -= dt; c.x += c.kb.x*dt; c.z += c.kb.z*dt; if(c.kb.t <= 0) c.kb = null; }
  c.y = heightAt(c.x, c.z);
  c.g.visible = d < 90; if(!c.g.visible) return;
  c.mv += ((spd > 0 ? 1 : 0) - c.mv)*Math.min(1, dt*8); c.step += dt*(3 + spd*2.6);
  const lie = spd === 0 && c.follow <= 0 && c.state === 'lie' ? 1 : 0; c.lie = (c.lie || 0) + (lie - (c.lie || 0))*Math.min(1, dt*3);
  let dh = c.h - c.g.rotation.y; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); c.g.rotation.y += dh*Math.min(1, dt*7);
  const br = Math.sin(t*1.7 + c.ph);
  o.legs.forEach((m, i)=>{ m.rotation.x = Math.sin(c.step + (i === 0 || i === 3 ? 0 : Math.PI))*.55*c.mv; m.scale.y = 1 - .8*c.lie; m.position.y = .42 - .3*c.lie; });
  o.body.position.y = -.3*c.lie + Math.abs(Math.sin(c.step))*.035*c.mv; o.body.scale.y = 1 + br*.018;                        // 寝息
  o.head.rotation.x = .1 + br*.05 + Math.max(0, Math.sin(t*.55 + c.ph))*.22*(1 - c.mv); o.head.rotation.z = Math.sin(t*.8 + c.ph)*.09;   // こっくりこっくり
  c.g.position.set(c.x, c.y, c.z); c.g.scale.setScalar(c.baseScale*(c.flash > 0 ? 1.07 : 1));
}
function updateBedSheepAll(dt, t, active){
  for(const c of bedSheep){ if(c.gone) continue; if(!c.dead && c.follow <= 0 && Math.hypot(c.x - player.pos.x, c.z - player.pos.z) > 160){ scene.remove(c.g); c.gone = true; } else if(active || c.dead) updateBedSheep(c, dt, t); }
  for(let i=bedSheep.length-1;i>=0;i--) if(bedSheep[i].gone) bedSheep.splice(i, 1);
  if(!active) return;
  bsSpawnT -= dt; if(bsSpawnT <= 0){ bsSpawnT = 4; if(bedSheep.filter(c => !c.dead).length < BS_MAX) spawnBedSheepNear(); }
}
// F キー: トウモロコシをあげる / 夜は一緒に9時間眠る
function tryBedSheep(){
  if(!playing || bagOpen || pstat.dead || sleepT >= 0) return false;
  let c = null, best = 2.6;
  for(const m of bedSheep){ if(m.dead) continue; const d = Math.hypot(m.x - player.pos.x, m.z - player.pos.z); if(d < best && Math.abs(player.pos.y - EYE - m.y) < 1.8){ best = d; c = m; } }
  if(!c) return false;
  const night = tod >= .75 || tod < .25, holding = heldItem() === 'corn';
  if(inv.corn > 0 && (holding || !night)){
    inv.corn--; c.follow += BS_FOLLOW; c.fleeT = 0; renderGear(); if(bagOpen) renderBag(); Snd.sfx('eat');
    toast('ベッドヒツジ　' + Math.round(c.follow/60) + '分'); return true;
  }
  if(!night) return true;
  if(sleepCd > 0){ toast('まだ眠れない（あと約' + Math.ceil(sleepCd*24) + '時間）'); return true; }
  sleepFrac = BS_SLEEP; startSleep(); return true;
}
`;
rep("// ---- 引き絞りと発射 ----", code + "\n// ---- 引き絞りと発射 ----");

// 眠る時間を変えられるようにする
rep("const SLEEP_FRAC = 7/24;", "const SLEEP_FRAC = 7/24;\nvar sleepFrac = 7/24;");
rep("sleepT = 0; if(!sleepEl){", "sleepFrac = SLEEP_FRAC; startSleep(); return true;\n}\nfunction startSleep(){\n  sleepT = 0; if(!sleepEl){");
rep("tod = (tod + SLEEP_FRAC) % 1; sleepCd = SLEEP_FRAC;", "tod = (tod + sleepFrac) % 1; sleepCd = sleepFrac;");
rep("toast('ぐっすり眠った（7時間経過・体力が回復）');", "toast('ぐっすり眠った（' + Math.round(sleepFrac*24) + '時間経過・体力が回復）');");
rep("if(e.code==='KeyF'){ if(!trySleep()){", "if(e.code==='KeyF'){ if(!tryBedSheep() && !trySleep()){");

// 攻撃対象・位置・大きさ・点数・体力バー・更新
rep("const targetsList = ()=> takos.filter(k=>!k.dead)", "const targetsList = ()=> bedSheep.filter(k=>!k.dead).concat(takos.filter(k=>!k.dead))");
rep("const centerOf = c => c.kind === 'tako' ?", "const centerOf = c => c.kind === 'bedsheep' ? new THREE.Vector3(c.x, c.y + .65*c.baseScale, c.z) : c.kind === 'tako' ?");
rep("const radiusOf = c => c.kind === 'tako' ?", "const radiusOf = c => c.kind === 'bedsheep' ? .5*c.baseScale : c.kind === 'tako' ?");
rep("const pts = c.kind === 'tako' ? TAKO_SCORE :", "const pts = c.kind === 'bedsheep' ? 0 : c.kind === 'tako' ? TAKO_SCORE :");
rep("if(c.kind === 'tako'){ c.provoked = true; c.puffT = 3; }", "if(c.kind === 'tako'){ c.provoked = true; c.puffT = 3; }\n  if(c.kind === 'bedsheep' && c.follow <= 0) c.fleeT = 4;");
rep("p.y += c.kind === 'tako' ?", "p.y += c.kind === 'bedsheep' ? .85*c.baseScale : c.kind === 'tako' ?");
rep("else if(c.kind === 'tako'){ burst(centerOf(c), 0xc4705a,", "else if(c.kind === 'bedsheep'){ burst(centerOf(c), 0xf4efe2, 26, 3); Snd.sfx('hit'); }\n  else if(c.kind === 'tako'){ burst(centerOf(c), 0xc4705a,");
rep("updateManaBits(dt, t); takoWear(t);", "updateManaBits(dt, t); takoWear(t); updateBedSheepAll(dt, t, playing && !bagOpen);");
fs.writeFileSync(f, h);
