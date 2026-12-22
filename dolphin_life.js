// ===== イルカ（ハンドウイルカ。5%はピンクの個体）=====
// 背は青灰色、腹は白。丸いおでこと細い吻、背中の中央に後ろへ反る鎌形の背びれ、湾曲した胸びれ、左右に広い尾びれ。
// 尾を「上下」に振って泳ぐ（魚は左右）。ときどき水面へ息つぎに上がり、跳びはねる。
// 魚肉をあげると20%でなつき、乗れる。体力30、倒すと魚肉3つ。
const dolphins = [];
const DOL_L = 2.6, DOL_TAME = .2;
const DOL_SEC = [[0,.014,.014,.012],[.06,.019,.02,.012],[.14,.032,.033,.018],[.26,.06,.062,.04],[.4,.092,.09,.068],[.55,.108,.104,.08],[.68,.103,.099,.078],[.76,.09,.086,.069],[.82,.078,.066,.057],[.86,.062,.05,.044],[.885,.03,.035,.027],[.93,.019,.027,.021],[.975,.013,.019,.014],[1,.003,.006,.004]];
const dolBase = new THREE.MeshPhongMaterial({vertexColors:true, shininess:90, specular:0x667788, side:THREE.DoubleSide});
function buildDolphin(pink){
  const L = DOL_L, zT = -L/2, ZZ = t=> zT + L*t, mat = seaWaveMat(dolBase, true, L), g = new THREE.Group();
  const C = pink ? {back:[.92,.52,.62], side:[.97,.68,.73], belly:[1,.86,.86], fin:[.9,.5,.6]} : {back:[.23,.29,.36], side:[.5,.57,.64], belly:[.92,.93,.94], fin:[.25,.31,.38]};
  const add = (geo, col)=>{ if(col){ const n = geo.attributes.position.count, a = new Float32Array(n*3); for(let i=0;i<n;i++) a.set(col, i*3); geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
    const m = new THREE.Mesh(geo, mat); m.castShadow = false; m.frustumCulled = false; g.add(m); return m; };
  const ts = []; for(let i=0;i<=56;i++) ts.push(i/56);
  const pos = [], col = [], idx = [], seg = 28;
  ts.forEach(t=>{ const q = _lerpSec(DOL_SEC, t); for(let j=0;j<=seg;j++){ const a = j/seg*Math.PI*2, s = Math.sin(a), c = Math.cos(a); pos.push(q[2]*L*c, (s >= 0 ? q[0] : q[1])*L*s, ZZ(t));
      const cape = .22 - .28*_sst(.45,.85,t) + .2*_sst(.82,.9,t);                                   // 背の濃い色（ケープ）の境目
      let k = _mix(C.side, C.back, _sst(cape, cape + .42, s)); k = _mix(k, C.belly, _sst(.05, .5, -s - .12*_sst(.8,.2,t)));
      if(pink) k = _dk(k, .9 + .14*_vn(t*26, j*.7)); col.push(k[0], k[1], k[2]); } });
  for(let i=0;i<ts.length-1;i++) for(let j=0;j<seg;j++){ const a = i*(seg+1) + j, b = a + seg + 1; idx.push(a, b, a+1, a+1, b, b+1); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); bg.setIndex(idx); bg.computeVertexNormals(); add(bg);
  const plate = (shape, th)=> new THREE.ExtrudeGeometry(shape, {depth:th, bevelEnabled:true, bevelThickness:th*.8, bevelSize:th*.7, bevelSegments:2, curveSegments:14}).translate(0, 0, -th/2);
  // 背びれ: 形は (前後 = x, 高さ = y) で描いて、体の中心面に立てる
  const d = new THREE.Shape(); d.moveTo(.2, 0); d.quadraticCurveTo(0, .24, -.27, .34); d.quadraticCurveTo(-.15, .14, -.2, 0); d.lineTo(.2, 0);
  add(plate(d, .018).rotateY(-Math.PI/2).translate(0, .104*L - .03, ZZ(.52)), C.fin);
  // 胸びれ: (横 = x, 前後 = y) で描いて寝かせ、後ろ下へ傾ける
  for(const sg of [-1, 1]){
    const p = new THREE.Shape(); p.moveTo(0, .09); p.quadraticCurveTo(.3, .04, .46, -.24); p.quadraticCurveTo(.22, -.13, 0, -.08); p.lineTo(0, .09);
    const geo = plate(p, .014).rotateX(Math.PI/2); if(sg < 0) geo.scale(-1, 1, 1); geo.rotateZ(-sg*.5).translate(sg*.07*L, -.052*L, ZZ(.68)); add(geo, C.fin);
  }
  // 尾びれ: 水平で左右に広く、中央に切れ込み
  const f = new THREE.Shape(); f.moveTo(0, .12); f.quadraticCurveTo(.2, .06, .42, -.2); f.quadraticCurveTo(.2, -.11, .03, -.16); f.lineTo(0, -.11); f.lineTo(-.03, -.16); f.quadraticCurveTo(-.2, -.11, -.42, -.2); f.quadraticCurveTo(-.2, .06, 0, .12);
  add(plate(f, .014).rotateX(Math.PI/2).translate(0, 0, zT + .06), C.fin);
  // 目・噴気孔・口の線
  const dot = (x, y, z, rx, ry, rz, c)=> add(new THREE.SphereGeometry(1, 10, 8).scale(rx, ry, rz).translate(x, y, z), c);
  for(const sg of [-1, 1]){
    const q = _lerpSec(DOL_SEC, .825); dot(sg*q[2]*L*.96, -.006*L, ZZ(.825), .012, .022, .03, [.03,.03,.04]); dot(sg*q[2]*L*1.02, .001*L, ZZ(.828), .004, .006, .008, [1,1,1]);
    for(let i=0;i<10;i++){ const t = .83 + i*.017, w = _lerpSec(DOL_SEC, t); dot(sg*w[2]*L*.985, -w[1]*L*.16 + Math.max(0, .87 - t)*.4, ZZ(t), .005, .005, .03, pink ? [.6,.25,.35] : [.1,.12,.16]); }
  }
  dot(0, _lerpSec(DOL_SEC, .8)[0]*L - .004, ZZ(.8), .026, .008, .02, [.05,.05,.07]);
  return {g, mats:[mat]};
}
const dolOK = (x, z, deep)=> seaD(x, z) > -4 && WATER - heightAt(x, z) > (deep || 1.1);                 // 浅瀬にも来る
function makeDolphin(x, z, pink){
  if(pink === undefined) pink = Math.random() < .05;
  const o = buildDolphin(pink), sc = rndS(.9, 1.12); scene.add(o.g); o.g.scale.setScalar(sc);
  const c = {g:o.g, mats:o.mats, dolphin:true, pink, kind:'dolphin', name:pink ? 'ピンクイルカ' : 'イルカ', hp:30, maxHp:30, dead:false, deadT:0, x, z, y:WATER - 1.5, h:rndS(0, 6.28), baseScale:sc, v:2.5, vy:0, air:false, tx:x, tz:z, tt:0,
             ph:rndS(0, 6.3), breathT:rndS(3, 12), jumpT:rndS(6, 25), fleeT:0, flash:0, kb:null, barT:0, tamed:false, state:'swim', leader:null, ox:rndS(-4, 4), oz:rndS(-4, 4), t:0};
  o.g.position.set(x, c.y, z); dolphins.push(c); return c;
}
let dolSpawnT = 0;
// 浅瀬（岸から数m〜二十数m沖）の点: 海岸線に沿った位置はそのままに、沖への距離だけ合わせる
function dolShallowPoint(x, z){ const k = rndS(6, 24) - seaD(x, z); return [x + SEA_DIR.x*k, z + SEA_DIR.z*k]; }
function spawnDolphinNear(kind, room){
  const shallow = kind === 'shallow', deep = kind === 'deep';
  const px = player.pos.x, pz = player.pos.z; if(seaD(px, pz) < -200) return;
  for(let i=0;i<60;i++){ const a = Math.atan2(SEA_DIR.z, SEA_DIR.x) + rndS(-1.6, 1.6), r = rndS(18, 100); let x = px + Math.cos(a)*r, z = pz + Math.sin(a)*r;
    if(shallow) [x, z] = dolShallowPoint(x, z);
    if(deep && i < 45){ const k = rndS(70, 180) - seaD(x, z); x += SEA_DIR.x*k; z += SEA_DIR.z*k; if(Math.hypot(x - px, z - pz) > 190) continue; }
    if(!dolOK(x, z, 1.2) || Math.hypot(x - px, z - pz) < 14) continue; const lead = makeDolphin(x, z), n = Math.min(room - 1, 1 + Math.floor(rndS(0, 3))); lead.shallow = shallow; lead.deep = deep; if(deep) lead.y = Math.max(heightAt(x, z) + 1.5, WATER - rndS(4, 11));
    for(let k=0;k<n;k++){ let mx = x + rndS(-4, 4), mz = z + rndS(-4, 4); if(!dolOK(mx, mz, 1.1)){ mx = x; mz = z; } const m = makeDolphin(mx, mz); m.leader = lead; m.shallow = shallow; m.deep = deep; if(deep) m.y = lead.y; }
    return lead; }
}
function dolphinNear(){ let best = null, bd = 4.5; for(const c of dolphins){ if(c.dead || c.gone || c === ride.horse) continue; const d = Math.hypot(player.pos.x - c.x, player.pos.z - c.z); if(d < bd && Math.abs(player.pos.y - 1 - c.y) < 4){ bd = d; best = c; } } return best; }
function dolphinTame(c){
  if(inv.fish <= 0){ toast('魚肉がない  魚肉をあげるとなつくことがある'); return; }
  inv.fish--; renderGear(); if(bagOpen) renderBag(); Snd.sfx('eat'); c.fleeT = 0; c.state = 'wait'; c.t = 6;
  if(Math.random() < DOL_TAME){ c.tamed = true; c.t = 20; toast(c.name + 'がなついた！  G キーで乗れる'); burst(new THREE.Vector3(c.x, c.y + .6, c.z), 0xff9ac0, 16, 2.6); }
  else { toast(c.name + 'は魚肉を食べた…  まだなついていない'); burst(new THREE.Vector3(c.x, c.y + .5, c.z), 0xdff4ff, 8, 1.8); }
}
function updateDolphin(c, dt, t){
  const sc = c.baseScale, ridden = ride.horse === c;
  if(c.dead){
    c.deadT += dt; c.y += (WATER - .1 - c.y)*Math.min(1, dt*.9); c.g.rotation.z += (Math.PI - c.g.rotation.z)*Math.min(1, dt*2.5); c.g.position.set(c.x, c.y, c.z);
    if(c.deadT > 5){ const k = Math.max(0, 1 - (c.deadT - 5)/1.2); c.g.scale.setScalar(sc*k); if(k <= 0){ scene.remove(c.g); c.gone = true; } }
    return;
  }
  c.flash = Math.max(0, c.flash - dt); c.t -= dt; c.tt -= dt; c.fleeT -= dt;
  let pitch = 0, spd = c.v; const py = c.y;
  if(ridden){
    const mx = player.pos.x - c.x, mz = player.pos.z - c.z; spd = Math.hypot(mx, mz)/Math.max(dt, 1e-3); c.x = player.pos.x; c.z = player.pos.z; c.h = player.yaw + Math.PI; c.y = player.pos.y - 1.35;
    c.air = c.y > WATER + .1; pitch = -Math.atan2(c.y - py, Math.max(.05, spd*dt))*(Math.abs(c.y - py) > .002 ? .7 : 0);
  } else {
    if(c.kb){ c.kb.t -= dt; c.x += c.kb.x*dt; c.z += c.kb.z*dt; if(c.kb.t <= 0) c.kb = null; }
    let L = c.leader; if(L && (L.dead || L.gone)) L = c.leader = null;
    const dx = player.pos.x - c.x, dz = player.pos.z - c.z, d = Math.hypot(dx, dz);
    let face = c.h, want = 3;
    if(c.fleeT > 0){ face = Math.atan2(-dx, -dz); want = 8; }
    else if(c.state === 'wait' && c.t > 0){ face = Math.atan2(dx, dz); want = d > 3 ? Math.min(3, d - 3) : 0; }              // 魚肉をもらった／なついた直後は、そばに寄る
    else if(c.tamed && d < 45){ face = Math.atan2(dx, dz); want = d > 6 ? Math.min(7, d*.5) : d > 3 ? 1 : 0; }               // なついた子はついてくる
    else {
      if(L){ c.tx = L.x + c.ox; c.tz = L.z + c.oz; }
      else if(c.tt <= 0 || Math.hypot(c.tx - c.x, c.tz - c.z) < 3){ for(let i=0;i<14;i++){ const a = rndS(0, 6.283), r = rndS(12, 40); let x = c.x + Math.cos(a)*r, z = c.z + Math.sin(a)*r; if(c.shallow) [x, z] = dolShallowPoint(x, z); if(dolOK(x, z, 1.3)){ c.tx = x; c.tz = z; c.tt = rndS(6, 14); break; } } }
      face = Math.atan2(c.tx - c.x, c.tz - c.z); want = L ? Math.max(1, Math.min(6, Math.hypot(c.tx - c.x, c.tz - c.z))) : 3.2;
    }
    let df = face - c.h; df = Math.atan2(Math.sin(df), Math.cos(df)); const mt = (c.fleeT > 0 ? 2.6 : 1.5)*dt; c.h += Math.max(-mt, Math.min(mt, df));
    c.v += (want - c.v)*Math.min(1, dt*1.4); spd = c.v;
    const nx = c.x + Math.sin(c.h)*c.v*dt, nz = c.z + Math.cos(c.h)*c.v*dt;
    if(dolOK(nx, nz, .9)){ c.x = nx; c.z = nz; } else { c.h += 2.2; c.tt = 0; c.v *= .4; }
    const bed = heightAt(c.x, c.z);
    c.breathT -= dt; c.jumpT -= dt;
    if(c.air){ c.vy -= 9.8*dt; c.y += c.vy*dt; if(c.y < WATER - .4 && c.vy < 0){ c.air = false; splashFx(c.x, c.z, 1); c.vy = 0; } }
    else {
      if(c.jumpT <= 0 && c.y > WATER - 1 && c.v > 2.2 && !c.tamed && WATER - bed > 2){ c.air = true; c.vy = rndS(5, 6.8); splashFx(c.x, c.z, .8); c.jumpT = rndS(9, 30); }
      const up = c.breathT <= 0 || c.jumpT <= 0 || c.tamed || c.state === 'wait' && c.t > 0;                               // 息つぎ・跳ぶ前は水面へ
      const want_y = up ? WATER - .25 : Math.min(WATER - .3, Math.max(bed + .45, c.deep ? WATER - 7 - 4.5*Math.sin(t*.12 + c.ph*.2) : WATER - 1.6 - .9*Math.sin(t*.25 + c.ph*.2)));   // 深場の群れは深くまで潜る
      c.y += (want_y - c.y)*Math.min(1, dt*(up ? 1.8 : .8));
      if(c.breathT <= 0 && c.y > WATER - .45){ burst(new THREE.Vector3(c.x, WATER + .25, c.z), 0xeef8ff, 8, 1.6); c.breathT = rndS(8, 18); }   // 噴気
    }
    pitch = -Math.atan2(c.y - py, Math.max(.02, c.v*dt))*(c.air ? 1 : .6);
  }
  c.g.position.set(c.x, c.y, c.z); c.g.rotation.set(Math.max(-1.1, Math.min(1.1, pitch)), c.h, 0, 'YXZ');
  c.ph += dt*6.28*(.5 + Math.min(2.2, spd*.22)); const amp = c.air ? .025 : .035 + .04*Math.min(1, spd/6);                      // 尾を上下に振る
  for(const m of c.mats){ m.userData.uPh.value = c.ph; m.userData.uAmp.value = amp; }
}
function dolphinAll(dt, t){
  for(const c of dolphins){ if(c.gone) continue; if(!c.dead && c !== ride.horse && Math.hypot(c.x - player.pos.x, c.z - player.pos.z) > 210){ scene.remove(c.g); c.gone = true; continue; } updateDolphin(c, dt, t); }
  for(let i=dolphins.length-1;i>=0;i--) if(dolphins[i].gone) dolphins.splice(i, 1);
  dolSpawnT -= dt; let n = 0; for(const c of dolphins) if(!c.dead) n++;
  if(dolSpawnT <= 0){ let ns = 0, nd = 0; for(const c of dolphins) if(!c.dead){ if(c.shallow) ns++; if(c.deep) nd++; } if(n < 8) spawnDolphinNear(ns < 3 ? 'shallow' : nd < 3 ? 'deep' : '', 8 - n); dolSpawnT = n < 4 ? 1.5 : 7; }
}
