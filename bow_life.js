// ===== 弓・矢・石・岩の破壊・クラフト（patch17 が index.html に差し込む）=====
// 弓の引き絞りの参考（アーチェリーの射形）:
//  ・左腕（弓手）はまっすぐ的へ伸ばし、右腕（引き手）は肘を肩の高さまで上げて後ろへ引き、手を顎〜頬のアンカーへ持ってくる
//  ・弦を引くほど弓の上下の端（弓の「しなり」）が手前に反り、矢は弓の握りの横を通って的を向く
//  ・満足に引き切ったところで一瞬保ち（フルドロー）、離すと弦が一気に戻って矢が飛ぶ
var rockBroken = new Set();
function hideRock(r){ r.dead = true; if(r.im){ r.im.setMatrixAt(r.idx, new THREE.Matrix4().makeScale(0,0,0)); r.im.instanceMatrix.needsUpdate = true; } }
function nearRockTargets(){                                                                              // 岩は剣でだけ壊せる（剣を装備しているときだけ攻撃対象になる）
  if(!inv.equipped) return []; const out = [], px = player.pos.x, pz = player.pos.z;
  for(const c of chunks.values()){ if(!c.rocks) continue; for(const r of c.rocks) if(!r.dead && Math.abs(r.x - px) < 14 && Math.abs(r.z - pz) < 14) out.push(r); }
  return out;
}
function hitRock(r){
  r.hp--; r.barT = 4; Snd.sfx('rockHit', 2.6); const pos = centerOf(r); burst(pos, 0xb8b8b0, 7, 2.5);
  if(r.hp <= 0){
    rockBroken.add(r.key); hideRock(r); const b = bars.get(r); if(b) b.style.display = 'none';
    burst(pos, 0x9a9a92, 22, 4); Snd.sfx('rockBreak', 3.2); popText(pos, '岩を壊した', '#ffe27a');
    for(let i=0;i<5;i++) dropItem('stone', r.x, r.y + r.sc*.4, r.z, false);                              // 石が5つ手に入る
  }
}
function buildStoneMesh(){ const m = new THREE.Mesh(new THREE.DodecahedronGeometry(.1, 0), new THREE.MeshLambertMaterial({color:0x8d8d86})); m.scale.set(1.1,.7,.9); const g = new THREE.Group(); g.add(m); return g; }

// ---- 弓と矢のモデル ----
const bowWood = new THREE.MeshPhongMaterial({color:0x6b4423, shininess:30}), bowGrip = new THREE.MeshPhongMaterial({color:0x2b1c12, shininess:12}),
      bowStr = new THREE.MeshBasicMaterial({color:0xf2ede0}), arShaft = new THREE.MeshPhongMaterial({color:0xc9a064, shininess:20}),
      arHead = new THREE.MeshPhongMaterial({color:0x777a80, shininess:70}), arFeather = new THREE.MeshBasicMaterial({color:0xd8402a, side:THREE.DoubleSide}), arFeatherW = new THREE.MeshBasicMaterial({color:0xf2efe6, side:THREE.DoubleSide});
