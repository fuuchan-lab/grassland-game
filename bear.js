// ===== ツキノワグマ（patch75）=====
// ※ 前のほうのコードから呼ばれるので、関数宣言と var だけで書く
// 調べた特徴: 体は黒く、胸に三日月（V字）の白い模様。耳は大きく丸く、左右に離れてつく。鼻面は明るい褐色で下あごは白っぽい。首のまわりの毛が長い。目は小さい。
var _bearM, bearT;
function bearMats(){
  if(_bearM) return _bearM;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = '#18151a'; c.fillRect(0,0,128,128);
  for(let i=0;i<1300;i++){ const x = rndS(0,128), y = rndS(0,128), l = rndS(5,15), g = rndS(8,52)|0; c.strokeStyle = `rgba(${g+6},${g},${g},${rndS(.3,.7)})`; c.lineWidth = rndS(.6,1.5); c.beginPath(); c.moveTo(x,y); c.lineTo(x+rndS(-2,2), y+l); c.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  const P = (o)=> new THREE.MeshPhongMaterial(o);
  return _bearM = {fur:P({map:t, bumpMap:t, bumpScale:.45, shininess:9, specular:0x1c1c24}), muzzle:P({color:0x8d6a48, bumpMap:t, bumpScale:.5, shininess:6}), chin:P({color:0xb9ab95, shininess:5}), white:P({color:0xf0e9d8, emissive:0x2a2822, shininess:5, side:THREE.DoubleSide}),
    nose:P({color:0x0d0b0c, shininess:70}), eye:P({color:0x140a06, shininess:140, specular:0xffffff}), glint:P({color:0xffffff, emissive:0x888888}), inner:P({color:0x3a2a28, shininess:4}), claw:P({color:0x8c806c, shininess:40}), mouth:P({color:0x6a2226, shininess:30}), pad:P({color:0x231c1b, shininess:10})};
}
function buildBear(){
  const M = bearMats(), g = new THREE.Group(), body = new THREE.Group(), inner = new THREE.Group(), P = {body};
  body.position.set(0, .62, -.42); inner.position.set(0, -.62, .42); body.add(inner); g.add(body);      // 腰を軸に立ち上がる
  const E = (par, rx,ry,rz, x,y,z, mat)=> bE(par, rx,ry,rz, x,y,z, mat || M.fur);
  E(inner,.36,.36,.42, 0,.73,-.36); E(inner,.37,.38,.46, 0,.74,-.02); E(inner,.36,.39,.34, 0,.78,.3); E(inner,.3,.2,.3, 0,1.03,.18);      // 尻・胴・胸・肩の盛り上がり
  E(inner,.245,.255,.26, 0,.9,.52); E(inner,.3,.29,.15, 0,.89,.47);                                                                     // 首と、首まわりの長い毛
  E(inner,.07,.07,.08, 0,.86,-.77);                                                                                                     // 短いしっぽ
  // 胸の月の輪: 胸の表面にそった、V字の白い帯
  { const N = 24, pos = [], idx = [];
    for(let i=0;i<=N;i++){ const u = i/N*2 - 1, a = Math.abs(u), x = u*.235, yc = .575 + .235*Math.pow(a, 1.25), w = .05*(1 - a*a*.85) + .004;
      for(const sg of [-1, 1]){ const y = yc + sg*w, q = 1 - (x/.36)**2 - ((y - .78)/.39)**2, z = .3 + .34*Math.sqrt(Math.max(.04, q)) + .014; pos.push(x, y, z); } }
    for(let i=0;i<N;i++){ const k = i*2; idx.push(k, k+2, k+1, k+1, k+2, k+3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); inner.add(new THREE.Mesh(geo, M.white)); }
  const head = new THREE.Group(); head.position.set(0,.99,.72); inner.add(head); P.head = head;
  E(head,.215,.2,.21, 0,0,0);
  const mz = new THREE.Mesh(new THREE.CylinderGeometry(.062,.112,.22,16).rotateX(Math.PI/2), M.muzzle); mz.position.set(0,-.045,.265); head.add(mz);      // 鼻面（明るい褐色）
  E(head,.064,.058,.045, 0,-.042,.375, M.muzzle); E(head,.052,.036,.032, 0,-.022,.41, M.nose);
  for(const sg of [-1,1]){
    E(head,.105,.11,.05, sg*.165,.19,-.04).rotation.z = -sg*.45; E(head,.062,.066,.022, sg*.166,.19,0, M.inner).rotation.z = -sg*.45;      // 大きくて丸い耳
    E(head,.023,.02,.016, sg*.092,.045,.19, M.eye); E(head,.006,.006,.004, sg*.098,.053,.204, M.glint);                                     // 小さな目
    E(head,.04,.02,.03, sg*.088,.082,.172);                                                                                                  // まぶた
  }
  const jaw = new THREE.Group(); jaw.position.set(0,-.1,.14); head.add(jaw); P.jaw = jaw;
  E(jaw,.068,.033,.13, 0,-.015,.1, M.chin); E(jaw,.048,.012,.1, 0,.014,.1, M.mouth);
  for(const sg of [-1,1]){ const f = new THREE.Mesh(new THREE.ConeGeometry(.012,.05,6).translate(0,.025,0), M.white); f.position.set(sg*.038,.008,.19); jaw.add(f); }      // 牙
  const limb = (par, x, y, z, r0, r1, l0, r2, l1, rear)=>{
    const pv = new THREE.Group(); pv.position.set(x, y, z); par.add(pv);
    if(rear) E(pv,.18,.23,.23, 0,0,0); else E(pv,.15,.19,.17, 0,0,0);
    pv.add(new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, l0, 14).translate(0,-l0/2,0), M.fur));
    const lo = new THREE.Group(); lo.position.y = -l0; pv.add(lo); E(lo, r1,r1,r1, 0,0,0);
    lo.add(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, l1, 14).translate(0,-l1/2,0), M.fur));
    const paw = new THREE.Group(); paw.position.set(0,-l1,.03); lo.add(paw);
    E(paw,.11,.065,rear ? .17 : .14, 0,.01,rear ? .04 : .02); E(paw,.08,.02,.1, 0,-.045,.03, M.pad);
    for(let i=-2;i<=2;i++){ const c = new THREE.Mesh(new THREE.ConeGeometry(.011,.075,5).translate(0,.037,0), M.claw); c.position.set(i*.036,-.012,(rear ? .19 : .14) - Math.abs(i)*.012); c.rotation.x = Math.PI/2 + .45; paw.add(c); }      // 鋭い爪
    return {pv, lo};
  };
  P.legs = [];                                                             // 前左・前右・後左・後右
  for(const sg of [-1,1]) P.legs.push(limb(inner, sg*.23,.7,.32, .14,.11,.34, .085,.3, false));
  for(const sg of [-1,1]) P.legs.push(limb(g, sg*.23,.64,-.42, .17,.115,.3, .09,.28, true));
  g.traverse(o=>{ if(o.isMesh) o.castShadow = true; });
  return {g, P};
}
function makeBear(x, z){
  const {g, P} = buildBear(), sc = rndS(1.05,1.22); scene.add(g);
  const b = {g, P, name:'クマ', kind:'bear', hp:BEAR_HP, maxHp:BEAR_HP, atk:BEAR_ATK, dead:false, deadT:0, x, z, y:heightAt(x,z), state:'wander', t:0, gph:rndS(0,6), flash:0, kb:null, baseScale:sc,
             tx:x, tz:z, tt:0, atkCd:0, atkHit:false, v:0, rear:0, foe:null, retal:false, scan:0, calm:0, voiceT:rndS(3,9), arm:1};
  g.scale.setScalar(sc); g.position.set(x, b.y, z); bears.push(b); return b;
}
function _bearAlive(f){ return f === 'player' ? !pstat.dead : !!f && !f.dead && !f.gone && f.mode !== 'inside'; }
function _bearAt(f){ return f === 'player' ? {x:player.pos.x, z:player.pos.z, y:player.pos.y - EYE} : {x:f.x, z:f.z, y:heightAt(f.x, f.z)}; }
function _bearScan(b){                                                     // 襲う相手: プレイヤー・村人・侍のうち近いもの。攻撃してきた相手は忘れない
  if(b.foe && (!_bearAlive(b.foe) || Math.hypot(_bearAt(b.foe).x - b.x, _bearAt(b.foe).z - b.z) > 40)){ b.foe = null; b.retal = false; }
  let near = null, nd = 1e9; const see = (f, x, z, R)=>{ const d = Math.hypot(x - b.x, z - b.z); if(d < R && d < nd){ nd = d; near = f; } };
  if(!pstat.dead) see('player', player.pos.x, player.pos.z, 15);
  for(const o of villagers){ if(o.dead || o.gone || o.mode === 'inside') continue; see(o, o.x, o.z, 24);
    if(!o.samurai && Math.hypot(o.x - b.x, o.z - b.z) < 16) o.scared = Math.max(o.scared || 0, 6); }                  // 村人はクマに気づくと家へ逃げる
  if(!b.retal && b.calm <= 0) b.foe = near;
}
function _bearHit(b){
  const f = b.foe; if(!_bearAlive(f)) return; const p = _bearAt(f);
  if(Math.hypot(p.x - b.x, p.z - b.z) > 2.3*b.baseScale + .4 || Math.abs(p.y - b.y) > 2.2) return;
  if(f === 'player') hurtPlayer(b.atk, b);
  else { if(f.samurai && f.sam) f.sam.foe = b; _vilHurt(f, b.atk, b); }        // 侍は、自分が襲われたときだけ反撃する
}
function updateBear(b, dt, t){
  const P = b.P;
  if(b.dead){                                                              // 横倒しになり、やがて沈んで消える
    b.deadT += dt; const u = Math.min(1, b.deadT/.8);
    b.rear *= Math.max(0, 1 - dt*5); P.body.rotation.x = -1.1*b.rear;
    b.g.rotation.z = u*u*1.5; b.g.position.set(b.x, b.y + u*.18 - Math.max(0, b.deadT-4)*.4, b.z); b.g.scale.setScalar(b.baseScale);
    if(b.deadT > 8 && !b.gone){ scene.remove(b.g); b.gone = true; }
    return;
  }
  b.t += dt; b.atkCd -= dt; b.calm -= dt; b.flash = Math.max(0, b.flash - dt); b.voiceT -= dt; b.scan -= dt;
  if(b.kb){ b.kb.t -= dt; b.x += b.kb.x*dt*.35; b.z += b.kb.z*dt*.35; if(b.kb.t <= 0) b.kb = null; }      // 大きいので、ほとんど押されない
  if(b.scan <= 0){ b.scan = .4; _bearScan(b); }
  const foe = _bearAlive(b.foe) ? b.foe : null, p = foe ? _bearAt(foe) : null, d = p ? Math.hypot(p.x - b.x, p.z - b.z) : 1e9;
  let speed = 0, face = b.g.rotation.y, rear = 0, headX = .12, jawO = 0, swipe = 0;
  if(!foe && b.state !== 'wander'){ b.state = 'wander'; b.tt = 0; }
  switch(b.state){
    case 'wander':
      if(foe){ b.t = 0; b.state = b.retal ? 'chase' : 'alert'; mobVoice(b.x, b.z, 'bear', 65); break; }
      b.tt -= dt;
      if(b.tt <= 0 || Math.hypot(b.tx-b.x, b.tz-b.z) < 1.2){
        for(let i=0;i<8;i++){ const a = rndS(0,6.283), r = rndS(5,18), x = b.x + Math.cos(a)*r, z = b.z + Math.sin(a)*r; if(forestAt(x,z) > .25 && heightAt(x,z) > WATER+.4){ b.tx = x; b.tz = z; break; } }
        b.tt = rndS(7,14); b.sniff = Math.random() < .4 ? rndS(2,4) : 0;
      }
      if(b.sniff > 0){ b.sniff -= dt; headX = .7 + Math.sin(t*3 + b.gph)*.12; }                  // 地面のにおいをかぐ
      else { speed = 1.0; face = Math.atan2(b.tx-b.x, b.tz-b.z); headX = .3; }
      if(b.voiceT < 0){ mobVoice(b.x, b.z, 'bear', 40); b.voiceT = rndS(12,24); }
      break;
    case 'alert':                                                          // 後ろ脚で立ち上がって、相手を見さだめる
      face = Math.atan2(p.x-b.x, p.z-b.z); rear = 1; headX = .5; jawO = b.t > .5 ? .35 : 0;
      if(b.t > 1.3 || d < 3){ b.state = 'chase'; b.t = 0; }
      break;
    case 'chase':
      face = Math.atan2(p.x-b.x, p.z-b.z); speed = d > 2.0*b.baseScale ? 5.8 : 0; headX = .2;
      if(d <= 2.0*b.baseScale + .2 && b.atkCd <= 0){ b.state = 'attack'; b.t = 0; b.atkHit = false; b.arm = Math.random() < .5 ? 0 : 1; mobVoice(b.x, b.z, 'bear', 60); }
      else if(b.t > 16 && !b.retal){ b.foe = null; b.calm = 6; b.state = 'wander'; b.tt = 0; }      // 追いつけなければあきらめる
      break;
    case 'attack':{                                                        // 立ち上がって、前脚でなぎはらう
      face = Math.atan2(p.x-b.x, p.z-b.z); const u = Math.min(1, b.t/.95);
      rear = .62*Math.sin(Math.min(1, u*1.15)*Math.PI); jawO = .55*Math.sin(u*Math.PI);
      swipe = u < .45 ? -2.3*(u/.45) : u < .65 ? -2.3 + 2.7*((u - .45)/.2) : .4*(1 - (u - .65)/.35);
      if(u > .55 && !b.atkHit){ b.atkHit = true; _bearHit(b); }
      if(u >= 1){ b.state = 'chase'; b.t = 0; b.atkCd = .7; }
      break; }
  }
  if(speed > 0){
    const nx = b.x + Math.sin(face)*speed*dt, nz = b.z + Math.cos(face)*speed*dt;
    if(heightAt(nx,nz) > WATER+.2){ b.x = nx; b.z = nz; } else if(b.state === 'wander') b.tt = 0;
  }
  for(const tr of trees){ const dx = b.x-tr.x; if(dx > 3 || dx < -3) continue; const dz = b.z-tr.z, dd = Math.hypot(dx,dz), m = tr.r + .65; if(dd < m && dd > 1e-3){ b.x = tr.x + dx/dd*m; b.z = tr.z + dz/dd*m; } }
  const q = {x:b.x, z:b.z}; resolveRuin(q); b.x = q.x; b.z = q.z;
  b.y = heightAt(b.x, b.z);
  let dh = face - b.g.rotation.y; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); b.g.rotation.y += dh*Math.min(1, dt*(speed > 3 ? 8 : 5));
  b.v += (speed - b.v)*Math.min(1, dt*5);
  b.rear += (rear - b.rear)*Math.min(1, dt*(b.state === 'attack' ? 12 : 6));
  b.gph += dt*(b.v > .1 ? 1.8 + b.v*1.55 : 0);
  const gallop = b.v > 3.5, amp = gallop ? .75 : .42, k = Math.min(1, b.v/.6), offs = gallop ? [0, .35, 1.9, 2.25] : [0, Math.PI, Math.PI*1.45, Math.PI*.45];
  P.legs.forEach((l,i)=>{ const s = Math.sin(b.gph + offs[i]); let a = s*amp*k, lo = Math.max(0, -Math.sin(b.gph + offs[i] + .6))*amp*1.1*k;
    if(i < 2){ a += b.rear*.55; lo -= b.rear*.5;                            // 立ち上がると前脚は前に下げる
      if(b.state === 'attack' && i === b.arm){ a = b.rear*.55 + swipe; lo = -.35; } }
    else { a += 0; }
    l.pv.rotation.x = a; l.lo.rotation.x = lo; l.pv.rotation.z = b.state === 'attack' && i === b.arm ? (i ? 1 : -1)*.25*Math.sin(Math.min(1, b.t/.95)*Math.PI) : 0; });
  P.body.rotation.x = -1.1*b.rear + (gallop ? Math.sin(b.gph)*.07 : 0);
  b.g.children.forEach(c=>{ if(c !== P.body) c.position.y = .64 + (gallop ? Math.abs(Math.sin(b.gph))*.04 : 0); });
  P.body.position.y = .62 + (gallop ? Math.abs(Math.sin(b.gph))*.07 : b.v > .3 ? Math.abs(Math.sin(b.gph))*.018 : 0);
  P.head.rotation.x += (headX + b.rear*.55 - P.head.rotation.x)*Math.min(1, dt*9); P.head.rotation.y = b.state === 'alert' ? Math.sin(t*2.6)*.2 : 0;
  P.jaw.rotation.x += (jawO - P.jaw.rotation.x)*Math.min(1, dt*14);
  b.g.position.set(b.x, b.y, b.z);
  b.g.scale.setScalar(b.flash > 0 ? b.baseScale*1.04 : b.baseScale);
}
function spawnBearNear(){                                                  // 森の奥にだけ現れる（集落の中と、始まりの場所の近くには出ない）
  for(let i=0;i<40;i++){
    const a = rndS(0,6.283), r = rndS(NO_SPAWN,105), x = player.pos.x + Math.cos(a)*r, z = player.pos.z + Math.sin(a)*r, y = heightAt(x,z);
    if(forestAt(x,z) < .5 || y < WATER+.7 || y > 40 || seaD(x,z) > -SAND_W || nearRuin(x,z,20) || Math.hypot(x-SPAWN.x, z-SPAWN.z) < 60 || inVillage(x,z,45)) continue;
    if(villagesNear(x,z).some(v=> Math.hypot(x-v.x, z-v.z) < v.r + 15)) continue;
    return makeBear(x,z);
  }
}
function bearTick(dt, t){
  let near = 0;
  for(const b of bears){ updateBear(b, dt, t); if(b.dead || b.gone) continue; const d = Math.hypot(b.x-player.pos.x, b.z-player.pos.z); if(d > 180){ scene.remove(b.g); b.gone = true; } else if(d < 130){ near++; const ox = b.x, oz = b.z; resolveHouses(b); if(b.x !== ox || b.z !== oz){ b.g.position.x = b.x; b.g.position.z = b.z; } } }
  for(let i=bears.length-1;i>=0;i--) if(bears[i].gone) bears.splice(i,1);
  bearT = (bearT || 0) - dt;
  if(near < 2 && bearT <= 0){ spawnBearNear(); bearT = near < 1 ? 12 : 30; }
}
