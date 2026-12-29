// ---------- 乗っているときの姿勢（patch156 が index.html に差し込む）----------
//  腰を、乗り物の体（傾き・上下動つき）の上に固定し、もも・すねを左右に開いてまたがる。
//  乗れる生き物を足すときは、ここに1行足す（生き物の記録に ridePose を持たせてもよい）。
//  at: 腰をおろす所（乗り物の体の座標）  up: そこから腰の関節までの高さ(m)
//  fem: 女性の体は足が細いので、その分だけ下げる(m)
//  th・sh: もも・すねの向き [前(-)後(+)の角度, 外への開き]、ft: 足先の角度。どれも体に対する角度なので、ひざの曲がりは差になる
//  lean: 上体の前傾  ua・fa: 腕  ax: 腕の開き
const RIDE_POSE = {
  horse:  {at:[0, 1.5, .06], fem:.006,   up:.135, th:[-.78, .78], sh:[.1, .02],  ft:-.05, lean:.05, ua:-.62, fa:-.62, ax:.08},       // またがって、あぶみに足を置く
  dolphin:{at:[0, .27, .43], fem:.022,   up:.155, th:[-.95, .68],  sh:[1.05, .04], ft:1.7, lean:.24, ua:-.72, fa:-.35, ax:.1},        // 背びれの前にまたがり、ひざではさむ
  ray:    {at:[0, .262, -.15], fem:.021, up:.265, th:[-1.24, .16], sh:[1.52, .02], ft:2.8, lean:.02, ua:-.5, fa:-.75, ax:-.05}};    // 背中のまん中で正座
