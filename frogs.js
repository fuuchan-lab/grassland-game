// ===== 川べりのカエル（環境生物・攻撃できない）。トノサマガエルの体つき: 緑と水色 =====
var frogs = [], _frg = {T:0, proto:{}};
const FROG_MAX = 16;
function _frogSkin(base, spot, line){                                  // 背の模様: 不ぞろいの黒っぽい斑と、背中線
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const c = cv.getContext('2d'), r = mulberry(77);
  c.fillStyle = base; c.fillRect(0, 0, 256, 256);
  for(let i=0;i<900;i++){ c.fillStyle = r() < .5 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.09)'; c.beginPath(); c.arc(r()*256, r()*256, 1 + r()*2.4, 0, 6.283); c.fill(); }
  c.fillStyle = spot; for(let i=0;i<46;i++){ const x = r()*256, y = r()*256; c.beginPath(); c.ellipse(x, y, 4 + r()*11, 3 + r()*8, r()*3, 0, 6.283); c.fill(); }
  c.fillStyle = line; c.fillRect(186, 0, 12, 256);                      // u=.75 が体の真上
  for(const x of [158, 226]) c.fillRect(x, 0, 6, 256);                  // 左右の背側の隆起
  const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function _frogProto(kind){
  if(_frg.proto[kind]) return _frg.proto[kind];
  const C = kind === 'blue' ? {base:'#63bcd6', spot:'rgba(16,62,86,.82)', line:'#dff6ff', limb:0x58afca, dark:0x1f5a70, belly:0xeef8f6}
                            : {base:'#5f9a2c', spot:'rgba(24,34,10,.85)', line:'#cfe56a', limb:0x6a9a34, dark:0x2e3d12, belly:0xf0eed2};
  const skin = new THREE.MeshPhongMaterial({map:_frogSkin(C.base, C.spot, C.line), shininess:60, specular:0x55665a}), limb = new THREE.MeshPhongMaterial({color:C.limb, shininess:55, specular:0x44554a}),
        dark = new THREE.MeshPhongMaterial({color:C.dark, shininess:40}), belly = new THREE.MeshPhongMaterial({color:C.belly, shininess:50}),
        gold = new THREE.MeshPhongMaterial({color:0xd8a62a, shininess:120, specular:0xffffff}), black = new THREE.MeshPhongMaterial({color:0x080806, shininess:140, specular:0xffffff});
  const g = new THREE.Group(), body = new THREE.Group(); body.name = 'body'; g.add(body);
  const sph = new THREE.SphereGeometry(1, 20, 14), Z = sph.clone().rotateX(Math.PI/2);       // 前後を軸にした球（模様の u=.75 が真上）
  const el = (par, m, rx, ry, rz, x, y, z, geo)=>{ const o = new THREE.Mesh(geo || sph, m); o.scale.set(rx, ry, rz); o.position.set(x, y, z); par.add(o); return o; };
  const torso = new THREE.Group(); torso.position.set(0, .075, -.01); torso.rotation.x = -.34; body.add(torso);      // すわった姿勢（胸を上げる）
  el(torso, skin, .066, .05, .105, 0, 0, 0, Z);                          // 胴
  el(torso, skin, .045, .03, .06, 0, -.004, -.082, Z);                   // 腰
  el(torso, belly, .058, .034, .095, 0, -.022, .006);
  el(torso, skin, .056, .034, .062, 0, .008, .092, Z);                   // 頭
  el(torso, skin, .034, .022, .042, 0, .006, .134, Z);                   // とがりぎみの吻
  el(torso, belly, .046, .018, .062, 0, -.016, .1);                      // のど
  el(torso, dark, .047, .003, .056, 0, -.0055, .103);                    // 口の線
  const sac = new THREE.Group(); sac.name = 'sac'; torso.add(sac);
  for(const s of [-1, 1]){
    el(torso, skin, .022, .02, .024, s*.031, .034, .092);                // 目の盛り上がり
    el(torso, gold, .017, .017, .017, s*.039, .042, .096);
    el(torso, black, .0045, .0075, .014, s*.0545, .043, .098);           // 横長の瞳
    el(torso, dark, .003, .016, .016, s*.052, .012, .066);               // 鼓膜
    el(torso, black, .0035, .0035, .0035, s*.012, .022, .16);           // 鼻孔
    el(sac, new THREE.MeshPhongMaterial({color:0xdcdcc8, transparent:true, opacity:.9, shininess:90}), .02, .02, .02, s*.052, -.014, .075);   // ほおの鳴嚢（左右一対）
  }
  const V = (x, y, z)=> new THREE.Vector3(x, y, z);
  const bone = (par, a, b, r0, r1, m)=>{ const d = b.clone().sub(a), o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, d.length(), 9), m); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); par.add(o); el(par, m, r1, r1, r1, b.x, b.y, b.z); return o; };
  for(const s of [-1, 1]){
    // 前あし: 4本指
    bone(body, V(s*.042, .072, .056), V(s*.074, .042, .044), .017, .012, limb);
    bone(body, V(s*.074, .042, .044), V(s*.062, .008, .082), .012, .007, limb);
    for(let k=0;k<4;k++){ const a = (-.7 + k*.45)*s + s*.1; bone(body, V(s*.062, .008, .082), V(s*.062 + Math.sin(a)*.03, .003, .082 + Math.cos(a)*.03), .004, .0025, limb); }
    // 後ろあし: 長い もも・すね・足を折りたたむ。水かきのある5本指
    const leg = new THREE.Group(); leg.name = s < 0 ? 'legL' : 'legR'; leg.position.set(s*.036, .05, -.085); body.add(leg);
    const O = V(s*.036, .05, -.085), P = (x, y, z)=> V(s*x, y, z).sub(O);
    const hip = P(.036, .05, -.085), knee = P(.128, .05, -.002), heel = P(.07, .022, -.112), foot = P(.112, .008, -.055);
    bone(leg, hip, knee, .027, .014, skin); bone(leg, knee, heel, .017, .009, limb); bone(leg, heel, foot, .009, .006, limb);
    const tips = [];
    for(let k=0;k<5;k++){ const a = (-.5 + k*.32)*s + s*.55, len = [.034,.047,.062,.076,.05][k], tip = V(foot.x + Math.sin(a)*len, foot.y - .004, foot.z + Math.cos(a)*len); tips.push(tip); bone(leg, foot, tip, .0042, .0022, limb); }
    const web = new THREE.BufferGeometry(), pos = [];
    for(let k=0;k<4;k++){ const a = tips[k].clone().lerp(foot, .22), b = tips[k+1].clone().lerp(foot, .22); pos.push(foot.x, foot.y, foot.z, a.x, a.y, a.z, b.x, b.y, b.z); }
    web.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); web.computeVertexNormals();
    const wm = new THREE.Mesh(web, new THREE.MeshPhongMaterial({color:C.dark, transparent:true, opacity:.7, side:THREE.DoubleSide})); leg.add(wm);
  }
  g.traverse(o=>{ if(o.isMesh) o.castShadow = true; });
  return _frg.proto[kind] = g;
}
function makeFrog(x, z, kind){
  const g = _frogProto(kind || (Math.random() < .6 ? 'green' : 'blue')).clone(true), sc = rndS(1.25, 1.7); g.scale.setScalar(sc); scene.add(g);
  const f = {g, sc, body:g.getObjectByName('body'), legs:[g.getObjectByName('legL'), g.getObjectByName('legR')], sac:g.getObjectByName('sac'), x, z, y:0, h:Math.random()*6.283, hop:null, wait:rndS(1, 6), call:-1, callT:rndS(1, 9), ph:Math.random()*6};
  f.sac.visible = false; f.y = Math.max(heightAt(x, z), WATER - .03); g.position.set(x, f.y, z); g.rotation.y = f.h; frogs.push(f); return f;
}
function _frogSpot(x, z){ const hb = heightAt(x, z); return riverLat(x, z) < 20 && hb > WATER - .9 && hb < WATER + 1.1 && seaD(x, z) < -SAND_W; }
function _frogSpawn(){
  const s0 = riverAlong(player.pos.x, player.pos.z);
  for(let i=0;i<30;i++){
    const s = s0 + rndS(-55, 55), side = Math.random() < .5 ? -1 : 1;
    for(let off=4;off<=16;off+=.7){
      const p = riverPt(s, side*off), hb = heightAt(p.x, p.z);
      if(hb < (Math.random() < .3 ? WATER - .15 : WATER + .02) || hb > WATER + .7 || !_frogSpot(p.x, p.z)) continue;
      const d = Math.hypot(p.x - player.pos.x, p.z - player.pos.z); if(d < 8 || d > 60) break;
      makeFrog(p.x, p.z); return;
    }
  }
}
function updateFrogs(dt, t, active){
  if(!active) return;
  _frg.T -= dt; if(_frg.T <= 0){ _frg.T = .7; if(frogs.length < FROG_MAX && riverLat(player.pos.x, player.pos.z) < 90) _frogSpawn(); }
  for(let i=frogs.length-1;i>=0;i--){
    const f = frogs[i], d = Math.hypot(f.x - player.pos.x, f.z - player.pos.z);
    if(d > 80){ scene.remove(f.g); frogs.splice(i, 1); continue; }
    f.g.visible = d < 45;
    const swim = heightAt(f.x, f.z) < WATER - .04;
    f.wait -= dt;
    if(!f.hop && (f.wait <= 0 || d < 2.5 && f.wait < 3)){                  // ときどき跳ねる（近づくと逃げる）
      const away = d < 2.5 ? Math.atan2(f.x - player.pos.x, f.z - player.pos.z) : f.h + rndS(-1.4, 1.4);
      for(let k=0;k<8;k++){ const a = away + (k ? rndS(-2.5, 2.5) : 0), r = d < 2.5 ? rndS(1.2, 2) : rndS(.5, 1.3), x = f.x + Math.sin(a)*r, z = f.z + Math.cos(a)*r;
        if(!_frogSpot(x, z)) continue; f.h = a; f.hop = {t:0, x0:f.x, z0:f.z, x, z}; break; }
      f.wait = rndS(3, 9);
    }
    let lift = 0, kick = 0;
    if(f.hop){ const H = f.hop; H.t += dt/.42; const u = Math.min(1, H.t); f.x = H.x0 + (H.x - H.x0)*u; f.z = H.z0 + (H.z - H.z0)*u; lift = Math.sin(u*Math.PI)*.35; kick = Math.sin(Math.min(1, u*1.3)*Math.PI);
      if(u >= 1){ f.hop = null; if(heightAt(f.x, f.z) < WATER - .04 && d < 30) burst(new THREE.Vector3(f.x, WATER, f.z), 0xdff4ff, 6, 1.2); } }
    f.y = Math.max(heightAt(f.x, f.z), WATER - .05*f.sc);                   // 水の上では、目と背を出して浮かぶ
    f.g.position.set(f.x, f.y + lift + (swim && !f.hop ? Math.sin(t*2 + f.ph)*.008 : 0), f.z);
    f.g.rotation.y = f.h; f.body.rotation.x = -kick*.35;
    for(const L of f.legs){ L.scale.set(1 - .45*kick, 1, 1 + .5*kick); L.position.z = -.085 - .05*kick; }
    f.callT -= dt;
    if(f.callT <= 0 && !f.hop){ f.call = 0; f.callT = (tod > .72 || tod < .25) ? rndS(3, 9) : rndS(8, 20); if(d < 40) mobVoice(f.x, f.z, 'frog', 40); }
    if(f.call >= 0){ f.call += dt; const on = f.call < 1.1 && (f.call % .4) < .28; f.sac.visible = on; if(on){ const k = 1 + .25*Math.sin(f.call*90); for(const m of f.sac.children) m.scale.setScalar(.022*k); } if(f.call > 1.2){ f.call = -1; f.sac.visible = false; } }
  }
}
