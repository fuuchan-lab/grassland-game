// ===== マタンゴ（patch75）: 森にすむキノコの魔物（このゲームのオリジナルの姿）。胞子を飛ばし、胞子はしばらくその場に残る =====
// ※ 前のほうのコードから呼ばれるので、関数宣言と var だけで書く
var _matM, matT, _sporeTex;
function matangoMats(){
  if(_matM) return _matM;
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = '#6b3a5c'; c.fillRect(0,0,256,256);
  for(let i=0;i<500;i++){ c.fillStyle = Math.random() < .5 ? 'rgba(40,16,40,.25)' : 'rgba(170,100,120,.18)'; c.beginPath(); c.arc(rndS(0,256), rndS(0,256), rndS(2,7), 0, 6.3); c.fill(); }
  for(let i=0;i<34;i++){ const x = rndS(0,256), y = rndS(0,200), r = rndS(6,15); c.fillStyle = '#e8d27a'; c.beginPath(); c.ellipse(x, y, r, r*.75, rndS(0,3), 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,245,190,.7)'; c.beginPath(); c.arc(x - r*.2, y - r*.2, r*.35, 0, 6.3); c.fill(); }
  const cap = new THREE.CanvasTexture(cv); cap.wrapS = THREE.RepeatWrapping;
  const P = o=> new THREE.MeshPhongMaterial(o);
  return _matM = {cap:P({map:cap, bumpMap:cap, bumpScale:.4, shininess:24, side:THREE.DoubleSide}), gill:P({color:0xd9c49a, shininess:4, side:THREE.DoubleSide}), gillLine:P({color:0x9a805c}), stem:P({color:0xe6dcc2, shininess:8}), shade:P({color:0xc2b391, shininess:6}),
    eye:P({color:0x2a1400, emissive:0xffb020, shininess:80}), mouth:P({color:0x3a1c22}), moss:P({color:0x55702c, shininess:3}), root:P({color:0x8a7454, shininess:4})};
}
function buildMatango(){
  const M = matangoMats(), g = new THREE.Group(), body = new THREE.Group(), P = {body}; g.add(body);
  const add = (par, geo, mat, x, y, z)=>{ const m = new THREE.Mesh(geo, mat); m.position.set(x||0, y||0, z||0); par.add(m); return m; };
  add(body, new THREE.LatheGeometry([[.02,.17],[.23,.2],[.29,.32],[.26,.52],[.19,.74],[.17,.92],[.19,1.02]].map(a=> new THREE.Vector2(a[0], a[1])), 22), M.stem);      // ふくらんだ柄の胴
  add(body, new THREE.TorusGeometry(.2,.035,8,24), M.shade, 0, .83, 0).rotation.x = Math.PI/2;                                                                          // つば
  const cap = new THREE.Group(); cap.position.y = 1.0; body.add(cap); P.cap = cap;
  const dome = add(cap, new THREE.SphereGeometry(.56, 34, 18, 0, 6.2832, 0, 1.62), M.cap, 0, -.02, 0); dome.scale.y = .72;
  add(cap, new THREE.TorusGeometry(.545,.035,8,40), M.cap, 0, -.045, 0).rotation.x = Math.PI/2;
  add(cap, new THREE.RingGeometry(.14,.55,36), M.gill, 0, -.05, 0).rotation.x = Math.PI/2;
  for(let i=0;i<28;i++){ const a = i/28*6.2832, l = add(cap, new THREE.BoxGeometry(.008,.025,.36), M.gillLine, Math.sin(a)*.35, -.062, Math.cos(a)*.35); l.rotation.y = a; }      // ひだ
  for(const [x,y,z,s] of [[.2,.36,.1,.07],[-.27,.3,-.08,.055],[.02,.39,-.2,.045]]) add(cap, SKSPH, M.moss, x, y - .02, z).scale.set(s, s*.45, s);
  for(const sg of [-1,1]){
    const e = add(body, SKSPH, M.eye, sg*.085, .74, .185); e.scale.set(.042,.028,.02); e.rotation.z = sg*.35;                                                            // 光る目
    const br = add(body, new THREE.BoxGeometry(.1,.022,.03), M.shade, sg*.09, .79, .19); br.rotation.z = sg*.45;
  }
  const mouth = add(body, SKSPH, M.mouth, 0, .62, .235); mouth.scale.set(.065,.02,.02); P.mouth = mouth;
  P.arms = []; P.legs = [];
  for(const sg of [-1,1]){
    const a = new THREE.Group(); a.position.set(sg*.22, .6, 0); body.add(a); add(a, new THREE.CylinderGeometry(.055,.035,.3,9).translate(0,-.15,0), M.stem); add(a, SKSPH, M.shade, 0, -.31, 0).scale.set(.055,.05,.055); a.rotation.z = sg*.55; P.arms.push(a);
    const l = new THREE.Group(); l.position.set(sg*.14, .24, 0); g.add(l); add(l, new THREE.CylinderGeometry(.09,.08,.2,10).translate(0,-.1,0), M.stem); add(l, SKSPH, M.root, 0, -.2, .03).scale.set(.12,.06,.15);
    for(let i=-1;i<=1;i++){ const r = add(l, new THREE.ConeGeometry(.028,.15,6).translate(0,.075,0), M.root, i*.06, -.215, .1); r.rotation.x = Math.PI/2; r.rotation.z = -i*.4; }      // 根の足指
    P.legs.push(l);
  }
  g.traverse(o=>{ if(o.isMesh) o.castShadow = true; });
  return {g, P};
}
function makeMatango(x, z){
  const {g, P} = buildMatango(), sc = rndS(.85,1.15); scene.add(g);
  const m = {g, P, name:'マタンゴ', kind:'matango', hp:MATANGO_HP, maxHp:MATANGO_HP, atk:MATANGO_ATK, dead:false, deadT:0, x, z, y:heightAt(x,z), flash:0, kb:null, baseScale:sc, tx:x, tz:z, tt:0, cd:rndS(1,3), cast:0, shot:false, ph:rndS(0,6), provoked:false};
  g.scale.setScalar(sc); g.position.set(x, m.y, z); matangos.push(m); return m;
}
function sporeTex(){
  if(_sporeTex) return _sporeTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), g = c.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba(255,255,220,1)'); g.addColorStop(.35,'rgba(214,224,110,.75)'); g.addColorStop(1,'rgba(150,120,170,0)'); c.fillStyle = g; c.fillRect(0,0,64,64);
  return _sporeTex = new THREE.CanvasTexture(cv);
}
function makeSpore(from, to){                                              // 傘から飛んで、ねらった場所に数秒ただよう
  const N = 90, pos = new Float32Array(N*3), seed = [];
  for(let i=0;i<N;i++) seed.push({a:rndS(0,6.28), r:Math.sqrt(Math.random())*SPORE_R, y:rndS(.15,1.7), w:rndS(.4,1.4), p:rndS(0,6.3)});
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({map:sporeTex(), size:.5, transparent:true, opacity:.9, depthWrite:false});
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; scene.add(pts);
  const s = {pts, seed, from, to, t:0, cd:0, x:from.x, y:from.y, z:from.z};
  spores.push(s); return s;
}
function updateSpores(dt){
  for(let i=spores.length-1;i>=0;i--){
    const s = spores[i]; s.t += dt; s.cd -= dt;
    const u = Math.min(1, s.t/SPORE_FLY), e = u*(2 - u);
    s.x = s.from.x + (s.to.x - s.from.x)*e; s.z = s.from.z + (s.to.z - s.from.z)*e; s.y = s.from.y + (s.to.y - s.from.y)*e + Math.sin(u*Math.PI)*.7;
    const gy = Math.max(heightAt(s.x, s.z), s.y - 1.2), spread = .2 + .8*e, P = s.pts.geometry.attributes.position;
    s.seed.forEach((q, k)=>{ const a = q.a + s.t*.35*q.w; P.setXYZ(k, s.x + Math.cos(a)*q.r*spread, (u < 1 ? s.y + (q.y - .8)*spread*.6 : gy + q.y + Math.sin(s.t*1.6*q.w + q.p)*.18), s.z + Math.sin(a)*q.r*spread); });
    P.needsUpdate = true;
    const left = SPORE_FLY + SPORE_STAY - s.t; s.pts.material.opacity = .9*Math.min(1, Math.max(0, left/1.2));
    if(u > .6 && left > .5 && s.cd <= 0 && !pstat.dead && Math.hypot(player.pos.x - s.x, player.pos.z - s.z) < SPORE_R + .15 && Math.abs(player.pos.y - EYE - gy) < 2.2){ s.cd = 1.3; hurtPlayer(MATANGO_ATK); toast('胞子を吸い込んだ！'); }
    if(left <= 0){ scene.remove(s.pts); s.pts.geometry.dispose(); s.pts.material.dispose(); spores.splice(i,1); }
  }
}
function updateMatango(m, dt, t){
  const P = m.P;
  if(m.dead){                                                              // しおれて、ちぢんで消える
    m.deadT += dt; const u = Math.min(1, m.deadT/.9);
    P.body.rotation.x = -u*1.3; P.cap.scale.set(1, 1 - u*.45, 1); m.g.position.set(m.x, m.y + u*.05 - Math.max(0, m.deadT - 2)*.3, m.z); m.g.scale.setScalar(m.baseScale*Math.max(.3, 1 - Math.max(0, m.deadT - 2)*.25));
    if(m.deadT > 4.5 && !m.gone){ scene.remove(m.g); m.gone = true; }
    return;
  }
  m.cd -= dt; m.flash = Math.max(0, m.flash - dt); m.ph += dt;
  if(m.kb){ m.kb.t -= dt; m.x += m.kb.x*dt; m.z += m.kb.z*dt; if(m.kb.t <= 0) m.kb = null; }
  const dx = player.pos.x - m.x, dz = player.pos.z - m.z, d = Math.hypot(dx, dz), see = !pstat.dead && (d < 13 || (m.provoked && d < 24)), toP = Math.atan2(dx, dz);
  let speed = 0, face = m.g.rotation.y, puff = 0;
  if(m.cast > 0){                                                          // 胞子をためて、傘をふるわせて放つ
    m.cast += dt; face = toP; puff = Math.min(1, m.cast/.8);
    if(m.cast > .8 && !m.shot){ m.shot = true; const y = m.y + 1.1*m.baseScale; makeSpore({x:m.x, y, z:m.z}, {x:player.pos.x, y:player.pos.y - EYE + .9, z:player.pos.z}); mobVoice(m.x, m.z, 'spore', 40); }
    if(m.cast > 1.15){ m.cast = 0; m.cd = rndS(4,6); }
  } else if(see){
    face = toP;
    if(d < SPORE_RANGE && m.cd <= 0){ m.cast = .001; m.shot = false; }
    else if(d > SPORE_RANGE - 1.5) speed = 1.7;
    else if(d < 3.6){ speed = 1.1; face = toP + Math.PI; }                 // 近づかれると、後ずさる
  } else {
    m.tt -= dt;
    if(m.tt <= 0 || Math.hypot(m.tx - m.x, m.tz - m.z) < .8){ for(let i=0;i<8;i++){ const a = rndS(0,6.283), r = rndS(2,8), x = m.x + Math.cos(a)*r, z = m.z + Math.sin(a)*r; if(forestAt(x,z) > .3 && heightAt(x,z) > WATER+.4){ m.tx = x; m.tz = z; break; } } m.tt = rndS(6,14); }
    if(m.tt > 4){ speed = .6; face = Math.atan2(m.tx - m.x, m.tz - m.z); }
  }
  if(speed > 0){ const nx = m.x + Math.sin(face)*speed*dt, nz = m.z + Math.cos(face)*speed*dt; if(heightAt(nx,nz) > WATER+.3){ m.x = nx; m.z = nz; } else m.tt = 0; }
  for(const tr of trees){ const ax = m.x - tr.x; if(ax > 2 || ax < -2) continue; const az = m.z - tr.z, dd = Math.hypot(ax, az), k = tr.r + .35; if(dd < k && dd > 1e-3){ m.x = tr.x + ax/dd*k; m.z = tr.z + az/dd*k; } }
  const q = {x:m.x, z:m.z}; resolveRuin(q); m.x = q.x; m.z = q.z; m.y = heightAt(m.x, m.z);
  let dh = face - m.g.rotation.y; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); m.g.rotation.y += dh*Math.min(1, dt*6);
  const w = speed > 0 ? Math.sin(m.ph*(speed > 1 ? 9 : 5)) : 0;
  P.legs[0].rotation.x = w*.55; P.legs[1].rotation.x = -w*.55;
  P.body.rotation.z = w*.07; P.body.rotation.x = m.cast > 0 ? (m.cast < .8 ? -.18*puff : .28) : 0;
  P.body.scale.set(1, 1 + Math.sin(m.ph*2.2)*.018 - .12*puff*(m.shot ? 0 : 1), 1);
  P.cap.scale.setScalar(1 + (m.shot && m.cast > 0 ? .05 : .2*puff)); P.cap.rotation.z = m.cast > 0 ? Math.sin(t*45)*.06*puff : Math.sin(m.ph*1.3)*.03;
  P.arms.forEach((a, i)=>{ const sg = i ? 1 : -1; a.rotation.z = sg*(.55 + 1.1*puff); a.rotation.x = -w*.3*sg; });
  P.mouth.scale.y = .02 + .035*puff;
  m.g.position.set(m.x, m.y + Math.abs(w)*.03, m.z); m.g.scale.setScalar(m.flash > 0 ? m.baseScale*1.07 : m.baseScale);
}
function spawnMatangoNear(){                                               // 森の中にだけ、たくさん現れる
  for(let i=0;i<30;i++){
    const a = rndS(0,6.283), r = rndS(NO_SPAWN,100), x = player.pos.x + Math.cos(a)*r, z = player.pos.z + Math.sin(a)*r, y = heightAt(x,z);
    if(forestAt(x,z) < .5 || y < WATER+.7 || y > 40 || seaD(x,z) > -SAND_W || nearRuin(x,z,14) || Math.hypot(x-SPAWN.x, z-SPAWN.z) < 40 || inVillage(x,z,45)) continue;
    if(villagesNear(x,z).some(v=> Math.hypot(x-v.x, z-v.z) < v.r + 8)) continue;
    return makeMatango(x,z);
  }
}
function matangoTick(dt, t){
  let near = 0;
  for(const m of matangos){ updateMatango(m, dt, t); if(m.dead || m.gone) continue; const d = Math.hypot(m.x-player.pos.x, m.z-player.pos.z); if(d > 170){ scene.remove(m.g); m.gone = true; } else if(d < 120){ near++; const ox = m.x, oz = m.z; resolveHouses(m); if(m.x !== ox || m.z !== oz){ m.g.position.x = m.x; m.g.position.z = m.z; } } }
  for(let i=matangos.length-1;i>=0;i--) if(matangos[i].gone) matangos.splice(i,1);
  updateSpores(dt);
  matT = (matT || 0) - dt;
  if(near < 8 && matT <= 0){ spawnMatangoNear(); matT = near < 4 ? .5 : 3; }
}