const _rq = {q:new THREE.Quaternion(), q2:new THREE.Quaternion(), q3:new THREE.Quaternion(), v:new THREE.Vector3(), h:new THREE.Vector3(), e:new THREE.Euler()};
function ridePose(h){ return h.ridePose || RIDE_POSE[h.dolphin ? 'dolphin' : h.ray ? 'ray' : 'horse']; }
// 足首の骨: もとのモデルは、すねから足先までが1つの骨。初めて乗るときに足首を足す（曲げなければ、見た目は変わらない）
function rideFeet(rig){
  if(rig.by.footR) return; const mesh = rig.root.children.find(c=>c.isSkinnedMesh), sk = mesh.skeleton, g = mesh.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, si = SI.array, sw = SW.array, AY = .085;
  for(const s of ['R', 'L']){
    const sh = rig.by['shin' + s], old = sk.bones.indexOf(sh), idx = sk.bones.length, f = new THREE.Bone(), inv = sk.boneInverses[old], a = new THREE.Vector3().setFromMatrixPosition(inv.clone().invert());
    f.name = 'foot' + s; f.position.set(0, AY - a.y, -.015); sh.add(f); rig.by['foot' + s] = f; sk.bones.push(f); sk.boneInverses.push(new THREE.Matrix4().makeTranslation(-f.position.x, -f.position.y, -f.position.z).multiply(inv));
    for(let v=0;v<P.count;v++){ const y = P.getY(v); if(y > AY + .03) continue; const u = Math.min(1, (AY + .03 - y)/.05);
      for(let k=0;k<4;k++){ if(si[v*4+k] !== old || sw[v*4+k] <= 0) continue;
        let e = -1; if(u < 1) for(let m=0;m<4;m++) if(m !== k && !(sw[v*4+m] > 0)) e = m;
        if(e >= 0){ si[v*4+e] = idx; sw[v*4+e] = sw[v*4+k]*u; sw[v*4+k] *= 1 - u; } else if(u > .5) si[v*4+k] = idx; break; } }
  }
  SI.needsUpdate = SW.needsUpdate = true; if(sk.boneTexture){ sk.boneTexture.dispose(); sk.boneTexture = null; } sk.boneMatrices = new Float32Array(sk.bones.length*16);
  rig.root.updateMatrixWorld(true); sk.update();
}
function rideSeat(rig, busy){                                              // updatePlayerRig の最後に呼ぶ（busy: 剣や弓で腕を使っている）
  const h = ride.horse, R = rig.by, root = rig.root;
  if(!h){ for(const s of ['R', 'L']){ R['thigh' + s].rotation.y = R['shin' + s].rotation.y = R['shin' + s].rotation.z = 0; if(R['foot' + s]) R['foot' + s].rotation.set(0, 0, 0); } return; }
  rideFeet(rig);
  const W = ridePose(h), b = Math.min(1, seatBlend*1.02), body = h.P && h.P.body || h.g, k = R.hips.position.y/1.0127;
  body.updateWorldMatrix(true, false);
  R.hips.rotation.set(0, 0, 0); R.torso.rotation.x += (W.lean - .06)*b;
  for(const s of ['R', 'L']){                                              // すね・足先は、上の骨の向きに関係なく、狙った向きへ
    const sg = s === 'R' ? -1 : 1, q = _rq.q, q2 = _rq.q2, q3 = _rq.q3;
    q.setFromEuler(_rq.e.set(W.th[0], 0, sg*W.th[1])); q2.setFromEuler(_rq.e.set(W.sh[0], 0, sg*W.sh[1])); q3.setFromEuler(_rq.e.set(W.ft, 0, 0));
    R['thigh' + s].quaternion.slerp(q, b); R['foot' + s].quaternion.copy(q2).invert().multiply(q3); R['shin' + s].quaternion.slerp(q.invert().multiply(q2), b);
    if(!busy){ R['upperArm' + s].rotation.set(W.ua, 0, sg*W.ax); R['foreArm' + s].rotation.x = W.fa; }
  }
  body.matrixWorld.decompose(_rq.v, _rq.q, _rq.h); root.quaternion.slerp(_rq.q, b);
  body.localToWorld(_rq.v.set(W.at[0], W.at[1], W.at[2]));
  _rq.h.copy(R.hips.position); _rq.h.y -= W.up*k - (rig.D.nb ? W.fem || 0 : 0); root.position.lerp(_rq.v.sub(_rq.h.applyQuaternion(root.quaternion)), b);
}
// 鞍: 馬の背の丸みに沿わせた毛布と革。前後が高く、まん中に腰がおさまる
function buildSaddle(body){
  const g = new THREE.Group(); g.visible = false; body.add(g);
  const top = z=>{ const T = [[-.4,1.515],[-.3,1.49],[-.2,1.46],[-.1,1.444],[0,1.45],[.1,1.467],[.2,1.495],[.3,1.523],[.4,1.555]]; for(let i=1;i<T.length;i++) if(z <= T[i][0]){ const a = T[i-1], b = T[i], u = (z - a[0])/(b[0] - a[0]); return a[1] + (b[1] - a[1])*u; } return 1.555; };
  const SEC = [[0,0],[.08,-.012],[.15,-.05],[.21,-.1],[.26,-.2],[.283,-.3],[.28,-.4],[.262,-.47]];         // 背のまん中から、横腹へ下りる線
  const mat = (color, shininess)=> new THREE.MeshPhongMaterial({color, shininess, side:THREE.DoubleSide});
  const shell = (z0, z1, deep, off, m, lift)=>{                             // 背にかぶせる布・革（off: 体からの浮き）
    const pos = [], idx = [], NZ = 12, NS = 28;
    for(let i=0;i<=NZ;i++){ const w = i/NZ, z = z0 + (z1 - z0)*w;
      for(let j=0;j<=NS;j++){ const s = j/NS*2 - 1, d = Math.abs(s)*deep*(SEC.length - 1), n = Math.min(SEC.length - 2, Math.floor(d)), u = d - n, a = SEC[n], b = SEC[n+1];
        let x = a[0] + (b[0] - a[0])*u, y = a[1] + (b[1] - a[1])*u, nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny); if(n === 0 && u < .5){ nx *= u*2; }
        x += nx/l*off; y += ny/l*off; if(lift) y += lift(w)*Math.max(0, 1 - Math.abs(s)*deep*3.2);
        pos.push(Math.sign(s)*x, top(z) + y, z); } }
    for(let i=0;i<NZ;i++) for(let j=0;j<NS;j++){ const p = i*(NS + 1) + j, q = p + NS + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setIndex(idx); G.computeVertexNormals(); const o = new THREE.Mesh(G, m); g.add(o); return o;
  };
  const red = mat(0x9c2a2a, 12), trim = mat(0xe9dcb0, 12), lea = mat(0x7a4722, 35), dk = mat(0x5a3218, 30), gold = mat(0xc9a23a, 90);
  shell(-.3, .34, .8, .012, trim); shell(-.28, .32, .77, .017, red);
  shell(-.1, .26, .9, .026, lea); shell(-.17, .27, .42, .036, dk, w=> .075*Math.pow(Math.abs(w*2 - .95), 2.6));      // 座る所
  const hn = new THREE.Mesh(new THREE.CylinderGeometry(.013, .02, .07, 8), lea); hn.position.set(0, top(.27) + .125, .27); g.add(hn);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(.028, 10, 8), gold); hd.scale.set(1.3, .5, 1.3); hd.position.set(0, top(.27) + .165, .27); g.add(hd);
  for(const s of [-1, 1]){                                                 // あぶみ
    const bar = (w, hh, d, x, y, z, m)=>{ const o = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), m); o.position.set(s*x, y, z); g.add(o); return o; };
    bar(.012, .42, .035, .335, 1.13, .2, dk).rotation.z = s*.06; bar(.13, .014, .06, .35, .838, .2, gold); for(const q of [-.06, .06]) bar(.012, .1, .03, .35 + q, .885, .2, gold); bar(.13, .012, .03, .35, .935, .2, gold);
    bar(.014, .035, .05, .322, 1.34, .2, gold);
  }
  return g;
}
