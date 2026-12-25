// ===== 魔女（patch67 が index.html に差し込む）: 夜に現れる。体力50。杖の近接と光弾は5、呪文を唱えた攻撃は15。距離を取って撃ち、すぐ離れる =====
const WITCH_HP = 50, WITCH_ATK = 5, WITCH_SPELL = 15, WITCH_SCORE = 200;
const witches = [], witchShots = [];
let _wiSp = 8;
const _wiV = new THREE.Vector3(), _wiW = new THREE.Vector3();
function _wiGlow(color, r){ const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), new THREE.MeshBasicMaterial({color:0xffffff})));
  for(const [k, o] of [[1.7, .55], [2.8, .22]]) g.add(new THREE.Mesh(new THREE.SphereGeometry(r*k, 12, 9), new THREE.MeshBasicMaterial({color, transparent:true, opacity:o, blending:THREE.AdditiveBlending, depthWrite:false})));
  return g;
}
const _wiL = (c, e)=> new THREE.MeshLambertMaterial({color:c, emissive:e || 0x050308, side:THREE.DoubleSide});
function _wiMesh(geo, mat, x, y, z, par){ const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.frustumCulled = false; par.add(m); return m; }
function _wiBoneY(rig, name){ let y = 0; for(let b = rig.D.bones.find(q=>q.n === name); b; b = b.p ? rig.D.bones.find(q=>q.n === b.p) : null) y += b.o[1]; return y; }
function _wiGear(o){
  const rig = o.rig, B = rig.by, M = _wiMesh, cloth = _wiL(0x17111f), inner = _wiL(0x3b1d5c, 0x0d0518), trim = _wiL(0x7a3fb8, 0x1c0a30), gold = _wiL(0xd8b048, 0x3a2a08), wood = _wiL(0x5a3a20), leather = _wiL(0x241a20);
  const hipY = _wiBoneY(rig, 'hips'), torsoY = _wiBoneY(rig, 'torso'), headY = _wiBoneY(rig, 'head');
  // ロングスカート: 腰からふくらはぎまで広がる。すそはギザギザ
  const sk = new THREE.Group(); B.hips.add(sk); const top = torsoY + .07 - hipY, len = torsoY + .07 - .54;
  const sg = new THREE.CylinderGeometry(.118, .34, len, 32, 6, true), P = sg.attributes.position;
  for(let i=0;i<P.count;i++){ const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(x, z), t = (len/2 - y)/len, fold = 1 + .07*t*Math.sin(a*11); P.setXYZ(i, x*fold, y - (y < -len/2 + .01 ? .05*Math.abs(Math.sin(a*8)) : 0), z*fold*(.82 + .18*t)); }
  sg.computeVertexNormals(); M(sg, cloth, 0, top - len/2, .004, sk);
  const belt = M(new THREE.CylinderGeometry(.128, .134, .055, 28, 1, true), trim, 0, top - .02, .004, sk); belt.scale.z = .84;
  M(new THREE.BoxGeometry(.055, .05, .014), gold, 0, top - .02, .118, sk);
  o.skirt = sk;
  // 鐘形の長いそで（ひじから手首へ広がる）
  for(const nm of ['foreArmR', 'foreArmL']){ const L = limbEnd(rig, nm); if(!L) continue; const w = L.wrist.ctr, l = w.length(), s = new THREE.Group(); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), w.clone().normalize()); B[nm].add(s);
    M(new THREE.CylinderGeometry(.043, .095, l + .03, 18, 1, true), cloth, 0, -(l + .03)/2, 0, s); M(new THREE.CylinderGeometry(.09, .098, .025, 18, 1, true), trim, 0, -l - .02, 0, s); }
  // 肩のケープと、背中の長いマント（裏地は紫）
  const nk = headY - torsoY;
  const cl = M(new THREE.CylinderGeometry(.07, .24, .17, 28, 1, true), cloth, 0, nk - .105, -.012, B.torso); cl.scale.z = .74;
  M(new THREE.SphereGeometry(.022, 10, 8), gold, 0, nk - .1, .125, B.torso);
  const cape = new THREE.Group(); cape.position.set(0, nk - .06, -.075); B.torso.add(cape); o.cape = cape;
  M(new THREE.CylinderGeometry(.17, .37, .98, 20, 4, true, Math.PI*.64, Math.PI*.72), cloth, 0, -.49, .07, cape);
  M(new THREE.CylinderGeometry(.162, .36, .97, 20, 4, true, Math.PI*.64, Math.PI*.72), inner, 0, -.49, .07, cape);
  // 先のとがった黒いブーツ
  for(const s of ['R', 'L']){ const b = B['shin' + s]; if(!b) continue; const sy = _wiBoneY(rig, 'shin' + s);
    M(new THREE.CylinderGeometry(.052, .042, .2, 14), leather, 0, .14 - sy, -.005, b);
    const foot = M(new THREE.SphereGeometry(1, 16, 10), leather, 0, .045 - sy, .035, b); foot.scale.set(.062, .058, .112);
    const toe = M(new THREE.ConeGeometry(.04, .11, 12), leather, 0, .045 - sy, .16, b); toe.rotation.x = 1.3;
    M(new THREE.BoxGeometry(.04, .04, .045), leather, 0, .015 - sy, -.035, b);
    M(new THREE.CylinderGeometry(.056, .056, .022, 14, 1, true), trim, 0, .235 - sy, -.005, b); }
  // つば広のとんがり帽子: 頭の形を測って、目のすぐ上まで深くかぶる
  const hm = headMeasure(rig), hat = new THREE.Group(); B.head.add(hat);
  const R = hm.hx*1.1; hat.position.set(-hm.H[0], hm.T - .1 - hm.H[1], hm.zc - hm.H[2] - .006); hat.rotation.x = -.13;
  M(new THREE.CylinderGeometry(.33, .34, .016, 32), cloth, 0, 0, 0, hat);
  M(new THREE.CylinderGeometry(R*.72, R, .17, 26, 1, true), cloth, 0, .085, 0, hat);
  M(new THREE.CylinderGeometry(R*.95, R*1.012, .042, 26, 1, true), trim, 0, .033, 0, hat);
  const bk = M(new THREE.TorusGeometry(.024, .006, 6, 4), gold, 0, .033, R*.99, hat); bk.rotation.z = Math.PI/4;
  const c1 = M(new THREE.CylinderGeometry(R*.38, R*.73, .15, 22, 1, true), cloth, 0, .237, -.02, hat); c1.rotation.x = -.24;
  const c2 = M(new THREE.ConeGeometry(R*.39, .19, 18), cloth, 0, .37, -.085, hat); c2.rotation.x = -.85;      // 先が後ろへ折れる
  // 杖と、詠唱中の魔法陣
  const staff = new THREE.Group(); o.g.add(staff); o.staff = staff;
  M(new THREE.CylinderGeometry(.018, .025, 1.45, 8), wood, 0, .05, 0, staff);
  const hook = M(new THREE.TorusGeometry(.09, .018, 8, 20, Math.PI*1.45), wood, 0, .84, 0, staff); hook.rotation.z = -.7;
  o.orb = _wiGlow(0xb060ff, .038); o.orb.position.set(0, .85, 0); staff.add(o.orb);
  const circle = new THREE.Group(); o.g.add(circle); circle.visible = false; o.circle = circle;
  const cm = new THREE.MeshBasicMaterial({color:0xc070ff, transparent:true, opacity:.85, blending:THREE.AdditiveBlending, side:THREE.DoubleSide, depthWrite:false});
  for(const [a, b] of [[1.05, 1.12], [.78, .82], [.28, .31]]) M(new THREE.RingGeometry(a, b, 48).rotateX(-Math.PI/2), cm, 0, .06, 0, circle);
  for(let k=0;k<2;k++) M(new THREE.RingGeometry(.74, .79, 3, 1, k*Math.PI/3 + Math.PI/2).rotateX(-Math.PI/2), cm, 0, .07, 0, circle);
}
function makeWitch(x, z){
  const rig = buildPlayerRig(PLAYER_SKINS.female); rig.irisKey = PLAYER_SKINS.female.mats.find(m=>/EyeIris/.test(m.n)).t;
  if(rig.setBust) rig.setBust(1); if(rig.setHair) rig.setHair('long'); if(rig.setEyeShape) rig.setEyeShape('tsuri');
  recolorIris(rig, '#f01018');                                 // 髪は定番の黒、目は赤
  rig.D.mats.forEach((m,i)=>{ if(/Bottoms|Shoes/.test(m.n)) rig.mats[i].visible = false; else if(/Tops/.test(m.n)) setSolid(rig.mats[i], '#17111f'); });
  const F = _fillInit(rig); if(F){ const U = F.U, H = F.neck; U.fOn.value = 1; U.fTop.value.set('#17111f'); U.fBot.value.set('#17111f'); U.fNeck.value.set(H - .005, H - .012, .03, .04); U.fCut.value.set(F.waist - .02, .8, F.el - (F.sh - F.el)*.95 + .012, 9); }
  const g = new THREE.Group(); rig.root.visible = true; rig.root.position.set(0, 0, 0); g.add(rig.root);
  const o = {g, rig, name:'魔女', kind:'witch', hp:WITCH_HP, maxHp:WITCH_HP, dead:false, deadT:0, x, z, y:heightAt(x, z), h:rndS(0, 6.28), flash:0, kb:null, barT:0, baseScale:1, gone:false, hurtFace:false,
    cd:1.5, chantCd:6, meleeCd:0, chant:0, dash:0, dx:0, dz:0, side:1, sideT:0, ph:0, spd:0, cast:0, swing:0, provoked:false, wx:x, wz:z, wwait:0};
  _wiGear(o);
  o.g.rotation.order = 'YXZ'; o.g.position.set(x, o.y, z); scene.add(o.g); witches.push(o); return o;
}
const _wiQ1 = new THREE.Quaternion(), _wiQ2 = new THREE.Quaternion(), _wiD = new THREE.Vector3(), _wiR = new THREE.Vector3();
function _wiAim(o, name, rest, dir){                                     // 骨の向き（rest）を、体から見た dir の方へ回す
  const b = o.rig.by[name]; if(!b) return; o.g.getWorldQuaternion(_wiQ1); b.parent.getWorldQuaternion(_wiQ2);
  _wiD.set(dir[0], dir[1], dir[2]).normalize().applyQuaternion(_wiQ1).applyQuaternion(_wiQ2.invert());
  b.quaternion.setFromUnitVectors(_wiR.copy(rest).normalize(), _wiD); b.updateMatrixWorld(true);
}
function _wiFree(o){ scene.remove(o.g); o.gone = true; o.g.traverse(m=>{ if(m.isMesh){ m.geometry.dispose(); for(const t of Array.isArray(m.material) ? m.material : [m.material]) t.dispose(); } }); }
function _wiHurt(o, on){ if(o.hurtFace === on) return; o.hurtFace = on; if(o.rig.setHurt) o.rig.setHurt(on); }      // ノックバック中は、目を閉じて眉をひそめた顔
function _wiLaugh(o, kind){ const now = performance.now(); if(now < (o.laughAt || 0)) return; o.laughAt = now + 3500; witchLaugh(kind, Math.max(0, 1 - Math.hypot(o.x - player.pos.x, o.z - player.pos.z)/55)); }
function _wiShoot(o, big){
  o.staff.updateMatrixWorld(true); const from = o.orb.getWorldPosition(new THREE.Vector3());
  const to = new THREE.Vector3(player.pos.x, player.pos.y - .5, player.pos.z), spd = big ? 13 : 19;
  const m = _wiGlow(big ? 0xff3aa0 : 0x60c8ff, big ? .2 : .085); m.position.copy(from); scene.add(m);
  witchShots.push({m, v:to.sub(from).normalize().multiplyScalar(spd), spd, t:0, big, dmg:big ? WITCH_SPELL : WITCH_ATK, from:{x:o.x, z:o.z}});
  Snd.sfx(big ? 'spell' : 'bolt', Math.max(0, 1 - Math.hypot(o.x - player.pos.x, o.z - player.pos.z)/55));
}
function _wiShotTick(dt){
  for(let i=witchShots.length-1;i>=0;i--){ const s = witchShots[i], p = s.m.position; s.t += dt;
    const aim = _wiV.set(player.pos.x, player.pos.y - .5, player.pos.z);
    if(s.big && s.t < 1.4 && !pstat.dead){ _wiW.copy(aim).sub(p).normalize().multiplyScalar(s.spd); s.v.lerp(_wiW, Math.min(1, dt*1.3)); }      // 呪文の弾は少しだけ追いかける
    const n = Math.max(1, Math.ceil(s.spd*dt/.3)); let end = s.t > 4;
    for(let k=0;k<n && !end;k++){ p.addScaledVector(s.v, dt/n);
      if(!pstat.dead && p.distanceTo(aim) < (s.big ? .95 : .6)){ hurtPlayer(s.dmg, s.from); end = true; }
      else if(p.y < heightAt(p.x, p.z)) end = true;
      else for(const tr of trees){ if(Math.abs(p.x - tr.x) < 1.5 && Math.hypot(p.x - tr.x, p.z - tr.z) < tr.r + .1 && p.y < heightAt(tr.x, tr.z) + 4){ end = true; break; } } }
    s.m.scale.setScalar(1 + .12*Math.sin(s.t*30));
    if(end){ burst(p.clone(), s.big ? 0xff4ab0 : 0x8fe0ff, s.big ? 26 : 9, s.big ? 4.5 : 2.5); scene.remove(s.m); witchShots.splice(i, 1); }
  }
}
function updateWitch(o, dt, t){
  if(o.dead){
    o.deadT += dt; const k = Math.min(1, o.deadT/.9); o.g.rotation.set(-Math.PI/2*k*.95, o.h, 0); o.g.position.set(o.x, o.y + .15*k, o.z); o.circle.visible = false; o.staff.visible = o.deadT < 2; _wiHurt(o, true);
    if(o.deadT > 4.5) o.g.scale.setScalar(Math.max(0, 1 - (o.deadT - 4.5)/1.2));
    if(o.deadT > 5.8 && !o.gone) _wiFree(o);
    return;
  }
  o.cd -= dt; o.chantCd -= dt; o.meleeCd -= dt; o.flash = Math.max(0, o.flash - dt); o.cast = Math.max(0, o.cast - dt); o.swing = Math.max(0, o.swing - dt);
  if(o.kb && !(o.ouch > 0)) witchLaugh('hurt', Math.max(0, 1 - Math.hypot(o.x - player.pos.x, o.z - player.pos.z)/55));   // 斬られた瞬間の声
  if(o.kb) o.ouch = .6; o.ouch = Math.max(0, (o.ouch || 0) - dt); _wiHurt(o, o.ouch > 0);
  if(o.kb){ o.kb.t -= dt; const nx = o.x + o.kb.x*dt*.5, nz = o.z + o.kb.z*dt*.5; if(heightAt(nx, nz) > WATER - .3){ o.x = nx; o.z = nz; } if(o.kb.t <= 0) o.kb = null; }
  const dx = player.pos.x - o.x, dz = player.pos.z - o.z, d = Math.hypot(dx, dz) || 1, see = !pstat.dead && d < (o.provoked ? 60 : 38);
  let mx = 0, mz = 0, speed = 0, face = o.h;
  if(see){
    face = Math.atan2(dx, dz);
    if(!o.seen){ o.seen = true; o.laughN = 8; _wiLaugh(o, 'spot'); } else if((o.laughN -= dt) <= 0){ o.laughN = rndS(8, 14); _wiLaugh(o, 'ufu'); }      // 見つけたとき・ときどき「ウフフ」
    if(o.chant > 0){                                                      // 詠唱中は立ち止まる
      o.chant -= dt; if(o.chant <= 0){ _wiShoot(o, true); _wiLaugh(o, 'aha'); o.chantCd = 11; o.cd = 1.6; o.cast = .5; o.dash = .9; o.dx = -dx/d + dz/d*o.side; o.dz = -dz/d - dx/d*o.side; }
    } else if(o.dash > 0){ o.dash -= dt; mx = o.dx; mz = o.dz; speed = 6.2; }        // ヒットアンドアウェイ: 撃ったら・殴ったらすぐ離れる
    else if(d < 2.2 && o.meleeCd <= 0){ o.meleeCd = 2.2; o.swing = .45; hurtPlayer(WITCH_ATK, o); Snd.sfx('swing'); _wiLaugh(o, 'hit'); o.side = -o.side; o.dash = 1.3; o.dx = -dx/d + dz/d*.5*o.side; o.dz = -dz/d - dx/d*.5*o.side; }
    else {
      o.sideT -= dt; if(o.sideT <= 0){ o.sideT = rndS(.9, 2); o.side = rndS(0, 1) < .5 ? -1 : 1; }
      if(d > 19){ mx = dx/d; mz = dz/d; speed = 3.4; }
      else if(d < 8 && d > 2.2){ mx = -dx/d + dz/d*.4*o.side; mz = -dz/d - dx/d*.4*o.side; speed = 4.4; }
      else if(d >= 8){ mx = dz/d*o.side; mz = -dx/d*o.side; speed = 2.2; }
      else { mx = dx/d; mz = dz/d; speed = 2; }
      if(o.chantCd <= 0 && d > 5 && d < 30){ o.chant = 2.2; _wiLaugh(o, 'cast'); popText(new THREE.Vector3(o.x, o.y + 2.4, o.z), '✨ 呪文を唱えている…', '#e0a0ff'); Snd.sfx('chant', Math.max(0, 1 - d/55)); speed = 0; }
      else if(o.cd <= 0 && d > 3 && d < 28){ o.cd = rndS(2, 2.8); o.cast = .4; _wiShoot(o, false); o.side = -o.side; o.dash = .65; o.dx = dz/d*o.side - dx/d*(d < 12 ? .7 : 0); o.dz = -dx/d*o.side - dz/d*(d < 12 ? .7 : 0); }
    }
  } else {
    o.seen = false; o.chant = 0; o.wwait -= dt; if(o.wwait <= 0){ o.wx = o.x + rndS(-12, 12); o.wz = o.z + rndS(-12, 12); o.wwait = rndS(3, 8); }
    const wx = o.wx - o.x, wz = o.wz - o.z, wd = Math.hypot(wx, wz); if(wd > 1.5){ mx = wx/wd; mz = wz/wd; speed = 1.2; face = Math.atan2(wx, wz); }
  }
  if(speed > 0){ const l = Math.hypot(mx, mz) || 1, nx = o.x + mx/l*speed*dt, nz = o.z + mz/l*speed*dt, ok = (a, b)=> heightAt(a, b) > WATER - .3 && !(houseDist(a, b) < 4.5);
    if(ok(nx, nz)){ o.x = nx; o.z = nz; } else if(ok(nx, o.z)) o.x = nx; else if(ok(o.x, nz)) o.z = nz; else { o.side = -o.side; o.dash = 0; o.wwait = 0; } }
  for(const tr of trees){ const ex = o.x - tr.x; if(ex > 3 || ex < -3) continue; const ez = o.z - tr.z, e = Math.hypot(ex, ez), m = tr.r + .35; if(e < m && e > 1e-3){ o.x = tr.x + ex/e*m; o.z = tr.z + ez/e*m; } }
  o.y += (heightAt(o.x, o.z) - o.y)*Math.min(1, dt*10); o.spd += (speed - o.spd)*Math.min(1, dt*8); o.ph += dt*o.spd*2.4;
  let da = face - o.h; da = Math.atan2(Math.sin(da), Math.cos(da)); o.h += da*Math.min(1, dt*7);
  o.g.position.set(o.x, o.y, o.z); o.g.rotation.set(0, o.h, 0); o.g.scale.setScalar(o.flash > 0 ? 1.04 : 1); o.g.updateMatrixWorld(true);
  // 体の動き
  const sw = Math.sin(o.ph)*Math.min(1, o.spd/2)*.4, B = o.rig.by;
  B.thighR.rotation.x = -sw; B.thighL.rotation.x = sw; B.shinR.rotation.x = Math.max(0, sw); B.shinL.rotation.x = Math.max(0, -sw);
  B.torso.rotation.x = o.ouch > 0 ? -.35*o.ouch/.6 : 0; B.head.rotation.x = o.ouch > 0 ? -.3*o.ouch/.6 : 0;      // のけぞる
  o.g.updateMatrixWorld(true);
  const A = (side, up, fore)=>{ const L = limbEnd(o.rig, 'foreArm' + side); if(!L) return; _wiAim(o, 'upperArm' + side, B['foreArm' + side].position, up); _wiAim(o, 'foreArm' + side, L.hand.ctr, fore); };
  const R = [-.3, -.95, .1], Lf = [.3, -.95, .05];                       // 右腕は体の右（-x）、左腕は左（+x）
  if(o.ouch > 0){ A('R', [-.8, -.45, .2], [-.6, .1, .7]); A('L', [.8, -.45, .2], [.6, .1, .7]); }
  else if(o.chant > 0){ A('R', [-.5, .35, .5], [-.1, .9, .45]); A('L', [.6, .05, .55], [-.1, .5, .8]); }
  else if(o.cast > 0){ A('R', [-.25, -.1, .95], [-.05, .15, 1]); A('L', Lf, [.15, -.9, .3]); }
  else if(o.swing > 0){ const k = o.swing/.45; A('R', [-.3, -.2 + 1.1*k, .9 - .5*k], [-.1, -.3 + 1.2*k, .9]); A('L', Lf, [.15, -.9, .3]); }
  else { A('R', R, [-.05, -.25, .95]); A('L', Lf, [.12, -.95, .15]); }
  o.cape.rotation.x = .06 + Math.min(.5, o.spd*.08) + Math.sin(t*3 + o.x)*.02; o.skirt.rotation.x = -Math.min(.12, o.spd*.02); o.skirt.scale.z = 1 + Math.abs(sw)*.55;
  const LR = limbEnd(o.rig, 'foreArmR'); if(LR){ _wiV.copy(LR.hand.ctr); B.foreArmR.localToWorld(_wiV); o.g.worldToLocal(_wiV); o.staff.position.copy(_wiV); }
  o.staff.rotation.set(o.swing > 0 ? 1.4*(1 - o.swing/.45) : o.cast > 0 ? .55 : .06, 0, o.chant > 0 ? .1*Math.sin(t*9) : 0);
  o.orb.scale.setScalar(o.chant > 0 ? 1 + 2.2*(1 - o.chant/2.2) + .2*Math.sin(t*20) : 1 + .1*Math.sin(t*4));
  o.circle.visible = o.chant > 0; if(o.circle.visible){ o.circle.rotation.y += dt*2.2; if(Math.random() < dt*14) burst(new THREE.Vector3(o.x + rndS(-.8, .8), o.y + rndS(.1, .5), o.z + rndS(-.8, .8)), 0xc070ff, 1, 1.2); }
}
function killWitch(o){
  witchLaugh('death', Math.max(.3, 1 - Math.hypot(o.x - player.pos.x, o.z - player.pos.z)/55));
  burst(centerOf(o), 0x9a50e0, 36, 4.5); burst(centerOf(o), 0x221040, 14, 3); Snd.sfx('spell', .6);
  inv.gold += 300; inv.potion++; renderGear(); if(bagOpen) renderBag(); Snd.sfx('coin'); popText(new THREE.Vector3(o.x, o.y + 2.4, o.z), '+300 金貨　回復薬 +1', '#ffd24a');
}
function updateWitches(dt, t, active){
  for(const o of witches) if(active || o.dead) updateWitch(o, dt, t);
  if(active) _wiShotTick(dt);
  for(let i=witches.length-1;i>=0;i--){ const o = witches[i];
    if(o.gone){ witches.splice(i, 1); continue; }
    if(!o.dead && Math.hypot(o.x - player.pos.x, o.z - player.pos.z) > 220) _wiFree(o); }
  if(!active || !(tod > .73 || tod < .25)) return;
  _wiSp -= dt; if(_wiSp > 0) return; _wiSp = rndS(25, 45);
  if(witches.filter(o=>!o.dead).length >= 2) return;
  for(let k=0;k<40;k++){ const a = rndS(0, 6.283), r = rndS(NO_SPAWN, 92), x = player.pos.x + Math.cos(a)*r, z = player.pos.z + Math.sin(a)*r, y = heightAt(x, z);
    if(y < WATER + .8 || y > 30 || seaD(x, z) > -SAND_W || inVillage(x, z, 45) || Math.hypot(x - SPAWN.x, z - SPAWN.z) < 40) continue;
    makeWitch(x, z); return; }
}