function buildArrowObj(){
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(.007,.007,.75,6).rotateX(Math.PI/2).translate(0,0,.375), arShaft));
  // 矢の構造（資料: 矢柄・矢羽根3枚・筈(ノック)・矢じり）: 筈は弦をはさむ溝のある小さな部品。3枚のうち1枚（コックベーン）だけ色がちがう
  const nockM = new THREE.Mesh(new THREE.CylinderGeometry(.011,.009,.025,6).rotateX(Math.PI/2).translate(0,0,-.005), bowGrip); g.add(nockM);
  for(let i=0;i<2;i++){ const bl = new THREE.Mesh(new THREE.PlaneGeometry(.05,.17).rotateX(Math.PI/2).translate(0,0,.0), arHead); bl.scale.set(1,1,.5); bl.rotation.z = i*1.5708; bl.position.z = .82; g.add(bl); }   // 幅広の矢じり（刃が十字）
  g.add(new THREE.Mesh(new THREE.ConeGeometry(.012,.04,6).rotateX(Math.PI/2).translate(0,0,.85), arHead));
  for(let i=0;i<3;i++){ const f = new THREE.Mesh(new THREE.PlaneGeometry(.13,.034).rotateY(Math.PI/2).translate(0,.024,.1), i === 0 ? arFeather : arFeatherW); f.rotation.z = i*2.094; g.add(f); }
  return g;
}
const _Yax = new THREE.Vector3(0,1,0);
function strandPlace(m, a, b){ m.position.copy(a).add(b).multiplyScalar(.5); const d = b.clone().sub(a), L = d.length(); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(_Yax, d.divideScalar(L || 1)); }
function buildBowObj(){
  const g = new THREE.Group(), U = {g, flex:-1, nz:-.07};
  U.limb = new THREE.Mesh(new THREE.BufferGeometry(), bowWood); g.add(U.limb);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(.027,.027,.15,10), bowGrip); grip.position.set(-.035, 0, .015); g.add(grip);      // 革を巻いた握り（矢は握りの左横を通る）
  for(const sg of [-1,1]){ const nk = new THREE.Mesh(new THREE.SphereGeometry(.02,8,6), bowWood); nk.position.set(0, sg*.62, -.17); g.add(nk); }                                 // 弦をかける弓の端（弭）
  const serv = new THREE.Mesh(new THREE.CylinderGeometry(.007,.007,.14,6).rotateX(Math.PI/2), bowGrip); U.serv = serv; g.add(serv);                                          // 矢をつがえる弦の中央の巻き（サービング）
  const sg1 = new THREE.CylinderGeometry(.0035,.0035,1,4); U.s1 = new THREE.Mesh(sg1, bowStr); U.s2 = new THREE.Mesh(sg1, bowStr); g.add(U.s1, U.s2);
  U.arrow = buildArrowObj(); g.add(U.arrow);
  U.set = (nz, flex, showArrow)=>{                                                                      // nz: 弦を引く量（手前へ）、flex: 弓のしなり 0〜1
    if(Math.abs(flex - U.flex) > .03){ U.flex = flex; const tz = -.17 - .12*flex, mz = -.07 - .06*flex;
      const pts = [[0,-.62,tz],[-.015,-.4,mz],[-.035,-.14,0],[-.035,0,.015],[-.035,.14,0],[-.015,.4,mz],[0,.62,tz]].map(p=>new THREE.Vector3(p[0],p[1],p[2]));
      U.limb.geometry.dispose(); U.limb.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .017, 6, false); U.tz = tz; }
    const tz = U.tz, top = new THREE.Vector3(0,.62,tz), bot = new THREE.Vector3(0,-.62,tz), nk = new THREE.Vector3(0,0,-nz);
    strandPlace(U.s1, top, nk); strandPlace(U.s2, nk, bot); U.arrow.position.set(0,0,-nz); U.arrow.visible = showArrow; U.serv.position.set(0,0,-nz + .07); U.nz = nz;
  };
  U.set(.07, 0, false); g.traverse(o=>{ if(o.isMesh) o.castShadow = false; }); return U;
}
const skinHand = new THREE.MeshLambertMaterial({color:0xf2cdb0, emissive:0xf2cdb0, emissiveIntensity:.12});
function buildFist(){                                                                                    // 握りを手のひらで包み、4本の指が前へ巻きつき、親指がかぶさる（力を抜いて「包む」握り）
  const g = new THREE.Group(), gap = .8;
  for(let i=0;i<4;i++){ const f = new THREE.Mesh(new THREE.TorusGeometry(.036 - (i === 3 ? .003 : 0), .0105, 8, 18, Math.PI*2 - gap).rotateX(Math.PI/2).rotateY(Math.PI/2 - gap/2), skinHand); f.position.set(-.035, -.048 + i*.032, .015); g.add(f); }
  const palm = new THREE.Mesh(new THREE.BoxGeometry(.075, .13, .035), skinHand); palm.position.set(-.035, 0, -.03); g.add(palm);
  const thumb = new THREE.Mesh(new THREE.CylinderGeometry(.012,.014,.07,8), skinHand); thumb.position.set(-.012, .052, -.02); thumb.rotation.set(.25, 0, -.9); g.add(thumb);
  return g;
}
const bowFP = buildBowObj(), bowTP = buildBowObj(); bowFP.g.add(buildFist()); bowTP.g.add(buildFist());
const fpRoot = new THREE.Group(); fpRoot.visible = false; camera.add(fpRoot);
const fpArmL = new THREE.Mesh(new THREE.CylinderGeometry(.022,.03,1,8), skinHand), fpArmR = new THREE.Mesh(new THREE.CylinderGeometry(.022,.03,1,8), skinHand);
const fpHandL = new THREE.Mesh(new THREE.BoxGeometry(.05,.06,.06), skinHand), fpHandR = new THREE.Mesh(new THREE.SphereGeometry(.026,10,8), skinHand);
fpRoot.add(bowFP.g, fpArmL, fpArmR, fpHandL, fpHandR);
fpRoot.traverse(o=>{ if(o.material){ o.material.depthTest = false; o.renderOrder = 999; } });
bowFP.g.scale.setScalar(.62); bowFP.g.rotation.set(0, Math.PI, 0);
bowTP.g.scale.setScalar(.95); bowTP.g.rotation.order = 'YXZ'; bowTP.g.rotation.set(Math.PI/2, Math.PI/2, 0); bowTP.g.position.set(0, 0, -.033);       // 腕を横へ伸ばした姿勢で、弓が縦（上下）になるように向きを合わせる
const bowTPHold = new THREE.Group(); bowTPHold.position.set(0, -.3, .012); bowTPHold.add(bowTP.g); bowTPHold.visible = false;

