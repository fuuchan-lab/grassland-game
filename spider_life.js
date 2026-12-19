// ===== タランチュラと森のクモの巣（patch15 が index.html に差し込む）=====
// 見た目・生態の参考（現存するタランチュラ。とくにメキシカンレッドニーの配色）:
//  ・体は頭胸部と大きな腹部の2つに分かれ、全身が短い毛でおおわれる。脚は8本（4対）で、太く毛深い
//  ・頭胸部の前のもり上がりに8つの小さな眼が集まる。下向きに平行に並ぶ太い牙（鋏角）と、脚に似た1対の触肢
//  ・体は黒〜焦げ茶で、メキシカンレッドニーは脚の関節（膝）がオレンジ赤、腹部に赤みのある毛
//  ・おどすときは前脚と体の前半分を持ち上げて牙を見せる。獲物は足で押さえて牙を突き立てる
//  ・巣穴のまわりに糸を張り、何かが触れた振動で獲物に気づいて飛び出す
const SCORE_SPIDER = 80, SPIDER_ATK = 2;
const spiders = [], webs = [], spiderKilled = new Set();
const spFur = (()=>{                                                                                   // 短い毛のざらつき（灰色の濃淡。素材色と掛け合わせる）
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = '#b4b4b4'; c.fillRect(0,0,128,128);
  for(let i=0;i<1100;i++){ const l = Math.random() < .5; c.strokeStyle = `rgba(${l ? '255,255,255' : '0,0,0'},${rndS(.05,.16)})`; c.lineWidth = rndS(.6,1.3); const x = rndS(0,128), y = rndS(0,128), a = rndS(0,6.3); c.beginPath(); c.moveTo(x,y); c.lineTo(x + Math.cos(a)*rndS(2,6), y + Math.sin(a)*rndS(2,6)); c.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
})();
const spM = {
  body:new THREE.MeshPhongMaterial({color:0x2a211b, map:spFur, shininess:6, specular:0x111111}),
  abd:new THREE.MeshPhongMaterial({color:0x4a2a20, map:spFur, shininess:6, specular:0x111111}),
  leg:new THREE.MeshPhongMaterial({color:0x2c231d, map:spFur, shininess:6, specular:0x111111}),
  knee:new THREE.MeshPhongMaterial({color:0xd8561a, map:spFur, shininess:8}),
  fang:new THREE.MeshPhongMaterial({color:0x180f0c, shininess:60, specular:0x666666}),
  eye:new THREE.MeshPhongMaterial({color:0x050505, shininess:120, specular:0xffffff}),
};
const spLegDef = [{f:.78, w:1.0}, {f:.3, w:1.05}, {f:-.3, w:1.05}, {f:-.8, w:1.1}];                 // 4対の脚: 前へ向く角度と太さ（第1・第4脚が長い）
function buildTarantula(){
  const g = new THREE.Group(), B = new THREE.Group(); B.position.y = .3; g.add(B);
  const mesh = (geo, mat, x,y,z, par)=>{ const m = new THREE.Mesh(geo, mat); m.position.set(x,y,z); (par||B).add(m); return m; };
  mesh(SKSPH, spM.body, 0,.0,.1).scale.set(.2,.09,.24);                                             // 頭胸部（平たい甲羅）
  mesh(SKSPH, spM.body, 0,.055,.2).scale.set(.075,.05,.075);                                           // 眼のもり上がり
  for(let i=0;i<8;i++){ const a = i < 4 ? (i - 1.5)*.55 : (i - 5.5)*.4, r = i < 4 ? .052 : .028; mesh(SKSPH, spM.eye, Math.sin(a)*r*1.05, .09 - (i < 4 ? 0 : -.012), .2 + Math.cos(a)*r*(i < 4 ? 1.1 : .5)).scale.setScalar(.0115); }   // 8つの眼
  const abd = mesh(SKSPH, spM.abd, 0,.03,-.2); abd.scale.set(.27,.22,.34);                              // 腹部（大きくふくらむ）
  for(let i=0;i<3;i++){ const m = mesh(new THREE.ConeGeometry(.016,.07,6).rotateX(-Math.PI/2), spM.body, (i-1)*.022,.0,-.49 - (i === 1 ? .02 : 0)); }   // 糸いぼ
  const P = {B, abd, legs:[], palps:[], fangs:[]};
  for(const sg of [-1,1]){                                                                              // 鋏角（下向きに平行に並ぶ牙）
    const ch = new THREE.Group(); ch.position.set(sg*.04,-.02,.3); B.add(ch);
    mesh(new THREE.CylinderGeometry(.03,.04,.1,8).translate(0,-.05,0), spM.body, 0,0,0, ch);
    const fg = new THREE.Group(); fg.position.y = -.1; ch.add(fg); mesh(new THREE.ConeGeometry(.018,.12,6).translate(0,-.06,0), spM.fang, 0,0,0, fg); fg.rotation.x = .25; P.fangs.push({ch, fg});
  }
  for(const sg of [-1,1]){                                                                              // 触肢（短い脚のような1対）
    const hp = new THREE.Group(); hp.position.set(sg*.085,-.015,.27); B.add(hp);
    const a = new THREE.Group(); hp.add(a); a.rotation.set(0, sg*.15, 0);
    const s1 = mesh(new THREE.CylinderGeometry(.02,.028,.15,7).rotateX(Math.PI/2).translate(0,.0,.075), spM.leg, 0,0,0, a);
    const kn = new THREE.Group(); kn.position.z = .15; a.add(kn); kn.rotation.x = .9;
    mesh(new THREE.CylinderGeometry(.015,.022,.14,7).rotateX(Math.PI/2).translate(0,0,.07), spM.leg, 0,0,0, kn);
    mesh(SKSPH, spM.body, 0,0,.15, kn).scale.set(.026,.024,.036);
    P.palps.push({hp, kn});
  }
  const mkLeg = (side, def, idx)=>{                                                                     // 脚: 腿節→膝（赤い帯）→脛節→跗節
    const hip = new THREE.Group(); hip.position.set(side*.1, .0, .22 - idx*.115); B.add(hip);
    const up = new THREE.Group(); hip.add(up);
    const k = def.w*1.55, L1 = .28*(idx === 0 || idx === 3 ? 1.1 : 1), L2 = .31*(idx === 0 || idx === 3 ? 1.1 : 1), L3 = .19;       // 太くて毛深い脚
    const seg = (len, r0, r1, par)=> mesh(new THREE.CylinderGeometry(r1*k, r0*k, len, 7).rotateZ(-Math.PI/2).translate(len/2,0,0), spM.leg, 0,0,0, par);
    seg(L1, .042, .032, up);
    const kg = new THREE.Group(); kg.position.x = L1; up.add(kg);
    mesh(SKSPH, spM.knee, 0,0,0, kg).scale.setScalar(.03*k);                                        // 膝
    const kband = mesh(new THREE.CylinderGeometry(.03*k,.03*k,.05,7).rotateZ(-Math.PI/2).translate(.025,0,0), spM.knee, 0,0,0, kg);
    seg(L2, .031, .022, kg);
    const fg = new THREE.Group(); fg.position.x = L2; kg.add(fg);
    mesh(SKSPH, spM.knee, 0,0,0, fg).scale.setScalar(.017*k);
    seg(L3, .022, .011, fg);
    return {hip, up, kg, fg, side, idx, f:def.f, ph:0};
  };
  for(const sg of [-1,1]) spLegDef.forEach((d,i)=> P.legs.push(mkLeg(sg, d, i)));
  g.traverse(o=>{ if(o.isMesh) o.castShadow = true; });
  return {g, P};
}
// ---- クモの巣（森の木のあいだに張る円網。糸で地面にもとめられている）----
const webTex = (()=>{
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), R = S/2 - 4; c.translate(S/2, S/2);
  const spokes = 14, ang = Array.from({length:spokes}, (_,i)=> i/spokes*6.283 + rndS(-.08,.08));
  c.strokeStyle = 'rgba(245,245,238,.92)'; c.lineWidth = 1.6;
  for(const a of ang){ c.beginPath(); c.moveTo(0,0); c.lineTo(Math.cos(a)*R*(.93 + .07*Math.random()), Math.sin(a)*R*(.93 + .07*Math.random())); c.stroke(); }          // 放射状の縦糸
  c.lineWidth = 1; c.strokeStyle = 'rgba(235,238,232,.8)';
  for(let r = R*.1, k = 0; r < R*.95; r += R*.06 + k*R*.0017, k++){                                      // うず巻き状の横糸（糸と糸のあいだはたるむ）
    c.beginPath(); for(let i=0;i<=spokes;i++){ const a = ang[i % spokes] + (i === spokes ? 6.283 : 0), rr = r*(1 + rndS(-.015,.015)), x = Math.cos(a)*rr, y = Math.sin(a)*rr;
      if(i === 0) c.moveTo(x,y); else { const am = (a + (ang[(i-1) % spokes] + (i-1 === spokes ? 6.283 : 0)))/2, rm = rr*.965; c.quadraticCurveTo(Math.cos(am)*rm, Math.sin(am)*rm, x, y); } } c.stroke(); }
  c.fillStyle = 'rgba(255,255,250,.55)'; c.beginPath(); c.arc(0,0,R*.05,0,6.3); c.fill();
  const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; return t;
})();
const webMat = new THREE.MeshBasicMaterial({map:webTex, transparent:true, depthWrite:false, side:THREE.DoubleSide, opacity:.9, fog:true});
const webLineMat = new THREE.LineBasicMaterial({color:0xeeeeea, transparent:true, opacity:.55});
const sH = (i, j, k)=>{ const s = Math.sin(i*127.1 + j*311.7 + k*74.7 + NOISE_OFF*2.3)*43758.5453; return s - Math.floor(s); };
const webBroken = new Set();
function buildStringMesh(){                                                                            // 糸の束（白い輪を重ねて、中央を結ぶ）
  const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({color:0xf2f2ea, emissive:0x777770});
  for(let i=0;i<4;i++){ const r = new THREE.Mesh(new THREE.TorusGeometry(.1, .018, 6, 16), m); r.rotation.set(i*.8, i*1.1, i*.5); r.scale.set(1, 1 - i*.06, 1); g.add(r); }
  const k = new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.07,6), new THREE.MeshLambertMaterial({color:0x8a6a40})); g.add(k); return g;
}
function breakWeb(w){                                                                                  // 巣を壊すと糸が5つ落ちる
  if(w.broken) return; w.broken = true; webBroken.add(w.key); scene.remove(w.g);
  burst(new THREE.Vector3(w.x, w.cy, w.z), 0xf4f4ee, 16, 2.5); Snd.sfx('rustle'); popText(new THREE.Vector3(w.x, w.cy + .5, w.z), 'クモの巣を壊した', '#f4f4ee');
  for(let i=0;i<5;i++) dropItem('string', w.x, heightAt(w.x, w.z) + .6, w.z, false);
  if(w.spider && !w.spider.dead && !pstat.dead){ w.spider.provoked = true; }
}
function makeWeb(key, x, z){
  const R = 1.2 + sH(x|0, z|0, 3)*.5, gy = heightAt(x,z), yaw = sH(x|0, z|0, 4)*6.283, grp = new THREE.Group(), cy = gy + R + .12;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(R*2, R*2), webMat); grp.add(m); grp.position.set(x, cy, z); grp.rotation.y = yaw;
  const pts = [];                                                                                          // 地面や木へ引く支え糸
  for(let k=0;k<5;k++){ const a = k/5*6.283 + .3, rx = Math.cos(a)*R*.96, ry = Math.sin(a)*R*.96; const ox = Math.cos(a)*1.3 + rndS(-.4,.4), oz = rndS(-.9,.9); const wx = x + Math.cos(yaw)*(rx + ox) + Math.sin(yaw)*oz, wz = z - Math.sin(yaw)*(rx + ox) + Math.cos(yaw)*oz;
    pts.push(rx, ry, 0, rx + ox, Math.max(heightAt(wx, wz) + .05 - cy, ry - 1.6), oz); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); grp.add(new THREE.LineSegments(lg, webLineMat));
  scene.add(grp);
  const w = {key, x, z, cy, R, yaw, g:grp, shake:0, nx:Math.sin(yaw), nz:Math.cos(yaw), spider:null, kind:'web', name:'クモの巣', baseScale:1, broken:false, dead:false}; webs.push(w);
  if(!spiderKilled.has(key)){                                                                              // 巣の主（足もとの地面に潜んでいる）
    const hx = x + w.nx*.55, hz = z + w.nz*.55; const s = makeSpider(hx, hz); s.web = w; s.homeX = hx; s.homeZ = hz; w.spider = s; }
  return w;
}
function makeSpider(x, z){
  const {g, P} = buildTarantula(), sc = rndS(1.25,1.6); scene.add(g);
  const s = {g, P, name:'タランチュラ', kind:'spider', hp:8, maxHp:8, atk:SPIDER_ATK, dead:false, deadT:0, x, z, y:heightAt(x,z), h:rndS(0,6.28), baseScale:sc, state:'lurk', t:0, flash:0, kb:null,
             target:null, atkT:-1, atkHit:false, atkCd:0, gph:rndS(0,6), v:0, lose:0, provoked:false, web:null, homeX:x, homeZ:z, key:null};
  g.scale.setScalar(sc); g.position.set(x, s.y, z); g.rotation.y = s.h; spiders.push(s); return s;
}
function spiderToucher(w){                                                                                  // 巣に触れているもの（プレイヤーや、巣に迷いこんだ生き物）
  const touch = (px, pz, y0, y1)=>{
    const dx = px - w.x, dz = pz - w.z, dn = dx*w.nx + dz*w.nz, u = dx*w.nz - dz*w.nx;
    if(Math.abs(dn) > .45) return false;
    const yc = Math.max(y0, Math.min(y1, w.cy)); return Math.hypot(u, yc - w.cy) < w.R*.95;
  };
  if(!pstat.dead && touch(player.pos.x, player.pos.z, player.pos.y - EYE, player.pos.y - EYE + 1.7)) return player;
  for(const arr of [slimes, boars, rabbits, flowers, goblins, horses, skeletons]) for(const c of arr){
    if(c.dead || c.gone || Math.abs(c.x - w.x) > 3 || Math.abs(c.z - w.z) > 3) continue;
    if(c === ride.horse) continue;
    if(touch(c.x, c.z, c.y, c.y + (c.kind === 'rabbit' ? .35 : c.kind === 'horse' ? 1.5 : .9))) return c;
  }
  return null;
}
function spiderBite(s, victim){
  if(victim === player){ if(Math.hypot(player.pos.x - s.x, player.pos.z - s.z) < 2.3 + .2*s.baseScale) hurtPlayer(s.atk, s); return; }
  if(victim.dead || victim.gone) return;
  victim.hp -= s.atk; victim.flash = .15; victim.barT = 4; popText(centerOf(victim), `-${s.atk}`, '#ff9a8a'); Snd.sfx('hit'); burst(centerOf(victim), 0xaa2a1a, 6, 2);
  if(victim.hp <= 0){ const keep = addScore; addScore = ()=>{}; try{ killCreature(victim); } finally { addScore = keep; } }                            // 巣で倒れた生き物では点が入らない
}
function killSpider(s){ burst(centerOf(s), 0x3a2a20, 22, 3.5); burst(centerOf(s), 0xd8561a, 8, 2.5); Snd.sfx('squish'); if(s.web) spiderKilled.add(s.web.key);
  const n = 1 + Math.floor(Math.random()*3); for(let i=0;i<n;i++) dropItem('string', s.x, s.y + .5, s.z, false); }                  // 倒すと糸を1〜3個落とす
