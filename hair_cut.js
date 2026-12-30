// ---------- 剣を振った向きと反対に、髪が少しなびく。髪は体の中に入らない（patch161 が index.html に差し込む）----------
// なびき: 剣先の動きから、髪の先をずらす量を決める（ばねで少し遅れてついてくる）。ずらすのは、頭より下がる部分ほど大きい。
// 体の外: 胴の表面（高さと左右の升目ごとの一番後ろと一番前）を一度だけ測り、内側へ入った髪は外へ押し出す。腕も丸い棒としてよける。
const _hc = {x:0, y:0, z:0, vx:0, vy:0, vz:0, last:null, on:false, key:'', tip:new THREE.Vector3(), v:new THREE.Vector3(), M:new THREE.Matrix4(), M2:new THREE.Matrix4(), T:new THREE.Matrix4(), Bi:new THREE.Matrix4()};
const _HY0 = .86, _HDY = .03, _HN = 22, _HX0 = -.27, _HDX = .03, _HM = 18, _HARM = .062;        // 升目は 3cm。高さ .86m〜、左右 ±27cm。腕の太さは半径 6cm
function hairData(rig){
  if(rig.hairData) return rig.hairData;
  const body = rig.root.children.find(c=>c.isSkinnedMesh), g = body.geometry, P = g.attributes.position, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, sk = body.skeleton;
  const set = new Set(), hair = new Set();
  rig.D.mats.forEach((m, i)=>{ if(/_Hair_00_HAIR|HairBack|^PONYTAIL|^PONYBAND/.test(m.n)){ const gr = rig.D.groups[i]; for(let q=gr[0]; q<gr[0]+gr[1]; q++) hair.add(g.index.array[q]); } });
  const trunk = [sk.bones.indexOf(rig.by.torso), sk.bones.indexOf(rig.by.hips)], B = [];
  for(let i=0;i<_HN*_HM;i++) B.push(null);
  for(let i=0;i<P.count;i++){ if(hair.has(i)) continue; let k = 0; for(let j=1;j<4;j++) if(sw[i*4+j] > sw[i*4+k]) k = j;
    if(!trunk.includes(si[i*4+k])) continue; const n = Math.floor((P.getY(i) - _HY0)/_HDY), c = Math.floor((P.getX(i) - _HX0)/_HDX); if(n < 0 || n >= _HN || c < 0 || c >= _HM) continue;
    const e = B[n*_HM + c] || (B[n*_HM + c] = [9, -9]), z = P.getZ(i); e[0] = Math.min(e[0], z); e[1] = Math.max(e[1], z); }
  // となりの升目もまとめて（すき間と、面のふくらみの分）。服の厚みの分だけ余らせる
  const prof = B.map((_, i)=>{ const n = Math.floor(i/_HM), c = i % _HM; let z0 = 9, z1 = -9;
    for(let dn=-1;dn<=1;dn++) for(let dc=-1;dc<=1;dc++){ const e = n + dn >= 0 && n + dn < _HN && c + dc >= 0 && c + dc < _HM && B[(n + dn)*_HM + c + dc]; if(e){ z0 = Math.min(z0, e[0]); z1 = Math.max(z1, e[1]); } }
    return z1 < z0 ? null : [z0 - .018, z1 + .018]; });
  // 高さごとの胴の前後の中ほど（これより前に生えた髪だけが「前に垂らした髪」）
  const mid = []; for(let n=0;n<_HN;n++){ let z0 = 9, z1 = -9; for(const e of B.slice(n*_HM, (n + 1)*_HM)) if(e){ z0 = Math.min(z0, e[0]); z1 = Math.max(z1, e[1]); } mid[n] = z1 < z0 ? 0 : (z0 + z1)/2; }
  return rig.hairData = {body, list:[...hair], prof, mid};
}
function hairCut(rig, dt){
  if(!rig.by.head || !rig.by.sword || dt <= 0) return;
  const d = Math.min(dt, .05); let tx = 0, ty = 0, tz = 0;
  rig.root.updateMatrixWorld(true);
  if(_bl.pp >= 0 && inv.equipped){
    _hc.tip.set(0, .7, 0).applyMatrix4(rig.by.sword.matrixWorld).sub(player.pos);
    if(_hc.last){ const v = _hc.v.copy(_hc.tip).sub(_hc.last).multiplyScalar(-.02/d); if(v.length() > .12) v.setLength(.12); tx = v.x; ty = v.y*.6; tz = v.z; }   // 剣先が進む向きの反対へ
    (_hc.last || (_hc.last = new THREE.Vector3())).copy(_hc.tip);
  } else _hc.last = null;
  _hc.vx += ((tx - _hc.x)*70 - _hc.vx*9)*d; _hc.vy += ((ty - _hc.y)*70 - _hc.vy*9)*d; _hc.vz += ((tz - _hc.z)*70 - _hc.vz*9)*d; _hc.x += _hc.vx*d; _hc.y += _hc.vy*d; _hc.z += _hc.vz*d;
  const live = Math.abs(_hc.x) + Math.abs(_hc.y) + Math.abs(_hc.z) > .002;
  const D = hairData(rig), body = D.body, sk = body.skeleton, B = body.bindMatrix, Bi = _hc.Bi.copy(B).invert();   // bindMatrixInverse は歩くと変わる（逆行列ではなくなる）ので使わない
  const skinOf = (bone, out)=> out.multiplyMatrices(bone.matrixWorld, sk.boneInverses[sk.bones.indexOf(bone)]);
  // 骨ごとの「初めの姿勢の胴から見た」動き
  const Ti = skinOf(rig.by.torso, _hc.T).invert(), rel = {}, head = sk.bones.indexOf(rig.by.head), torso = sk.bones.indexOf(rig.by.torso);
  let key = rig.hairId || 'std';
  for(const b of [rig.by.head, rig.by.tail]){ if(!b) continue; const M = new THREE.Matrix4().copy(Bi).multiply(Ti).multiply(skinOf(b, _hc.M)).multiply(B);
    rel[sk.bones.indexOf(b)] = {e:M.elements, i:M.clone().invert().elements}; for(const x of M.elements) key += ',' + Math.round(x*400); }
  const arms = [];                                                       // 上腕と前腕（胴から見た位置）
  for(const [u, f] of [['upperArmR','foreArmR'], ['upperArmL','foreArmL']]){ const A0 = rig.by[u], A1 = rig.by[f]; if(!A0 || !A1) continue;
    _hc.M.copy(Bi).multiply(Ti);
    const s0 = new THREE.Vector3().setFromMatrixPosition(A0.matrixWorld).applyMatrix4(_hc.M), e0 = new THREE.Vector3().setFromMatrixPosition(A1.matrixWorld).applyMatrix4(_hc.M), h = e0.clone().sub(s0);
    arms.push([s0, e0], [e0, e0.clone().add(h)]);                           // 前腕の先は、上腕と同じ向きに伸ばして見積もる
    key += ',' + Math.round(e0.x*100) + ',' + Math.round(e0.y*100) + ',' + Math.round(e0.z*100); }
  if(!live && !_hc.on && key === _hc.key) return; _hc.on = live; _hc.key = key;                 // 頭も胴も動かず、なびきもなければ何もしない
  // なびきの向き（世界）を、髪の頂点の座標に直す
  const o = _hc.v.set(_hc.x, _hc.y, _hc.z), len = o.length();
  if(!live) o.set(0, 0, 0); else o.applyMatrix4(_hc.M2.extractRotation(skinOf(rig.by.head, _hc.M).multiply(B)).transpose()).setLength(len);
  const prof = D.prof;
  for(const m of rig.root.children){
    const isBody = m === body; if(!m.isSkinnedMesh || !m.visible || (!isBody && m.name !== 'hair')) continue;      // 髪だけ。服・靴下・まぶたは動かさない
    if(isBody && rig.hairId && rig.hairId !== 'std') continue;          // ほかの髪型では、元の髪は描かれない
    const g = m.geometry, a = g.attributes.position, A = a.array, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array;
    const braid = !!m.userData.base;                                          // 三つ編みは swayHair が毎コマ作り直すので、その上に足す
    if(!braid && g.userData.hairKey !== (rig.hairId || 'std')){ g.userData.hairKey = rig.hairId || 'std'; g.userData.hairBase = A.slice(); }      // 髪型を変えたら取り直す
    const base = braid ? m.userData.base : g.userData.hairBase, src = braid ? A : base, n = isBody ? D.list.length : a.count;
    for(let j=0;j<n;j++){ const i = isBody ? D.list[j] : j, y0 = base[i*3+1], k = (1.52 - y0)/.42;
      if(k <= 0) continue;
      const w = k >= 1 ? 1 : k*(2 - k); let x = src[i*3] + o.x*w, y = src[i*3+1] + o.y*w, z = src[i*3+2] + o.z*w;
      let bi = 0; for(let c=1;c<4;c++) if(sw[i*4+c] > sw[i*4+bi]) bi = c; const bone = si[i*4+bi], R = bone === torso ? null : rel[bone];
      // 胴から見た位置
      let qx = x, qy = y, qz = z; if(R){ const e = R.e; qx = e[0]*x + e[4]*y + e[8]*z + e[12]; qy = e[1]*x + e[5]*y + e[9]*z + e[13]; qz = e[2]*x + e[6]*y + e[10]*z + e[14]; }
      const c = Math.floor((qx - _HX0)/_HDX), n = Math.floor((qy - _HY0)/_HDY), s = c >= 0 && c < _HM && n >= 0 && n < _HN ? prof[n*_HM + c] : null;
      const n0 = Math.max(0, Math.min(_HN - 1, Math.floor((y0 - _HY0)/_HDY)));
      const back = base[i*3+2] > D.mid[n0] + .03 ? 1 : -1; let moved = false;                  // 後ろの髪は後ろへ、前に垂らした髪は前へ
      // 押し出すのは体の表面まで。初めから体に沿っている髪は、初めの位置より外へは動かさない（首元がはみ出ないように）
      if(s && (back < 0 || qy < 1.36)){ const zr = base[i*3+2], edge = back < 0 ? Math.max(s[0], zr) : Math.min(s[1], zr); if(back < 0 ? qz > edge : qz < edge){ qz = edge; moved = true; } }
      for(const [p0, p1] of arms){ const ex = p1.x - p0.x, ey = p1.y - p0.y, t = Math.max(0, Math.min(1, ((qx - p0.x)*ex + (qy - p0.y)*ey)/(ex*ex + ey*ey || 1))), dx = qx - p0.x - ex*t, dy = qy - p0.y - ey*t, r2 = _HARM*_HARM - dx*dx - dy*dy;
        if(r2 <= 0) continue; const az = p0.z + (p1.z - p0.z)*t, edge = az + back*Math.sqrt(r2);
        if(back < 0 ? qz > edge && qz < az + _HARM : qz < edge && qz > az - _HARM){ qz = edge; moved = true; } }
      if(moved){ if(R){ const e = R.i; x = e[0]*qx + e[4]*qy + e[8]*qz + e[12]; y = e[1]*qx + e[5]*qy + e[9]*qz + e[13]; z = e[2]*qx + e[6]*qy + e[10]*qz + e[14]; } else z = qz; }
      A[i*3] = x; A[i*3+1] = y; A[i*3+2] = z; }
    a.needsUpdate = true;
  }
}
