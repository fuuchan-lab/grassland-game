// ---- 侍: 瓦屋根の屋敷に住む。刀を持ち、集落に入ってきた鬼やモンスターを見つけて斬る（体力30・素手3＋刀5・必殺技あり）----
const _SAM_ATK = 8, _SAM_SP = 16;                                          // 刀の1撃 / 必殺技（居合斬り）のダメージ
function _samHostiles(){ return [].concat(onis, slimes, skeletons, goblins, spiders, flowers, boars); }
function _samHit(T, dmg){ damageCreature(T, dmg); if(T.kind === 'oni') T.provoked = false; }      // 鬼は侍に殴られても、プレイヤーを狙いはじめない
const _SK = [  // 構えの鍵: 刀の角度 a（真上から前へ倒す）と、右腕（上腕・前腕）の向き
  {a:1.15, ru:[.15,-1,.3], rf:[-.05,-.35,.9]},        // 0 ふだん: 刀を前へ向けて下げ持つ
  {a:-.25, ru:[-.1,.85,.3], rf:[-.05,1,.15]},         // 1 振りかぶる
  {a:2.0, ru:[-.1,-.35,.95], rf:[0,-.2,1]},           // 2 振り下ろす
  {a:1.55, ru:[-.85,0,.55], rf:[-.35,0,1]}];          // 3 居合（横に薙ぐ）
