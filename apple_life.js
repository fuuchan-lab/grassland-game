// ===== リンゴの木・リンゴ・木や壁を登る・胸のゆれ（patch40 が index.html に差し込む）=====
// ・ごくまれに、見た目は普通の木と同じ「リンゴの木」がある。実が 15〜39 個なり、近づいて右クリックで取れる。食べると体力+2（4キー / バッグ）
// ・木の幹・遺跡の壁や柱・家の壁に向かって前進（W）で押しつけると登れる。天面（木の幹の上・壁の上）には立てる
// ・女性の胸は最大260%まで。大きいほど、走る・跳ぶ・着地で上下にゆれる
HEAL.apple = 2; FOODNAME.apple = 'リンゴ'; inv.apple = 0;
function _apR(){ return .1; }                                          // ※ 最初のチャンクは、このモジュールより前に作られる。そのため、ここは関数宣言と window だけで書く
function _apTaken(){ return window.__apTaken || (window.__apTaken = new Map()); }                           // 取った実の記録（木ごと）。チャンクが作り直されても、取った実は戻らない
function _hash2(x, z){ const s = Math.sin(x*127.1 + z*311.7)*43758.5453; return s - Math.floor(s); }
function isAppleTree(x, z){ return _hash2(x, z) < .02; }                      // 木の位置から決まる（世界の乱数列は変えない）
function _mulb(a){ return ()=>{ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a>>>15, 1 | a); t = t + Math.imul(t ^ t>>>7, 61 | t) ^ t; return ((t ^ t>>>14) >>> 0)/4294967296; }; }

// --- リンゴのモデルと質感 ---
// 形: 丸みのある球形よりやや縦長で、肩（上側）が張り、下へすぼまる。上に軸のくぼみ、下にがくのくぼみと5つの浅いこぶ。
// 色: 黄緑〜黄の地色に、赤い色づきが縦の帯・縞になって重なる。軸のくぼみのまわりは錆色。白っぽい小さな点（皮目）が散る。
// つや: 果皮のろう物質で、ほどよく光る（ツルツルすぎず、強いハイライトも出さない）。
function appleKit(){
  if(window.__apK) return window.__apK;
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'), rr = (a, b)=> a + Math.random()*(b - a);
  const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#a8a43e'); gr.addColorStop(.3, '#c7b43e'); gr.addColorStop(1, '#c9b03c');
  c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
  for(let i=0;i<110;i++){                                               // 赤い色づき（ふんわりした縦の帯）
    const x = rr(0, 256), w = rr(10, 34), y0 = rr(40, 90), y1 = rr(190, 256);
    for(const ox of [-256, 0, 256]){ const g = c.createLinearGradient(x + ox - w, 0, x + ox + w, 0); g.addColorStop(0, 'rgba(170,22,30,0)'); g.addColorStop(.5, `rgba(${rr(150, 185)|0},${rr(16, 34)|0},${rr(24, 40)|0},${rr(.3, .5)})`); g.addColorStop(1, 'rgba(170,22,30,0)'); c.fillStyle = g; c.fillRect(x + ox - w, y0, w*2, y1 - y0); }
  }
  for(let i=0;i<260;i++){                                               // 縦の細い縞
    const x = rr(0, 256), y0 = rr(50, 200), len = rr(30, 120); c.strokeStyle = `rgba(${rr(110, 150)|0},${rr(8, 22)|0},${rr(16, 30)|0},${rr(.06, .16)})`; c.lineWidth = rr(1.5, 4.5);
    for(const ox of [-256, 0, 256]){ c.beginPath(); c.moveTo(x + ox, y0); c.lineTo(x + ox + rr(-3, 3), y0 + len); c.stroke(); }
  }
  for(let i=0;i<190;i++){ c.fillStyle = `rgba(236,226,176,${rr(.35, .8)})`; c.beginPath(); c.arc(rr(0, 256), rr(55, 235), rr(.6, 1.5), 0, 6.3); c.fill(); }   // 皮目
  for(let i=0;i<80;i++){ c.strokeStyle = `rgba(122,86,40,${rr(.2, .5)})`; c.lineWidth = rr(1, 2.4); const x = rr(0, 256); c.beginPath(); c.moveTo(x, 0); c.lineTo(x + rr(-2, 2), rr(16, 52)); c.stroke(); }   // 軸のくぼみの錆色
  const gb = c.createLinearGradient(0, 238, 0, 256); gb.addColorStop(0, 'rgba(58,40,22,0)'); gb.addColorStop(1, 'rgba(58,40,22,.9)'); c.fillStyle = gb; c.fillRect(0, 238, 256, 18);   // がくのくぼみ
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 4;
  const prof = [[0,-.36],[.06,-.40],[.16,-.45],[.32,-.48],[.52,-.45],[.70,-.36],[.86,-.22],[.96,-.05],[1,.12],[.97,.28],[.85,.40],[.66,.47],[.45,.47],[.28,.43],[.16,.36],[.08,.30],[0,.28]].map(p=> new THREE.Vector2(p[0], p[1]*1.8));
  const geo = new THREE.LatheGeometry(prof, 30), P = geo.attributes.position;
  for(let i=0;i<P.count;i++){ const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x), low = Math.max(0, (-y - .25)/.4), k = 1 + .045*Math.cos(5*a)*Math.min(1, low) + .02*Math.sin(2*a + 1.3); P.setXYZ(i, x*k, y, z*k); }
  const mat = new THREE.MeshPhongMaterial({map:tex, shininess:70, specular:0x4a3e3a, side:THREE.DoubleSide});
  // 軸（しなる細い棒）とがく（下の黒っぽい乾いた花の跡）
  const stem = new THREE.CylinderGeometry(.035, .05, .62, 6, 4).toNonIndexed(), sp = stem.attributes.position;
  for(let i=0;i<sp.count;i++){ const y = sp.getY(i) + .31; sp.setXYZ(i, sp.getX(i) + y*y*.22, y + .44, sp.getZ(i)); }
  const calyx = new THREE.ConeGeometry(.11, .16, 6).rotateX(Math.PI).translate(0, -.68, 0).toNonIndexed();
  const sg = new THREE.BufferGeometry(), pa = [stem.attributes.position.array, calyx.attributes.position.array], na = [stem.attributes.normal.array, calyx.attributes.normal.array];
  const cat = (arrs)=>{ const o = new Float32Array(arrs.reduce((s, a)=> s + a.length, 0)); let off = 0; for(const a of arrs){ o.set(a, off); off += a.length; } return o; };
  sg.setAttribute('position', new THREE.BufferAttribute(cat(pa), 3)); sg.setAttribute('normal', new THREE.BufferAttribute(cat(na), 3));
  return (window.__apK = {geo, mat, stemGeo:sg, stemMat:new THREE.MeshLambertMaterial({color:0x5b4226})});
}
function buildAppleObj(){ const K = appleKit(), g = new THREE.Group(); g.add(new THREE.Mesh(K.geo, K.mat), new THREE.Mesh(K.stemGeo, K.stemMat)); g.scale.setScalar(_apR()); return g; }

