// ===== ジャイアントクラブ（アカテガニを参考にした巨大ガニ）=====
// 体力15・攻撃力3・武器ダメージ20%カット。浜辺（砂地）にすむ。大きさはプレイヤーより少し高い（約1.9m）。
// アカテガニ: 甲羅は四角ぎみで赤〜朱色（褐色のまだら）、目は短い眼柄の先、はさみは赤く先がうすい色。歩脚は4対で、横へ歩く。
const crabs = [];
const CRAB_ATK = 3, CRAB_SCORE = 80;
const crabOK = (x, z)=> heightAt(x, z) > WATER + .12 && seaD(x, z) > -SAND_W - 6 && seaD(x, z) < 8;
const crabTex = (()=>{
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = '#c4361c'; c.fillRect(0, 0, 256, 256);
  for(let i=0;i<260;i++){ c.fillStyle = `rgba(${Math.random() < .5 ? '120,28,14' : '236,110,50'},${rndS(.06, .22)})`; c.beginPath(); c.arc(rndS(0, 256), rndS(0, 256), rndS(3, 18), 0, 6.3); c.fill(); }
  for(let i=0;i<120;i++){ c.fillStyle = 'rgba(70,16,8,.35)'; c.beginPath(); c.arc(rndS(0, 256), rndS(0, 256), rndS(.8, 2.2), 0, 6.3); c.fill(); }
  c.strokeStyle = 'rgba(90,20,10,.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(128, 40); c.lineTo(128, 220); c.moveTo(70, 120); c.lineTo(186, 120); c.stroke();      // 甲羅のみぞ（H字）
  const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; return t;
})();
const crabShell = new THREE.MeshPhongMaterial({map:crabTex, shininess:55, specular:0x553322}), crabRed = new THREE.MeshPhongMaterial({color:0xc83a20, shininess:50, specular:0x442211}),
      crabDark = new THREE.MeshPhongMaterial({color:0x8e2614, shininess:40}), crabTip = new THREE.MeshPhongMaterial({color:0xeadfc8, shininess:30}), crabBelly = new THREE.MeshPhongMaterial({color:0xe6c9a0, shininess:20}), crabEye = new THREE.MeshPhongMaterial({color:0x080606, shininess:120, specular:0xffffff});