const _samLerp = (A, B, k)=> A.map((x, i)=> x + (B[i] - x)*k);
function _samKey(a, b, k){ const A = _SK[a], B = _SK[b]; return {a:A.a + (B.a - A.a)*k, ru:_samLerp(A.ru, B.ru, k), rf:_samLerp(A.rf, B.rf, k)}; }
function _samPose(o, S){
  let K;
  if(S.st === 'atk'){ const p = Math.min(1, S.t/S.dur); K = p < .4 ? _samKey(0, 1, p/.4) : p < .62 ? _samKey(1, 2, (p - .4)/.22) : _samKey(2, 0, (p - .62)/.38); }
  else if(S.st === 'sp'){ const p = Math.min(1, S.t/S.dur); K = p < .3 ? _samKey(0, 3, p/.3) : p < .8 ? _SK[3] : _samKey(3, 0, (p - .8)/.2); }
  else K = _SK[0];
  const R = K.ru, F = K.rf;
  _vaim(o, 'J_Bip_R_UpperArm', 'J_Bip_R_LowerArm', R[0], R[1], R[2]); _vaim(o, 'J_Bip_R_LowerArm', 'J_Bip_R_Hand', F[0], F[1], F[2]);
  if(S.st !== 'idle' || true){ const mx = S.st === 'idle' ? 0 : 1; if(mx){ _vaim(o, 'J_Bip_L_UpperArm', 'J_Bip_L_LowerArm', -R[0] + .1, R[1], R[2]); _vaim(o, 'J_Bip_L_LowerArm', 'J_Bip_L_Hand', -F[0] + .05, F[1], F[2]); } }      // 攻めるときは両手でにぎる
  o.g.updateMatrixWorld(true);
  const hand = o.bones['J_Bip_R_Hand']; if(!hand || !o.kat) return;
  const hp = new THREE.Vector3(); hand.getWorldPosition(hp); o.g.worldToLocal(hp);
  const a = K.a, d = new THREE.Vector3(0, Math.cos(a), Math.sin(a)), e = new THREE.Vector3(0, -Math.sin(a), Math.cos(a));      // d: 刀の向き、e: 刃の向き（下／前）
  const ex = e.clone().negate(), ez = new THREE.Vector3().crossVectors(ex, d);                                                  // 刀のモデルは刃が -x 側
  o.kat.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ex, d, ez));
  o.kat.position.copy(hp).addScaledVector(d, .16);
}
// 鞘（さや）: 左の腰に差す。刀を抜いていないあいだは、柄（つか）が前に出ている。抜いた（敵を見つけた）あいだは柄が消えて、手に刀が出る
function _samSheath(){
  const g = new THREE.Group(), lac = new THREE.MeshStandardMaterial({color:0x14141a, roughness:.35, metalness:.25}), gold = new THREE.MeshStandardMaterial({color:0xd4a63a, metalness:1, roughness:.3}), navy = new THREE.MeshStandardMaterial({color:0x1c2058, roughness:.6});
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(.03, .027, .84, 12), lac); sh.scale.set(.8, 1, 1); sh.position.y = -.42; g.add(sh);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(.027, 10, 8), gold); tip.scale.set(.8, 1.4, 1); tip.position.y = -.84; g.add(tip);
  const mouth = new THREE.Mesh(new THREE.CylinderGeometry(.034, .034, .035, 12), gold); mouth.scale.set(.8, 1, 1); mouth.position.y = -.02; g.add(mouth);
  const cord = new THREE.Mesh(new THREE.TorusGeometry(.05, .007, 6, 14), new THREE.MeshLambertMaterial({color:0xb8202c})); cord.position.y = -.2; cord.rotation.y = Math.PI/2; g.add(cord);
  const hilt = new THREE.Group();
  const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, .008, 20), navy); tsuba.position.y = .005; hilt.add(tsuba);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.055, .0045, 6, 20).rotateX(Math.PI/2), gold); rim.position.y = .005; hilt.add(rim);
  const tsuka = new THREE.Mesh(new THREE.CylinderGeometry(.02, .018, .26, 10), navy); tsuka.scale.set(1.1, 1, .85); tsuka.position.y = .14; hilt.add(tsuka);
  const kas = new THREE.Mesh(new THREE.CylinderGeometry(.021, .019, .02, 10), gold); kas.scale.set(1.1, 1, .85); kas.position.y = .27; hilt.add(kas);
  g.add(hilt);
  const root = new THREE.Group(); g.rotation.x = 1.3; g.rotation.z = -.12; root.add(g); root.position.set(.25, .98, -.02);        // 左腰（+x）、柄を前へ、鞘の先は後ろ下へ
  return {g:root, hilt};
}
function _samUpdate(o, dt){
  const S = o.sam || (o.sam = {st:'idle', t:0, dur:.5, cd:0, spCd:2 + Math.random()*3, tgt:null, scan:Math.random()*.4, hit:false, wait:Math.random()*3, mv:false});
  const v = o.v; S.cd -= dt; S.spCd -= dt; S.scan -= dt;
  const pd = Math.hypot(player.pos.x - o.x, player.pos.z - o.z);
  if(S.scan <= 0){ S.scan = .4; let best = null, bd = 1e9; for(const c of _samHostiles()){ if(c.dead || c.gone) continue; if(Math.hypot(c.x - v.x, c.z - v.z) > v.r + 12) continue; const d = Math.hypot(c.x - o.x, c.z - o.z); if(d < bd){ bd = d; best = c; } } S.tgt = best; }
  const T = S.tgt && !S.tgt.dead && !S.tgt.gone ? S.tgt : null;
  let want = 0, run = false;
  const face = (x, z, k)=>{ let dy = Math.atan2(x - o.x, z - o.z) - o.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); o.yaw += dy*Math.min(1, dt*k); };
  const step = (x, z, spd)=>{ const dx = x - o.x, dz = z - o.z, dd = Math.hypot(dx, dz); if(dd < .01) return 0; const st = Math.min(dd, spd*dt); o.x += dx/dd*st; o.z += dz/dd*st; resolveHouses(o); return dd; };
  if(S.st === 'atk' || S.st === 'sp'){
    S.t += dt;
    if(T && S.st === 'atk') face(T.x, T.z, 12);
    if(S.st === 'sp') o.yaw = S.y0 + (Math.min(1, Math.max(0, (S.t/S.dur - .25)/.55)) - .5)*2.6;       // 居合: 体ごと横に薙ぐ
    const hitAt = S.dur*(S.st === 'sp' ? .5 : .55);
    if(!S.hit && S.t >= hitAt){
      S.hit = true; Snd.sfx(S.st === 'sp' ? 'slash' : 'swing');
      if(S.st === 'atk'){ if(T && Math.hypot(T.x - o.x, T.z - o.z) < 3.6) _samHit(T, _SAM_ATK); }
      else {
        const fx = Math.sin(S.y0), fz = Math.cos(S.y0);
        for(const c of _samHostiles()){ if(c.dead || c.gone) continue; const dx = c.x - o.x, dz = c.z - o.z, d = Math.hypot(dx, dz); if(d > 6) continue; const an = Math.acos(Math.max(-1, Math.min(1, (dx*fx + dz*fz)/Math.max(d, 1e-3)))); if(an > 1.35) continue; _samHit(c, _SAM_SP); }
        const m = new THREE.Mesh(new THREE.RingGeometry(1.4, 5.6, 40, 1, Math.PI/2 - 1.3, 2.6).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({color:0xbff0ff, transparent:true, opacity:.55, blending:THREE.AdditiveBlending, side:THREE.DoubleSide, depthWrite:false}));
        m.position.set(o.x, heightAt(o.x, o.z) + 1.0, o.z); m.rotation.y = S.y0; scene.add(m); setTimeout(()=> scene.remove(m), 380);
        burst(new THREE.Vector3(o.x + fx*3, heightAt(o.x, o.z) + 1.1, o.z + fz*3), 0xbff6ff, 18, 4);
      }
    }
    if(S.t >= S.dur){ S.cd = S.st === 'sp' ? .6 : .35; S.st = 'idle'; }
  } else if(T){
    const d = Math.hypot(T.x - o.x, T.z - o.z), rad = T.kind === 'oni' ? 1.5 : .8;
    face(T.x, T.z, 9);
    if(S.spCd <= 0 && d < 5.5 && d > 1.2){ S.st = 'sp'; S.t = 0; S.dur = .8; S.hit = false; S.y0 = Math.atan2(T.x - o.x, T.z - o.z); S.spCd = 5 + Math.random()*2; }
    else if(d < 2.3 + rad){ if(S.cd <= 0){ S.st = 'atk'; S.t = 0; S.dur = .55; S.hit = false; } }
    else { step(T.x, T.z, 8.6); want = 1; run = true; }
  } else {                                                                  // 見張り: 集落の道をゆっくり歩きまわる
    if(S.wait > 0) S.wait -= dt;
    else if(!S.mv){ const p = _vlSpot(v); S.tx = p.x; S.tz = p.z; S.mv = true; }
    else { const dd = step(S.tx, S.tz, 1.1); face(S.tx, S.tz, 5); want = 1; if(dd < .4){ S.mv = false; S.wait = 2 + Math.random()*7; } }
  }
  o.ph += dt*(want ? (run ? 12 : 5.5) : 0); const sw = want ? Math.sin(o.ph)*(run ? .9 : .55) : 0;
  o.g.position.set(o.x, heightAt(o.x, o.z), o.z); o.g.rotation.y = o.yaw; o.g.visible = pd < 120;
  const drawn = !!T || S.st !== 'idle';                                       // 敵を見つけたときだけ刀を抜く
  if(o.kat) o.kat.visible = drawn; if(o.sheath) o.sheath.hilt.visible = !drawn;
  if(o.g.visible){ o.g.updateMatrixWorld(true); _vrmPose(o, sw, false, want); if(drawn) _samPose(o, S); }
}
