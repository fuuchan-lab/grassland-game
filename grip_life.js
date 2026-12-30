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
// 作業用（毎コマ作り直さない）
const _gp = {a:new THREE.Vector3(), up:new THREE.Vector3(0, 1, 0), v:new THREE.Vector3(), d:new THREE.Vector3(), u:new THREE.Vector3(), ax:new THREE.Vector3(), c:new THREE.Vector3(), p:new THREE.Vector3(), pole:new THREE.Vector3(), I:new THREE.Quaternion(),
  q:new THREE.Quaternion(), q2:new THREE.Quaternion(), qa:new THREE.Quaternion(), qf:new THREE.Quaternion(), qs:new THREE.Quaternion(), hq:new THREE.Quaternion(), hw:new THREE.Quaternion(), T:new THREE.Quaternion(), Ti:new THREE.Quaternion(),
  base:new THREE.Quaternion(), cq:new THREE.Quaternion(), w:{f:0, v:0, tw:0, tq:new THREE.Quaternion()}};
const _WRING = .7;                                                       // 両手で握る時に内へ絞る角度
const _WL = {f0:-.3, f1:.9, v0:-.55, v1:.3, tw:1.4};                  // 手首の限界（ラジアン）: 曲げ f、横曲げ v、ひねり tw
// 回転 q の、軸 u まわりのひねり角（-π〜π）
const _twistOf = (q, u)=>{ const t = 2*Math.atan2(q.x*u.x + q.y*u.y + q.z*u.z, q.w); return t > Math.PI ? t - 2*Math.PI : t < -Math.PI ? t + 2*Math.PI : t; };
// 手首の曲がり。f: 手のひら側へ(+)／甲の側へ(-)、v: 親指側へ(+)／小指側へ(-)、tw: ひねり、tq: ひねりの回転（結果は使い回す）
function wristAngles(G, q){
  const d = _gp.v.copy(G.d).applyQuaternion(q), w = _gp.w;
  w.f = Math.atan2(d.dot(G.n), d.dot(G.d)); w.v = Math.asin(Math.max(-1, Math.min(1, d.dot(G.t))));
  w.tq.setFromUnitVectors(G.d, d).invert().multiply(q); w.tw = _twistOf(w.tq, G.d); return w;
}
// 曲げ・横曲げを、人の手首の範囲に止める
function clampWrist(G, q){
  const w = wristAngles(G, q), f = Math.max(_WL.f0, Math.min(_WL.f1, w.f)), v = Math.max(_WL.v0, Math.min(_WL.v1, w.v));
  if(f === w.f && v === w.v) return;
  const d = _gp.d.copy(G.d).multiplyScalar(Math.cos(f)*Math.cos(v)).addScaledVector(G.n, Math.sin(f)*Math.cos(v)).addScaledVector(G.t, Math.sin(v)).normalize(); q.setFromUnitVectors(G.d, d).multiply(w.tq);
}
// 刃の向き a（前腕の座標）に親指側を合わせる手の向き。つかは丸いので、柄のまわりに回して、手首がいちばん自然な向きを選ぶ
const _wOver = x=> x > 1 ? 30*(x - 1)*(x - 1) : 0;
function _wristCost(G, ph){
  const w = wristAngles(G, _gp.cq.setFromAxisAngle(_gp.ax, ph).multiply(_gp.base)), cf = w.f > 0 ? w.f/_WL.f1 : w.f/_WL.f0, cv = w.v > 0 ? w.v/_WL.v1 : w.v/_WL.v0, ct = w.tw/_WL.tw;
  return cf*cf + cv*cv + ct*ct*.6 + _wOver(cf) + _wOver(cv) + _wOver(Math.abs(ct));
}
function gripHand(out, G, a){
  _gp.base.setFromUnitVectors(G.t, a); _gp.ax.copy(a).normalize();
  let best = 0, bc = 1e9; for(let i=0;i<24;i++){ const ph = i*Math.PI/12, c = _wristCost(G, ph); if(c < bc){ bc = c; best = ph; } }
  for(let s=.13; s>.005; s*=.5){ const c0 = _wristCost(G, best - s), c1 = _wristCost(G, best + s); if(c0 < bc){ bc = c0; best -= s; } else if(c1 < bc){ bc = c1; best += s; } }
  out.setFromAxisAngle(_gp.ax, best).multiply(_gp.base); clampWrist(G, out); return out;
}
// ひねりは手首ではなく前腕で受ける（人の腕は、ひじから先が回る）。手には少しだけ残す。戻り値は前腕の座標で打ち消す回転
function forearmTwist(rig, s){
  const R = rig.by, h = R['hand' + s], u = _gp.u.copy(h.position).normalize(), tw = _twistOf(h.quaternion, u);
  _gp.T.setFromAxisAngle(u, Math.sign(tw)*Math.max(0, Math.abs(tw) - .4)); _gp.Ti.copy(_gp.T).invert();
  R['foreArm' + s].quaternion.multiply(_gp.T); h.quaternion.premultiply(_gp.Ti); return _gp.Ti;
}
// 走っているときは、左手を握る（剣を持っていなくても）
const gripRunning = ()=> !ride.horse && gaitRun > .3 && swimBlend < .5 && !inv.takoOn && !inv.bowEq && !pstat.dead;
function gripRun(rig){
  const on = gripRunning(); if(on && !rig.fistL){ bladeWrists(rig); gripBuild(rig); }
  if(on) gripSet(rig, 'L', true); else if(rig.fistL && !(rig.gripL > .5 && _bl.pp >= 0)) gripSet(rig, 'L', false);
  rig.fistL = on;
}
// updatePlayerRig の最後に呼ぶ: 剣を持っている間、手首を剣の向きに合わせ、つかを指の輪の中に置く
function gripApply(rig, armed){
  const R = rig.by, sw = R.sword; if(!sw) return;
  if(!armed || inv.takoOn || pstat.dead){ if(rig.gripOn){ rig.gripOn = false; gripSet(rig, 'R', false); gripSet(rig, 'L', false); if(sw.userData.home && !inv.takoOn) sw.position.copy(sw.userData.home); if(_bl.pp < 0){ R.handR.quaternion.identity(); R.handL.quaternion.identity(); } } return; }
  bladeWrists(rig); if(!sw.userData.home) sw.userData.home = sw.position.clone(); rig.gripOn = true;
  const G = gripBuild(rig).R, q = R.handR.quaternion, a = _gp.a.copy(_gp.up).applyQuaternion(sw.quaternion); gripSet(rig, 'R', true); gripHand(q, G, a);
  if(_bl.pp >= 0){
    if(rig.gripL > 0) q.premultiply(_gp.q.setFromAxisAngle(a, -_WRING*rig.gripL));      // 両手で握る時は雑巾を絞るように内へ（切っ先から見て右手は時計回り、左手は反時計回り）
    const Ti = forearmTwist(rig, 'R'); sw.quaternion.premultiply(Ti); a.applyQuaternion(Ti); clampWrist(G, q); }
  sw.quaternion.premultiply(_gp.q.setFromUnitVectors(a, _gp.v.copy(G.t).applyQuaternion(q)));       // 手首が曲がりきらない分は、刃の向きのほうを合わせる
  sw.position.copy(G.off).applyQuaternion(q).add(R.handR.position);
  const gl = _bl.pp >= 0 ? rig.gripL || 0 : 0; if(gl > 0) gripLeft(rig, gl); gripSet(rig, 'L', gl > .5 || gripRunning());
}
// 左手首は、前腕のひねりを先に受けてから人の範囲に止め、その向きで腕を組み直す（手首が反対へ折れないように）
const _LP = [[0, 0], [.45, 0], [-.45, 0], [0, .5], [0, -.5], [.45, .5]];                // ひじを出す向きの候補（外へ・下への増減）
function _leftTry(R, G, qs, gw, dx, dy){
  const {hq, hw, q, q2} = _gp; hw.copy(qs); let o, tw = 0, err = 0;
  const solve = ()=>{ _gp.pole.copy(_gp.p).sub(_gp.d.copy(G.off).applyQuaternion(hw)); return _blArm(R, 'L', R.upperArmL.position, _gp.pole, _gp.u.set(.75 - .5*gw + dx, -.65 - .3*gw + dy, -.1), _gp.I, _blO); };
  // 前腕の座標の手の向き hq を、ひねりを前腕に移してから、手首の範囲に止める
  const fit = ()=>{ const u = _gp.a.copy(R.handL.position).normalize(), t = _twistOf(hq, u); tw = Math.sign(t)*Math.max(0, Math.abs(t) - .4); _gp.T.setFromAxisAngle(u, tw); hq.premultiply(_gp.Ti.copy(_gp.T).invert()); q2.copy(hq); clampWrist(G, hq); err = q2.angleTo(hq); };
  for(let i=0;i<4;i++){ o = solve(); const ax = _gp.a.copy(_gp.up).applyQuaternion(q.copy(o.F).invert().multiply(qs)); gripHand(hq, G, ax); hq.premultiply(q2.setFromAxisAngle(ax, _WRING*gw)); fit(); hw.slerp(q2.copy(o.F).multiply(_gp.T).multiply(hq), i ? .5 : 1); }
  for(let i=0;i<2;i++){ o = solve(); hq.copy(o.F).invert().multiply(hw); fit(); hw.copy(o.F).multiply(_gp.T).multiply(hq); }
  o = solve(); hq.copy(o.F).invert().multiply(hw); fit();
  // 柄の向きとのずれ＋止めた分が小さいほどよい
  return err + _gp.v.copy(G.t).applyQuaternion(q.copy(o.F).multiply(_gp.T).multiply(hq)).angleTo(_gp.a.copy(_gp.up).applyQuaternion(qs));
}
function gripLeft(rig, gw){
  const R = rig.by, G = rig.grip.L, {qa, qf, qs, hq} = _gp;
  qa.copy(R.upperArmR.quaternion); qf.copy(qa).multiply(R.foreArmR.quaternion); qs.copy(qf).multiply(R.sword.quaternion);
  const c = _gp.c.copy(R.sword.position).applyQuaternion(R.foreArmR.quaternion).add(R.foreArmR.position).applyQuaternion(qa).add(R.upperArmR.position);
  _gp.p.copy(_gp.up).applyQuaternion(qs).multiplyScalar(inv.kind === 'katana' ? -.11 : -.072).add(c);      // 左の手のひらを置く所
  // ひじの向きは 1 コマに 1 候補だけ調べ（軽くするため）、いちばんよい向きへなめらかに寄せる
  const k = rig.lpv || (rig.lpv = {x:0, y:0, p:9, i:0, cost:[]}), fresh = _bl.pp < k.p; k.p = _bl.pp; if(fresh){ k.x = k.y = 0; k.cost = _LP.map((_, i)=> 9 + i); }
  k.i = (k.i + 1) % _LP.length; k.cost[k.i] = _leftTry(R, G, qs, gw, _LP[k.i][0], _LP[k.i][1]);
  let best = 0; for(let i=1;i<_LP.length;i++) if(k.cost[i] < k.cost[best] - .05) best = i;
  k.x += (_LP[best][0] - k.x)*.3; k.y += (_LP[best][1] - k.y)*.3;
  _leftTry(R, G, qs, gw, k.x, k.y);
  const o = _blO; R.upperArmL.quaternion.slerp(o.u, gw); R.foreArmL.quaternion.slerp(_gp.q.copy(o.f).multiply(_gp.T), gw); R.handL.quaternion.slerp(hq, gw); clampWrist(G, R.handL.quaternion);
}