// ---- 引き絞りと発射 ----
const BW = {drawing:false, t:0, pull:0, cd:0, arrows:[], full:false};
const bowBarEl = document.createElement('div'); bowBarEl.style.cssText = 'position:fixed;left:50%;bottom:19%;transform:translateX(-50%);width:200px;display:none;text-align:center;color:#fff;font:600 13px sans-serif;text-shadow:0 1px 3px #000;pointer-events:none;z-index:30';
bowBarEl.innerHTML = '<div id="bwt"></div><div style="height:9px;border:1px solid rgba(255,255,255,.8);border-radius:5px;background:rgba(0,0,0,.4);overflow:hidden;margin-top:3px"><i id="bwf" style="display:block;height:100%;width:0;background:linear-gradient(90deg,#8fe08f,#ffd24a,#ff6a3a)"></i></div>';
document.body.appendChild(bowBarEl);
const bowPow = ()=> Math.min(1, BW.t/5);                                                                 // 5秒で最大
const bowDmg = p=> Math.round(5 + 10*p), bowRange = p=> Math.round(20 + 80*p);                           // 攻撃力5〜15・飛距離 最大100m
function bowCancel(){ BW.drawing = false; BW.t = 0; }
function toggleBow(){ if(!inv.bow) return; inv.bowEq = !inv.bowEq; if(inv.bowEq) inv.equipped = false; bowCancel(); renderGear(); if(bagOpen) renderBag(); }
function bowDown(){
  if(!inv.bowEq || BW.cd > 0) return;
  if(inv.arrow <= 0){ toast('矢がない（バッグで 棒4本と石4個から作れる）'); return; }
  BW.drawing = true; BW.t = 0; Snd.sfx('rustle');
}
function bowUp(){
  if(!BW.drawing) return; BW.drawing = false;
  if(BW.t < .2){ BW.t = 0; return; }
  const p = bowPow(); BW.t = 0; BW.cd = .25; inv.arrow--; renderGear(); if(bagOpen) renderBag();
  const cp = Math.cos(player.pitch), fw = new THREE.Vector3(-Math.sin(player.yaw)*cp, Math.sin(player.pitch), -Math.cos(player.yaw)*cp);
  const v = 42 + 38*p, range = bowRange(p), mesh = buildArrowObj(); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1), fw); scene.add(mesh);
  const o = player.pos.clone().addScaledVector(fw, .7); o.y -= .12; mesh.position.copy(o);
  BW.arrows.push({mesh, vel:fw.clone().multiplyScalar(v), life:range/v, dmg:bowDmg(p), stuck:0, p});
  Snd.sfx('swing'); BW.recoil = .12;
}
function updateArrows(dt){
  for(let i=BW.arrows.length-1;i>=0;i--){
    const a = BW.arrows[i];
    if(a.stuck > 0){ a.stuck -= dt; if(a.stuck <= 0){ scene.remove(a.mesh); BW.arrows.splice(i,1); } continue; }
    const p0 = a.mesh.position.clone(); a.vel.y -= 4*dt; const p1 = p0.clone().addScaledVector(a.vel, dt); a.life -= dt;
    let hit = null, hd = 1e9; const seg = p1.clone().sub(p0), L2 = seg.lengthSq() || 1e-6;
    for(const c of targetsList()){
      if(c.kind === 'web' || c.kind === 'rock') continue;
      const q = centerOf(c), r = radiusOf(c) + .12, u = Math.max(0, Math.min(1, q.clone().sub(p0).dot(seg)/L2)), cl = p0.clone().addScaledVector(seg, u);
      if(cl.distanceTo(q) < r && u < hd){ hd = u; hit = c; }
    }
    if(hit){ damageCreature(hit, a.dmg); burst(a.mesh.position.clone().lerp(p1, hd), 0xd8c090, 5, 2); scene.remove(a.mesh); BW.arrows.splice(i,1); continue; }
    let stop = p1.y < heightAt(p1.x, p1.z) + .03;
    if(!stop) for(const tr of trees){ if(Math.abs(tr.x - p1.x) > 2 || Math.abs(tr.z - p1.z) > 2) continue; if(Math.hypot(tr.x - p1.x, tr.z - p1.z) < tr.r*.7 && p1.y < tr.gy + 7){ stop = true; break; } }
    a.mesh.position.copy(p1); if(a.vel.lengthSq() > 1) a.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1), a.vel.clone().normalize());
    if(stop){ a.stuck = 10; a.vel.set(0,0,0); } else if(a.life <= 0){ a.stuck = .01; }
  }
}
function updateBow(dt, t){
  BW.cd = Math.max(0, BW.cd - dt); BW.recoil = Math.max(0, (BW.recoil || 0) - dt);
  const okState = playing && !bagOpen && !pstat.dead && inv.bowEq;
  if(!okState && BW.drawing) bowCancel();
  if(BW.drawing) BW.t += dt;
  BW.pull += ((BW.drawing ? 1 : 0) - BW.pull)*Math.min(1, dt*(BW.drawing ? 5 : 30));
  updateArrows(dt);
  const p = bowPow(), tremble = BW.drawing && p > .85 ? Math.sin(t*38)*.004*(p - .85)*6 : 0;
  bowBarEl.style.display = BW.drawing ? 'block' : 'none';
  if(BW.drawing){ document.getElementById('bwf').style.width = (p*100) + '%'; document.getElementById('bwt').textContent = `攻撃力 ${bowDmg(p)}　飛距離 ${bowRange(p)}m${p >= 1 ? '　（最大）' : ''}`; }
  const showArrow = inv.arrow > 0 || BW.drawing, nz = .07 + .38*BW.pull + tremble, flex = BW.pull;
  bowFP.set(nz, flex, showArrow); bowTP.set(nz, flex, showArrow);
  fpRoot.visible = inv.bowEq && !bagOpen && viewMode === 0 && !pstat.dead;
  if(fpRoot.visible){                                                                                      // 一人称: 左手で弓を持ち、右手で弦を引く
    const bob = (keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD) && player.onGround ? Math.sin(t*9)*.01 : Math.sin(t*1.6)*.004, rc = BW.recoil || 0;
    const bx = -.09, by = -.14 + bob, bz = -.78 + rc*.4; bowFP.g.position.set(bx, by, bz); bowFP.g.rotation.z = -.1 - BW.pull*.05;
    const s = .62, hx = bx, hy = by + .0, hz = bz + nz*s;
    fpHandL.visible = false; fpHandR.visible = fpArmR.visible = BW.pull > .03;
    fpHandR.position.set(hx + .045 + tremble, hy - .03, hz + .03);
    strandPlace(fpArmL, new THREE.Vector3(bx - .22, by - .55, bz + .3), new THREE.Vector3(bx - .02, by - .05, bz + .03));
    strandPlace(fpArmR, new THREE.Vector3(.38, -.62, hz + .3), fpHandR.position.clone());
  }
  bowTPHold.visible = inv.bowEq && viewMode !== 0 && !pstat.dead;
}
// 三人称: プレイヤーの体の姿勢（左腕を的へ伸ばし、右腕は肘を上げて後ろへ引く）
// 射形（T-form）: 体を的に対して横向きにし、左腕（弓手）を肩の高さでまっすぐ的へ。右肘も肩の高さで矢の真後ろへ引き、手は顎〜頬に付く（アンカー）
const BOWPOSE = {torso:-1.45, head:1.3, uL:[0, 0, 1.5], fL:[0, 0, 0], restU:[0, 2.2, -1.35], restF:[-.1, 0, 0], fullU:[0, .6, -1.5], fullF:[-2.8, 0, 0]};
let bowStance = 0;
function bowRigUpdate(R, dt, t, k){
  if(bowTPHold.parent !== R.foreArmL) R.foreArmL.add(bowTPHold);
  if(!inv.bowEq || pstat.dead){ bowRigOff(R); bowStance = 0; return; }
  const kk = Math.min(1, dt*14), s = BW.pull, mix = (a,b)=> a + (b - a)*s, set = (o, v)=>{ const st = o.userData.bowSt || (o.userData.bowSt = [o.rotation.x, o.rotation.y, o.rotation.z]); for(let q=0;q<3;q++) st[q] += (v[q] - st[q])*kk; o.rotation.set(st[0], st[1], st[2]); };
  bowStance += (1 - bowStance)*Math.min(1, dt*8);
  const P = BOWPOSE;
  set(R.upperArmL, [P.uL[0], P.uL[1], P.uL[2] + player.pitch*.9]); set(R.foreArmL, P.fL);
  { const w = Math.min(1, s*6 + (BW.recoil > 0 ? 1 : 0)), bl = (o, v)=> o.rotation.set(o.rotation.x + (v[0] - o.rotation.x)*w, o.rotation.y + (v[1] - o.rotation.y)*w, o.rotation.z + (v[2] - o.rotation.z)*w);      // 右腕は引き絞るときだけ射形へ。それ以外は通常の腕の動き
    bl(R.upperArmR, [mix(P.restU[0], P.fullU[0]), mix(P.restU[1], P.fullU[1]), mix(P.restU[2], P.fullU[2])]); bl(R.foreArmR, [mix(P.restF[0], P.fullF[0]), mix(P.restF[1], P.fullF[1]), mix(P.restF[2], P.fullF[2])]); }
  R.torso.rotation.y = P.torso*bowStance; R.torso.rotation.x = .02; R.head.rotation.y = P.head*bowStance; R.head.rotation.x = -player.pitch*.5;
  if(BW.recoil > 0) R.upperArmR.rotation.y += BW.recoil*1.5;
}
function bowRigOff(R){ for(const o of [R.upperArmL, R.foreArmL, R.upperArmR, R.foreArmR]) o.userData.bowSt = null; }
addEventListener('mousedown', e=>{ if(e.button === 0 && playing && !bagOpen && !pstat.dead && performance.now() - pstat.startedAt > 250) bowDown(); });
addEventListener('mouseup', e=>{ if(e.button === 0) bowUp(); });
addEventListener('keydown', e=>{ if(e.code === 'KeyQ' && playing && !bagOpen && inv.sword && inv.bow){ if(inv.bowEq){ inv.bowEq = false; inv.equipped = true; bowCancel(); } else { inv.bowEq = true; inv.equipped = false; bowCancel(); } renderGear(); } });