// --- リンゴの木: 木の位置が決まれば、実の位置も決まる（15〜39個。葉のかたまりの下側〜外側にぶら下がる）---
function appleMeshesFor(list){
  const out = [], cl = window.TREE_CL || [];
  if(!cl.length) return out;
  const K = appleKit(), up = new THREE.Vector3(0, 1, 0), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  for(const t of list){
    if(!isAppleTree(t.x, t.z)) continue;
    const rng = _mulb(Math.floor(_hash2(t.x, t.z)*4294967296) ^ 0x9e3779b9), n = 15 + Math.floor(rng()*25);
    const key = Math.round(t.x*10) + ',' + Math.round(t.z*10); let taken = _apTaken().get(key); if(!taken){ taken = new Set(); _apTaken().set(key, taken); }
    const tm = new THREE.Matrix4().compose(new THREE.Vector3(t.x, t.gy - .1, t.z), new THREE.Quaternion().setFromAxisAngle(up, t.rot), new THREE.Vector3(t.sc, t.sc*t.ys, t.sc));
    const am = new THREE.InstancedMesh(K.geo, K.mat, n), sm = new THREE.InstancedMesh(K.stemGeo, K.stemMat, n);
    const items = [], col = new THREE.Color(), m4 = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), sv = new THREE.Vector3();
    for(let i=0;i<n;i++){
      const c = cl[Math.floor(rng()*cl.length)], a = rng()*6.283, dy = -(.15 + rng()*.85), hs = Math.sqrt(1 - dy*dy), rad = c.rad*(.72 + rng()*.3);
      v.set(c.c.x + Math.cos(a)*hs*rad, Math.max(2.3, c.c.y + dy*rad), c.c.z + Math.sin(a)*hs*rad).applyMatrix4(tm);
      q.setFromEuler(e.set(rng()*.5 - .25, rng()*6.283, rng()*.5 - .25)); sv.setScalar(_apR()*(.88 + rng()*.28)); m4.compose(v, q, sv);
      const gone = taken.has(i); am.setMatrixAt(i, gone ? zero : m4); sm.setMatrixAt(i, gone ? zero : m4);
      am.setColorAt(i, col.setRGB(.86 + rng()*.3, .86 + rng()*.2, .86 + rng()*.2));
      items.push({p:v.clone(), alive:!gone, i});
    }
    am.frustumCulled = sm.frustumCulled = false; am.instanceMatrix.needsUpdate = sm.instanceMatrix.needsUpdate = true;
    t.ap = {items, am, sm, taken, zero}; out.push(am, sm);
  }
  return out;
}
function tryPickApple(){                                               // 右クリック: 視線の先（4m以内）のリンゴをもぐ。取れたら true
  if(!playing || bagOpen || pstat.dead) return false;
  const o = player.pos, fw = new THREE.Vector3(-Math.sin(player.yaw)*Math.cos(player.pitch), Math.sin(player.pitch), -Math.cos(player.yaw)*Math.cos(player.pitch));
  let best = null, bestA = 1e9, bt = null;
  for(const t of trees){
    if(!t.ap || Math.abs(t.x - o.x) > 10 || Math.abs(t.z - o.z) > 10) continue;
    for(const it of t.ap.items){
      if(!it.alive) continue;
      const vx = it.p.x - o.x, vy = it.p.y - o.y, vz = it.p.z - o.z, d = Math.hypot(vx, vy, vz); if(d > 4.2) continue;
      const ang = Math.acos(Math.max(-1, Math.min(1, (fw.x*vx + fw.y*vy + fw.z*vz)/Math.max(d, 1e-3))));
      if(ang < Math.atan2(.45, Math.max(d, .3)) + .1 && ang < bestA){ best = it; bestA = ang; bt = t; }
    }
  }
  if(!best) return false;
  best.alive = false; bt.ap.taken.add(best.i); bt.ap.am.setMatrixAt(best.i, bt.ap.zero); bt.ap.sm.setMatrixAt(best.i, bt.ap.zero); bt.ap.am.instanceMatrix.needsUpdate = bt.ap.sm.instanceMatrix.needsUpdate = true;
  inv.apple++; renderGear(); if(bagOpen) renderBag();
  Snd.sfx('pick'); popText(best.p.clone(), 'リンゴ +1', '#ff9a9a'); burst(best.p.clone(), 0xffd6d6, 6, 1.6);
  return true;
}
let _apHint = false;
function updateApple(dt){                                              // 初めてリンゴの木に近づいたとき、取り方を知らせる
  if(_apHint || !playing) return;
  for(const t of trees){ if(t.ap && Math.hypot(t.x - player.pos.x, t.z - player.pos.z) < 7){ _apHint = true; toast('リンゴの木だ！ 実に近づいて右クリックで取れる（食べると体力+2）'); return; } }
}
addEventListener('keydown', e=>{ if(e.code === 'Digit4' || e.code === 'Numpad4') eat('apple'); });