function updateSpider(s, dt, t){
  const P = s.P;
  if(s.dead){                                                                                              // 脚を内側に丸めて、ひっくり返って動かなくなる
    s.deadT += dt; const k = Math.min(1, s.deadT/.7);
    P.B.rotation.z = Math.PI*k; P.B.position.y = .3 - .13*k;
    for(const L of P.legs){ L.up.rotation.z = .55 + 1.2*k; L.kg.rotation.z = -1.7 - .7*k; L.fg.rotation.z = -.25 - .9*k; }
    const fade = s.deadT > 3.2 ? Math.max(0, 1 - (s.deadT - 3.2)/1.2) : 1; s.g.scale.setScalar(s.baseScale*fade); s.g.position.set(s.x, s.y, s.z);
    if(s.deadT > 4.4 && !s.gone){ scene.remove(s.g); s.gone = true; }
    return;
  }
  s.t += dt; s.atkCd -= dt; s.flash = Math.max(0, s.flash - dt);
  if(s.kb){ s.kb.t -= dt; s.x += s.kb.x*dt; s.z += s.kb.z*dt; if(s.kb.t <= 0) s.kb = null; }
  const w = s.web; let speed = 0, face = s.h;
  if(w && !w.broken){ const tc = spiderToucher(w); w.shake = tc ? Math.min(1, w.shake + dt*6) : Math.max(0, w.shake - dt*1.5); if(tc && !s.target){ s.target = tc; s.state = 'hunt'; s.lose = 0; Snd.sfx('rustle'); } }
  if(s.provoked && !s.target && !pstat.dead){ s.target = player; s.state = 'hunt'; s.lose = 0; }
  const tg = s.target; let dp = 0, toT = s.h;
  if(tg){ const tx = tg === player ? player.pos.x : tg.x, tz = tg === player ? player.pos.z : tg.z; dp = Math.hypot(tx - s.x, tz - s.z); toT = Math.atan2(tx - s.x, tz - s.z);
    const gone = tg === player ? pstat.dead : (tg.dead || tg.gone);
    if(gone || dp > 24 || Math.hypot(s.x - s.homeX, s.z - s.homeZ) > 20 || (dp > 7 && ++s.lose > 90)){ s.target = null; s.provoked = false; s.state = 'back'; s.atkT = -1; } }
  if(s.atkT >= 0){                                                                                         // 威嚇（前半身を高く持ち上げる）→ とびかかって噛みつく
    s.atkT += dt; face = toT;
    if(s.atkT > .42 && !s.atkHit){ s.atkHit = true; if(s.target) spiderBite(s, s.target); Snd.sfx('swing'); }
    if(s.atkT > .85){ s.atkT = -1; s.atkHit = false; s.atkCd = 1.3; }
    speed = s.atkT > .3 && s.atkT < .5 ? 2.5 : 0;
  } else if(s.target){
    face = toT; if(dp > 1.7) speed = 5.2; else if(s.atkCd <= 0){ s.atkT = 0; s.atkHit = false; }
  } else if(s.state === 'back'){
    const dh = Math.hypot(s.homeX - s.x, s.homeZ - s.z); face = Math.atan2(s.homeX - s.x, s.homeZ - s.z); if(dh > .35) speed = 2.6; else { s.state = 'lurk'; s.provoked = false; }
  }
  if(speed > 0){ const nx = s.x + Math.sin(face)*speed*dt, nz = s.z + Math.cos(face)*speed*dt; if(heightAt(nx,nz) > WATER + .25){ s.x = nx; s.z = nz; } }
  for(const tr of trees){ const dx = s.x - tr.x; if(dx > 3 || dx < -3) continue; const dz = s.z - tr.z, d = Math.hypot(dx,dz), m = tr.r + .45; if(d < m && d > 1e-3){ s.x = tr.x + dx/d*m; s.z = tr.z + dz/d*m; } }
  s.y += (heightAt(s.x, s.z) - s.y)*Math.min(1, dt*14);
  let dh2 = face - s.g.rotation.y; dh2 = Math.atan2(Math.sin(dh2), Math.cos(dh2)); s.g.rotation.y += dh2*Math.min(1, dt*(speed > 3 ? 10 : 6)); s.h = s.g.rotation.y;
  s.v += (speed - s.v)*Math.min(1, dt*8); s.gph += dt*s.v*5.2;
  const amp = Math.min(1, s.v/2), a = s.atkT;
  const rear = a >= 0 ? (a < .4 ? Math.sin(a/.4*Math.PI/2) : Math.max(0, 1 - (a - .4)/.4)) : (s.target && dp < 3.2 ? .45 : 0);                // 前を持ち上げる量
  P.B.rotation.x = -.62*rear + (a > .42 && a < .6 ? .4 : 0); P.B.rotation.z = Math.sin(s.gph*.5)*.03*amp; P.B.position.y = .3 + .06*rear + Math.abs(Math.sin(s.gph))*.012*amp + Math.sin(t*1.6 + s.x)*.004;
  P.abd.scale.y = .22*(1 + Math.sin(t*2 + s.x)*.012);
  for(const L of P.legs){                                                                                  // 歩行: 対角の脚が組になって前後に振れ、つま先を持ち上げる
    const grp = (L.idx + (L.side > 0 ? 0 : 1)) % 2, sw = Math.sin(s.gph + grp*Math.PI), lift = Math.max(0, Math.cos(s.gph + grp*Math.PI))*amp;
    const base = L.f + sw*.28*amp*(L.idx < 2 ? 1 : .85), front = L.idx === 0 ? rear : 0;
    L.hip.rotation.y = L.side > 0 ? -base - front*.2 : Math.PI + base + front*.2;
    L.up.rotation.z = .55 + lift*.5 + front*.9 + Math.sin(t*1.3 + L.idx*2 + L.side)*.012 + (a >= 0 && L.idx === 1 ? rear*.35 : 0);
    L.kg.rotation.z = -1.7 - lift*.35 - front*.9; L.fg.rotation.z = -.25 + lift*.1;
  }
  const raise = a >= 0 ? rear : 0, bite = a > .4 && a < .65 ? 1 : 0;
  for(const F of P.fangs){ F.fg.rotation.x = .25 + raise*.45 - bite*.5; F.ch.rotation.x = -raise*.15; }
  for(const pp of P.palps){ pp.hp.rotation.x = Math.sin(t*3 + pp.hp.position.x*30)*.1 - raise*.5; }
  s.g.position.set(s.x, s.y, s.z);
  s.g.scale.setScalar(s.flash > 0 ? s.baseScale*1.07 : s.baseScale);
}
let webT = 0;
function updateSpiders(dt, t, active){
  for(const s of spiders) if(active || s.dead) updateSpider(s, dt, t);
  for(const w of webs){ w.g.scale.setScalar(1 + w.shake*.04*Math.sin(t*28)); }
  for(let i=spiders.length-1;i>=0;i--) if(spiders[i].gone) spiders.splice(i,1);
  if(!active) return;
  webT -= dt; if(webT > 0) return; webT = .6;
  const px = player.pos.x, pz = player.pos.z;
  for(let i=webs.length-1;i>=0;i--){ const w = webs[i];
    if(Math.hypot(w.x - px, w.z - pz) > 125 && !(w.spider && w.spider.target)){ scene.remove(w.g); w.g.traverse(o=>{ if(o.geometry && o.geometry !== undefined && o.isLineSegments) o.geometry.dispose(); }); if(w.spider){ scene.remove(w.spider.g); w.spider.gone = true; } webs.splice(i,1); } }
  const C = 13, R = 95, i0 = Math.floor((px - R)/C), i1 = Math.floor((px + R)/C), j0 = Math.floor((pz - R)/C), j1 = Math.floor((pz + R)/C);
  for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){
    const key = 'cw' + i + ',' + j; if(sH(i,j,1) > .8 || webBroken.has(key) || webs.some(w=>w.key === key)) continue;
    const x = (i + sH(i,j,2))*C, z = (j + sH(i,j,3))*C; if(Math.hypot(x - px, z - pz) > R || Math.hypot(x - px, z - pz) < 10) continue;
    const y = heightAt(x,z); if(forestAt(x,z) < .22 || y < WATER + 1 || y > 24 || seaD(x,z) > -SAND_W || nearRuin(x,z,14) || inVillage(x,z,45) || Math.hypot(x - SPAWN.x, z - SPAWN.z) < 30) continue;
    makeWeb(key, x, z);
  }
}
