// ---------- 剣と刀の振り（patch157 が index.html に差し込む）----------
//  力は 足 → 腰 → 胸 → 腕 → 手首 の順に伝わる。手の位置と刃の向きを先に決め、腕はそこへ届くように曲げる（2本の骨の逆運動学）。
//  手首は、前腕と刃の向きの差で返る。首は体がひねれても相手を見つづけ、切る方へ少し流れる。
//  座標は腰の上（正面が +z、上が +y、本人の左が +x）、単位は m。
//  hand: [時刻, 手x,y,z, 刃の向きx,y,z, 刃先の側x,y,z]   body: [時刻, 腰のひねり, 胸のひねり, 前傾, 横の傾き, 腰の落とし, 踏みこみ, 首の向き, あご, 首のかしげ]
//  left: [時刻, 左手x,y,z]（片手で持つとき。刀はつかの下を握る）
const CUTS = {
  kesa:{                                                                  // ふだんの切り: 右斜め上に振りかぶり、左斜め下へ（縦から右に 30 度）
    hand:[[0,-0.17,0.16,0.34,-0.41,0.709,0.574,0.287,-0.497,0.819],[0.16,-0.17,0.48,0.24,-0.492,0.853,-0.174,-0.087,0.15,0.985],[0.3,-0.18,0.72,0.08,-0.321,0.557,-0.766,-0.383,0.663,0.643],[0.4,-0.18,0.73,0.08,-0.265,0.459,-0.848,-0.424,0.734,0.53],[0.44,-0.13,0.52,0.34,-0.483,0.837,0.259,0.129,-0.224,0.966],[0.48,0.02,0.14,0.42,-0.0,0.0,1.0,0.5,-0.866,0.0],[0.53,0.19,-0.14,0.16,0.354,-0.612,0.707,0.354,-0.612,-0.707],[0.68,0.2,-0.16,0.13,0.383,-0.663,0.643,0.321,-0.557,-0.766],[1,0.2,-0.16,0.13,0.383,-0.663,0.643,0.321,-0.557,-0.766]],
    body:[[0,0,0,0.05,0,0.03,0.15,0,0,0],[0.2,-0.28,-0.2,-0.08,-0.05,0.05,0.6,0.05,0.06,0.05],[0.4,-0.28,-0.3,-0.14,-0.06,0.05,0.6,0.05,0.12,0.06],[0.47,0.12,-0.02,0.16,0.01,0.17,1.1,0,0.18,0],[0.53,0.36,0.1,0.4,0.09,0.23,1.2,0.1,0.12,-0.1],[0.68,0.32,0.1,0.36,0.07,0.2,1.15,0.08,0.08,-0.08],[1,0.1,0.05,0.08,0,0.05,0.4,0,0,0]],
    left:[[0,.2,.08,.2],[.6,.2,0,.1],[1,.26,-.02,.06]]},
  gyaku:{                                                                  // 2: 左上に振りかぶり、右腰へ斜めに切り下ろす
    hand:[[0,.07,.16,.34,-.1,.82,.55,0,-.55,.83],[.14,.06,.4,.28,.05,1,-.05,-.05,.05,1],[.28,.03,.58,.08,.25,.55,-.8,-.1,.83,.55],[.35,.02,.57,.1,.25,.5,-.83,-.1,.85,.5],[.41,-.02,.42,.4,.05,.7,.7,-.3,-.65,.7],[.47,-.1,.14,.45,-.3,0,.95,-.5,-.85,-.15],[.53,-.2,-.04,.36,-.65,-.6,.45,-.3,-.3,-.9],[.68,-.22,-.07,.32,-.7,-.68,.2,-.15,-.1,-.98],[1,-.22,-.07,.32,-.7,-.68,.2,-.15,-.1,-.98]],
    body:[[0,0,0,0.05,0,0.03,0.15,0,0,0],[0.2,0.32,0.24,-0.08,0.05,0.05,0.6,-0.05,0.06,-0.05],[0.35,0.3,0.34,-0.12,0.06,0.05,0.6,-0.05,0.12,-0.06],[0.43,-0.18,0.05,0.14,-0.01,0.149,1.1,0,0.18,0],[0.51,-0.34,-0.3,0.36,-0.08,0.218,1.15,-0.1,0.12,0.1],[0.68,-0.3,-0.3,0.32,-0.07,0.196,1.1,-0.08,0.08,0.08],[1,-0.1,-0.1,0.08,0,0.05,0.4,0,0,0]],
    left:[[0,.2,.08,.2],[.6,.22,.02,.08],[1,.26,-.02,.06]]},
  shomen:{                                                                  // 3: 頭の上に振りかぶり、まっすぐ切り下ろす
    hand:[[0,-.2,.3,.25,-.3,.9,.1,0,0,1],[.15,-.08,.52,.24,-.05,.98,-.15,0,.15,1],[.29,-.05,.63,.06,-.05,.45,-.89,0,.89,.45],[.36,-.05,.62,.08,-.03,.5,-.87,0,.87,.5],[.42,-.03,.42,.44,0,.75,.66,0,-.66,.75],[.47,-.02,.18,.48,0,.1,1,0,-1,.1],[.53,-.02,-.02,.4,.02,-.55,.83,0,-.83,-.55],[.68,-.02,-.05,.38,.02,-.55,.83,0,-.83,-.55],[1,-.02,-.05,.38,.02,-.55,.83,0,-.83,-.55]],
    body:[[0,0,0,0.02,0,0.04,0.4,0,0,0],[0.2,-0.1,-0.08,-0.16,0,0.05,0.6,0,0.1,0],[0.36,-0.08,-0.08,-0.2,0,0.05,0.6,0,0.14,0],[0.44,0.04,0,0.2,0,0.172,1.1,0,0.18,0],[0.52,0.06,0.02,0.42,0,0.241,1.2,0,0.12,0],[0.68,0.06,0.02,0.36,0,0.207,1.15,0,0.08,0],[1,0,0,0.08,0,0.05,0.4,0,0,0]],
    left:[[0,.2,.08,.2],[.6,.22,.02,.08],[1,.26,-.02,.06]]},
  sweep:{                                                                 // 必殺技（剣）: 腰を落として、右から左へ大きく薙ぎ払う
    hand:[[0,-.2,.14,.32, 0,.75,.6, .2,-.4,.7],[.15,-.36,.2,.16, -.7,.35,-.2, .4,.1,.9],[.28,-.36,.18,.0, -.55,.12,-.82, -.6,0,.6],[.36,-.36,.16,.2, -.92,.06,-.1, .1,0,1],[.43,-.16,.15,.44, -.45,0,.9, .9,0,.45],[.5,.08,.15,.45, .45,0,.9, .9,0,-.45],[.58,.24,.17,.33, .98,.04,.12, .1,0,-1],[.72,.27,.19,.24, .86,.12,-.4, -.4,0,-.9],[1,.27,.19,.24, .86,.12,-.4, -.4,0,-.9]],
    body:[[0,0,0,.06,0,.05,.3,0,0,0],[.27,-.62,-.55,.12,-.05,.19,.6,.1,.12,.08],[.38,-.05,-.5,.18,0,.22,.85,.05,.16,0],[.5,.52,.22,.2,.05,.23,1,.05,.14,-.08],[.7,.56,.5,.16,.07,.2,1,.12,.08,-.12],[1,.1,.1,.08,0,.06,.4,0,0,0]],
    left:[[0,.2,.08,.2],[.27,.12,.2,.36],[.45,.28,.12,.08],[.6,.34,.12,-.12],[1,.26,-.02,.06]]},
  iai:{                                                                   // 必殺技（刀）: 左腰から抜き打ち、右へ横一文字
    hand:[[0,-.04,.08,.32, 0,.8,.6, 0,-.6,.8],[.16,.12,.02,.22, .3,.2,-.9, .6,.1,.4],[.27,.13,.0,.17, .28,-.14,-.95, .9,0,.28],[.34,.08,.06,.34, .92,-.02,.2, -.2,0,1],[.4,-.06,.14,.47, .35,.03,.94, -.94,0,.35],[.47,-.26,.2,.38, -.7,.08,.7, -.7,0,-.7],[.55,-.4,.22,.18, -.98,.12,-.12, .1,0,-1],[.72,-.4,.22,.14, -.93,.16,-.3, .3,0,-.95],[1,-.4,.22,.14, -.93,.16,-.3, .3,0,-.95]],
    body:[[0,0,0,.05,0,.04,.2,0,0,0],[.26,.5,.42,.26,.07,.17,.5,-.05,.16,-.08],[.37,-.08,.32,.22,.02,.18,.95,0,.18,0],[.48,-.46,-.2,.12,-.05,.17,1.1,-.08,.1,.1],[.72,-.44,-.36,.1,-.06,.15,1.1,-.1,.05,.12],[1,-.1,-.1,.06,0,.05,.4,0,0,0]],
    left:[[0,.2,.02,.16],[.26,.2,-.06,.13],[.45,.24,-.06,.0],[1,.24,-.05,.04]]},
  ride1:{                                                                 // 乗っているとき: 乗り物の首に当てず、右わきを切り下ろす
    hand:[[0,-.2,.2,.32, 0,.85,.5, 0,-.5,.85],[.27,-.28,.52,.04, -.2,.55,-.8, 0,.8,.55],[.35,-.3,.44,.24, -.25,.86,-.4, 0,.4,.9],[.42,-.34,.28,.38, -.35,.3,.88, 0,-.9,.3],[.49,-.38,.1,.26, -.5,-.45,.73, 0,-.8,-.55],[.58,-.38,.02,.08, -.6,-.72,-.1, 0,-.1,-1],[.72,-.38,.02,.05, -.6,-.72,-.2, 0,0,-1],[1,-.38,.02,.05, -.6,-.72,-.2, 0,0,-1]],
    body:[[0,0,0,.05,0,0,0,0,0,0],[.27,0,-.5,-.06,.02,0,0,.05,.06,.06],[.42,0,-.05,.2,-.12,0,0,0,.14,0],[.56,0,-.28,.26,-.2,0,0,-.1,.12,.12],[.72,0,-.26,.22,-.16,0,0,-.08,.08,.1],[1,0,0,.05,0,0,0,0,0,0]],
    left:[[0,.14,.06,.3],[1,.14,.06,.3]]},
  ride2:{                                                                 // 乗っているとき: 胸の高さで右から左へ
    hand:[[0,-.3,.24,.2, -.4,.6,.2, 0,-.2,.9],[.27,-.36,.34,.02, -.6,.3,-.74, -.4,.1,.8],[.36,-.34,.34,.24, -.9,.3,.1, .1,0,1],[.43,-.14,.34,.43, -.4,.25,.88, .9,.1,.4],[.5,.06,.34,.42, .45,.25,.85, .9,.1,-.45],[.6,.2,.36,.28, .93,.3,.1, .1,0,-1],[.72,.22,.37,.24, .9,.35,-.15, -.1,0,-1],[1,.22,.37,.24, .9,.35,-.15, -.1,0,-1]],
    body:[[0,0,0,.05,0,0,0,0,0,0],[.27,0,-.72,.04,-.05,0,0,.1,.08,.08],[.43,0,0,.12,0,0,0,0,.14,0],[.58,0,.6,.12,.08,0,0,.1,.08,-.12],[.72,0,.58,.1,.07,0,0,.08,.06,-.1],[1,0,0,.05,0,0,0,0,0,0]],
    left:[[0,.14,.06,.3],[1,.16,.05,.26]]}};
