// ===== 竹林（patch115 が index.html に差し込む）=====
// 孟宗竹の林。根元は太くて節がつまり、節には環が1本とその下の白い粉、枝と細い葉は上の方だけ。地面には枯れた笹の葉。
// 剣は通常攻撃2回（必殺技は1回）、刀は1回で切れる。根元より上で切ると、15%で中から何か出てくる。
const BAMBOO_ROOT = .45, BAMBOO_ITEM_P = .15, BAMBOO_GRID = 3;
const _bbCells = new Map(), _bbChunks = new Map(), _bbHash = new Map(), _bbFall = [], _bbShake = [];
const bambooCut = new Map();                                             // 切った竹（場所 → 残った切り株の高さ。0 は根元から）
let _bbStart, _bbA = null;

// ---- 竹林の場所: 区画ごとに、ときどき。はじまりの遺跡の近くには必ず1つ ----
function _bbSiteOK(x, z, r){
  if(relief(x, z, true) > 3 || riverLat(x, z) < RIVER_W + 16 || seaD(x, z) > -SAND_W - r*.7) return false;
  const y = heightBase(x, z); if(y < WATER + .9 || y > 22) return false;
  if(Math.hypot(x - SPAWN.x, z - SPAWN.z) < r + 22 || Math.hypot(x - RUIN.x, z - RUIN.z) < r + 24) return false;
  if(ruinsNear(x, z).some(u=> Math.hypot(x - u.x, z - u.z) < r + 20)) return false;
  for(const p of pondsNear(x, z)) if(pondD(p, x, z) < p.r + r*.6) return false;
  for(const v of villagesNear(x, z)) if(Math.hypot(x - v.x, z - v.z) < v.r + r + 6) return false;
  return true;
}
function bambooStart(){
  if(_bbStart !== undefined) return _bbStart;
  _bbStart = null;
  for(let i=0;i<600 && !_bbStart;i++){
    const a = cellRand(7, 3, 400 + i*2)*6.283, d = 65 + cellRand(7, 3, 401 + i*2)*(i < 300 ? 90 : 220), x = SPAWN.x + Math.cos(a)*d, z = SPAWN.z + Math.sin(a)*d, r = i < 300 ? 34 : 24;
    if(_bbSiteOK(x, z, r)) _bbStart = {x, z, r};
  }
  return _bbStart;
}
function cellBamboo(cx, cz){
  const key = cx + ',' + cz; if(_bbCells.has(key)) return _bbCells.get(key);
  let g = null; const R = k => cellRand(cx, cz, 320 + k);
  if(R(0) < .3){
    const r = 30 + R(1)*18, x = (cx + .2 + R(2)*.6)*CELL, z = (cz + .2 + R(3)*.6)*CELL;
    if(_bbSiteOK(x, z, r)) g = {x, z, r};
  }
  _bbCells.set(key, g); return g;
}
function bambooGroves(x, z, n){
  const out = [], ccx = Math.floor(x/CELL), ccz = Math.floor(z/CELL), s = bambooStart(); if(s) out.push(s);
  for(let i=-n;i<=n;i++) for(let j=-n;j<=n;j++){ const g = cellBamboo(ccx + i, ccz + j); if(g) out.push(g); }
  return out;
}
function bambooAt(x, z){                                                 // 竹の濃さ 0〜1
  if(!RUINS_ON) return 0;
  let m = 0;
  for(const g of bambooGroves(x, z, 1)){
    const q = Math.hypot(x - g.x, z - g.z); if(q > g.r*1.35) continue;
    const d = q/g.r*(1 + (fbm(x*.07, z*.07, 2) - .5)*.5); if(d < 1) m = Math.max(m, 1 - smooth(.65, 1, d));
  }
  return m;
}