// --- 木・遺跡の壁や柱・家の壁を登る ---
// 障害物の「天面の高さ」を返す（無ければ null）。pad>0: その障害物にふれる範囲（体の半径ぶん広げる）、pad=0: 上に立てる範囲
let climbing = false, _clHint = false;
function climbTopAt(x, z, pad){
  let top = null; const up = v=>{ if(top === null || v > top) top = v; };
  for(const t of trees){
    const dx = x - t.x; if(dx > 4 || dx < -4) continue; const dz = z - t.z; if(dz > 4 || dz < -4) continue;
    const R = pad > 0 ? t.r + pad : t.r*.85; if(dx*dx + dz*dz < R*R) up(t.gy - .1 + 3.7*t.sc*t.ys);          // 幹の上
  }
  for(const u of ruinsNear(x, z)){
    const dx = x - u.x, dz = z - u.z; if(dx > 24 || dx < -24 || dz > 24 || dz < -24) continue;
    const c = Math.cos(u.yaw), s = Math.sin(u.yaw), lx = dx*c - dz*s, lz = dx*s + dz*c; if(Math.abs(lx) > 20 || Math.abs(lz) > 14) continue;
    for(let k=0;k<RUIN_COLL.length;k++){
      const r = RUIN_COLL[k]; if(!(lx > r[0] - pad && lx < r[1] + pad && lz > r[2] - pad && lz < r[3] + pad)) continue;
      const a = Math.abs(lx), h = k < 2 ? (a > 8 ? 2.2 : a > 6.4 ? 3.4 : a > 4 ? 4.8 : 6.4) : k < 4 ? 6.45 : (a > 12.3 ? 3.3 : a > 11 ? 2.5 : a > 9.6 ? 1.65 : .85);     // 壁は階段状に低くなる
      up(u.y + h);
    }
  }
  for(const v of villagesNear(x, z)){
    if(Math.hypot(x - v.x, z - v.z) > v.r + 10) continue;
    for(const h of v.houses){
      const dx = x - h.x, dz = z - h.z; if(dx > 12 || dx < -12 || dz > 12 || dz < -12) continue;
      const D = HOUSE_DIM[h.type], c = Math.cos(h.yaw), s = Math.sin(h.yaw), lx = (dx*c - dz*s)/h.s, lz = (dx*s + dz*c)/h.s, P = pad/h.s, hx = D.hx, hz = D.hz, T = HOUSE_T, DW = HOUSE_DW;
      if(Math.abs(lx) > hx + P + .5 || Math.abs(lz) > hz + P + .5) continue;
      for(const r of [[-hx,hx,-hz,-hz+T],[-hx,-hx+T,-hz,hz],[hx-T,hx,-hz,hz],[-hx,-DW,hz-T,hz],[DW,hx,hz-T,hz]]) if(lx > r[0] - P && lx < r[1] + P && lz > r[2] - P && lz < r[3] + P){ up(h.y + D.wallH*h.s); break; }
    }
  }
  return top;
}
function climbStep(mx, mz, px, pz){                                    // mx,mz: この1コマの移動 / px,pz: 障害物に押し戻された量
  climbing = false;
  if(ride.horse || pstat.dead || !(keys.KeyW || keys.ArrowUp)) return;
  const pl = Math.hypot(px, pz), ml = Math.hypot(mx, mz); if(pl < 1e-4 || ml < 1e-6) return;
  if((px*mx + pz*mz)/(pl*ml) > -.5) return;                            // 正面から押しつけているときだけ（壁ぞいに走っても登らない）
  const fy = player.pos.y - EYE, top = climbTopAt(player.pos.x, player.pos.z, .6);
  if(top === null || fy >= top - .35) return;
  climbing = true; player.vy = 3.6; player.onGround = false;
  if(!_clHint){ _clHint = true; toast('登っている！ 天面まで登ると上に立てる（離れると落ちる）'); }
}