// ---- 左上の持ち物表示は 回復薬と矢だけ ----
function renderGear(){
  const wl = inv.bowEq ? `${icoImg('bow',22)}弓（攻撃力5〜15・矢 ${inv.arrow}）` : inv.equipped ? `${icoImg('sword',22)}剣（攻撃力${atkPower()}・リーチ長）` : `✊ 素手（攻撃力${atkPower()}）`;
  gearEl.innerHTML = `<div>${wl}</div>
    ${inv.equipped ? '<div class="spm"><i id="spfill"></i><span>必殺技「広範囲斬撃」 右クリック / R</span></div>' : ''}
    <div class="food"><span class="${inv.potion ? '' : 'none'}">${icoImg('potion',22)}回復薬 <b>${inv.potion}</b> <kbd>3</kbd></span><span class="${inv.arrow ? '' : 'none'}">${icoImg('arrow',22)}矢 <b>${inv.arrow}</b></span></div><div class="hint">B: バッグ${inv.sword && inv.bow ? '　Q: 剣/弓' : ''}</div>`;
}
// ---- バッグ: 持ち物とクラフト ----
function bagExtraSlot(i){
  if(i === 5 && inv.stick > 0) return `${icoImg('stick')}<span class="cnt">${inv.stick}</span>`;
  if(i === 6 && inv.stone > 0) return `${icoImg('stone')}<span class="cnt">${inv.stone}</span>`;
  if(i === 7 && inv.bow) return `${icoImg('bow')}${inv.bowEq ? '<span class="eq">装備中</span>' : ''}`;
  if(i === 8 && inv.arrow > 0) return `${icoImg('arrow')}<span class="cnt">${inv.arrow}</span>`;
  return '';
}
function bagExtraDetail(i){
  if(i === 5 && inv.stick > 0) return `<h3>木の棒 <small style="font-size:13px;opacity:.8">×${inv.stick}</small></h3><p class="desc">森で拾った枝。薪（5本）や、弓（10本）・矢（4本）の材料になる。</p>`;
  if(i === 6 && inv.stone > 0) return `<h3>石 <small style="font-size:13px;opacity:.8">×${inv.stone}</small></h3><p class="desc">岩を剣で砕いて手に入れた石。矢じりになる（矢1セットに4個）。</p>`;
  if(i === 7 && inv.bow) return `<h3>弓</h3><p class="desc">木の棒と糸で作った弓。長押しで引き絞るほど、矢は遠くへ強く飛ぶ（攻撃力5〜15・飛距離 最大100m・5秒で最大）。</p><button id="bowEqBtn">${inv.bowEq ? 'はずす' : '装備する'}</button><p class="desc dim" style="font-size:12px;margin-top:8px">左クリック長押しで引き絞り、離すと発射。Q キーで剣と持ちかえ。</p>`;
  if(i === 8 && inv.arrow > 0) return `<h3>矢 <small style="font-size:13px;opacity:.8">×${inv.arrow}</small></h3><p class="desc">弓につがえて射る。当たると消える。</p>`;
  return '';
}
function bagExtraWire(i){ const b = document.getElementById('bowEqBtn'); if(b) b.onclick = toggleBow; }
function renderCraft(){
  const up = document.getElementById('upg'); if(!up) return;
  const canB = !inv.bow && inv.stick >= 10 && inv.string >= 10, canA = inv.stick >= 4 && inv.stone >= 4;
  up.insertAdjacentHTML('beforeend', `
    <div class="urow"><span>${icoImg('bow',26)}弓を作る <small>木の棒10本＋糸10個（棒${inv.stick}・糸${inv.string}）${inv.bow ? '　作成済み' : ''}</small></span><button id="craftBow" ${canB ? '' : 'disabled'}>作る</button></div>
    <div class="urow"><span>${icoImg('arrow',26)}矢を作る <small>木の棒4本＋石4個で 5本（棒${inv.stick}・石${inv.stone}）</small></span><button id="craftArrow" ${canA ? '' : 'disabled'}>作る</button></div>`);
  document.getElementById('craftBow').onclick = ()=>{ if(inv.bow || inv.stick < 10 || inv.string < 10) return; inv.stick -= 10; inv.string -= 10; inv.bow = true; Snd.sfx('coin'); toast('弓を作った！ バッグで装備できる'); renderGear(); renderBag(); };
  document.getElementById('craftArrow').onclick = ()=>{ if(inv.stick < 4 || inv.stone < 4) return; inv.stick -= 4; inv.stone -= 4; inv.arrow += 5; Snd.sfx('coin'); toast('矢を5本作った'); renderGear(); renderBag(); };
}