// ---- 見た目 ----
const _bbNodes = (()=>{ const L = []; for(let i=0;i<20;i++) L.push(.42 + .58*Math.sin(Math.PI*Math.min(1, (i + 1.5)/17))); const s = L.reduce((a, b)=> a + b, 0); let y = 0; return L.map(v=> (y += v/s)); })();   // 節の高さ（全体を1とする）
function _bbCulmGeo(y0, y1, seg){                                        // 稈の y0〜y1（全体を1・半径1）。節は少しふくらむ
  const rad = y => 1 - .5*Math.pow(y, 1.7), pts = [new THREE.Vector2(rad(y0), y0)];
  for(const n of _bbNodes){ if(n <= y0 + .006 || n >= y1 - .006) continue; pts.push(new THREE.Vector2(rad(n), n - .005), new THREE.Vector2(rad(n)*1.17, n), new THREE.Vector2(rad(n)*.97, n + .004)); }
  pts.push(new THREE.Vector2(rad(y1), y1));
  const g = new THREE.LatheGeometry(pts, seg), p = g.attributes.position, uv = g.attributes.uv;
  for(let i=0;i<p.count;i++) uv.setY(i, p.getY(i));
  return g;
}
function _bbCanvas(w, h, draw){ const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d')); const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; return t; }
function _bbAssets(){
  if(_bbA) return _bbA;
  const rnd = (a, b)=> a + Math.random()*(b - a);
  const bark = _bbCanvas(128, 1024, c=>{
    c.fillStyle = '#8aab4a'; c.fillRect(0, 0, 128, 1024);
    for(let i=0;i<420;i++){ c.strokeStyle = Math.random() < .5 ? `rgba(196,205,104,${rnd(.08,.3)})` : `rgba(52,84,30,${rnd(.08,.3)})`; c.lineWidth = rnd(.6, 2.4); const x = rnd(0,128), y = rnd(0,1024); c.beginPath(); c.moveTo(x, y); c.lineTo(x + rnd(-1,1), y + rnd(20,130)); c.stroke(); }
    for(let i=0;i<260;i++){ c.fillStyle = `rgba(${Math.random() < .5 ? '60,52,30' : '210,200,140'},${rnd(.1,.35)})`; c.fillRect(rnd(0,128), rnd(0,1024), rnd(1,3), rnd(1,4)); }
    for(const n of _bbNodes){
      const y = 1024*(1 - n), gd = c.createLinearGradient(0, y + 3, 0, y + 22); gd.addColorStop(0, 'rgba(232,236,220,.85)'); gd.addColorStop(1, 'rgba(232,236,220,0)');
      c.fillStyle = gd; c.fillRect(0, y + 3, 128, 19);                    // 節の下の白い粉
      c.fillStyle = '#35421c'; c.fillRect(0, y - 1, 128, 4); c.fillStyle = '#c9c78a'; c.fillRect(0, y - 4, 128, 3);
    }
  });
  const spray = _bbCanvas(256, 256, c=>{                                  // 小枝と細長い葉のかたまり
    c.strokeStyle = '#6f8438'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 128); c.quadraticCurveTo(110, 110, 236, 140); c.stroke();
    for(let i=0;i<48;i++){
      const x = rnd(20, 215), y = 126 + rnd(-10, 14), a = (Math.random() < .5 ? -1 : 1)*rnd(.25, 1.25), L = rnd(46, 82), W = rnd(6, 9.5);
      c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = `hsl(${rnd(74,100)},${rnd(34,48)}%,${rnd(24,40)}%)`;
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L*.35, -W, L, 0); c.quadraticCurveTo(L*.35, W, 0, 0); c.fill();
      c.strokeStyle = 'rgba(220,235,150,.45)'; c.lineWidth = 1; c.beginPath(); c.moveTo(2, 0); c.lineTo(L*.9, 0); c.stroke(); c.restore();
    }
  });
  const dry = _bbCanvas(128, 128, c=>{                                    // 地面の枯れ葉
    for(let i=0;i<26;i++){ const L = rnd(30, 56), W = rnd(4, 7); c.save(); c.translate(rnd(30,98), rnd(30,98)); c.rotate(rnd(0,6.28)); c.fillStyle = `hsl(${rnd(30,48)},${rnd(35,55)}%,${rnd(38,62)}%)`; c.beginPath(); c.moveTo(-L/2, 0); c.quadraticCurveTo(0, -W, L/2, 0); c.quadraticCurveTo(0, W, -L/2, 0); c.fill(); c.restore(); }
  });
  // 枝と葉（高さ10mの竹の分）: 上半分に、節ごとに左右へ
  const pos = [], uv = [], nor = [], tw = [], idx = [], q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3();
  const card = (x, y, z, yaw, droop, roll, L)=>{
    q.setFromEuler(e.set(roll, yaw, droop, 'YZX')); const b = pos.length/3;
    for(const [u, w] of [[0,0],[1,0],[1,1],[0,1]]){ v.set(u*L, 0, (w - .5)*L*.85).applyQuaternion(q); pos.push(x + v.x, y + v.y, z + v.z); uv.push(u, w); nor.push(0, 1, 0); }
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  };
  for(let i=0;i<80;i++){
    const k = i/80, y = 4.3 + 5.7*k + rnd(-.2, .2), yaw = i*2.4 + rnd(-.4, .4), L = (1.6 - .8*k)*rnd(.8, 1.15);
    card(0, y, 0, yaw, rnd(-.45, .15), rnd(-.7, .7), L);
    tw.push(0, y, 0, Math.cos(yaw)*L*.5, y - .05, -Math.sin(yaw)*L*.5);
  }
  for(let i=0;i<10;i++) card(0, 9.7, 0, i*.63, rnd(.3, 1.2), rnd(-.5, .5), rnd(.6, .9));
  const crown = new THREE.BufferGeometry(); crown.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); crown.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); crown.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); crown.setIndex(idx);
  const litter = new THREE.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI/2);
  _bbA = {
    culm:_bbCulmGeo(0, 1, 7), crown, litter,
    barkMat:new THREE.MeshPhongMaterial({map:bark, shininess:38, specular:0x3a4426, emissive:0x18220a}),
    leafMat:new THREE.MeshLambertMaterial({map:spray, alphaTest:.5, side:THREE.DoubleSide, emissive:0x141c08}),
    litterMat:new THREE.MeshLambertMaterial({map:dry, alphaTest:.5}),
    cutMat:new THREE.MeshLambertMaterial({color:0xe6d9a0, side:THREE.DoubleSide}), holeMat:new THREE.MeshLambertMaterial({color:0x6d6236, side:THREE.DoubleSide})};
  return _bbA;
}
function _bbShared(geo, cx, cz){                                          // 形の中身は共有して、区画ごとの外接球だけを変える（画面の外の区画は描かない）
  const g = new THREE.BufferGeometry(); g.index = geo.index; for(const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3((cx + .5)*CHUNK, 14, (cz + .5)*CHUNK), CHUNK*.75 + 22); return g;
}
const _bbGeoCache = new Map();
function _bbMatrix(t, dx, dz){
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), new THREE.Vector3(t.lx + (dx || 0), 1, t.lz + (dz || 0)).normalize());
  return new THREE.Matrix4().compose(new THREE.Vector3(t.x, t.gy - .05, t.z), q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0), t.rot)), new THREE.Vector3(t.r, t.H, t.r));
}
const _bbHKey = (x, z)=> Math.floor(x/BAMBOO_GRID) + ',' + Math.floor(z/BAMBOO_GRID);
function buildChunkBamboo(cx, cz){
  if(!RUINS_ON) return [];
  const x0 = cx*CHUNK, z0 = cz*CHUNK, mx = x0 + CHUNK/2, mz = z0 + CHUNK/2;
  if(!bambooGroves(mx, mz, 1).some(g=> Math.hypot(mx - g.x, mz - g.z) < g.r*1.35 + CHUNK*.75)) return [];
  const A = _bbAssets(), list = [], lit = [];
  withChunkRng(cx, cz, 41, ()=>{
    const N = 29, c = CHUNK/N;
    for(let i=0;i<N*N;i++){
      const x = x0 + (i % N + .5)*c + (Math.random() - .5)*c*.85, z = z0 + (Math.floor(i/N) + .5)*c + (Math.random() - .5)*c*.85, pick = Math.random(), a = [Math.random(), Math.random(), Math.random(), Math.random(), Math.random(), Math.random()];
      const w = bambooAt(x, z); if(w <= 0 || pick > w*.92) continue;
      const y = heightAt(x, z);
      if(y < WATER + .7 || y > 26 || riverLat(x, z) < RIVER_W + 5 || seaD(x, z) > -SAND_W || nearRuin(x, z, 19) || inVillage(x, z, 4) || caveWaterHide(x, z)) continue;
      const t = {x, z, gy:y, H:7.5 + a[0]*4.5, r:.07 + a[1]*.05, lx:(a[2] - .5)*.09, lz:(a[3] - .5)*.09, rot:a[4]*6.283, tone:a[5], hits:0, idx:list.length, key:Math.round(x*4) + ',' + Math.round(z*4), dead:false, stump:0};
      list.push(t);
      for(let k=0;k<2;k++) lit.push({x:x + (Math.random() - .5)*2.2, z:z + (Math.random() - .5)*2.2, ry:Math.random()*6.283, s:.6 + Math.random()*.7});
    }
  });
  if(!list.length) return [];
  const key = cx + ',' + cz; let G = _bbGeoCache.get(key);
  if(!G) _bbGeoCache.set(key, G = [_bbShared(A.culm, cx, cz), _bbShared(A.crown, cx, cz), _bbShared(A.litter, cx, cz)]);
  const culm = new THREE.InstancedMesh(G[0], A.barkMat, list.length), crown = new THREE.InstancedMesh(G[1], A.leafMat, list.length), litter = new THREE.InstancedMesh(G[2], A.litterMat, lit.length);
  const col = new THREE.Color(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), up = new THREE.Vector3(0,1,0);
  list.forEach((t, i)=>{
    culm.setMatrixAt(i, _bbMatrix(t)); culm.setColorAt(i, col.setRGB(.82 + t.tone*.34, .9 + t.tone*.12, .8 + (1 - t.tone)*.2));
    const k = t.H/10; q.setFromAxisAngle(up, t.rot); s.set(k, k, k); p.set(t.x + t.lx*t.H*.75, t.gy - .05, t.z + t.lz*t.H*.75);
    crown.setMatrixAt(i, m.compose(p, q, s)); crown.setColorAt(i, col.setRGB(.88 + t.tone*.25, .95 + t.tone*.1, .85));
  });
  lit.forEach((l, i)=>{ q.setFromAxisAngle(up, l.ry); s.set(l.s, 1, l.s); p.set(l.x, heightAt(l.x, l.z) + .045 + (i % 5)*.004, l.z); litter.setMatrixAt(i, m.compose(p, q, s)); });
  culm.castShadow = true; litter.receiveShadow = true;
  const C = {key, list, culm, crown};
  _bbChunks.set(key, C);
  for(const t of list){
    t.C = C; const hk = _bbHKey(t.x, t.z); (_bbHash.get(hk) || _bbHash.set(hk, []).get(hk)).push(t);
    if(bambooCut.has(t.key)){ _bbHide(t); t.stump = bambooCut.get(t.key); t.dead = true; if(t.stump > 0) _bbStump(t); }
  }
  return [culm, crown, litter];
}
function removeBamboo(key){
  const C = _bbChunks.get(key); if(!C) return; _bbChunks.delete(key);
  for(const t of C.list){
    const hk = _bbHKey(t.x, t.z), a = _bbHash.get(hk); if(a){ const i = a.indexOf(t); if(i >= 0) a.splice(i, 1); if(!a.length) _bbHash.delete(hk); }
    if(t.mesh){ scene.remove(t.mesh); t.mesh.traverse(o=>{ if(o.geometry) o.geometry.dispose(); }); t.mesh = null; }
  }
}
function _bbNear(x, z, rad, out){
  const i0 = Math.floor((x - rad)/BAMBOO_GRID), i1 = Math.floor((x + rad)/BAMBOO_GRID), j0 = Math.floor((z - rad)/BAMBOO_GRID), j1 = Math.floor((z + rad)/BAMBOO_GRID);
  for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){ const a = _bbHash.get(i + ',' + j); if(a) for(const t of a) out.push(t); }
  return out;
}
function _bbPush(p, x, z, rad, feet){                                     // 竹に重なっていたら、外へ押し出す位置を返す
  let hit = false;
  for(const t of _bbNear(x, z, rad + .3, [])){
    if(t.dead && t.stump <= 0) continue; const top = t.gy + (t.dead ? t.stump : t.H); if(feet > top) continue;
    const dx = x - t.x, dz = z - t.z, d = Math.hypot(dx, dz), R = t.r + rad; if(d >= R || d < 1e-4) continue;
    x = t.x + dx/d*R; z = t.z + dz/d*R; hit = true;
  }
  if(hit){ p.x = x; p.z = z; } return hit;
}
function bambooCollide(p){ const q = {x:0, z:0}; if(!(ride.horse && ride.horse.ray) && _bbPush(q, p.x, p.z, .3, p.y - EYE)){ p.x = q.x; p.z = q.z; } }

