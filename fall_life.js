// ===== 人型の倒れ方（patch70 が updateVillagers の前に差し込む）=====
// 膝が抜ける → 腰が落ちる → 上体が倒れて手足が投げ出される → 小さくはずんで動かなくなる。うつ伏せ・仰向け・横向きの3通り。
// 向きの指定は [外側, 上, 前]（外側 = 左手足なら左、右手足なら右）。
const _FALL_STAND = {aL:[.12,-1,.04], fL:[.08,-1,.12], aR:[.12,-1,.04], fR:[.08,-1,.12], lL:[.04,-1,0], sL:[0,-1,0], lR:[.04,-1,0], sR:[0,-1,0], spine:0, head:[0,0,0], pitch:0, roll:0};
function _fallPlan(hit, yaw){                                              // hit = 最後の攻撃で押される向き（世界の x,z）。その向きへ倒れる
  let s = Math.random() < .5 ? 1 : -1, type, yaw1 = yaw;
  if(hit){
    const fw = hit.x*Math.sin(yaw) + hit.z*Math.cos(yaw), lf = hit.x*Math.cos(yaw) - hit.z*Math.sin(yaw);
    type = Math.abs(fw) >= .5 ? (fw > 0 ? 'front' : 'back') : 'side';          // 後ろから→うつ伏せ、前から→仰向け、横から→横向き
    if(type === 'side') s = lf > 0 ? -1 : 1;
    yaw1 = type === 'front' ? Math.atan2(hit.x, hit.z) : type === 'back' ? Math.atan2(-hit.x, -hit.z) : s > 0 ? Math.atan2(hit.z, -hit.x) : Math.atan2(-hit.z, hit.x);      // 倒れる向きを攻撃の角度にぴったり合わせる
  } else { const r = Math.random(); type = r < .36 ? 'front' : r < .66 ? 'back' : 'side'; }
  const dyaw = Math.atan2(Math.sin(yaw1 - yaw), Math.cos(yaw1 - yaw));
  const F = type === 'front' ? {aL:[.55,.75,.25], fL:[.1,1,.15], aR:[.3,-.95,-.15], fR:[.15,-1,-.1], lL:[.12,-1,.02], sL:[.05,-1,-.05], lR:[.55,-.83,.05], sR:[-.2,-.95,-.25], spine:.08, head:[-.15, s, .25*s], pitch:1.5, roll:.14*s}
    : type === 'back' ? {aL:[.95,.3,-.1], fL:[.5,.85,0], aR:[.5,-.85,-.1], fR:[-.2,-.95,.15], lL:[.2,-.75,.62], sL:[0,-.75,-.66], lR:[.22,-.98,0], sR:[.1,-1,0], spine:-.08, head:[-.1, .6*s, .35*s], pitch:-1.5, roll:.14*s}
    : {aL:[.1,-.5,.86], fL:[-.1,.2,1], aR:[.05,-.75,.66], fR:[-.3,0,.95], lL:[.02,-.65,.76], sL:[0,-.75,-.66], lR:[0,-.9,.44], sR:[0,-.7,-.7], spine:.42, head:[.35, 0, .4*s], pitch:.2, roll:1.48*s};
  for(const k of ['aL','fL','aR','fR','lL','sL','lR','sR']) F[k] = F[k].map(v=> v + (Math.random() - .5)*.22);      // 毎回すこしちがう
  const B = {aL:[.25,-1,.1], fL:[.15,-.9,.35], aR:[.3,-1,.05], fR:[.15,-.9,.3], lL:[.1,-.62,.78], sL:[.02,-.7,-.72], lR:[.14,-.7,.7], sR:[0,-.75,-.66], spine:type === 'back' ? .12 : .4, head:[.55, .2*s, .25*s], pitch:F.pitch*.12, roll:F.roll*.1};
  return {type, s, B, F, yaw0:yaw, dyaw};
}
const _fsm = u=>{ u = Math.max(0, Math.min(1, u)); return u*u*(3 - 2*u); };
function _fmix(a, b, k){ const o = {}; for(const n in a) o[n] = Array.isArray(a[n]) ? a[n].map((v, i)=> v + (b[n][i] - v)*k) : a[n] + (b[n] - a[n])*k; return o; }
function _fallSpec(P, t){                                                   // t 秒後の姿勢
  const a = _fmix(_FALL_STAND, P.B, _fsm(t/.32)), v = Math.max(0, Math.min(1, (t - .24)/.62)), limb = _fsm((t - .34)/.66);
  const c = _fmix(a, P.F, limb); const e = v*v;                              // 体はだんだん速く倒れる。手足はすこし遅れてついてくる
  c.pitch = a.pitch + (P.F.pitch - a.pitch)*e; c.roll = a.roll + (P.F.roll - a.roll)*e; c.spine = a.spine + (P.F.spine - a.spine)*_fsm(v);
  if(t > .86){ const b = Math.exp(-(t - .86)*8)*Math.sin((t - .86)*20); c.pitch *= 1 - .06*Math.abs(b); c.roll *= 1 - .04*Math.abs(b); c.head[0] += .3*b; }      // 地面に落ちて、頭がはずむ
  return c;
}
const _fV = new THREE.Vector3(), _fV2 = new THREE.Vector3(), _fQ = new THREE.Quaternion();
const _fdir = (d, side)=> [d[0]*side, d[1], d[2]];
function _fLimb(up, lo, a, b){                                              // 関節がグループでできた手足（下向きが基準）を、a（付け根側）b（先側）の方へ向ける
  const set = (g, x, y, z)=> g.rotation.set(Math.atan2(-z, -y), 0, Math.asin(Math.max(-1, Math.min(1, x))));
  _fV.set(a[0], a[1], a[2]).normalize(); set(up, _fV.x, _fV.y, _fV.z);
  _fV2.set(b[0], b[1], b[2]).normalize().applyQuaternion(_fQ.copy(up.quaternion).invert()); set(lo, _fV2.x, _fV2.y, _fV2.z);
}
function _fStiff(c, k){                                                    // 袴やローブの人は、膝をあまり曲げない（脚が布から出ないように）
  for(const S of ['L', 'R']){ c['l' + S] = c['l' + S].map((v, i)=> v + ([0,-1,0][i] - v)*k*.7); c['s' + S] = c['s' + S].map((v, i)=> v + (c['l' + S][i] - v)*k); }
}
function _fallStep(o, A){                                                  // A: リグごとの扱い方 {yaw, x, z, y, scale, hip, knees, pose(c), pts, ground}
  let f = o._fall;
  if(f && f.done) return f;
  const g = o.g, ground = A.ground || heightAt, sc = A.scale || 1;
  if(!f){
    g.rotation.order = 'YXZ'; g.rotation.set(0, A.yaw, 0); g.position.set(A.x, A.y, A.z); g.scale.setScalar(sc); g.updateMatrixWorld(true);
    f = o._fall = _fallPlan(o._hit, A.yaw); f.t = 0; f.done = false;
    f.H = A.hip.getWorldPosition(_fV).y - A.y;
    f.foot = A.knees.map(k=> Math.max(.15, (k.getWorldPosition(_fV).y - A.y)/sc - .06));
  }
  f.t = Math.min(1.6, o.deadT);
  const c = _fallSpec(f, f.t); if(A.stiff) _fStiff(c, A.stiff);
  g.rotation.order = 'YXZ'; g.rotation.set(c.pitch, f.yaw0 + f.dyaw*_fsm(f.t/.3), c.roll); g.scale.setScalar(sc);
  _fV.set(0, f.H, 0).applyQuaternion(g.quaternion); g.position.set(A.x - _fV.x*.45, A.y, A.z - _fV.z*.45);
  A.pose(c); g.updateMatrixWorld(true);
  let lift = -1e9;                                                          // いちばん低いところが地面にちょうど触れるように、高さを合わせる
  const touch = (obj, x, y, z, r)=>{ _fV.set(x, y, z); obj.localToWorld(_fV); lift = Math.max(lift, ground(_fV.x, _fV.z) + r*sc - _fV.y); };
  for(const p of A.pts) if(p[0]) touch(p[0], p[1], p[2], p[3], p[4]);
  A.knees.forEach((k, i)=> touch(k, 0, -f.foot[i], 0, .05));
  g.position.y += lift; g.updateMatrixWorld(true);
  f.done = o.deadT >= 1.6;
  return f;
}
// ---- リグごとの扱い方 ----
function _fallVil(o){                                                       // 村人・侍（人のモデル）
  const b = o.bones;
  if(o.kat) o.kat.visible = false;
  const f = _fallStep(o, {yaw:o.yaw, x:o.x, z:o.z, y:heightAt(o.x, o.z), scale:1, stiff:o.samurai ? .5 : 0, hip:b.J_Bip_C_Hips, knees:[b.J_Bip_L_LowerLeg, b.J_Bip_R_LowerLeg],
    pts:[[b.J_Bip_C_Head, 0, .05, 0, .14], [b.J_Bip_C_Chest, 0, 0, 0, .13], [b.J_Bip_C_Hips, 0, 0, 0, .12], [b.J_Bip_L_LowerLeg, 0, 0, 0, .07], [b.J_Bip_R_LowerLeg, 0, 0, 0, .07],
      [b.J_Bip_L_LowerArm, 0, 0, 0, .05], [b.J_Bip_R_LowerArm, 0, 0, 0, .05], [b.J_Bip_L_Hand, 0, 0, 0, .04], [b.J_Bip_R_Hand, 0, 0, 0, .04]],
    pose:c=>{
      _vset(o, 'J_Bip_C_Spine', c.spine*.6, 0, 0); _vset(o, 'J_Bip_C_Chest', c.spine*.4, 0, 0); _vset(o, 'J_Bip_C_Head', c.head[0], c.head[1], c.head[2]); o.g.updateMatrixWorld(true);
      for(const [S, s] of [['L', 1], ['R', -1]]){
        const leg = _fdir(c['l' + S], s), shin = _fdir(c['s' + S], s), arm = _fdir(c['a' + S], s), fore = _fdir(c['f' + S], s);
        _vaim(o, `J_Bip_${S}_UpperLeg`, `J_Bip_${S}_LowerLeg`, ...leg); _vaim(o, `J_Bip_${S}_LowerLeg`, `J_Bip_${S}_Foot`, ...shin);
        _vaim(o, `J_Bip_${S}_UpperArm`, `J_Bip_${S}_LowerArm`, ...arm); _vaim(o, `J_Bip_${S}_LowerArm`, `J_Bip_${S}_Hand`, ...fore);
      }
    }});
  if(o.sheath) _fallSheath(o, f);
}
function _fallSheath(o, f){                                                 // 侍の刀（鞘ごと）は腰から外れて、そばの地面に寝る
  const r = o.sheath.g, k = _fsm((f.t - .2)/.5); if(k <= 0) return;
  const sx = o.x + Math.cos(o.yaw)*.55*f.s, sz = o.z - Math.sin(o.yaw)*.55*f.s;
  _fV.set(sx, heightAt(sx, sz) + .05, sz); o.g.worldToLocal(_fV); r.position.lerp(_fV, k);
  const axis = _fV2.set(0, -1, 0).applyEuler(r.children[0].rotation);          // 鞘の長い向き
  _fQ.setFromUnitVectors(axis, _fV.set(Math.sin(o.yaw + .5), 0, Math.cos(o.yaw + .5)));
  const q = o.g.quaternion.clone().invert().multiply(_fQ); r.quaternion.slerp(q, k);
}
function _fallWitch(o){
  const B = o.rig.by;
  const f = _fallStep(o, {yaw:o.h, x:o.x, z:o.z, y:o.y, scale:1, stiff:.5, hip:B.hips, knees:[B.shinL, B.shinR],
    pts:[[B.head, 0, .08, 0, .17], [B.torso, 0, .1, 0, .13], [B.hips, 0, 0, 0, .18], [B.shinL, 0, 0, 0, .1], [B.shinR, 0, 0, 0, .1], [B.foreArmL, 0, 0, 0, .06], [B.foreArmR, 0, 0, 0, .06]],
    pose:c=>{
      B.torso.rotation.set(c.spine, 0, 0); B.head.rotation.set(c.head[0], c.head[1], c.head[2]);
      _fLimb(B.thighL, B.shinL, _fdir(c.lL, 1), _fdir(c.sL, 1)); _fLimb(B.thighR, B.shinR, _fdir(c.lR, -1), _fdir(c.sR, -1)); o.g.updateMatrixWorld(true);
      for(const [S, s] of [['L', 1], ['R', -1]]){ const L = limbEnd(o.rig, 'foreArm' + S); if(!L) continue; _wiAim(o, 'upperArm' + S, B['foreArm' + S].position, _fdir(c['a' + S], s)); _wiAim(o, 'foreArm' + S, L.hand.ctr, _fdir(c['f' + S], s)); }
      o.cape.rotation.x = .06; o.skirt.rotation.x = 0;
    }});
  // 杖は手から離れて、そばの地面に転がる
  const sx = o.x + Math.cos(o.h)*.75*f.s, sz = o.z - Math.sin(o.h)*.75*f.s;
  _fV.set(sx, heightAt(sx, sz) + .05, sz); o.g.worldToLocal(_fV); o.staff.position.lerp(_fV, _fsm(f.t/.55));
  _fQ.setFromEuler(new THREE.Euler(0, o.h + .7, Math.PI/2, 'YXZ')); o.staff.quaternion.copy(o.g.quaternion).invert().multiply(_fQ);
}
function _fallGoblin(s){
  const P = s.P, L = P.legs.slice().sort((a, b)=> b.sg - a.sg), A = P.arms.slice().sort((a, b)=> b.sg - a.sg);
  _fallStep(s, {yaw:s.g.rotation.y, x:s.x, z:s.z, y:s.y, scale:s.baseScale, ground:()=> s.y, hip:L[0].hp, knees:[L[0].kn, L[1].kn],
    pts:[[P.torso, 0, .42, 0, .17], [P.torso, 0, .15, 0, .12], [L[0].hp, 0, 0, 0, .09], [L[1].hp, 0, 0, 0, .09], [L[0].kn, 0, 0, 0, .05], [L[1].kn, 0, 0, 0, .05], [A[0].hand, 0, 0, 0, .04], [A[1].hand, 0, 0, 0, .04], [A[0].elb, 0, 0, 0, .04], [A[1].elb, 0, 0, 0, .04], [P.head, 0, .05, 0, .16]],
    pose:c=>{
      P.torso.rotation.set(.32 + c.spine*.8, 0, 0); if(P.head) P.head.rotation.set(c.head[0], c.head[1], c.head[2]);
      _fLimb(L[0].hp, L[0].kn, _fdir(c.lL, 1), _fdir(c.sL, 1)); _fLimb(L[1].hp, L[1].kn, _fdir(c.lR, -1), _fdir(c.sR, -1));
      _fLimb(A[0].sh, A[0].elb, _fdir(c.aL, 1), _fdir(c.fL, 1)); _fLimb(A[1].sh, A[1].elb, _fdir(c.aR, -1), _fdir(c.fR, -1));
    }});
}
function _fallOni(o){
  const L = o.legs;
  _fallStep(o, {yaw:o.h, x:o.x, z:o.z, y:o.y, scale:o.baseScale, hip:o.body, knees:[L[0].kn, L[1].kn],
    pts:[[o.head, 0, .08, 0, .17], [o.torso, 0, .45, 0, .24], [o.torso, 0, .1, 0, .17], [o.body, 0, 0, 0, .18], [L[0].kn, 0, 0, 0, .08], [L[1].kn, 0, 0, 0, .08], [o.aL.el, 0, 0, 0, .07], [o.aR.el, 0, 0, 0, .07], [o.aL.hand, 0, 0, 0, .06], [o.aR.hand, 0, 0, 0, .06]],
    pose:c=>{
      o.torso.rotation.set(c.spine*.8, 0, 0); o.head.rotation.set(c.head[0], c.head[1]*.7, c.head[2]); o.body.position.y = .98;
      _fLimb(L[0].hp, L[0].kn, _fdir(c.lL, 1), _fdir(c.sL, 1)); _fLimb(L[1].hp, L[1].kn, _fdir(c.lR, -1), _fdir(c.sR, -1));
      _fLimb(o.aL.sh, o.aL.el, _fdir(c.aL, 1), _fdir(c.fL, 1)); _fLimb(o.aR.sh, o.aR.el, _fdir(c.aR, -1), _fdir(c.fR, -1));
    }});
}
function _fallSkel(s){
  const P = s.P;
  _fallStep(s, {yaw:s.g.rotation.y, x:s.x, z:s.z, y:s.y, scale:s.baseScale, hip:P.hips, knees:[P.knee1, P['knee-1']],
    pts:[[P.head, 0, .15, 0, .1], [P.spine, 0, .38, 0, .12], [P.hips, 0, 0, 0, .09], [P.knee1, 0, 0, 0, .04], [P['knee-1'], 0, 0, 0, .04], [P.elb1, 0, 0, 0, .03], [P['elb-1'], 0, 0, 0, .03], [P.hand1, 0, 0, 0, .03], [P['hand-1'], 0, 0, 0, .03]],
    pose:c=>{
      P.spine.rotation.set(c.spine, 0, 0); P.head.rotation.set(c.head[0], c.head[1], c.head[2]); P.jaw.rotation.x = .45*_fsm((s.deadT - .3)/.6);      // あごが外れたように開く
      _fLimb(P.leg1, P.knee1, _fdir(c.lL, 1), _fdir(c.sL, 1)); _fLimb(P['leg-1'], P['knee-1'], _fdir(c.lR, -1), _fdir(c.sR, -1));
      _fLimb(P.arm1, P.elb1, _fdir(c.aL, 1), _fdir(c.fL, 1)); _fLimb(P['arm-1'], P['elb-1'], _fdir(c.aR, -1), _fdir(c.fR, -1));
    }});
}