// 点と点の間を、行きすぎのないなめらかな曲線でつなぐ（単調な3次補間）
function _cutAt(K, p, out){
  const n = K.length, w = K[0].length; let i = 0; while(i < n - 2 && p > K[i+1][0]) i++;
  const A = K[i], B = K[i+1], h = B[0] - A[0], u = Math.max(0, Math.min(1, (p - A[0])/h)), P = i > 0 ? K[i-1] : null, N = i < n - 2 ? K[i+2] : null;
  const u2 = u*u, u3 = u2*u, slope = (a, b, ha, hb)=> a*b <= 0 ? 0 : (ha + hb)*3/((2*hb + ha)/a + (hb + 2*ha)/b);
  for(let c=1;c<w;c++){ const d = (B[c] - A[c])/h, m0 = P ? slope((A[c] - P[c])/(A[0] - P[0]), d, A[0] - P[0], h) : 0, m1 = N ? slope(d, (N[c] - B[c])/(N[0] - B[0]), h, N[0] - B[0]) : 0;
    out[c-1] = A[c]*(2*u3 - 3*u2 + 1) + m0*h*(u3 - 2*u2 + u) + B[c]*(3*u2 - 2*u3) + m1*h*(u3 - u2); }
  return out;
}
const _bl = {name:null, combo:0, last:-9, pp:-1, on:false, save:null, snap:null, H:[], B:[], L:[], v:Array.from({length:14}, ()=> new THREE.Vector3()), q:Array.from({length:12}, ()=> new THREE.Quaternion()), m:new THREE.Matrix4(), e:new THREE.Euler()};
const _BLB = ['hips', 'torso', 'head', 'upperArmR', 'foreArmR', 'upperArmL', 'foreArmL', 'thighR', 'thighL', 'shinR', 'shinL', 'handR', 'handL', 'footR', 'footL'];
// どの振りにするか。続けて切ると 袈裟 → 切り返し → 真っ向 とつながる
function bladePick(){
  const p = inv.equipped && !inv.takoOn ? swingPhase() : -1, now = performance.now()/1000;
  if(p < 0 || p > 1){ _bl.pp = -1; return -1; }
  if(_bl.pp < 0 || p < _bl.pp - .02){
    _bl.combo = now - _bl.last < 1.1 ? _bl.combo + 1 : 0; _bl.fresh = true;
    _bl.name = window.__cut || (swingKind === 1 ? (ride.horse ? 'ride2' : inv.kind === 'katana' ? 'iai' : 'sweep') : ride.horse ? 'ride1' : 'kesa'); }
  _bl.pp = p; _bl.last = now; return p;
}
// 手首の骨: もとのモデルは、ひじから指先までが1つの骨。初めて剣を振るときに手首を足す
function bladeWrists(rig){
  if(rig.by.handR) return; try{ limbEnd(rig, 'foreArmR'); limbEnd(rig, 'foreArmL'); _fillInit(rig); }catch(e){}                  // 骨の番号で手の形を測る処理は、先に済ませておく
  const mesh = rig.root.children.find(c=>c.isSkinnedMesh), sk = mesh.skeleton, g = mesh.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, si = SI.array, sw = SW.array, L = .307;
  for(const s of ['R', 'L']){
    const fa = rig.by['foreArm' + s], old = sk.bones.indexOf(fa), idx = sk.bones.length, h = new THREE.Bone(), inv0 = sk.boneInverses[old], ax = new THREE.Vector3(s === 'R' ? -.065 : .065, -.3, .012).normalize(), v = new THREE.Vector3();
    h.name = 'hand' + s; h.position.copy(ax).multiplyScalar(L*.72); fa.add(h); rig.by['hand' + s] = h; sk.bones.push(h); sk.boneInverses.push(new THREE.Matrix4().makeTranslation(-h.position.x, -h.position.y, -h.position.z).multiply(inv0));
    for(let i=0;i<P.count;i++) for(let k=0;k<4;k++){ if(si[i*4+k] !== old || sw[i*4+k] <= 0) continue;
      const u = Math.min(1, Math.max(0, (v.fromBufferAttribute(P, i).applyMatrix4(inv0).dot(ax)/L - .64)/.18)); if(u <= 0) break;
      let e = -1; if(u < 1) for(let m=0;m<4;m++) if(m !== k && !(sw[i*4+m] > 0)) e = m;
      if(e >= 0){ si[i*4+e] = idx; sw[i*4+e] = sw[i*4+k]*u; sw[i*4+k] *= 1 - u; } else if(u > .5) si[i*4+k] = idx; break; }
  }
  SI.needsUpdate = SW.needsUpdate = true; if(sk.boneTexture){ sk.boneTexture.dispose(); sk.boneTexture = null; } sk.boneMatrices = new Float32Array(sk.bones.length*16);
  rig.root.updateMatrixWorld(true); sk.update();
}
function _blBasis(q, d, e, X, Z){ X.crossVectors(d, e).normalize(); Z.crossVectors(X, d); _bl.m.makeBasis(X, d, Z); return q.setFromRotationMatrix(_bl.m); }           // y = 刃の向き、z = 刃先の側
// 腕: 肩の位置 S から手首 W へ、ひじが pole の側へ出るように曲げる。Q は胸の向き。返り値は前腕の向き（体の座標）
function _blArm(R, s, S, W, pole, Q, out){
  const v = _bl.v, up = R['foreArm' + s].position, a = up.length(), w0 = R['hand' + s].position, b = w0.length(), D = v[8].subVectors(W, S), l = Math.max(.08, Math.min((a + b)*.995, D.length())); D.normalize();
  const x = (a*a - b*b + l*l)/(2*l), h = Math.sqrt(Math.max(0, a*a - x*x)), n = v[9].copy(pole).addScaledVector(D, -pole.dot(D)).normalize();
  const U = v[10].copy(D).multiplyScalar(x).addScaledVector(n, h), F = v[11].copy(D).multiplyScalar(l).sub(U).normalize(); U.normalize();
  const hinge = v[12].crossVectors(F, U).normalize(), aim = (rest, dir, q)=>{ const r = v[13].copy(rest).normalize(), X = v[7].set(1, 0, 0).addScaledVector(r, -r.x).normalize(), Z = v[6].crossVectors(X, r); _bl.m.makeBasis(X, r, Z); const q0 = _bl.q[10].setFromRotationMatrix(_bl.m).invert(); Z.crossVectors(hinge, dir); _bl.m.makeBasis(hinge, dir, Z); return q.setFromRotationMatrix(_bl.m).multiply(q0); };
  const qu = aim(up, U, _bl.q[8]), qf = aim(w0, F, _bl.q[9]);
  out.u.copy(Q).invert().multiply(qu); out.f.copy(qu).invert().multiply(qf); out.F = qf; return out;
}
const _blO = {u:new THREE.Quaternion(), f:new THREE.Quaternion()};
function bladeRestore(rig){                                               // 前のコマの振りを消して、ふだんの動きの続きから計算させる
  if(!_bl.save || _bl.rig !== rig) return; const R = rig.by; for(const n of _BLB) if(_bl.save[n]) R[n].rotation.copy(_bl.save[n]); R.sword.rotation.set(0, 0, 0); if(!inv.takoOn && R.sword.userData.home) R.sword.position.copy(R.sword.userData.home); _bl.save = null;
}
function bladePose(rig, p, move, riding){                                 // updatePlayerRig の最後に呼ぶ
  const R = rig.by, sw = R.sword, act = p >= 0; if(!act || pstat.dead){ _bl.snap = null; _bl.lastQ = null; return; }
  bladeWrists(rig); rideFeet(rig); if(!sw.userData.home) sw.userData.home = sw.position.clone();
  _bl.rig = rig; const save = _bl.save = {}; for(const n of _BLB) save[n] = R[n].rotation.clone();
  if(_bl.fresh){ _bl.snap = _bl.lastQ; _bl.fresh = false; }
  const C = CUTS[_bl.name], H = _cutAt(C.hand, p, _bl.H), B = _cutAt(C.body, p, _bl.B), LH = _cutAt(C.left, p, _bl.L), kat = inv.kind === 'katana', two = kat && _bl.name !== 'iai' && !riding, k = R.upperArmR.position.y/.34337, v = _bl.v, q = _bl.q, E = _bl.e;
  const ss = x=>{ x = Math.max(0, Math.min(1, x)); return x*x*(3 - 2*x); }, wIn = _bl.snap ? 1 : ss(p/.14), W = wIn*(1 - ss((p - .72)/.28)), ground = riding || swimBlend > .3 ? 0 : 1 - Math.min(1, Math.max(airT, move*1.1));
  const T = {}, put = (n, x)=>{ T[n] = x.clone(); };
  // --- 腰・胸・首 ---
  const pit = R.hips.rotation.x, qh = q[0].setFromEuler(E.set(0, riding ? 0 : B[0], 0)), qt = q[1].setFromEuler(E.set(B[2], B[1] + (riding ? B[0] : 0), B[3], 'YXZ')); E.order = 'XYZ';
  T.hips = q[2].setFromEuler(E.set(pit, 0, 0)).multiply(qh).clone(); T.torso = qt.clone();
  const Q = q[3].copy(qh).multiply(qt), look = q[4].setFromEuler(E.set(-player.pitch*.5 + B[7] - pit*.8, B[6], B[8], 'YXZ')); E.order = 'XYZ';
  put('head', q[5].copy(Q).invert().multiply(look));
  // --- 右手と剣 ---
  const O = v[5].copy(R.torso.position).applyQuaternion(qh), hand = v[0].set(H[0], H[1], H[2]).multiplyScalar(k).add(O), d = v[1].set(H[3], H[4], H[5]).normalize(), e = v[2].set(H[6], H[7], H[8]);
  const qs = _blBasis(q[6], d, e, v[3], v[4]).clone(), cn = .63, sn = .777, hold = sw.userData.home, len = R.handR.position.length()/.72*.28;
  const arm = (s, palm, pole)=>{
    const S = R['upperArm' + s].position.clone().applyQuaternion(Q).add(O), ax = new THREE.Vector3(0, cn, sn).applyQuaternion(qs), Wr = palm.clone().addScaledVector(ax, -len);
    const o = _blArm(R, s, S, Wr, pole, Q, _blO); put('upperArm' + s, o.u); put('foreArm' + s, o.f);
    const rest = R['hand' + s].position.clone().normalize(), loc = ax.applyQuaternion(o.F.clone().invert()), hq = new THREE.Quaternion().setFromUnitVectors(rest, loc), an = 2*Math.acos(Math.min(1, Math.abs(hq.w)));
    if(an > 1.05) hq.slerp(new THREE.Quaternion(), 1 - 1.05/an); put('hand' + s, hq); return o;                                       // 手首が曲がるのは60度まで
  };
  const oR = arm('R', hand, v[3].set(-.75, -.65, -.1).clone());
  T.swordQ = oR.F.clone().invert().multiply(qs); T.swordP = R.handR.position.clone().add(hold.clone().sub(R.handR.position).applyQuaternion(T.handR));
  if(two) arm('L', hand.clone().addScaledVector(d, -.135), new THREE.Vector3(.75, -.65, -.1));                                          // 刀の左手は、つかの下のほう
  else { const S = R.upperArmL.position.clone().applyQuaternion(Q).add(O), o = _blArm(R, 'L', S, new THREE.Vector3(LH[0], LH[1], LH[2]).multiplyScalar(k).add(O), new THREE.Vector3(.7, -.5, -.6), Q, _blO); put('upperArmL', o.u); put('foreArmL', o.f); put('handL', new THREE.Quaternion()); }
  // --- 足: 右足を踏みこみ、後ろ足のかかとを上げる ---
  let drop = 0;
  if(ground > 0){ const l1 = R.shinR.position.length(), l2 = l1*1.274, hk = R.hips.position.y/1.0127; drop = (B[4] + .015)*hk;
    for(const s of ['R', 'L']){ const f = s === 'R', st = B[5], z = (f ? .1 + .3*st : -.08 - .3*st)*hk, th = R['thigh' + s].position.clone().applyQuaternion(qh), lift = f ? .1*Math.max(0, 1 - Math.abs(p - .33)/.09)*(st > .3 ? 1 : 0) : .05*st, y = R.hips.position.y + th.y - drop - (.085 + lift)*hk, dz = z - th.z;
      const D = Math.min((l1 + l2)*.998, Math.hypot(y, dz)), al = Math.atan2(dz, y), be = Math.acos(Math.max(-1, Math.min(1, (l1*l1 + D*D - l2*l2)/(2*l1*D)))), ga = Math.acos(Math.max(-1, Math.min(1, (l1*l1 + l2*l2 - D*D)/(2*l1*l2)))), tx = -(al + be), sx = Math.PI - ga, yaw = f ? -.06 : .35, out = f ? -.05 : .1;
      const qx = new THREE.Quaternion().setFromEuler(new THREE.Euler(tx, 0, out)); T['thigh' + s] = qh.clone().invert().multiply(qx); T['shin' + s] = new THREE.Quaternion().setFromEuler(new THREE.Euler(sx, 0, 0));
      T['foot' + s] = qx.clone().multiply(T['shin' + s]).invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(f ? 0 : .5*st, yaw, 0, 'YXZ'))); } }
  // --- ふだんの姿勢・前の振りの終わりと、なめらかにつなぐ ---
  const legs = /thigh|shin|foot/, last = {}, sn0 = _bl.snap, u = ss(p/.16), mix = (cur, t, w, s0)=>{ if(t) cur.slerp(t, w); if(s0) cur.copy(s0.clone().slerp(cur, u)); return cur.clone(); };
  for(const n of _BLB){ if(riding && (legs.test(n) || n === 'hips')) continue; const lg = legs.test(n); last[n] = mix(R[n].quaternion, T[n], lg ? W*ground : W, sn0 && sn0[n]); }
  last.swordQ = mix(sw.quaternion, T.swordQ, W, sn0 && sn0.swordQ); sw.position.lerp(T.swordP, W); R.swordMesh.rotation.y = R.katMesh.rotation.y = swordRoll = Math.PI/2;
  const dr = drop*W*ground; last.drop = sn0 ? sn0.drop + (dr - sn0.drop)*u : dr; rig.root.position.y -= last.drop; _bl.lastQ = last;
}
// 一人称: 同じ振りを、目の位置から見た動きにする
const _blF = {s:null, p:new THREE.Vector3(), q:new THREE.Quaternion(), lp:new THREE.Vector3(), lq:new THREE.Quaternion(), t:-1, n:0};
function bladeFP(o, p){
  if(p < 0 || p > 1 || inv.takoOn || !_bl.name){ _blF.n = 0; _blF.t = -1; return; }
  if(_blF.t < 0 || p < _blF.t - .02){ _blF.s = _blF.n > 0; if(_blF.s){ _blF.p.copy(_blF.lp); _blF.q.copy(_blF.lq); } } _blF.t = p; _blF.n++;
  const H = _cutAt(CUTS[_bl.name].hand, p, _bl.H), v = _bl.v, ss = x=>{ x = Math.max(0, Math.min(1, x)); return x*x*(3 - 2*x); }, W = (_blF.s ? 1 : ss(p/.14))*(1 - ss((p - .72)/.28));
  const pos = v[0].set(-H[0]*1.2 + .06, (H[1] - .5)*.9 + .08, -H[2] - .42), q = _blBasis(_bl.q[0], v[1].set(-H[3], H[4], -H[5]).normalize(), v[2].set(-H[6], H[7], -H[8]), v[3], v[4]);
  q.multiply(_bl.q[1].setFromAxisAngle(v[3].set(0, 1, 0), Math.PI/2)); o.position.lerp(pos, W); o.quaternion.slerp(q, W);
  if(_blF.s){ const u = ss(p/.16); v[5].copy(o.position); _bl.q[2].copy(o.quaternion); o.position.copy(_blF.p).lerp(v[5], u); o.quaternion.copy(_blF.q).slerp(_bl.q[2], u); }
  _blF.lp.copy(o.position); _blF.lq.copy(o.quaternion);
}
function bladeCam(){ return _bl.pp >= 0 && _bl.name && inv.equipped ? _cutAt(CUTS[_bl.name].body, _bl.pp, _bl.B)[8]*.14*Math.sin(Math.min(1, _bl.pp)*Math.PI) : 0; }            // 一人称の首のかしげ（ねらいはずれない）
// ---------- 戦いの顔つき: まゆを寄せて下げ、目を細め、口を引き結ぶ ----------
var _moodT = 0, _moodP = 0;
function moodFight(s){ _moodT = Math.max(_moodT, s); }
function moodUpdate(rig, dt){
  if(!rig.setStern) sternInstall(rig); if(!rig.setStern) return;
  _moodT = Math.max(0, _moodT - dt); _moodP -= dt;
  if(_moodP <= 0){ _moodP = .4; if(!pstat.dead) for(const c of targetsList()){ if(!(c.aggro || c.provoked || c.foe === 'player') || c.fleeT > 0) continue; const o = centerOf(c); if(Math.hypot(o.x - player.pos.x, o.z - player.pos.z) < 14){ moodFight(2.5); break; } } }
  const want = _moodT > 0 && !pstat.dead ? 1 : 0; rig._st = (rig._st || 0) + Math.max(-dt*1.6, Math.min(dt*6, want - (rig._st || 0)));
  const k = Math.round(rig._st*6)/6; if(k !== rig.stern && !rig.hurt) rig.setStern(k);
}
function sternInstall(rig){
  const mesh = rig.root.children.find(c=>c.isSkinnedMesh), D = rig.D; if(!mesh || !D || !rig.setBlink || !rig.lashV) return; const geo = mesh.geometry, pos = geo.attributes.position.array, idx = geo.index.array, br = new Set();
  D.mats.forEach((m, i)=>{ if(/FaceBrow/.test(m.n)){ const g = D.groups[i]; for(let q=g[0]; q<g[0]+g[1]; q++) br.add(idx[q]); } }); if(!br.size) return;
  const brow = [...br], home = brow.map(v=> [pos[v*3], pos[v*3+1], pos[v*3+2]]); let x0 = 9, x1 = 0; for(const h of home){ x0 = Math.min(x0, Math.abs(h[0])); x1 = Math.max(x1, Math.abs(h[0])); }
  const LV = rig.lashV; let l0 = 9, l1 = 0; for(const v of LV){ l0 = Math.min(l0, Math.abs(pos[v*3])); l1 = Math.max(l1, Math.abs(pos[v*3])); }
  const ml = rig.mouthLine, mp = ml && ml.geometry.attributes.position, m0 = mp && mp.array.slice(); let mw = .001; if(m0) for(let i=0;i<m0.length;i+=3) mw = Math.max(mw, Math.abs(m0[i]));
  let e0 = 9, e1 = -9; for(const v of rig.eyeV){ e0 = Math.min(e0, pos[v*3+1]); e1 = Math.max(e1, pos[v*3+1]); } const HL = (rig.hlMeshes || []).map(m=> [m, m.position.y, m.scale.y]);
  const blink0 = rig.setBlink, hurt0 = rig.setHurt; rig.stern = 0;
  const lash = ()=>{ if(!rig.stern) return; for(const v of LV){ const u = 1 - (Math.abs(pos[v*3]) - l0)/(l1 - l0); pos[v*3+1] -= .0034*rig.stern*u*u; } };
  const eyes = b=>{ blink0(Math.max(b, .26*rig.stern)); rig.blink = b; lash(); geo.attributes.position.needsUpdate = true; };
  rig.setBlink = b=>{ if(!rig.hurt) eyes(b); };
  rig.setStern = k=>{ rig.stern = k;
    brow.forEach((v, i)=>{ const h = home[i], u = 1 - (Math.abs(h[0]) - x0)/(x1 - x0), sg = Math.sign(h[0]); pos[v*3] = h[0] - sg*.0042*k*u; pos[v*3+1] = h[1] - k*(.0125*u - .0015*(1 - u)); pos[v*3+2] = h[2] + .0006*k; });
    if(mp){ for(let i=0;i<m0.length;i+=3){ const u = m0[i]/mw; mp.array[i+1] = m0[i+1] - .0074*k*u*u + .0012*k; mp.array[i] = m0[i]*(1 - .08*k); } mp.needsUpdate = true; }
    HL.forEach(([m, y, sy], i)=>{ m.position.y = y - (e1 - e0)*(i % 2 ? .06 : .2)*k; m.scale.y = sy*(1 - .22*k); });                       // 瞳の光も、細めた目の中におさめる
    eyes(rig.blink || 0); };
  rig.setHurt = on=>{ hurt0(on); if(!on){ const k = rig.stern; rig.setStern(0); if(k) rig.setStern(k); } };
}