// ---- 切る ----
function _bbHide(t){
  t.C.culm.setMatrixAt(t.idx, new THREE.Matrix4().makeScale(0,0,0)); t.C.crown.setMatrixAt(t.idx, new THREE.Matrix4().makeScale(0,0,0));
  t.C.culm.instanceMatrix.needsUpdate = t.C.crown.instanceMatrix.needsUpdate = true;
}
function _bbCap(r, y, up){                                                // 切り口: 淡い色の身の輪と、中の空洞
  const A = _bbAssets(), g = new THREE.Group(), ring = new THREE.Mesh(new THREE.RingGeometry(r*.62, r, 10), A.cutMat), hole = new THREE.Mesh(new THREE.CircleGeometry(r*.62, 10), A.holeMat);
  ring.rotation.x = hole.rotation.x = -Math.PI/2; hole.position.y = -.004*up; g.add(ring, hole); g.position.y = y; return g;
}
function _bbPart(t, f0, f1){                                              // 稈の一部分（f は全体を1とした高さ）
  const A = _bbAssets(), m = new THREE.Mesh(_bbCulmGeo(f0, f1, 9), A.barkMat); m.scale.set(t.r, t.H, t.r); m.castShadow = true; return m;
}
const _bbRad = (t, f)=> t.r*(1 - .5*Math.pow(f, 1.7));
function _bbStump(t){
  const f = t.stump/t.H, g = new THREE.Group(); g.add(_bbPart(t, 0, f), _bbCap(_bbRad(t, f), t.stump, 1));
  g.position.set(t.x, t.gy - .05, t.z); g.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), new THREE.Vector3(t.lx, 1, t.lz).normalize()); scene.add(g); t.mesh = g;
}
function _bbBreak(t, hy){
  const root = hy < BAMBOO_ROOT, at = root ? .12 : Math.min(hy, t.H*.5), f = at/t.H;
  t.dead = true; t.stump = root ? 0 : at; bambooCut.set(t.key, t.stump); _bbHide(t); if(!root) _bbStump(t);
  // 上の部分が、向こう側へ倒れる
  const top = new THREE.Group(), body = _bbPart(t, f, 1); body.position.y = -at; top.add(body, _bbCap(_bbRad(t, f), 0, -1));
  const cr = new THREE.Mesh(_bbAssets().crown, _bbAssets().leafMat); cr.scale.setScalar(t.H/10); cr.position.y = -at; cr.rotation.y = t.rot; top.add(cr);
  const cut = new THREE.Vector3(t.x + t.lx*at, t.gy - .05 + at, t.z + t.lz*at); top.position.copy(cut); scene.add(top);
  const dx = t.x - player.pos.x, dz = t.z - player.pos.z, d = Math.hypot(dx, dz) || 1, side = (Math.random() - .5)*.8;
  const fx = dx/d - dz/d*side, fz = dz/d + dx/d*side;
  _bbFall.push({g:top, axis:new THREE.Vector3(fz, 0, -fx).normalize(), t:0, y:cut.y, drop:at, H:t.H - at, fx, fz});
  Snd.sfx('bamboo', 2); burst(cut.clone(), 0xe6d9a0, 10, 2.6); burst(cut.clone(), 0x7fa040, 6, 2);
  if(!root && Math.random() < BAMBOO_ITEM_P) _bbReward(cut);
}
function _bbHit(t, hy, power){                                            // power: 剣の通常攻撃は1、剣の必殺技・刀は2
  t.hits += power;
  if(t.hits >= 2){ _bbBreak(t, hy); return; }
  Snd.sfx('bambooHit', 2); burst(new THREE.Vector3(t.x, t.gy + Math.max(.05, hy), t.z), 0xe6d9a0, 6, 2);
  _bbShake.push({t, s:0});
}
function _bbPower(special){ return inv.kind === 'katana' || special ? 2 : 1; }
function bambooAttack(){                                                  // 左クリック: 照準の先の竹を1本切る。当たれば true
  if(!inv.equipped || inv.takoOn) return false;
  const o = player.pos, fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw), tn = Math.tan(Math.max(-1.45, Math.min(1.45, player.pitch))), reach = Math.max(reachNow(), 2.4) + .2;
  let best = null, bd = 1e9, bh = 0;
  for(const t of _bbNear(o.x, o.z, reach, [])){
    if(t.dead) continue; const dx = t.x - o.x, dz = t.z - o.z, along = dx*fx + dz*fz; if(along < .05 || along > reach || Math.abs(dx*fz - dz*fx) > t.r + .2) continue;
    const hy = o.y + along*tn - t.gy; if(hy > 3.4 || hy < -1.6) continue;
    if(along < bd){ bd = along; best = t; bh = Math.max(.05, hy); }
  }
  if(!best) return false;
  _bbHit(best, bh, _bbPower(false)); return true;
}
function bambooSlash(W){                                                  // 必殺技: 範囲の中の竹をまとめて切る。下を向いて放つと根元から
  const o = player.pos, fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw), low = player.pitch < -.35;
  for(const t of _bbNear(o.x, o.z, W.range, [])){
    if(t.dead) continue; const dx = t.x - o.x, dz = t.z - o.z, d = Math.hypot(dx, dz); if(d > W.range || Math.abs(t.gy - (o.y - EYE)) > 3) continue;
    if(Math.acos(Math.max(-1, Math.min(1, (dx*fx + dz*fz)/Math.max(d, 1e-3)))) > W.arc/2 + .1) continue;
    _bbHit(t, low ? .15 : 1, _bbPower(true));
  }
}
function _bbReward(at){                                                   // 切り口が光って、中身が出てくる
  const list = ['meat', 'bow', 'gold']; if(!inv.rod2) list.push('rod');
  const k = list[Math.floor(Math.random()*list.length)];
  let text;
  if(k === 'meat'){ inv.meat += 15; inv.gold += 100; text = '干し肉 ×15　金貨 ×100'; }
  else if(k === 'bow'){ const had = inv.bow; inv.bow = true; inv.arrow += 20; inv.gold += 100; text = (had ? '' : '弓　') + '矢 ×20　金貨 ×100'; }
  else if(k === 'rod'){ inv.rod = 0; inv.rod2 = 1; const i = inv.slots.indexOf('rod'); if(i >= 0) inv.slots[i] = 'rod2'; text = '普通の釣り竿'; }
  else { inv.gold += 100; text = '金貨 ×100'; }
  renderGear(); if(bagOpen) renderBag(); Snd.sfx('coin');
  const p = at.clone(); burst(p.clone(), 0xfff2a0, 34, 3.5); burst(p.clone(), 0xffd24a, 18, 2.5);
  popText(p.clone().add(new THREE.Vector3(0, .5, 0)), text, '#ffe27a'); toast('竹の中から　' + text);
}