function buildCrab(){
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const P = {body, legs:[], claws:[]}; const sph = new THREE.SphereGeometry(1, 20, 14);
  const el = (par, m, rx, ry, rz, x, y, z)=>{ const o = new THREE.Mesh(sph, m); o.scale.set(rx, ry, rz); o.position.set(x, y, z); par.add(o); return o; };
  const shell = el(body, crabShell, .52, .2, .44, 0, .52, 0); shell.scale.y = .2;                       // 甲羅: 幅広の四角ぎみ
  el(body, crabShell, .46, .12, .38, 0, .6, -.01);                                                       // 甲羅の盛り上がり
  el(body, crabShell, .5, .05, .1, 0, .5, .4);                                                           // 前縁
  el(body, crabBelly, .4, .1, .34, 0, .36, 0);                                                           // 腹側（淡い色）
  for(const sg of [-1, 1]){                                                                              // 目: 短い眼柄の先に黒い目
    const st = new THREE.Mesh(new THREE.CylinderGeometry(.022, .026, .13, 8), crabRed); st.position.set(sg*.14, .67, .38); st.rotation.x = -.25; body.add(st);
    el(body, crabEye, .045, .05, .05, sg*.14, .74, .4);
  }
  const mouth = el(body, crabDark, .16, .045, .05, 0, .5, .44);                                          // 口まわり
  // 歩脚（左右4本ずつ）
  const zs = [.26, .1, -.07, -.23];
  for(const sg of [-1, 1]) zs.forEach((z0, i)=>{
    const root = new THREE.Group(); root.position.set(sg*.45, .42, z0); root.scale.x = sg; body.add(root);
    const up = new THREE.Group(); root.add(up); up.rotation.z = .7;
    up.add(new THREE.Mesh(new THREE.CylinderGeometry(.052, .042, .36, 7).rotateZ(-Math.PI/2).translate(.18, 0, 0), crabRed));
    const knee = new THREE.Group(); knee.position.x = .36; up.add(knee); knee.rotation.z = -1.9;
    el(knee, crabDark, .05, .05, .05, 0, 0, 0);
    knee.add(new THREE.Mesh(new THREE.CylinderGeometry(.04, .026, .56, 7).rotateZ(-Math.PI/2).translate(.28, 0, 0), crabRed));
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.026, .09, 6).rotateZ(-Math.PI/2).translate(.6, 0, 0), crabDark); knee.add(tip);
    root.rotation.y = sg*(i < 2 ? -1 : 1)*(.18 + (i === 0 || i === 3 ? .22 : 0));
    P.legs.push({root, up, knee, sg, i, ry: root.rotation.y});
  });
  // はさみ（右が少し大きい）
  for(const sg of [-1, 1]){
    const arm = new THREE.Group(); arm.position.set(sg*.36, .5, .36); body.add(arm);
    const sc = sg > 0 ? 1.18 : 1;
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(.06, .052, .36, 8).translate(0, .18, 0), crabRed); upper.rotation.set(1.2, 0, -sg*.5); arm.add(upper);
    const elbow = new THREE.Group(); elbow.position.copy(new THREE.Vector3(0, .36, 0).applyEuler(upper.rotation)).add(arm.position.clone().multiplyScalar(0)); arm.add(elbow);
    el(elbow, crabDark, .065, .065, .065, 0, 0, 0);
    const fore = new THREE.Group(); fore.rotation.set(-.9, sg*.3, 0); elbow.add(fore);
    const palm = el(fore, crabRed, .14*sc, .12*sc, .21*sc, 0, 0, .18*sc);
    const fix = new THREE.Mesh(new THREE.ConeGeometry(.058*sc, .26*sc, 8).rotateX(Math.PI/2).translate(0, -.045*sc, .5*sc), crabRed); fore.add(fix);
    const fixTip = new THREE.Mesh(new THREE.ConeGeometry(.02*sc, .09*sc, 6).rotateX(Math.PI/2).translate(0, -.045*sc, .66*sc), crabTip); fore.add(fixTip);
    const jaw = new THREE.Group(); jaw.position.set(0, .045*sc, .34*sc); fore.add(jaw);
    jaw.add(new THREE.Mesh(new THREE.ConeGeometry(.05*sc, .26*sc, 8).rotateX(Math.PI/2).translate(0, 0, .13*sc), crabRed));
    jaw.add(new THREE.Mesh(new THREE.ConeGeometry(.018*sc, .09*sc, 6).rotateX(Math.PI/2).translate(0, 0, .3*sc), crabTip));
    P.claws.push({arm, upper, elbow, fore, jaw, sg});
  }
  g.traverse(o=>{ if(o.isMesh){ o.castShadow = true; o.frustumCulled = false; } });
  return {g, P};
}
function makeCrab(x, z){
  const {g, P} = buildCrab(), sc = rndS(2.15, 2.4); scene.add(g);
  const c = {g, P, name:'ジャイアントクラブ', kind:'crab', hp:15, maxHp:15, dead:false, deadT:0, x, z, y:heightAt(x, z), yaw:rndS(0, 6.28), baseScale:sc, tx:x, tz:z, tt:rndS(1, 4), side:Math.random() < .5 ? 1 : -1, v:0, ph:rndS(0, 6.3),
             cd:1, wind:-1, aggro:0, flash:0, kb:null, barT:0, rest:rndS(0, 3), snap:0};
  g.scale.setScalar(sc); g.position.set(x, c.y, z); crabs.push(c); return c;
}
function spawnCrabNear(){
  const px = player.pos.x, pz = player.pos.z; if(seaD(px, pz) < -SAND_W - 130) return;
  for(let i=0;i<40;i++){ const a = rndS(0, 6.283), r = rndS(22, 85), x = px + Math.cos(a)*r, z = pz + Math.sin(a)*r;
    if(!crabOK(x, z) || seaD(x, z) < -SAND_W + 3 || crabs.some(m=>!m.dead && Math.hypot(m.x - x, m.z - z) < 8)) continue; return makeCrab(x, z); }
}
let crabSpawnT = 0;
function updateCrab(c, dt, t){
  const sc = c.baseScale, P = c.P;
  if(c.dead){
    c.deadT += dt; c.g.rotation.z += (Math.PI - c.g.rotation.z)*Math.min(1, dt*4); c.g.position.set(c.x, c.y + .3*sc*Math.min(1, c.deadT*2), c.z);
    for(const L of P.legs){ L.knee.rotation.z += (-1.0 - L.knee.rotation.z)*Math.min(1, dt*3); }
    if(c.deadT > 4){ const k = Math.max(0, 1 - (c.deadT - 4)/1.2); c.g.scale.setScalar(sc*k); if(k <= 0){ scene.remove(c.g); c.gone = true; } }
    return;
  }
  const dx = player.pos.x - c.x, dz = player.pos.z - c.z, d = Math.hypot(dx, dz);
  c.cd -= dt; c.aggro -= dt; c.tt -= dt; c.rest -= dt; c.flash = Math.max(0, c.flash - dt);
  const chase = !pstat.dead && (d < 11 || c.aggro > 0) && d < 40 && Math.abs(player.pos.y - EYE - c.y) < 5;
  let spd = 0, ty = c.yaw, face = false;
  if(chase){
    const th = Math.atan2(dx, dz); ty = th; face = true;
    if(c.wind >= 0){ c.wind -= dt; if(c.wind < 0){ c.snap = .3; if(d < 3.4){ hurtPlayer(CRAB_ATK, c); } c.cd = 1.5; } }
    else if(d > 2.5) spd = 3.5;
    else if(c.cd <= 0){ c.wind = .5; }
    let df = th - c.yaw; df = Math.atan2(Math.sin(df), Math.cos(df)); c.yaw += df*Math.min(1, dt*9);
    if(spd > 0){ const nx = c.x + Math.sin(c.yaw)*spd*dt, nz = c.z + Math.cos(c.yaw)*spd*dt; if(crabOK(nx, nz) && seaD(nx, nz) > -SAND_W - 16){ c.x = nx; c.z = nz; } else spd = 0; }
  } else {
    c.wind = -1;
    if(c.rest > 0){ spd = 0; }
    else {
      if(c.tt <= 0 || Math.hypot(c.tx - c.x, c.tz - c.z) < 1){
        if(Math.random() < .4){ c.rest = rndS(1.5, 5); c.tt = c.rest; }
        else for(let i=0;i<14;i++){ const a = rndS(0, 6.283), r = rndS(4, 12), x = c.x + Math.cos(a)*r, z = c.z + Math.sin(a)*r; if(crabOK(x, z) && seaD(x, z) > -SAND_W + 2){ c.tx = x; c.tz = z; c.tt = rndS(4, 9); c.side = Math.random() < .5 ? 1 : -1; break; } }
      }
      const vx = c.tx - c.x, vz = c.tz - c.z, vl = Math.hypot(vx, vz) || 1; const th = Math.atan2(vx, vz); ty = th - c.side*Math.PI/2;                       // 横歩き
      let df = ty - c.yaw; df = Math.atan2(Math.sin(df), Math.cos(df)); c.yaw += df*Math.min(1, dt*4);
      if(Math.abs(df) < .8){ spd = 1.1; const nx = c.x + vx/vl*spd*dt, nz = c.z + vz/vl*spd*dt; if(crabOK(nx, nz)) { c.x = nx; c.z = nz; } else { spd = 0; c.tt = 0; } }
    }
  }
  if(c.kb){ c.kb.t -= dt; c.x += c.kb.x*dt; c.z += c.kb.z*dt; if(c.kb.t <= 0) c.kb = null; }
  c.v += (spd - c.v)*Math.min(1, dt*6); c.y += (heightAt(c.x, c.z) - c.y)*Math.min(1, dt*10);
  c.ph += dt*(c.v > .15 ? 4 + c.v*2.6 : 0);
  c.g.position.set(c.x, c.y, c.z); c.g.rotation.set(0, c.yaw, 0); c.g.scale.setScalar(c.flash > 0 ? sc*1.04 : sc);
  P.body.position.y = Math.abs(Math.sin(c.ph))*.012*Math.min(1, c.v) + (c.wind > 0 ? .0 : 0);
  // 歩脚: 交互の三点支持（前・後ろ脚と中脚が反対の位相）
  const mv = Math.min(1, c.v/1.2);
  for(const L of P.legs){ const ph = c.ph + ((L.i + (L.sg > 0 ? 0 : 1)) % 2)*Math.PI, s = Math.sin(ph), lift = Math.max(0, Math.cos(ph));
    L.root.rotation.y = L.ry + s*.3*mv; L.up.rotation.z = .7 + lift*.35*mv; L.knee.rotation.z = -1.9 - lift*.25*mv + (c.rest > 0 ? 0 : 0); }
  // はさみ: ふだんは胸の前でゆらゆら、威嚇・攻撃では高く構え、ふり下ろす
  const alert = chase ? 1 : 0;
  for(const C of P.claws){
    const wave = Math.sin(t*1.6 + C.sg*1.3 + c.x)*.05;
    let up = .0 + alert*.35, spread = .0 + alert*.25, close = .35 + .25*Math.sin(t*2.4 + C.sg);                                                      // close: 指の開き（大きいほど開く）
    if(c.wind > 0){ const p = 1 - c.wind/.5; up = .35 + p*.5; spread = .25 + p*.1; close = .8; }
    if(c.snap > 0){ const p = c.snap/.3; up = .5 - (1 - p)*.7; close = 0; }
    C.arm.rotation.x = -up + wave; C.arm.rotation.y = C.sg*spread*.5;
    C.jaw.rotation.x = -close*.6; C.fore.rotation.x = -.9 + (c.snap > 0 ? .5*(c.snap/.3) : 0) - alert*.2;
  }
  if(c.snap > 0) c.snap -= dt;
}
function crabAll(dt, t){
  for(const c of crabs){ if(c.gone) continue; if(c.dead) continue; const d = Math.hypot(c.x - player.pos.x, c.z - player.pos.z); if(d > 140){ scene.remove(c.g); c.gone = true; continue; } if(d < 120) updateCrab(c, dt, t); }
  crabSpawnT -= dt; let n = 0; for(const c of crabs) if(!c.dead && !c.gone) n++;
  if(crabSpawnT <= 0 && n < 6){ spawnCrabNear(); crabSpawnT = n < 2 ? .6 : 3; }
}
