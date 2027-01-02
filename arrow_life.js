// ---------- 矢（testpatch4 が差し込む）: 生き物に刺さる・落ちた矢は拾える・神弓は破魔矢 ----------
const AR_STAY = 180, AR_FIRE_STAY = 8, AR_CAP = 40;                     // 刺さった矢・落ちた矢は3分で消える（火矢は燃えつきる）
const _arHm = {white:new THREE.MeshLambertMaterial({color:0xf6f1e6, emissive:0x4a463c}), red:new THREE.MeshLambertMaterial({color:0xc8241c, emissive:0x3a0806}), gold:new THREE.MeshPhongMaterial({color:0xe6b93c, emissive:0x4a3406, shininess:90}), dark:new THREE.MeshLambertMaterial({color:0x2c2420, side:THREE.DoubleSide}), feather:new THREE.MeshLambertMaterial({color:0xfbf8f0, emissive:0x55524a, side:THREE.DoubleSide})};
// 破魔矢: 白い矢柄、金の先（鋭くない鏑）、紅白の巻き、黒い帯の入った大きな白羽、鈴と紅白の紙
function buildHamaya(){
  const g = new THREE.Group(), M = _arHm, cyl = (r, len, z, m)=>{ const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10).rotateX(Math.PI/2), m); o.position.z = z; g.add(o); return o; };
  cyl(.009, .78, .39, M.white); cyl(.013, .03, -.005, M.red);
  for(const [z, m, l] of [[.245, M.gold, .016], [.275, M.red, .04], [.315, M.white, .022], [.337, M.red, .016], [.74, M.gold, .03]]) cyl(.012, l, z, m);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(.022, 12, 8), M.gold); tip.scale.z = 1.7; tip.position.z = .81; g.add(tip); cyl(.014, .025, .77, M.red);
  const vane = (w0, z0, z1, m, off)=>{ const sh = new THREE.Shape(); sh.moveTo(z0, .008); sh.lineTo(z0 - .02, w0); sh.lineTo(z1 - .05, w0*.9); sh.lineTo(z1, .008); sh.closePath(); const o = new THREE.Mesh(new THREE.ShapeGeometry(sh).rotateY(-Math.PI/2), m); o.position.x = off; return o; };
  for(let i=0;i<3;i++){ const f = new THREE.Group(); f.add(vane(.05, .045, .235, M.feather, 0)); for(const s of [-.0012, .0012]){ f.add(vane(.047, .07, .1, M.dark, s)); f.add(vane(.049, .135, .155, M.dark, s)); } f.rotation.z = i*2.094; g.add(f); }
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(.0025, .0025, .07, 5), M.red); cord.position.set(0, -.045, .29); g.add(cord);
  const bell = new THREE.Mesh(new THREE.SphereGeometry(.022, 12, 10), M.gold); bell.position.set(0, -.095, .29); g.add(bell);
  const slit = new THREE.Mesh(new THREE.BoxGeometry(.046, .006, .008), M.dark); slit.position.set(0, -.103, .29); g.add(slit);
  for(const [dx, m, len] of [[-.012, M.white, .12], [.012, M.red, .1]]){ const p = new THREE.Mesh(new THREE.PlaneGeometry(.018, len).translate(0, -len/2, 0).rotateY(Math.PI/2), m); p.material = m.clone(); p.material.side = THREE.DoubleSide; p.position.set(dx, -.008, .33); p.rotation.x = -.45; g.add(p); }
  return g;
}
const _arRay = new THREE.Raycaster(), _arZ = new THREE.Vector3(0, 0, 1);
function _arDrop(a){                                                                  // 刺さっていた矢を外して、下へ落とす
  scene.attach(a.mesh); a.stick = null; a.dud = true; a.rest = false; a.vel.set(0, 0, 0);
}
function _arStick(a, c, dir, p0, p1, hd){                                             // 当たった生き物に矢を立てる。できなければ false
  const root = c.g || c.mesh; if(!root || !root.parent || !root.visible || c.gone) return false;
  const meshes = []; (function walk(o){ if(o.userData.arrow || o.userData.hair || !o.visible) return; if(o.isMesh && o.material && !(o.material.transparent && o.material.opacity < .6)) meshes.push(o); for(const k of o.children) walk(k); })(root);
  root.updateMatrixWorld(true); const back = radiusOf(c)*2 + 1; _arRay.set(p0.clone().addScaledVector(dir, -back), dir); _arRay.far = back + p0.distanceTo(p1) + radiusOf(c)*2;   // 矢がもう体の中まで進んでいても、手前の面を拾う
  let tip = null; try{ const h = _arRay.intersectObjects(meshes, false)[0]; if(h) tip = h.point.clone().addScaledVector(dir, .1); }catch(e){}
  if(!tip){ const q = centerOf(c), on = p0.clone().lerp(p1, hd); tip = q.clone().lerp(on, .45); }        // 形のすき間を抜けたときは、中心寄りに立てる
  a.mesh.position.copy(tip).addScaledVector(dir, -.84); a.mesh.quaternion.setFromUnitVectors(_arZ, dir); a.mesh.updateMatrixWorld(true);
  for(const o of a.mesh.children.slice()) if(o.userData.flame) a.mesh.remove(o);
  a.mesh.userData.arrow = true; root.attach(a.mesh); a.stick = {c, root, at:root.position.clone()}; a.ttl = a.fire ? AR_FIRE_STAY : AR_STAY; a.vel.set(0, 0, 0);
  return true;
}
function _arRemove(i){ const a = BW.arrows[i]; if(a.mesh.parent) a.mesh.parent.remove(a.mesh); BW.arrows.splice(i, 1); }
// ---------- プレイヤーに刺さる矢（ゴブリンの矢）----------
let _arMe = null; const _arOnMe = [], AR_ME_CAP = 6;
function arStickPlayer(from, vel){
  if(!_arMe){ _arMe = new THREE.Group(); scene.add(_arMe); }
  while(_arOnMe.length >= AR_ME_CAP) _arMeRemove(0);
  const feet = player.pos.y - EYE, dir = vel.clone().normalize(), flat = new THREE.Vector3(dir.x, 0, dir.z).normalize();
  const h = Math.max(.4, Math.min(EYE*.86, from.y - feet)), tip = new THREE.Vector3(player.pos.x, feet + h, player.pos.z).addScaledVector(flat, -.07);   // 体の手前の面に、先がうまる
  _arMePlace(); const body = buildArrowObj(); body.position.copy(tip).addScaledVector(dir, -.84); body.quaternion.setFromUnitVectors(_arZ, dir); body.userData.arrow = true; body.updateMatrixWorld(true); _arMe.attach(body);
  // 一人称では、前から受けた矢が画面の下に突き立って見える
  let view = null; const d = dir.clone().applyQuaternion(camera.getWorldQuaternion(new THREE.Quaternion()).invert());
  if(d.z > .25){ const c = new THREE.Vector3(Math.max(-.4, Math.min(.4, d.x)), -.38, .84).normalize(), at = new THREE.Vector3((Math.random() - .5)*.34, -.36 - Math.random()*.06, -.42);
    view = buildArrowObj(); view.position.copy(at).addScaledVector(c, -.6); view.scale.setScalar(.72); view.quaternion.setFromUnitVectors(_arZ, c); view.userData.arrow = true;
    view.traverse(o=>{ if(o.isMesh){ o.material = o.material.clone(); o.material.depthTest = false; o.renderOrder = 998; o.frustumCulled = false; } }); camera.add(view); }
  _arOnMe.push({body, view, ttl:AR_STAY});
}
function _arMeRemove(i){ const a = _arOnMe[i]; _arMe.remove(a.body); if(a.view) camera.remove(a.view); _arOnMe.splice(i, 1); }
function _arMePlace(){ _arMe.position.set(player.pos.x, player.pos.y - EYE, player.pos.z); _arMe.rotation.y = player.yaw; _arMe.updateMatrixWorld(true); }
function _arMeTick(dt){
  if(!_arMe) return; _arMePlace(); _arMe.visible = viewMode !== 0;
  for(let i=_arOnMe.length-1;i>=0;i--){ const a = _arOnMe[i]; a.ttl -= dt; if(a.view) a.view.visible = viewMode === 0; if(a.ttl <= 0 || pstat.dead) _arMeRemove(i); }
}
function updateArrows(dt){
  _arMeTick(dt);
  let still = 0;
  for(let i=BW.arrows.length-1;i>=0;i--){
    const a = BW.arrows[i]; a.age = (a.age || 0) + dt;
    if(a.stick){                                                                      // 生き物に刺さっている
      a.ttl -= dt; const S = a.stick;
      if(a.ttl <= 0 || ++still > AR_CAP){ _arRemove(i); continue; }
      if(S.c.gone || S.root.parent === null || !S.root.visible || S.root.position.distanceTo(S.at) > 6) _arDrop(a); else S.at.copy(S.root.position);
      continue;
    }
    if(a.rest){                                                                       // 地面や木に残っている。近づけば拾える
      a.ttl -= dt; if(a.ttl <= 0 || ++still > AR_CAP){ _arRemove(i); continue; }
      const m = a.mesh.position, dy = m.y - (player.pos.y - EYE);
      if(!a.fire && !a.holy && a.age > .5 && !pstat.dead && Math.hypot(player.pos.x - m.x, player.pos.z - m.z) < 1.25 && dy > -1.5 && dy < 2.8){
        inv.arrow++; popText(new THREE.Vector3(m.x, m.y + .6, m.z), '矢 +1', '#f6ecd0'); Snd.sfx('pick', .6); renderGear(); if(bagOpen) renderBag(); _arRemove(i); }
      continue;
    }
    const p0 = a.mesh.position.clone(); a.vel.y -= (a.dud ? 14 : 4)*dt; const p1 = p0.clone().addScaledVector(a.vel, dt); if(!a.dud) a.life -= dt;
    let hit = null, hd = 1e9; const seg = p1.clone().sub(p0), L2 = seg.lengthSq() || 1e-6;
    if(!a.dud) for(const c of targetsList()){
      if(c.kind === 'web' || c.kind === 'rock' || (a.holy && !_mkHostile(c))) continue;
      const q = centerOf(c), r = radiusOf(c) + .12, u = Math.max(0, Math.min(1, q.clone().sub(p0).dot(seg)/L2)), cl = p0.clone().addScaledVector(seg, u);
      if(cl.distanceTo(q) < r && u < hd){ hd = u; hit = c; }
    }
    if(hit){
      if(a.holy){ _npcKill++; try{ damageCreature(hit, +(a.dmg*(hit.kind === 'skel' ? 1.5 : 1)).toFixed(2), true); } finally { _npcKill--; } } else damageCreature(hit, a.sacred && hit.kind === 'skel' ? +(a.dmg*1.5).toFixed(2) : a.dmg, true);
      if(a.fire) ignite(hit); burst(a.mesh.position.clone().lerp(p1, hd), a.fire ? 0xff7a20 : 0xd8c090, a.fire ? 22 : 5, a.fire ? 3 : 2);
      if(hit.kind === 'slime') _arRemove(i);                                                             // スライムには刺さらない
      else if(!_arStick(a, hit, seg.clone().normalize(), p0, p1, hd)){ a.dud = true; a.vel.set(0, -.01, 0); }      // 群れの小魚は立てる形がないので、矢はそこで落ちる
      continue;
    }
    const ground = heightAt(p1.x, p1.z) + .03; let stop = p1.y < ground;
    if(!stop && !a.dud) for(const tr of _treesNear(p1.x, p1.z)){ if(Math.abs(tr.x - p1.x) > 2 || Math.abs(tr.z - p1.z) > 2) continue; if(Math.hypot(tr.x - p1.x, tr.z - p1.z) < tr.r*.7 && p1.y < tr.gy + 7){ if(p1.y - ground > 2.2){ a.dud = true; a.vel.set(0, 0, 0); } else stop = true; break; } }
    if(a.dud && a.vel.x === 0 && a.vel.z === 0 && a.vel.y === 0) continue;
    a.mesh.position.copy(p1); if(a.vel.lengthSq() > 1) a.mesh.quaternion.setFromUnitVectors(_arZ, a.vel.clone().normalize());
    if(stop){
      if(a.dud){ const d = _arZ.clone().applyQuaternion(a.mesh.quaternion); d.y = 0; if(d.lengthSq() < 1e-4) d.set(1, 0, 0); a.mesh.quaternion.setFromUnitVectors(_arZ, d.normalize()); a.mesh.position.y = ground + .02; }      // 落ちた矢は横になる
      for(const o of a.mesh.children.slice()) if(o.userData.flame) a.mesh.remove(o);
      a.rest = true; a.vel.set(0, 0, 0); a.ttl = a.holy ? 10 : a.fire ? AR_FIRE_STAY : AR_STAY;
    } else if(!a.dud && a.life <= 0){ a.dud = true; a.vel.multiplyScalar(.2); }            // 飛距離の先では、勢いを失って落ちる
  }
}
