// ---------- 刀は、ふだんも両手で持つ（patch163 が index.html に差し込む）----------
// 体の正面（へその前）に右手を置き、切っ先を前上へ向けた中段の構え。左手は grip_life.js の両手持ちで、つかの下を握る。
// 馬などに乗っているとき（手綱を持つ）と、泳いでいるときは片手のまま。
const _kr = {hand:new THREE.Vector3(), d:new THREE.Vector3(), e:new THREE.Vector3(), X:new THREE.Vector3(), Z:new THREE.Vector3(), y:new THREE.Vector3(), S:new THREE.Vector3(), W:new THREE.Vector3(), a:new THREE.Vector3(), pole:new THREE.Vector3(),
  qs:new THREE.Quaternion(), hw:new THREE.Quaternion(), hq:new THREE.Quaternion(), rx:new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -2.25), o:{u:new THREE.Quaternion(), f:new THREE.Quaternion()}};
const _KRB = ['upperArmR', 'foreArmR', 'handR', 'upperArmL', 'foreArmL', 'handL'];
function katRestore(rig){                                                  // 前のコマの構えを消して、ふだんの腕の動きの続きから計算させる
  if(!rig.katSave) return; const R = rig.by; for(const n of _KRB) R[n].rotation.copy(rig.katSave[n]); R.sword.rotation.set(0, 0, 0); if(!inv.takoOn && R.sword.userData.home) R.sword.position.copy(R.sword.userData.home); rig.katSave = null;
}
function katReady(rig){
  rig.katOn = false;
  if(!inv.equipped || inv.kind !== 'katana' || inv.takoOn || ride.horse || swimBlend > .3 || pstat.dead) return;
  bladeWrists(rig); gripBuild(rig);
  const R = rig.by, sw = R.sword, v = _kr; if(!sw.userData.home) sw.userData.home = sw.position.clone();
  const save = rig.katSave = {}; for(const n of _KRB) save[n] = R[n].rotation.clone();
  const k = R.upperArmR.position.y/.34337, Q = R.torso.quaternion, G = rig.grip.R;
  v.hand.set(-.02, .11 + .008*Math.sin(gaitPh*2)*gaitAmp, .27).multiplyScalar(k).add(R.torso.position);
  v.d.set(0, .5, .866); v.e.set(0, -.866, .5); _blBasis(v.qs, v.d, v.e, v.X, v.Z);
  v.S.copy(R.upperArmR.position).applyQuaternion(Q).add(R.torso.position);
  v.hq.setFromUnitVectors(G.t, _BLADE0); v.hw.copy(v.qs).multiply(v.rx).multiply(v.hq);
  let o; for(let i=0;i<4;i++){ o = _blArm(R, 'R', v.S, v.W.copy(G.off).applyQuaternion(v.hw).negate().add(v.hand), v.pole.set(-.45, -.85, -.1), Q, v.o); gripHand(v.hq, G, v.a.set(0, 1, 0).applyQuaternion(v.hw.copy(o.F).invert().multiply(v.qs))); v.hw.copy(o.F).multiply(v.hq); }
  R.upperArmR.quaternion.copy(o.u); R.foreArmR.quaternion.copy(o.f); R.handR.quaternion.copy(v.hq);
  sw.quaternion.copy(o.F).invert().multiply(v.qs);
  R.swordMesh.rotation.y = R.katMesh.rotation.y = swordRoll = Math.PI/2;
  rig.katOn = true; rig.gripL = 1; rig.gripOn = true; gripApply(rig, true);    // 右手の絞り・刀の位置・左手
}