// ---- 毎コマ: 倒れる竹・揺れ・生き物が竹をすり抜けないように ----
let _bbLast = 0;
function bambooTick(){
  const now = performance.now(), dt = Math.min(.1, _bbLast ? (now - _bbLast)/1000 : .016); _bbLast = now;
  if(!playing || bagOpen) return;
  bambooUpdate(dt);
}
function bambooUpdate(dt){
  for(let i=_bbFall.length-1;i>=0;i--){
    const F = _bbFall[i]; F.t += dt;
    const k = Math.min(1, F.t/1.5), a = k*k*1.5;
    F.g.quaternion.setFromAxisAngle(F.axis, a); F.g.position.y = F.y - F.drop*k*k*k;
    if(F.t > 2.4){
      const p = new THREE.Vector3(F.g.position.x + F.fx*F.H*.7, F.g.position.y + .2, F.g.position.z + F.fz*F.H*.7);
      burst(p, 0x86a844, 16, 2.6); scene.remove(F.g); F.g.children.forEach(o=>{ if(o.isMesh && o.geometry !== _bbAssets().crown) o.geometry.dispose(); }); _bbFall.splice(i, 1);
    }
  }
  for(let i=_bbShake.length-1;i>=0;i--){
    const S = _bbShake[i], t = S.t; S.s += dt; if(t.dead){ _bbShake.splice(i, 1); continue; }
    const w = S.s < .5 ? Math.sin(S.s*38)*.035*(1 - S.s/.5) : 0;
    t.C.culm.setMatrixAt(t.idx, _bbMatrix(t, w, w*.4)); t.C.culm.instanceMatrix.needsUpdate = true; if(S.s >= .5) _bbShake.splice(i, 1);
  }
  if(!_bbHash.size) return;
  const push = (list, rad)=>{ for(const m of list){
    if(!m || m.dead || m.gone || m === ride.horse) continue; const o = m.g || m.m || m.mesh; if(!o || !o.position) continue;
    const q = {x:0, z:0}; if(!_bbPush(q, m.x, m.z, rad, o.position.y)) continue;
    o.position.x += q.x - m.x; o.position.z += q.z - m.z; m.x = q.x; m.z = q.z; if(m.tt > .6) m.tt = .6;
  } };
  push(boars, .45); push(bears, .55); push(skeletons, .3); push(goblins, .3); push(rabbits, .18); push(flowers, .35); push(matangos, .3); push(slimes, .35);
  push(horses, .5); push(crabs, .45); push(onis, .5); push(witches, .3); push(villagers, .3); push(bedSheep, .5);
}