// --- 胸のゆれ ---
function bustWeights(bD, n){ const w = new Float32Array(n); let mx = 1e-6; for(let i=0;i<n;i++){ w[i] = Math.hypot(bD[i*6], bD[i*6+1], bD[i*6+2]); if(w[i] > mx) mx = w[i]; } for(let i=0;i<n;i++) w[i] /= mx; return w; }
const _bj = {y:0, vy:0, z:0, vz:0, px:null, pz:null, pvy:0, ph:0, on:false};
function updateBustJiggle(dt){
  const rig = playerRig; if(!rig || !rig.bustJ || dt <= 0) return;
  const amp = Math.max(0, (bustS - 1)/1.2);                            // 100%以下はゆれない。大きいほど大きくゆれる
  if(amp < .02){ if(_bj.on){ _bj.on = false; _bj.y = _bj.vy = _bj.z = _bj.vz = 0; rig.bustJ(0, 0); for(const k in rig.pieces) if(rig.pieces[k].bustJ) rig.pieces[k].bustJ(0, 0); } return; }
  _bj.on = true; dt = Math.min(dt, .05);
  const spd = _bj.px === null ? 0 : Math.min(30, Math.hypot(player.pos.x - _bj.px, player.pos.z - _bj.pz)/dt), dv = Math.max(-14, Math.min(14, player.vy - _bj.pvy));
  _bj.px = player.pos.x; _bj.pz = player.pos.z; _bj.pvy = player.vy;
  if(player.onGround) _bj.ph += dt*(5 + spd*.5);                      // 足どりに合わせて上下
  _bj.vy -= .03*dv; _bj.vz += .012*dv;                                   // ジャンプ・着地で、慣性で遅れてゆれる
  const f = player.onGround ? spd : 0;
  _bj.vy += f*.0015*Math.sin(_bj.ph*2)*dt*60; _bj.vz += f*.0008*Math.cos(_bj.ph*2 + .8)*dt*60;
  const k = 196, c = 5;                                                // 固有振動数 約2.2Hz、ゆれが何度か続く
  _bj.vy += (-k*_bj.y - c*_bj.vy)*dt; _bj.y += _bj.vy*dt; _bj.vz += (-k*_bj.z - c*_bj.vz)*dt; _bj.z += _bj.vz*dt;
  const g = Math.min(2, amp*1.6), oy = Math.max(-.05, Math.min(.05, _bj.y*g)), oz = Math.max(-.04, Math.min(.04, _bj.z*g));
  rig.bustJ(oy, oz); for(const k2 in rig.pieces) if(rig.pieces[k2].bustJ) rig.pieces[k2].bustJ(oy, oz);
}
