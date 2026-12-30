// ---------- 剣を握る手（patch160 が index.html に差し込む）----------
// 上に別の「握り手」を重ねるのをやめて、体の手そのものの指を曲げ、つかに巻きつける
const _GR = .028, _BLADE0 = new THREE.Vector3(0, Math.cos(2.25), Math.sin(2.25));          // 指の中心が通る半径、ふだんの構えの刃の向き（前腕の座標）
function gripBuild(rig){
  if(rig.grip) return rig.grip;
  const mesh = rig.root.children.find(c=>c.isSkinnedMesh), sk = mesh.skeleton, g = mesh.geometry, P = g.attributes.position, N = g.attributes.normal, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array;
  const bi = rig.D.mats.findIndex(m=>/_Body_/.test(m.n)), gr = rig.D.groups[bi], idx = g.index.array, body = new Set(); for(let q=gr[0];q<gr[0]+gr[1];q++) body.add(idx[q]);
  const out = {};
  for(const s of ['R', 'L']){
    const fa = sk.bones.indexOf(rig.by['foreArm' + s]), hb = sk.bones.indexOf(rig.by['hand' + s]), inv = sk.boneInverses[fa], back = inv.clone().invert(), L = limbEnd(rig, 'foreArm' + s);
    const d = new THREE.Vector3(0, 1, 0).applyQuaternion(L.q), t = new THREE.Vector3(0, 0, 1); t.addScaledVector(d, -t.dot(d)).normalize();                  // d: 指の向き、t: 親指の側
    const n = new THREE.Vector3(s === 'R' ? 1 : -1, 0, 0); n.addScaledVector(d, -n.dot(d)).addScaledVector(t, -n.dot(t)).normalize();                       // n: 手のひらの向き（体の側）
    const V = []; let smax = 0;
    for(const i of body){ let w = 0; for(let k=0;k<4;k++) if(si[i*4+k] === fa || si[i*4+k] === hb) w += sw[i*4+k]; if(w < .5) continue;
      const p = new THREE.Vector3().fromBufferAttribute(P, i).applyMatrix4(inv), e = {i, p, s:p.dot(d), w:p.dot(t), h:p.dot(n)}; V.push(e); if(e.s > smax) smax = e.s; }
    const k = smax/.385, hand = V.filter(e=> e.s > smax - .15*k), sK = smax - .07*k;
    let wF = -9; for(const e of hand) if(e.s > smax - .045*k) wF = Math.max(wF, e.w);
    const fing = hand.filter(e=> e.s > sK && e.w <= wF + .004), thumb = hand.filter(e=> e.w > wF + .004 && e.s < sK + .02);
    let ms = 0, mh = 0, w0 = 9, w1 = -9; for(const e of fing){ ms += e.s; mh += e.h; w0 = Math.min(w0, e.w); w1 = Math.max(w1, e.w); } ms /= fing.length; mh /= fing.length;
    let a = 0, b = 0; for(const e of fing){ a += (e.s - ms)*(e.h - mh); b += (e.s - ms)*(e.s - ms); } const m = b ? a/b : 0, h0 = mh + m*(sK - ms);          // 指の列の中心線
    const C = d.clone().multiplyScalar(sK - .002).addScaledVector(n, h0 + _GR).addScaledVector(t, (w0 + w1)/2);                                             // つかの中心が通る点
    const ax = new THREE.Vector3().crossVectors(d, n).normalize(), list = [];
    const put = (e, p, q)=>{ const off = p.clone().sub(C); off.addScaledVector(t, -off.dot(t)); const r = off.length(); if(r < .019 && r > 1e-5) p.addScaledVector(off, .019/r - 1);      // つか（半径約1.8cm）にめり込ませない
      const nn = new THREE.Vector3().fromBufferAttribute(N, e.i), c = p.clone().applyMatrix4(back), cn = nn.clone().applyQuaternion(q); list.push({i:e.i, o:[P.getX(e.i), P.getY(e.i), P.getZ(e.i), nn.x, nn.y, nn.z], c:[c.x, c.y, c.z, cn.x, cn.y, cn.z]}); };
    for(const e of fing){ const u = e.s - sK, off = e.h - (h0 + m*u), th = Math.min(3.6, u/_GR), r = _GR - off;                                              // 指を、つかのまわりに巻く
      const p = e.p.clone().addScaledVector(d, sK + r*Math.sin(th) - e.s).addScaledVector(n, h0 + _GR - r*Math.cos(th) - e.h);
      put(e, p, new THREE.Quaternion().setFromAxisAngle(ax, th)); }
    if(thumb.length){ let s0 = 9, s1 = -9; for(const e of thumb){ s0 = Math.min(s0, e.s); s1 = Math.max(s1, e.s); }
      const mean = f=>{ const v = new THREE.Vector3(); let c = 0; for(const e of thumb) if(f(e)){ v.add(e.p); c++; } return v.divideScalar(c || 1); };
      const base = mean(e=> e.s < s0 + .012), tip = mean(e=> e.s > s1 - .012), len = base.distanceTo(tip), from = tip.clone().sub(base).normalize();
      const aim = C.clone().addScaledVector(n, _GR*.85).addScaledVector(t, base.dot(t) - C.dot(t) - .012), to = aim.sub(base).normalize(), Q = new THREE.Quaternion().setFromUnitVectors(from, to);   // 親指は指の上へかぶせる
      for(const e of thumb){ const x = Math.min(1, Math.max(0, e.p.clone().sub(base).dot(from)/len/.6 + .15)), q = new THREE.Quaternion().slerp(Q, x*x*(3 - 2*x)); put(e, e.p.clone().sub(base).applyQuaternion(q).add(base), q); } }
    const h = rig.by['hand' + s].position; out[s] = {t, d, n, off:C.sub(h), list, on:false, nf:fing.length, nt:thumb.length};
  }
  return rig.grip = out;
}
function gripSet(rig, s, on){
  const G = rig.grip && rig.grip[s]; if(!G || G.on === on) return; G.on = on; const g = rig.root.children.find(c=>c.isSkinnedMesh).geometry, P = g.attributes.position, N = g.attributes.normal;
  for(const e of G.list){ const a = on ? e.c : e.o; P.setXYZ(e.i, a[0], a[1], a[2]); N.setXYZ(e.i, a[3], a[4], a[5]); } P.needsUpdate = N.needsUpdate = true;
}
// updatePlayerRig の最後に呼ぶ: 剣を持っている間、手首を剣の向きに合わせ、つかを指の輪の中に置く
// 走っているときは、左手を握る（剣を持っていなくても）
const gripRunning = ()=> !ride.horse && gaitRun > .3 && swimBlend < .5 && !inv.takoOn && !inv.bowEq && !pstat.dead;
function gripRun(rig){
  const on = gripRunning(); if(on && !rig.fistL){ bladeWrists(rig); gripBuild(rig); }
  if(on) gripSet(rig, 'L', true); else if(rig.fistL && !(rig.gripL > .5 && _bl.pp >= 0)) gripSet(rig, 'L', false);
  rig.fistL = on;
}
// ひねりは手首ではなく前腕で受ける（人の腕は、ひじから先が回る）。手には少しだけ残す。戻り値は前腕の座標で打ち消す回転
function forearmTwist(rig, s){
  const R = rig.by, h = R['hand' + s], u = h.position.clone().normalize(), q = h.quaternion;
  let tw = 2*Math.atan2(q.x*u.x + q.y*u.y + q.z*u.z, q.w); if(tw > Math.PI) tw -= 2*Math.PI; if(tw < -Math.PI) tw += 2*Math.PI;
  const T = new THREE.Quaternion().setFromAxisAngle(u, Math.sign(tw)*Math.max(0, Math.abs(tw) - .4)), Ti = T.clone().invert();
  R['foreArm' + s].quaternion.multiply(T); q.premultiply(Ti); return Ti;
}
// 曲げ・横曲げを、人の手首の範囲に止める
function clampWrist(G, q){
  const w = wristAngles(G, q), f = Math.max(_WL.f0, Math.min(_WL.f1, w.f)), v = Math.max(_WL.v0, Math.min(_WL.v1, w.v));
  if(f !== w.f || v !== w.v){ const d = G.d.clone().multiplyScalar(Math.cos(f)*Math.cos(v)).addScaledVector(G.n, Math.sin(f)*Math.cos(v)).addScaledVector(G.t, Math.sin(v)).normalize(); q.setFromUnitVectors(G.d, d).multiply(w.tq); }
}
function gripApply(rig, armed){
  const R = rig.by, sw = R.sword; if(!sw) return; const on = armed && !inv.takoOn && !pstat.dead;
  if(!on){ if(rig.gripOn){ rig.gripOn = false; gripSet(rig, 'R', false); gripSet(rig, 'L', false); if(sw.userData.home && !inv.takoOn) sw.position.copy(sw.userData.home); if(_bl.pp < 0){ R.handR.quaternion.identity(); R.handL.quaternion.identity(); } } return; }
  bladeWrists(rig); if(!sw.userData.home) sw.userData.home = sw.position.clone(); rig.gripOn = true;
  const G = gripBuild(rig), h = R.handR.position; gripSet(rig, 'R', true);
  const a = new THREE.Vector3(0, 1, 0).applyQuaternion(sw.quaternion); gripHand(R.handR.quaternion, G.R, a);
  if(_bl.pp >= 0 && rig.gripL > 0) R.handR.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(a, -_WRING*rig.gripL));      // 両手で握る時は雑巾を絞るように、柄のまわりで内へ（切っ先から見て右手は時計回り、左手は反時計回り）
  if(_bl.pp >= 0){ const Ti = forearmTwist(rig, 'R'); sw.quaternion.premultiply(Ti); a.applyQuaternion(Ti); clampWrist(G.R, R.handR.quaternion); }
  sw.quaternion.premultiply(new THREE.Quaternion().setFromUnitVectors(a, G.R.t.clone().applyQuaternion(R.handR.quaternion)));       // 手首が曲がりきらない分は、刃の向きのほうを合わせる
  sw.position.copy(G.R.off).applyQuaternion(R.handR.quaternion).add(h);
  const two = inv.kind === 'katana' && _bl.pp >= 0 && _bl.name !== 'iai' && !ride.horse; gripSet(rig, 'L', two);
}
// 左手を右手の下に添える: 右手首の補正で剣の位置が決まったあとに合わせる（胸の座標で腕を曲げる）
function gripLeft(rig, gw){
  const R = rig.by, G = rig.grip.L, qa = R.upperArmR.quaternion, qf = qa.clone().multiply(R.foreArmR.quaternion);
  const c = R.sword.position.clone().applyQuaternion(R.foreArmR.quaternion).add(R.foreArmR.position).applyQuaternion(qa).add(R.upperArmR.position), qs = qf.clone().multiply(R.sword.quaternion);
  const d = new THREE.Vector3(0, 1, 0).applyQuaternion(qs), palm = c.addScaledVector(d, inv.kind === 'katana' ? -.11 : -.072), I = new THREE.Quaternion(), hq = new THREE.Quaternion(), hw = qs.clone();
  // 向きは少しずつ寄せて収束させ、最後にその向きで手の位置を決める（手のひらが必ず柄に重なる）
  let o; const pole = new THREE.Vector3(.75 - .5*gw, -.65 - .3*gw, -.1), solve = ()=> _blArm(R, 'L', R.upperArmL.position, palm.clone().sub(G.off.clone().applyQuaternion(hw)), pole, I, _blO);
  for(let i=0;i<6;i++){ o = solve(); const ax = new THREE.Vector3(0, 1, 0).applyQuaternion(o.F.clone().invert().multiply(qs)); gripHand(hq, G, ax); hq.premultiply(new THREE.Quaternion().setFromAxisAngle(ax, _WRING*gw)); clampWrist(G, hq); hw.slerp(o.F.clone().multiply(hq), i ? .4 : 1); }
  o = solve(); hq.copy(o.F).invert().multiply(hw);
  R.upperArmL.quaternion.slerp(o.u, gw); R.foreArmL.quaternion.slerp(o.f, gw); R.handL.quaternion.slerp(hq, gw);
  forearmTwist(rig, 'L');
}
// 手首の曲がり（ラジアン）。f: 手のひら側へ(+)／甲の側へ(-)、v: 親指側へ(+)／小指側へ(-)、tw: ひねり
const _WRING = .3;
const _WL = {f0:-.45, f1:1.05, v0:-.75, v1:.3, tw:1.4};
function wristAngles(G, q){
  const d = new THREE.Vector3().copy(G.d).applyQuaternion(q), f = Math.atan2(d.dot(G.n), d.dot(G.d)), v = Math.asin(Math.max(-1, Math.min(1, d.dot(G.t))));
  const sw = new THREE.Quaternion().setFromUnitVectors(G.d, d), tq = sw.invert().multiply(q); let tw = 2*Math.atan2(tq.x*G.d.x + tq.y*G.d.y + tq.z*G.d.z, tq.w); if(tw > Math.PI) tw -= 2*Math.PI; if(tw < -Math.PI) tw += 2*Math.PI;
  return {f, v, tw, d, tq};
}
// 刃の向き a（前腕の座標）に親指側を合わせる手の向き。つかは丸いので、柄のまわりに回して、手首がいちばん自然な向きを選び、限界を超える分は止める
const _wristQ = new THREE.Quaternion(), _wristV = new THREE.Vector3();
function gripHand(out, G, a){
  const base = new THREE.Quaternion().setFromUnitVectors(G.t, a), ax = a.clone().normalize();
  const cost = ph=>{ _wristQ.setFromAxisAngle(ax, ph).multiply(base); _wristV.copy(G.d).applyQuaternion(_wristQ); const f = Math.atan2(_wristV.dot(G.n), _wristV.dot(G.d)), v = Math.asin(Math.max(-1, Math.min(1, _wristV.dot(G.t))));
    const w = wristAngles(G, _wristQ), cf = f > 0 ? f/_WL.f1 : f/_WL.f0, cv = v > 0 ? v/_WL.v1 : v/_WL.v0, ct = w.tw/_WL.tw, ov = x=> x > 1 ? 30*(x - 1)*(x - 1) : 0; return cf*cf + cv*cv + ct*ct*.6 + ov(cf) + ov(cv) + ov(Math.abs(ct)); };
  let best = 0, bc = 1e9; for(let i=0;i<24;i++){ const ph = i*Math.PI/12, c = cost(ph); if(c < bc){ bc = c; best = ph; } }
  for(let s=.13; s>.005; s*=.5){ const c0 = cost(best - s), c1 = cost(best + s); if(c0 < bc){ bc = c0; best -= s; } else if(c1 < bc){ bc = c1; best += s; } }
  out.setFromAxisAngle(ax, best).multiply(base);
  clampWrist(G, out);
  return out;
}
