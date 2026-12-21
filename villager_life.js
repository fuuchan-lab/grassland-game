// ---- 村人（NPC）: 集落に住み、道を歩いて暮らす。ダメージは与えられず、攻撃の対象にもならない ----
const villagers = [], _vilPop = new Map();                               // 集落ID → その村人たち
const _vlMat = {};
function _vlM(c){ return _vlMat[c] || (_vlMat[c] = new THREE.MeshLambertMaterial({color:c})); }
const _VL_SKIN = [0xf0cfae, 0xe6bd98, 0xd9a77e, 0xc48f68];
const _VL_HAIR = [0x2a1c14, 0x3b2a1c, 0x5a3b22, 0x1a1a1c, 0x7a5a32, 0x8a8a86];
const _VL_TOP_M = [0x6a4a30, 0x4a5a3a, 0x5a6a80, 0x8a7a58, 0x7a3a2a, 0x3e5a6a];
const _VL_TOP_F = [0xa85a4a, 0x6a7a4a, 0x7a6a9a, 0xb89a58, 0x4a7a7a, 0x9a5a6a];
const _VL_PANT = [0x4a3a2a, 0x3a3a44, 0x5a4a38, 0x35402e];
function _vlPick(a){ return a[Math.floor(Math.random()*a.length)]; }
const _vlHL = new THREE.MeshBasicMaterial({color:0xffffff});
function buildVillager(female, elder, topHex){
  const skin = _vlM(_vlPick(_VL_SKIN)), hairM = _vlM(elder ? 0xcfcfca : _vlPick(_VL_HAIR)), top = _vlM(topHex || _vlPick(female ? _VL_TOP_F : _VL_TOP_M)), pant = _vlM(_vlPick(_VL_PANT));
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const sph = (par, mat, rx,ry,rz, x,y,z)=>{ const m = new THREE.Mesh(SKSPH, mat); m.scale.set(rx,ry,rz); m.position.set(x,y,z); par.add(m); return m; };
  const cyl = (par, mat, r0, r1, len, x,y,z)=>{ const m = new THREE.Mesh(new THREE.CylinderGeometry(r0,r1,len,10).translate(0,-len/2,0), mat); m.position.set(x,y,z); par.add(m); return m; };
  const legs = [], arms = [];
  for(const sg of [-1,1]){                                              // 脚
    const hp = new THREE.Group(); hp.position.set(sg*.09,.86,0); body.add(hp);
    if(female){ cyl(hp, skin, .06,.045,.8, 0,0,0); } else { cyl(hp, pant, .075,.055,.8, 0,0,0); }
    sph(hp, _vlM(0x3a2a1e), .06,.045,.11, 0,-.8,.03);                   // 靴
    legs.push({hp, sg});
  }
  const torso = new THREE.Group(); torso.position.y = .86; body.add(torso);
  const tw = female ? .16 : .2;
  cyl(torso, top, tw*.95, tw, .1, 0,.12,0).scale.set(1,1,.62);          // 腰
  sph(torso, top, tw, .3, tw*.62, 0,.4,0);                              // 胴
  if(female){ const sk = new THREE.Mesh(new THREE.CylinderGeometry(.13,.3,.5,14,1,true).translate(0,-.25,0), top); sk.material = new THREE.MeshLambertMaterial({color:top.color, side:THREE.DoubleSide}); sk.position.y = .1; torso.add(sk); }
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(tw*.98,tw*.98,.05,14).translate(0,.1,0), _vlM(0x3a2a1c)); belt.scale.set(1,1,.64); torso.add(belt);
  cyl(torso, skin, .045,.05,.1, 0,.78,0);                               // 首
  const head = new THREE.Group(); head.position.y = .86; torso.add(head);
  sph(head, skin, .105,.125,.11, 0,.07,0);                              // 頭
  sph(head, hairM, .115,.1,.12, 0,.12,-.012);                           // 髪の上
  sph(head, hairM, .11,.12,.07, 0,.05,-.07);                            // 後ろ髪
  if(female){ sph(head, hairM, .06,.2,.05, -.1,-.03,-.03); sph(head, hairM, .06,.2,.05, .1,-.03,-.03); }
  const eyes = [];
  for(const sg of [-1,1]){ sph(head, _vlM(0xf4f0e8), .02,.022,.012, sg*.04,.08,.098); const e = sph(head, _vlM(0x2a2018), .011,.014,.008, sg*.04,.08,.107); eyes.push(e); sph(head, _vlHL, .0042,.0042,.0032, sg*.04 + .0038,.0865,.1142); sph(head, _vlHL, .0021,.0021,.0016, sg*.04 - .0042,.0742,.1142); }       // 瞳の白いハイライト（大小ふたつ）
  sph(head, skin, .014,.018,.016, 0,.045,.112);                         // 鼻
  sph(head, _vlM(0xa05a54), .026,.007,.01, 0,.0,.1);                    // 口
  if(elder){ sph(head, hairM, .02,.006,.012, -.04,.105,.103); sph(head, hairM, .02,.006,.012, .04,.105,.103); const bd = sph(head, hairM, .06,.05,.04, 0,-.04,.07); }
  for(const sg of [-1,1]){                                              // 腕
    const sh = new THREE.Group(); sh.position.set(sg*(tw + .045),.66,0); torso.add(sh); sh.rotation.z = sg*.06;
    cyl(sh, top, .05,.042,.3, 0,0,0);
    const elb = new THREE.Group(); elb.position.y = -.3; sh.add(elb);
    cyl(elb, female ? skin : top, .042,.034,.28, 0,0,0); sph(elb, skin, .04,.05,.035, 0,-.3,0);
    arms.push({sh, elb, sg});
  }
  g.traverse(o=>{ if(o.isMesh) o.castShadow = false; });
  return {g, body, legs, arms, head, torso};
}
function _vlSpot(v){                                                    // 集落の道のどこか（中心〜家の入口）。道が無ければ中心
  const s = v.paths[Math.floor(Math.random()*v.paths.length)], t = Math.random()*.95, px = s.ax + (s.bx - s.ax)*t, pz = s.az + (s.bz - s.az)*t, a = Math.random()*6.283, d = Math.random()*.9;
  return {x:px + Math.cos(a)*d, z:pz + Math.sin(a)*d};
}
function _vlRoles(v){                                                    // 集落ごとに決まる役割: 鍛冶屋（1〜2人）と村長（1人）
  if(v._roles) return v._roles;
  let hs = 17; const sid = String(v.id); for(let k=0;k<sid.length;k++) hs = (Math.imul(hs, 31) + sid.charCodeAt(k)) >>> 0;
  const r = ()=>{ hs = (Math.imul(hs, 1103515245) + 12345) >>> 0; return (hs >>> 8)/16777216; };
  const n = Math.min(16, Math.max(3, Math.round(v.houses.length*.75))), sm = [Math.floor(r()*n)];
  if(n >= 8 && r() < .55){ let b = Math.floor(r()*n); if(b === sm[0]) b = (b + 1)%n; sm.push(b); }
  let ch = Math.floor(r()*n); for(let k=0;k<n && sm.includes(ch);k++) ch = (ch + 1)%n;
  return v._roles = {sm, ch, n};
}
function _vlRole(v, i){ const R = _vlRoles(v); return R.sm.includes(i) ? 'smith' : R.ch === i ? 'chief' : null; }
function _smithSpot(o){ if(Math.random() < .15) return _vlSpot(o.v); return {x:o.forge.sx + (Math.random() - .5)*1.4, z:o.forge.sz + (Math.random() - .5)*1.0}; }
function _vlHouses(v){ if(v._hs) return v._hs; const k = v.houses.filter(x=>x.type === 'kawara'), p = v.houses.filter(x=>x.type !== 'kawara'); return v._hs = {k, p:p.length ? p : v.houses, chief:k.find(x=>x.chief) || k[0] || null}; }      // 瓦屋根の屋敷と、ふつうの家
function _vlHash(s){ let x = 17; s = String(s); for(let k=0;k<s.length;k++) x = (Math.imul(x, 31) + s.charCodeAt(k)) >>> 0; return ()=>{ x = (Math.imul(x, 1103515245) + 12345) >>> 0; return (x >>> 8)/16777216; }; }
function _vlResidents(v){                                              // 屋敷ごとに、侍1〜3人と女性1〜4人が住む
  const out = [], hs = _vlHouses(v);
  hs.k.forEach((h, q)=>{ const r = _vlHash(h.id), ns = 1 + Math.floor(r()*3), nw = 1 + Math.floor(r()*4); for(let j=0;j<ns;j++) out.push({idx:100 + q*8 + j, house:h, samurai:true, female:false}); for(let j=0;j<nw;j++) out.push({idx:140 + q*8 + j, house:h, samurai:false, female:true}); });
  return out;
}
function makeVillager(v, i, spec){
  const role = spec ? null : _vlRole(v, i), female = spec ? spec.female : role ? false : Math.random() < .5, vm = _vrmClone(female, spec && spec.samurai ? 'samurai' : role), elder = role === 'chief' || (!vm && Math.random() < .18), m = vm || buildVillager(female, elder, role === 'smith' ? 0x2e5aa6 : role === 'chief' ? 0x25252a : null), sc = vm ? (role === 'chief' ? .95 : role === 'smith' ? 1.02 : spec && spec.samurai ? 1.03 : 1) : (elder ? .94 : .97 + Math.random()*.1) * (female ? .95 : 1), h = spec ? spec.house : (role === 'chief' && _vlHouses(v).chief) ? _vlHouses(v).chief : _vlHouses(v).p[i % _vlHouses(v).p.length];
  const d = (HOUSE_DIM[h.type].hz + 2.4)*h.s, p = _vlSpot(v);
  const o = Object.assign(m, {v, x:p.x, z:p.z, tx:p.x, tz:p.z, yaw:Math.random()*6.283, wait:Math.random()*4, ph:Math.random()*6, spd:role === 'chief' ? .55 : elder ? .65 : .9 + Math.random()*.2, wave:0, sc, moving:false, gone:false, idx:i, role, forge:(v._fg && v._fg[i]) || null, work:false, hp:spec && spec.samurai ? 30 : role === 'chief' ? 20 : 10, maxHp:spec && spec.samurai ? 30 : role === 'chief' ? 20 : 10, spec:spec || null, samurai:!!(spec && spec.samurai), dead:false, deadT:0, scared:0, eatP:0, eater:null, mode:'day', stage:0, nt1:.66 + Math.random()*.05, nt2:.26 + Math.random()*.03, ght:0, house:h, cy:0, sub:null, q:null, after:null, leaving:false, sleeper:false, stayOut:false, rolled:false, door:{x:h.x + (HOUSE_DIM[h.type].hz - .2)*h.s*Math.sin(h.yaw), z:h.z + (HOUSE_DIM[h.type].hz - .2)*h.s*Math.cos(h.yaw)}, home:{x:h.x + d*Math.sin(h.yaw), z:h.z + d*Math.cos(h.yaw)}});
  if(o.samurai){ o.rolled = true; o.stayOut = true; o.nt1 = -1; o.nt2 = -2; o.kat = buildKatana(); o.kat.visible = false; o.g.add(o.kat); o.sheath = _samSheath(); o.g.add(o.sheath.g); }      // 侍は夜も外で見張る（刀を持つ）
  else if(tod > o.nt1 || tod < o.nt2){ o.rolled = true; o.stayOut = _vlR(o) < .14; if(!o.stayOut) _vilEnter(o, true); }      // 夜に近づいたときは、すでに家の中にいる
  o.g.scale.setScalar(sc); o.g.rotation.order = 'YXZ'; o.g.position.set(o.x, heightAt(o.x, o.z), o.z); scene.add(o.g); villagers.push(o); return o;
}
function _vlStartChat(o){                                                // 近くの手のあいた村人（1〜2人）を誘って、輪になって立ち話をする
  if(!o.vrm) return; const c = []; for(const q of villagers){ if(q === o || q.dead || q.gone || q.v !== o.v || q.mode !== 'day' || q.chat || q.work || q.role || q.samurai || q.scared > 0 || !q.vrm) continue; const d = Math.hypot(q.x - o.x, q.z - o.z); if(d > 2.2 && d < 16) c.push({q, d}); }
  if(!c.length) return; c.sort((a, b)=> a.d - b.d); const m = [o, c[0].q]; if(c.length > 1 && Math.random() < .5) m.push(c[1].q);
  let cx = 0, cz = 0; for(const q of m){ cx += q.x; cz += q.z; } cx /= m.length; cz /= m.length;
  const G = {m, cx, cz, t:9 + Math.random()*12, end:false}, r = m.length === 2 ? .85 : 1.05, a0 = Math.atan2(o.z - cz, o.x - cx);
  m.forEach((q, k)=>{ const a = a0 + k*6.2832/m.length; q.chat = {g:G, on:false}; q.tx = cx + Math.cos(a)*r; q.tz = cz + Math.sin(a)*r; q.moving = true; q.wait = 0; });
}
function _vlR(o){ const x = Math.sin(o.idx*127.1 + performance.now()*.311 + o.ph*57.3 + o.x*3.7)*43758.5453; return x - Math.floor(x); }      // 世界の乱数は決まった並びなので、夜ごとの運だめしには時刻を混ぜる
function removeVillager(o){ scene.remove(o.g); o.gone = true; }
// ---- 家の中の暮らし: 入口から奥へ歩いて入り、布団で眠る人と、起きたまま屋内で朝まで過ごす人がいる。姿は消えない ----
function _hw(o, lx, lz){ const h = o.house, c = Math.cos(h.yaw), s = Math.sin(h.yaw); return {x:h.x + (lx*c + lz*s)*h.s, z:h.z + (-lx*s + lz*c)*h.s}; }      // 家のローカル座標 → ワールド座標
function _hpts(o){                                                                  // 土間の入口付近 W1、座敷のそば W2、布団の足もと FT、板の間の中ほど T
  const D = HOUSE_DIM[o.house.type], ix0 = -D.hx + HOUSE_T, iz0 = -D.hz + HOUSE_T;
  return {W1:_hw(o, 0, D.hz - 1.5), W2:_hw(o, ix0 + 2.9, .35), FT:_hw(o, ix0 + 1.1, iz0 + 2.35 + .95), T:_hw(o, ix0 + 2.2, -.2), B:_hw(o, -.4, D.hz - 2.3)};
}
function _vilEnter(o, instant){
  const h = o.house, fy = h.y + .18*h.s, P = _hpts(o); o.mode = 'inside'; o.leaving = false; o.moving = false; o.sleeper = _vlR(o) < .6; o.idleW = 4 + Math.random()*8; o.slT = 0;
  if(instant){ const p = o.sleeper ? P.FT : (Math.random() < .5 ? P.W2 : P.T); o.x = p.x + (o.sleeper ? 0 : (Math.random()-.5)*.8); o.z = p.z + (o.sleeper ? 0 : (Math.random()-.5)*.8); o.cy = fy; o.yaw = h.yaw + 3.14; if(o.sleeper) _vilLie(o, true); else { o.sub = 'idle'; o.q = null; } }
  else { o.cy = heightAt(o.x, o.z); o.sub = 'walk'; o.after = o.sleeper ? 'sleep' : 'idle'; o.q = o.sleeper ? [P.W1, P.W2, P.FT] : [P.W1, P.W2]; }
}
function _vilLie(o, instant){ o.sub = 'sleep'; o.slT = instant ? 2 : 0; o.needPose = true; o.q = null; }
function _vilWake(o){                                                              // 朝: 起きて、入口まで歩いて出てくる
  const h = o.house, P = _hpts(o); o.leaving = true; if(o.sub === 'sleep'){ o.g.rotation.set(0, h.yaw, 0); o.cy = h.y + .18*h.s; o.yaw = h.yaw; }
  o.q = o.sleeper ? [P.W2, P.W1, {x:o.door.x, z:o.door.z}] : [P.W1, {x:o.door.x, z:o.door.z}]; o.sub = 'walk'; o.after = 'leave';
}
function _vilArrive(o){
  if(o.after === 'sleep') _vilLie(o, false);
  else if(o.after === 'leave'){ o.leaving = false; o.mode = 'day'; o.sub = null; o.q = null; o.g.rotation.set(0, o.yaw, 0); o.tx = o.home.x; o.tz = o.home.z; o.yaw = Math.atan2(o.home.x - o.x, o.home.z - o.z); o.moving = true; o.wait = 0; }
  else { o.sub = 'idle'; o.idleW = 5 + Math.random()*10; }
}
function _vilInside(o, dt){
  const h = o.house, fy = h.y + .18*h.s, pd = Math.hypot(player.pos.x - o.x, player.pos.z - o.z); let want = 0;
  o.cy += (fy - o.cy)*Math.min(1, dt*5);
  if(o.sub === 'sleep'){
    o.slT += dt; const k = Math.min(1, o.slT/1.4), e = k*k*(3 - 2*k);
    o.g.rotation.set(-Math.PI/2*e, h.yaw, 0); o.g.position.set(o.x, o.cy + .24*h.s*e, o.z);
    o.g.visible = pd < 120;
    if(o.needPose && o.vrm && o.g.visible){ o.needPose = false; o.g.updateMatrixWorld(true); _vrmPose(o, 0, false, 0); }
    return;
  }
  if(o.q && o.q.length){
    const p = o.q[0], dx = p.x - o.x, dz = p.z - o.z, dd = Math.hypot(dx, dz);
    if(dd < .2){ o.q.shift(); if(!o.q.length){ _vilArrive(o); if(o.mode !== 'inside') return; } }
    else { const ty = Math.atan2(dx, dz); let dy = ty - o.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); o.yaw += dy*Math.min(1, dt*5); const st = Math.min(dd, 1.3*dt); o.x += dx/dd*st; o.z += dz/dd*st; want = 1; }
  } else if(o.sub === 'idle'){
    o.idleW -= dt;
    if(o.idleW <= 0){ const P = _hpts(o), c = [P.W2, P.T, P.B, P.W1], p = c[Math.floor(Math.random()*c.length)]; o.q = [{x:p.x + (Math.random()-.5)*.8, z:p.z + (Math.random()-.5)*.8}]; o.after = 'idle'; o.sub = 'walk'; }
  }
  o.ph += dt*want*1.3*5.2; const sw = want ? Math.sin(o.ph)*.55 : 0;
  o.g.rotation.set(0, o.yaw, 0); o.g.position.set(o.x, o.cy, o.z); o.g.visible = pd < 120;
  if(o.vrm){ if(o.g.visible){ o.g.updateMatrixWorld(true); _vrmPose(o, sw, false, want); } }
  else if(o.legs){ o.legs[0].hp.rotation.x = sw; o.legs[1].hp.rotation.x = -sw; }
}
function _vilHurt(o, dmg){                                                 // 村人の体力は、モンスターに対してだけ10
  if(o.dead || o.gone) return; o.hp -= dmg; const p = new THREE.Vector3(o.x, heightAt(o.x, o.z) + 1.7, o.z); popText(p, `-${dmg}`, '#ff9a8a'); burst(p, 0xaa2a1a, 8, 2.5); Snd.sfx('hit');
  if(o.hp <= 0){ o.dead = true; o.deadT = 0; o.moving = false; o.mode = 'day'; o.g.visible = true; (o.v._rs = o.v._rs || []).push({t:90, i:o.idx, spec:o.spec}); }
}
let _vlT = 0;
function updateVillagers(dt){
  updateVillageExtras(dt);
  _vlT -= dt;
  if(_vlT <= 0){                                                        // 近くの集落に村人を住まわせる／遠くなったら片づける
    _vlT = 1.5;
    for(const v of villagesNear(player.pos.x, player.pos.z)){
      const d = Math.hypot(player.pos.x - v.x, player.pos.z - v.z);
      if(d < v.r + 100 && !v._well){ try{ _villageWell(v); }catch(e){ v._well = true; console.warn('village well', e); } }
      if(d < v.r + 100 && !v._ex){ v._ex = true; try{ _villageExtras(v); }catch(e){ console.warn('village extras', e); } }
      if(d < v.r + 100 && !v._fires){ v._fires = true; try{ _villageFires(v); }catch(e){ console.warn('village fires', e); } }
      if(d < v.r + 70 && !_vilPop.has(v.id) && _vrm.done){ const list = [], n = Math.min(16, Math.max(3, Math.round(v.houses.length*.75))); for(let i=0;i<n;i++) list.push(makeVillager(v, i)); for(const sp of _vlResidents(v)) list.push(makeVillager(v, sp.idx, sp)); _vilPop.set(v.id, list); }
    }
    for(const [id, list] of _vilPop){
      const v = list[0].v;
      if(Math.hypot(player.pos.x - v.x, player.pos.z - v.z) > v.r + 150){ for(const o of list) removeVillager(o); _vilPop.delete(id); v._rs = []; }
      else if(v._rs && v._rs.length){ for(let k=v._rs.length-1;k>=0;k--){ v._rs[k].t -= 1.5; if(v._rs[k].t <= 0 && _vrm.done){ list.push(makeVillager(v, v._rs[k].i, v._rs[k].spec)); v._rs.splice(k,1); } } }      // たおれた村人の代わりに、しばらくしてから新しい村人が来る
    }
    for(let i=villagers.length-1;i>=0;i--) if(villagers[i].gone) villagers.splice(i,1);
  }
  for(const w of _wells){ const dx = player.pos.x - w.x, dz = player.pos.z - w.z, d = Math.hypot(dx, dz); if(d < 1.3 && d > .01 && Math.abs(player.pos.y - EYE - heightAt(w.x, w.z)) < 1.2){ player.pos.x = w.x + dx/d*1.3; player.pos.z = w.z + dz/d*1.3; } }      // 井戸の中には入れない
  for(const o of villagers){
    if(o.dead && o.held){ if(o.eater && !o.eater.dead && !o.eater.gone && o.eater.state === 'eat') continue; o.held = false; o.g.scale.setScalar(o.sc0 || 1); o.g.rotation.order = 'XYZ'; }      // 鬼に持ち上げられている間は、鬼の側が位置を決める
    if(o.dead){ o.deadT += dt; const k = Math.min(1, o.deadT/.7); o.g.rotation.set(-Math.PI/2*k, o.yaw, 0); o.g.position.set(o.x, heightAt(o.x, o.z) + .12*k, o.z); o.g.visible = Math.hypot(player.pos.x - o.x, player.pos.z - o.z) < 120; if(o.deadT > 150 && !o.eater) removeVillager(o); continue; }
    if(o.samurai){ _samUpdate(o, dt); continue; }
    if(o.scared > 0) o.scared -= dt;
    const dark = tod > o.nt1 || tod < o.nt2;
    if(!dark){ o.rolled = false; o.stayOut = false; } else if(!o.rolled){ o.rolled = true; o.stayOut = _vlR(o) < .14; }      // 夜ごとに、ときどき（約14%）家に入らず外で過ごす村人がいる（その日による）
    const night = !o.stayOut && (dark || o.scared > 0);                          // 夜は自分の家（決まっている）へ帰る。入口まで歩いて、中に入る
    if(night && o.mode === 'day'){ o.mode = 'goHome'; o.stage = 0; o.tx = o.home.x; o.tz = o.home.z; o.moving = true; o.wait = 0; o.ght = 0; o._fl = false; }
    else if(!night && o.mode === 'goHome') o.mode = 'day';
    else if(!night && o.mode === 'inside' && !o.leaving) _vilWake(o);
    if(o.mode === 'goHome'){                                                           // 帰り道の見まわり: 立ち止まったり、迷ったりしても、必ず家に入る
      o.ght += dt; if(o.wait > 0) o.wait = 0; if(!o.moving && !o._fl){ o.moving = true; o.tx = o.stage === 0 ? o.home.x : o.door.x; o.tz = o.stage === 0 ? o.home.z : o.door.z; }
      if(o.ght > 100){ o.x = o.door.x; o.z = o.door.z; _vilEnter(o, false); }
    }
    if(o.mode === 'inside'){ _vilInside(o, dt); continue; }
    const px = player.pos.x - o.x, pz = player.pos.z - o.z, pd = Math.hypot(px, pz);
    let want = 0;
    if(o.scared > 0 && o.mode === 'goHome' && typeof onis !== 'undefined'){                       // 鬼が近いときは、家が鬼の側にあれば、鬼から遠ざかるほうへ走って逃げる
      let nr = null, nd = 15; for(const q of onis){ if(q.dead || q.gone) continue; const d = Math.hypot(q.x - o.x, q.z - o.z); if(d < nd){ nd = d; nr = q; } }
      const gx = o.stage === 0 ? o.home.x : o.door.x, gz = o.stage === 0 ? o.home.z : o.door.z;
      if(nr){ const ax = o.x - nr.x, az = o.z - nr.z, al = Math.hypot(ax, az) || 1, hx = gx - o.x, hz = gz - o.z, hl = Math.hypot(hx, hz) || 1, toward = (hx/hl)*(-ax/al) + (hz/hl)*(-az/al);
        if(toward > .25 && hl > 3){ o._fl = true; o.tx = o.x + ax/al*14; o.tz = o.z + az/al*14; o.moving = true; o.wait = 0; } else if(o._fl){ o._fl = false; o.tx = gx; o.tz = gz; } }
      else if(o._fl){ o._fl = false; o.tx = gx; o.tz = gz; } }
    if(o.mode === 'day' && o.stayOut && o.scared > 0 && typeof onis !== 'undefined'){                    // 家に入らなかった村人は、鬼が来ても屋外を逃げ回る
      let nr = null, nd = 24; for(const q of onis){ if(q.dead || q.gone) continue; const d = Math.hypot(q.x - o.x, q.z - o.z); if(d < nd){ nd = d; nr = q; } }
      if(nr){ const ang = Math.atan2(o.z - nr.z, o.x - nr.x) + Math.sin(performance.now()*.0013 + o.idx*2.3)*.9; o.tx = o.x + Math.cos(ang)*14; o.tz = o.z + Math.sin(ang)*14; o.moving = true; o.wait = 0; }
    }
    if(o.chat){ const G = o.chat.g;
      if(G.end || G.m.some(q=> q.dead || q.gone || q.mode !== 'day' || q.scared > 0 || !q.chat || q.chat.g !== G)){ G.end = true; o.chat = null; o.wait = Math.max(o.wait, .3); o.talking = false; }
      else { if(G.m[0] === o && (G.t -= dt) <= 0) G.end = true; if(!o.chat.on && !o.moving && Math.hypot(G.cx - o.x, G.cz - o.z) < 2.4) o.chat.on = true; } }
    else if(o.mode === 'day' && o.wait > 0 && !o.work && o.scared <= 0 && !o.role && pd >= 3.6){ o._ct = (o._ct || 0) - dt; if(o._ct <= 0){ o._ct = 2 + Math.random()*4; if(Math.random() < .45) _vlStartChat(o); } }
    if(o.chat && o.chat.on && pd >= 3.6 && o.scared <= 0){                                               // 向かい合って立ち止まり、身ぶりをまじえて話す（2〜3人）
      o.moving = false; o.work = false; o.wait = Math.max(o.wait, .5); const ty = Math.atan2(o.chat.g.cx - o.x, o.chat.g.cz - o.z); let dy = ty - o.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); o.yaw += dy*Math.min(1, dt*5); o.talking = true;
    } else o.talking = false;
    if(o.mode === 'day' && pd < 3.6 && !(o.stayOut && o.scared > 0)){                                   // 近づくと立ち止まって、こちらを向く（時々手を振る）
      o.moving = false; o.work = false; const ty = Math.atan2(px, pz); let dy = ty - o.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); o.yaw += dy*Math.min(1, dt*4);
      o.wave -= dt; if(o.wave < -5) o.wave = 1.6; o.wait = Math.max(o.wait, .5);
    } else if(o.wait > 0){ o.wait -= dt; o.moving = false;
      if(o.work && o.forge){ const ty = Math.atan2(o.forge.ax - o.x, o.forge.az - o.z); let dy = ty - o.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); o.yaw += dy*Math.min(1, dt*4); } else o.work = false;
      if(o.wait <= 0){ const r = Math.random(), p = o.role === 'smith' && o.forge ? _smithSpot(o) : r < .25 ? {x:o.home.x + (Math.random()-.5)*1.2, z:o.home.z + (Math.random()-.5)*1.2} : _vlSpot(o.v); o.tx = p.x; o.tz = p.z; o.moving = true; }
    } else if(o.moving){
      if(o.scared > 0 && o.v){ const vx = o.tx - o.v.x, vz = o.tz - o.v.z, vl = Math.hypot(vx, vz), lim = Math.max(8, o.v.r - 4); if(vl > lim){ o.tx = o.v.x + vx/vl*lim; o.tz = o.v.z + vz/vl*lim; } }      // 逃げても集落の外へは出ない
      const dx = o.tx - o.x, dz = o.tz - o.z, dd = Math.hypot(dx, dz);
      if(dd < .35){ if(o.mode === 'goHome'){ if(o.stage === 0){ o.stage = 1; o.tx = o.door.x; o.tz = o.door.z; } else { _vilEnter(o, false); } } else { o.moving = false; o.wait = 2 + Math.random()*8; if(o.role === 'smith' && o.forge && Math.hypot(o.x - o.forge.sx, o.z - o.forge.sz) < 2){ o.work = true; o.wait = 8 + Math.random()*12; } } }
      else { const ty = Math.atan2(dx, dz); let dy = ty - o.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); o.yaw += dy*Math.min(1, dt*5); const st = Math.min(dd, (o.scared > 0 ? 3.1 : o.mode === 'goHome' ? 1.8 : o.spd)*dt); o.x += dx/dd*st; o.z += dz/dd*st; want = 1; }
    }
    if(pd < .6){ const k = (.6 - pd)/Math.max(pd, .01); player.pos.x += -px*k*.5; player.pos.z += -pz*k*.5; }      // プレイヤーと重ならない（村人は押される側ではない）
    o.ph += dt*(want ? (o.scared > 0 ? 3.1 : o.mode === 'goHome' ? 1.8 : o.spd)*5.2 : 0); const sw = want ? Math.sin(o.ph)*.55 : 0;
    if(o.vrm){ o.g.position.set(o.x, heightAt(o.x, o.z), o.z); o.g.rotation.y = o.yaw; o.g.visible = pd < 120; if(o.g.visible){ o.g.updateMatrixWorld(true); _vrmPose(o, sw, o.wave > 0, want); } continue; }
    o.legs[0].hp.rotation.x = sw; o.legs[1].hp.rotation.x = -sw;
    const wv = o.wave > 0 ? 1 : 0;
    o.arms[0].sh.rotation.x = -sw*.7; o.arms[1].sh.rotation.x = wv ? -2.5 + Math.sin(performance.now()*.012)*.25 : sw*.7;
    o.arms[0].elb.rotation.x = -.15 - want*.2; o.arms[1].elb.rotation.x = wv ? -.4 : -.15 - want*.2;
    o.body.position.y = want ? Math.abs(Math.sin(o.ph))*.025 : 0; o.torso.rotation.x = want ? .04 : 0;
    o.head.rotation.y = pd < 3.6 ? 0 : Math.sin(o.ph*.1 + o.x)*.15;
    o.g.position.set(o.x, heightAt(o.x, o.z), o.z); o.g.rotation.y = o.yaw;
    o.g.visible = pd < 120;
  }
}

// ---- VRMモデル（男性: man / 女性: wom）。埋め込んだGLBを読み込み、ボーン名（J_Bip_*）でポーズを付ける ----
const _vrm = {man:null, wom:null, pend:0, done:false, P:{fi:.5}};
function _vrmPrep(scene3, key){
  scene3.traverse(n=>{
    if(!n.isMesh) return; n.frustumCulled = false; n.castShadow = false;
    const mats = Array.isArray(n.material) ? n.material : [n.material];
    const out = mats.map(m=>{
      if(m.isMeshBasicMaterial){ if(m.map) m.map.encoding = THREE.LinearEncoding; return m; }
      const l = new THREE.MeshLambertMaterial({color:m.color ? m.color.clone() : 0xffffff, map:m.map || null, side:m.side, emissive:0x2a2622});
      l.name = m.name || '';
      if(/SKIN/.test(l.name)){ l.color.setRGB(1, .86, .72); l.emissive.setHex(0x3a2418); }                       // 肌: 黄みのある日本人らしい暖かい色に（青白く見えないように）
      if(l.map) l.map.encoding = THREE.LinearEncoding;
      if(m.transparent) l.alphaTest = .12; else if(m.alphaTest > 0) l.alphaTest = m.alphaTest;
      
      l.skinning = !!n.isSkinnedMesh; return l;
    });
    n.material = Array.isArray(n.material) ? out.map(m=> /HAIR|FaceBrow/.test(m.name || '') ? _vrmVarMat(m, '#25252a') : m) : (/HAIR|FaceBrow/.test(out[0].name || '') ? _vrmVarMat(out[0], '#25252a') : out[0]);
  });
  const bb = new THREE.Box3().setFromObject(scene3), h = bb.max.y - bb.min.y;
  scene3.position.y -= bb.min.y; scene3.userData.k = (key === 'man' ? 1.7 : 1.58)/h; scene3.userData.rest = {};
  scene3.traverse(n=>{ if(n.isBone) scene3.userData.rest[n.name] = n.quaternion.clone(); });
  try{ _vrmAcc(scene3, key); _vrmEyes(scene3); if(key === 'man') _vrmAcc2(scene3); }catch(e){ console.warn('VRM acc', e); }
}
function _vrmLoad(id, key){
  const s = document.getElementById(id); if(!s || !THREE.GLTFLoader){ return; }
  _vrm.pend++;
  try{
    const bin = atob(s.textContent.trim()), u = new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i] = bin.charCodeAt(i); s.textContent = '';
    new THREE.GLTFLoader().parse(u.buffer, '', gltf=>{ _vrmPrep(gltf.scene, key); _vrm[key] = gltf.scene; if(--_vrm.pend <= 0) _vrm.done = true; }, e=>{ console.warn('VRM', e); if(--_vrm.pend <= 0) _vrm.done = true; });
  }catch(e){ console.warn('VRM', e); if(--_vrm.pend <= 0) _vrm.done = true; }
}
_vrmLoad('vrm_man', 'man'); _vrmLoad('vrm_wom', 'wom'); if(!_vrm.pend) _vrm.done = true;
function _vrmClone(female, role){
  const src = female ? _vrm.wom : _vrm.man; if(!src) return null;
  const root = THREE.SkeletonUtils.clone(src), g = new THREE.Group(); root.scale.setScalar(src.userData.k); g.add(root);
  const bones = {}; root.traverse(n=>{ if(n.isBone) bones[n.name] = n; });
  let vs = _VRM_VAR[female ? 'wom' : 'man'], vr = vs[Math.floor(Math.random()*vs.length)];
  if(role === 'samurai') vr = {'_01':'#2a3a5e', '_02':'#2a3a5e', '_03':'#1c2438'};          // 侍: 紺の着物
  if(role === 'smith') vr = {'_01':'#2e5aa6', '_02':'#2e5aa6', '_03':'#244a8c'};          // 鍛冶屋: 青い着物
  if(role === 'chief') vr = {'_01':'#1c1c22', '_02':'#1c1c22', '_03':'#2a2a31'};          // 村長: 黒い羽織
  if(vr) root.traverse(n=>{ if(!n.isMesh) return; const ms = Array.isArray(n.material) ? n.material : [n.material]; const out = ms.map(m=>{ const mm = /Tops_01_CLOTH(_0\d)/.exec(m.name || ''); return (mm && vr[mm[1]]) ? _vrmVarMat(m, vr[mm[1]]) : m; }); n.material = Array.isArray(n.material) ? out : out[0]; });
  if(role === 'chief') root.traverse(n=>{ if(!n.isMesh) return; const ms = Array.isArray(n.material) ? n.material : [n.material]; const out = ms.map(m=> /HAIR|FaceBrow/.test(m.name || '') ? _vrmVarMat(m, '#ecece8') : m); n.material = Array.isArray(n.material) ? out : out[0]; });          // 白髪・白い眉
  for(const a of (src.userData.acc || []).concat(role ? (src.userData['acc_' + role] || []) : [])){ const b = bones[a.bone]; if(b){ const m = new THREE.Mesh(a.geo, a.mat); m.frustumCulled = false; b.add(m); } }
  if(role === 'samurai') try{ _vrmHakama(g, bones); _vrmSamuraiHair(g, bones); }catch(e){ console.warn('hakama', e); }
  return {g, vrm:true, bones, rest:src.userData.rest, female, vrole:role};
}
// 侍の袴（馬乗袴）: 着物の帯の上、おへその高さまで引き上げてはく。前に細かいひだ・背中に腰板・腰に白い紐。腰から膝までは筒、膝から下は左右の脚に分かれて、足首までまっすぐ広がる
// 侍の髪: 元の髪をかくして、頭にぴったりした黒い髪（月代をそらず、きっちりなでつけた形）と、後ろ上でまとめた髷（ちょんまげ）をつける
function _vrmSamuraiHair(g, bones){
  g.updateMatrixWorld(true);
  const hb = bones['J_Bip_C_Head']; if(!hb) return;
  let face = null; g.traverse(n=>{ if(n.isMesh && /^Face/.test(n.name) && !face) face = n; });
  g.traverse(n=>{ if(!n.isMesh) return; if(n.name === 'Hair'){ n.visible = false; return; }
    const ms = Array.isArray(n.material) ? n.material : [n.material]; if(ms.some(m=> /HairBack/.test(m.name || ''))){ const out = ms.map(m=>{ if(!/HairBack/.test(m.name || '')) return m; const c = m.clone(); c.visible = false; return c; }); n.material = Array.isArray(n.material) ? out : out[0]; } });
  if(!face) return;
  const bb = new THREE.Box3().setFromObject(face), c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3());
  const toLocal = (geo)=>{ const p = geo.attributes.position, v = new THREE.Vector3(); for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p, i); hb.worldToLocal(v); p.setXYZ(i, v.x, v.y, v.z); } p.needsUpdate = true; geo.computeVertexNormals(); return geo; };
  const hairM = new THREE.MeshLambertMaterial({color:0x17171c, emissive:0x050507, side:THREE.DoubleSide}), tieM = new THREE.MeshLambertMaterial({color:0xf0ece0});
  const rx = sz.x/2*1.07, ry = sz.y/2*1.02, rz = sz.z/2*1.06, cy = bb.min.y + sz.y*.48;
  const dome = new THREE.SphereGeometry(1, 28, 16, 0, Math.PI*2, 0, 1.62); dome.scale(rx, ry, rz); dome.rotateX(-.33); dome.translate(c.x, cy + ry*.1, c.z - sz.z*.02);      // 前は額のきわ、うしろはうなじまで
  const cap = new THREE.Mesh(toLocal(dome), hairM); cap.frustumCulled = false; hb.add(cap);
  const top = cy + ry*.95, bz = c.z - rz*.45;
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(c.x, top - .02, bz), new THREE.Vector3(c.x, top + sz.y*.2, bz - rz*.25), new THREE.Vector3(c.x, top + sz.y*.42, bz + rz*.05), new THREE.Vector3(c.x, top + sz.y*.4, bz + rz*.55)]);
  const knot = new THREE.Mesh(toLocal(new THREE.TubeGeometry(curve, 14, sz.x*.075, 8, false)), hairM); knot.frustumCulled = false; hb.add(knot);       // 前へ倒れた髷
  const tie = new THREE.TorusGeometry(sz.x*.085, sz.x*.018, 6, 14); tie.rotateX(Math.PI/2); tie.translate(c.x, top + sz.y*.1, bz - rz*.1); const tm = new THREE.Mesh(toLocal(tie), tieM); tm.frustumCulled = false; hb.add(tm);      // 根もとの白い元結
  const tail = new THREE.Mesh(toLocal(new THREE.CylinderGeometry(sz.x*.05, sz.x*.025, sz.y*.18, 8).translate(c.x, top + sz.y*.52, bz + rz*.7)), hairM); tail.frustumCulled = false; hb.add(tail);      // 髷の先
}
let _hkTex = null;
function _hkMake(){
  if(_hkTex) return _hkTex;
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c = cv.getContext('2d');
  c.fillStyle = '#2f3550'; c.fillRect(0,0,256,64);
  for(let x=0;x<256;x+=4){ c.fillStyle = (x/4)%3 ? 'rgba(70,78,110,.35)' : 'rgba(10,12,24,.35)'; c.fillRect(x,0,2,64); }       // 仙台平のような細い縞
  for(let x=0;x<256;x+=32){ c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(x,0,3,64); c.fillStyle = 'rgba(120,130,170,.3)'; c.fillRect(x+3,0,2,64); }      // ひだ
  const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; return _hkTex = t;
}
function _vrmHakama(g, bones){
  g.updateMatrixWorld(true);
  const W = n=> bones[n].getWorldPosition(new THREE.Vector3());
  const hips = W('J_Bip_C_Hips'), neck = W('J_Bip_C_Neck'), sc = (neck.y - hips.y)/.448;
  const lu = W('J_Bip_L_UpperLeg'), ru = W('J_Bip_R_UpperLeg'), lk = W('J_Bip_L_LowerLeg'), lf = W('J_Bip_L_Foot');
  const yTop = hips.y + .21*sc, yCro = lu.y - .12*sc, yAnk = lf.y + .05, cx = (lu.x + ru.x)/2, cz = hips.z, hw = Math.abs(lu.x - ru.x)/2;
  const mat = new THREE.MeshLambertMaterial({map:_hkMake(), side:THREE.DoubleSide, emissive:0x0a0c14}), dk = new THREE.MeshLambertMaterial({color:0x1d2034, side:THREE.DoubleSide});
  const toLocal = (geo, bone)=>{ const p = geo.attributes.position, v = new THREE.Vector3(); for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p, i); bone.worldToLocal(v); p.setXYZ(i, v.x, v.y, v.z); } p.needsUpdate = true; geo.computeVertexNormals(); return geo; };
  const tube = (x, z, y0, y1, r0, r1, zr, bone, m, rep)=>{ const geo = new THREE.CylinderGeometry(r0, r1, y0 - y1, 28, 1, true); geo.scale(1, 1, zr); geo.translate(x, (y0 + y1)/2, z); if(rep){ const uv = geo.attributes.uv; for(let i=0;i<uv.count;i++) uv.setX(i, uv.getX(i)*rep); } const me = new THREE.Mesh(toLocal(geo, bone), m); me.frustumCulled = false; bone.add(me); return me; };
  const hb = bones['J_Bip_C_Hips']; if(!hb) return;
  // 下半身は袴だけにする: 着物の裾（腰から下の布）の三角形を消す（その上に袴を重ねる）
  const yCut = hips.y + .02*sc, V3 = new THREE.Vector3();
  g.traverse(n=>{
    if(!n.isSkinnedMesh || !n.geometry.index || !n.geometry.groups.length) return;
    const ms = Array.isArray(n.material) ? n.material : [n.material], gs = n.geometry.groups.filter(q=> /Tops/.test((ms[q.materialIndex] || {}).name || '')); if(!gs.length) return;
    const geo = n.geometry = n.geometry.clone(), pos = geo.attributes.position, idx = geo.index.array.slice(); n.updateMatrixWorld(true);
    const low = i=> V3.fromBufferAttribute(pos, i).applyMatrix4(n.matrixWorld).y < yCut;
    for(const q of gs) for(let k=q.start;k<q.start+q.count;k+=3){ if(low(idx[k]) && low(idx[k+1]) && low(idx[k+2])){ idx[k+1] = idx[k+2] = idx[k]; } }
    geo.index = new THREE.BufferAttribute(idx, 1);
  });
  tube(cx, cz, yTop, yCro, .205*sc, .215*sc, .78, hb, mat, 2);                                                               // 腰からまたの高さまでの胴まわり（前にひだ）
  for(const [s, u, x] of [['L', bones['J_Bip_L_UpperLeg'], lu.x], ['R', bones['J_Bip_R_UpperLeg'], ru.x]]){ if(!u) continue; tube(x*.9 + cx*.1, cz, yCro + .02, yAnk, .125*sc, .185*sc, 1, u, mat, 1); }      // 脚: 足首までまっすぐ広がる
  // 腰の白い紐と、前の結び目
  const him = new THREE.MeshLambertMaterial({color:0xeeeae0}); tube(cx, cz, yTop + .015, yTop - .03, .208*sc, .208*sc, .78, hb, him, 1);
  const kn = new THREE.BoxGeometry(.07, .05, .03); kn.translate(cx, yTop - .01, cz + .205*sc*.78 + .02); const km = new THREE.Mesh(toLocal(kn, hb), him); hb.add(km);
  // 背中の腰板（かたい板。少し明るい色）
  const bp = new THREE.BoxGeometry(.2*sc, .11*sc, .015); bp.translate(cx, yTop - .03*sc, cz - .205*sc*.78 - .008); const bm = new THREE.Mesh(toLocal(bp, hb), new THREE.MeshLambertMaterial({color:0x4a5276})); hb.add(bm);
}

const _vq = new THREE.Quaternion(), _ve = new THREE.Euler();
function _vset(o, name, x, y, z){ const b = o.bones[name]; if(!b) return; _ve.set(x, y, z, 'XYZ'); b.quaternion.copy(_vq.setFromEuler(_ve)).multiply(o.rest[name]); }
const _va1 = new THREE.Vector3(), _va2 = new THREE.Vector3(), _va3 = new THREE.Quaternion(), _va4 = new THREE.Quaternion(), _va5 = new THREE.Quaternion(), _va6 = new THREE.Quaternion();
function _vaim(o, name, child, dx, dy, dz){                                // ボーン name の先（child）が、体の向きから見て (dx,dy,dz) の方を向くように回す
  const b = o.bones[name], c = o.bones[child]; if(!b || !c) return;
  b.quaternion.copy(o.rest[name]); b.updateMatrixWorld(true);
  b.getWorldPosition(_va1); c.getWorldPosition(_va2); _va2.sub(_va1).normalize();
  o.g.getWorldQuaternion(_va3); const tgt = new THREE.Vector3(dx, dy, dz).normalize().applyQuaternion(_va3);
  _va4.setFromUnitVectors(_va2, tgt); b.getWorldQuaternion(_va5); _va4.multiply(_va5);
  b.parent.getWorldQuaternion(_va6); b.quaternion.copy(_va6.invert().multiply(_va4)); b.updateMatrixWorld(true);
}function _vrmPose(o, sw, wave, want){                                      // 両手を体の前で重ねた立ち姿（歩くときは脚だけ振る）
  const P = _vrm.P, t = performance.now()*.001;
  if(o.role === 'chief'){ _vset(o, 'J_Bip_C_Spine', .13, 0, 0); _vset(o, 'J_Bip_C_Chest', .1, 0, 0); o.g.updateMatrixWorld(true); }
  _vset(o, 'J_Bip_L_UpperLeg', sw, 0, 0); _vset(o, 'J_Bip_R_UpperLeg', -sw, 0, 0);
  _vset(o, 'J_Bip_L_LowerLeg', Math.max(0, -sw)*.9, 0, 0); _vset(o, 'J_Bip_R_LowerLeg', Math.max(0, sw)*.9, 0, 0);
  const W = wave;                                                         // 腕は「向きたい方向」を直接指定する（体の向きに合わせて回す）
  _vaim(o, 'J_Bip_L_UpperArm', 'J_Bip_L_LowerArm', .14, -1, .22);  _vaim(o, 'J_Bip_R_UpperArm', 'J_Bip_R_LowerArm', -.14, -1, .22);
  _vaim(o, 'J_Bip_L_LowerArm', 'J_Bip_L_Hand', -P.fi, -.62, .72);   _vaim(o, 'J_Bip_R_LowerArm', 'J_Bip_R_Hand', P.fi, -.62, .72);
  if(W){ const s9 = Math.sin(t*9); _vaim(o, 'J_Bip_R_UpperArm', 'J_Bip_R_LowerArm', -.75, .55, .1); _vaim(o, 'J_Bip_R_LowerArm', 'J_Bip_R_Hand', -.25 + s9*.35, 1, .1); }  _vset(o, 'J_Bip_C_Head', o.role === 'chief' ? .12 : 0, want ? 0 : Math.sin(t*.4 + o.x)*.12, 0);
  if(o.work && !want && !W){                                                   // 鍛冶屋: 右手の槌をふりおろし、左手は焼けた鉄をおさえる
    const hs = Math.sin(t*6.5), up = Math.max(0, hs);
    _vaim(o, 'J_Bip_R_UpperArm', 'J_Bip_R_LowerArm', -.3, -.55 + up*.9, .55); _vaim(o, 'J_Bip_R_LowerArm', 'J_Bip_R_Hand', -.1, .1 + up*1.0 - Math.max(0, -hs)*.5, .95);
    _vaim(o, 'J_Bip_L_UpperArm', 'J_Bip_L_LowerArm', .35, -.7, .5); _vaim(o, 'J_Bip_L_LowerArm', 'J_Bip_L_Hand', .1, -.25, 1);
    if(hs < -.9 && !o._hit){ o._hit = true; if(Math.hypot(player.pos.x - o.x, player.pos.z - o.z) < 16) Snd.sfx('hit', .2); } else if(hs > 0) o._hit = false;
  }
  if(o.talking && !want && !W && !o.work){                                  // 立ち話: 話す側は手ぶり・うなずき、聞く側は小さくうなずく（話し手は交互に入れかわる）
    const spk = Math.sin(t*.55 + o.idx*2.3) > -.15, g1 = Math.sin(t*3.3 + o.idx), g2 = Math.sin(t*4.7 + o.idx*1.7);
    if(spk){ _vaim(o, 'J_Bip_R_UpperArm', 'J_Bip_R_LowerArm', -.45, -.55, .55); _vaim(o, 'J_Bip_R_LowerArm', 'J_Bip_R_Hand', -.3 + g1*.25, .15 + g2*.35, .9);
      if(Math.sin(t*.9 + o.idx) > .2){ _vaim(o, 'J_Bip_L_UpperArm', 'J_Bip_L_LowerArm', .45, -.6, .5); _vaim(o, 'J_Bip_L_LowerArm', 'J_Bip_L_Hand', .3 - g2*.2, .0 + g1*.3, .9); }
      _vset(o, 'J_Bip_C_Head', .05 + Math.max(0, g1)*.1, Math.sin(t*1.3 + o.idx)*.18, Math.sin(t*1.1 + o.idx)*.05); _vset(o, 'J_Bip_C_Spine', .02 + Math.max(0, g2)*.03, 0, 0); }
    else { _vset(o, 'J_Bip_C_Head', .05 + Math.max(0, Math.sin(t*1.9 + o.idx))*.14, Math.sin(t*.7 + o.idx)*.1, 0); }
  }
  const hip = o.bones['J_Bip_C_Hips']; if(hip){ if(o.hy0 === undefined) o.hy0 = hip.position.y; hip.position.y = o.hy0 + (want ? Math.abs(Math.sin(o.ph))*.02 : 0); }
}
// 色のバリエーション: 着物の布パーツ（_01/_02/_03…）ごとに目標の色を決め、元の柄の濃淡を残したまま色を塗り替える
const _VRM_VAR = {man:[null, {'_02':'#9fc98d'}],                                      // 男性: 元の色／薄緑
                  wom:[null, {'_01':'#f2e18c', '_02':'#f2e18c', '_03':'#8a3a5a'}, {'_01':'#cc3b3b', '_02':'#b02e2e'}]};   // 女性: 元の色／薄黄色／赤
const _vvCache = {};
function _vrmVarMat(m, hex){
  const key = m.uuid + hex; if(_vvCache[key]) return _vvCache[key];
  const l = m.clone(), img = m.map && m.map.image;
  if(img){
    const w = img.width, h = img.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.drawImage(img, 0, 0);
    const d = c.getImageData(0, 0, w, h), p = d.data, tr = parseInt(hex.slice(1,3), 16), tg = parseInt(hex.slice(3,5), 16), tb = parseInt(hex.slice(5,7), 16);
    let sum = 0, n = 0; for(let i=0;i<p.length;i+=4){ if(p[i+3] > 128){ sum += .3*p[i] + .59*p[i+1] + .11*p[i+2]; n++; } }
    const mean = n ? sum/n : 128;
    for(let i=0;i<p.length;i+=4){ const k = Math.max(.35, Math.min(1.6, (.3*p[i] + .59*p[i+1] + .11*p[i+2])/mean)); p[i] = Math.min(255, tr*k); p[i+1] = Math.min(255, tg*k); p[i+2] = Math.min(255, tb*k); }
    c.putImageData(d, 0, 0);
    const t = new THREE.CanvasTexture(cv); t.encoding = THREE.LinearEncoding; t.flipY = m.map.flipY; t.wrapS = m.map.wrapS; t.wrapT = m.map.wrapT; t.anisotropy = 4; l.map = t;
  }
  l.needsUpdate = true; return _vvCache[key] = l;
}
// ---- 衿（えり）と、男性の帯（おび）: モデルの着物の表面を光線で測って、その表面に沿わせた細い布を作り、胴の骨につける ----
function _vrmAcc(scene3, key){
  scene3.updateMatrixWorld(true);
  const meshes = []; scene3.traverse(n=>{ if(n.isMesh) meshes.push(n); });
  const rc = new THREE.Raycaster(), V = THREE.Vector3;
  const isTop = (h)=>{ const m = Array.isArray(h.object.material) ? h.object.material[h.face.materialIndex] : h.object.material; return m && /Tops/.test(m.name || ''); };
  const hit = (o, d)=>{ rc.set(o, d.clone().normalize()); rc.far = 6; const hs = rc.intersectObjects(meshes, false); for(const h of hs) if(isTop(h)) return {p:h.point.clone(), n:h.face.normal.clone().transformDirection(h.object.matrixWorld)}; return null; };
  const bone = n=>{ let r = null; scene3.traverse(o=>{ if(o.isBone && o.name === n) r = o; }); return r; };
  const wp = n=>{ const p = new V(); bone(n).getWorldPosition(p); return p; };
  const hipsY = wp('J_Bip_C_Hips').y, neckY = wp('J_Bip_C_Neck').y, s = (neckY - hipsY)/.448, acc = [];
  const ribbon = (pts, nrm, w, b)=>{                                         // 点列に沿った帯（幅 w）を、骨 b のローカル座標で作る
    const bn = bone(b), pos = [], idx = [];
    for(let i=0;i<pts.length;i++){
      const t = new V().subVectors(pts[Math.min(i+1, pts.length-1)], pts[Math.max(i-1, 0)]).normalize(), bi = new V().crossVectors(t, nrm[i]).normalize();
      for(const k of [-1, 1]){ const q = pts[i].clone().addScaledVector(bi, k*w/2).addScaledVector(nrm[i], .011); bn.worldToLocal(q); pos.push(q.x, q.y, q.z); }
    }
    for(let i=0;i<pts.length-1;i++){ const o = i*2; idx.push(o, o+1, o+2, o+1, o+3, o+2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const white = new THREE.MeshLambertMaterial({color:0xf3efe6, side:THREE.DoubleSide, emissive:0x2e2c28});
  white.polygonOffset = true; white.polygonOffsetFactor = -3; white.polygonOffsetUnits = -3;
  // 首のまわり（背中側〜肩）
  const cy = neckY - .02*s, ring = [], rn = [];
  for(let a=-2.7; a<=2.7; a+=.2){ const o = new V(Math.sin(a)*.085*s, cy + .25, -.035*s + Math.cos(a)*.075*s), h = hit(o, new V(0, -1, 0)); if(h && Math.abs(h.p.y - cy) < .07*s){ ring.push(h.p); rn.push(h.n); } }
  if(ring.length > 4) acc.push({bone:'J_Bip_C_UpperChest', geo:ribbon(ring, rn, .03*s, 'J_Bip_C_UpperChest'), mat:white});
  // 前の合わせ（V字）: 左前（向かって右が上）
  const yb = hipsY + .12*s;
  for(const sg of [1, -1]){
    const pts = [], nn = [];
    for(let i=0;i<=14;i++){ const t = i/14, x = sg*.05*s*(1 - t) - sg*.03*s*t, y = cy - (cy - yb)*t, h = hit(new V(x, y, 2), new V(0, 0, -1)); if(h){ pts.push(h.p.addScaledVector(h.n, sg > 0 ? .004 : 0)); nn.push(h.n); } }
    if(pts.length > 4) acc.push({bone:'J_Bip_C_UpperChest', geo:ribbon(pts, nn, .032*s, 'J_Bip_C_UpperChest'), mat:white});
  }
  // 男性の帯
  if(key === 'man'){
    const y = hipsY + .085*s, xr = hit(new V(3, y, 0), new V(-1, 0, 0)), xl = hit(new V(-3, y, 0), new V(1, 0, 0)), zf = hit(new V(0, y, 3), new V(0, 0, -1)), zb = hit(new V(0, y, -3), new V(0, 0, 1));
    if(xr && xl && zf && zb){
      const a = Math.max(Math.abs(xr.p.x), Math.abs(xl.p.x)) + .03, cz = (zf.p.z + zb.p.z)/2, b = (zf.p.z - zb.p.z)/2 + .035, hh = .085, N = 40, pos = [], idx = [];
      const sp = bone('J_Bip_C_Spine');
      for(let i=0;i<=N;i++){ const f = i/N*Math.PI*2; for(const yy of [y - hh, y + hh]){ const q = new V(Math.sin(f)*a, yy, cz + Math.cos(f)*b); sp.worldToLocal(q); pos.push(q.x, q.y, q.z); } }
      for(let i=0;i<N;i++){ const o = i*2; idx.push(o, o+1, o+2, o+1, o+3, o+2); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const om = new THREE.MeshLambertMaterial({color:0x3d4c5e, side:THREE.DoubleSide, emissive:0x10151c}); om.polygonOffset = true; om.polygonOffsetFactor = -3; om.polygonOffsetUnits = -3;
      acc.push({bone:'J_Bip_C_Spine', geo:g, mat:om});
      const kn = new THREE.BoxGeometry(.13, .11, .05); const kq = new V(0, y, cz - b - .02); sp.worldToLocal(kq); kn.translate(kq.x, kq.y, kq.z);           // 背中の結び目
      acc.push({bone:'J_Bip_C_Spine', geo:kn, mat:om});
    }
  }
  scene3.userData.acc = acc;
}
// ---- 鍛冶屋のハチマキ、村長の白いひげ・羽織の紋とひも（頭・胸の骨につける）。男性モデルだけ ----
function _vrmAcc2(scene3){
  scene3.updateMatrixWorld(true);
  const meshes = []; scene3.traverse(n=>{ if(n.isMesh) meshes.push(n); });
  const rc = new THREE.Raycaster(), V = THREE.Vector3, bones = {}; scene3.traverse(n=>{ if(n.isBone) bones[n.name] = n; });
  const wp = n=>{ const p = new V(); bones[n].getWorldPosition(p); return p; };
  const hipsY = wp('J_Bip_C_Hips').y, neckY = wp('J_Bip_C_Neck').y, s = (neckY - hipsY)/.448, hd = wp('J_Bip_C_Head'), eye = wp('J_Adj_L_FaceEye'), hb = bones['J_Bip_C_Head'], ub = bones['J_Bip_C_UpperChest'];
  const hit = (o, d, topOnly)=>{ rc.set(o, d.clone().normalize()); rc.far = 8; for(const h of rc.intersectObjects(meshes, false)){ const m = Array.isArray(h.object.material) ? h.object.material[h.face.materialIndex] : h.object.material; if(topOnly && !(m && /Tops/.test(m.name || ''))) continue; return {p:h.point.clone(), n:h.face.normal.clone().transformDirection(h.object.matrixWorld)}; } return null; };
  const white = new THREE.MeshLambertMaterial({color:0xf3efe6, side:THREE.DoubleSide, emissive:0x2e2c28}); white.polygonOffset = true; white.polygonOffsetFactor = -3; white.polygonOffsetUnits = -3;
  const toLocal = (bone, geo)=>{ geo.applyMatrix4(new THREE.Matrix4().copy(bone.matrixWorld).invert()); return geo; };
  const strip = (rows, N)=>{ const pos = [], idx = []; for(const r of rows) for(const p of r) pos.push(p.x, p.y, p.z); for(let i=0;i<N;i++){ const a = i, b = i + 1, c = N + 1 + i, d = N + 2 + i; idx.push(a, c, b, b, c, d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const smith = [], chief = [];
  // ハチマキ（おでこをぐるりと一周）と、うしろの結び目・たれ
  { const cy = eye.y + .075*s, w = .016*s, A = 48, top = [], bot = []; let back = null;
    for(let i=0;i<=A;i++){ const a = i/A*Math.PI*2, o = new V(hd.x + Math.sin(a)*1.2, 0, hd.z + Math.cos(a)*1.2), d = new V(-Math.sin(a), 0, -Math.cos(a));
      const ht = hit(new V(o.x, cy + w, o.z), d), hbm = hit(new V(o.x, cy - w, o.z), d); if(!ht || !hbm) throw new Error('hachimaki ray');
      const out = new V(Math.sin(a), 0, Math.cos(a)); top.push(ht.p.clone().addScaledVector(out, .006)); bot.push(hbm.p.clone().addScaledVector(out, .006)); if(i === Math.round(A/2)) back = hbm.p.clone(); }
    smith.push({bone:'J_Bip_C_Head', geo:toLocal(hb, strip([top, bot], A)), mat:white});
    if(back){ const knot = new THREE.SphereGeometry(.014*s, 8, 6).translate(back.x, back.y + .004, back.z - .018*s); const parts = [knot];
      for(const sg of [-1, 1]){ const g = new THREE.BufferGeometry(), p0 = new V(back.x + sg*.008*s, back.y, back.z - .02*s), p1 = new V(back.x + sg*.035*s, back.y - .21*s, back.z - .05*s), p2 = new V(back.x + sg*.035*s + sg*.022*s, back.y - .2*s, back.z - .045*s), p3 = new V(back.x + sg*.022*s, back.y, back.z - .018*s);
        g.setAttribute('position', new THREE.Float32BufferAttribute([p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, p2.x, p2.y, p2.z, p0.x, p0.y, p0.z, p2.x, p2.y, p2.z, p3.x, p3.y, p3.z], 3)); g.computeVertexNormals(); parts.push(g); }
      for(const g of parts){ smith.push({bone:'J_Bip_C_Head', geo:toLocal(hb, g), mat:white}); } }
  }
  // 村長: 白いひげと口ひげ
  { const f = hit(new V(hd.x, eye.y - .1*s, hd.z + 1.5), new V(0, 0, -1)); if(f){
      const mk = (rx, ry, rz, x, y, z)=> toLocal(hb, new THREE.SphereGeometry(1, 10, 8).scale(rx, ry, rz).translate(x, y, z));
      chief.push({bone:'J_Bip_C_Head', geo:mk(.04*s, .05*s, .028*s, f.p.x, f.p.y - .05*s, f.p.z - .004*s), mat:white});
      chief.push({bone:'J_Bip_C_Head', geo:mk(.026*s, .05*s, .02*s, f.p.x, f.p.y - .1*s, f.p.z - .016*s), mat:white});
      for(const sg of [-1, 1]) chief.push({bone:'J_Bip_C_Head', geo:mk(.02*s, .008*s, .012*s, f.p.x + sg*.016*s, f.p.y + .02*s, f.p.z + .006*s), mat:white}); } }
  // 村長: 羽織の紋（背中・胸の左右）と、胸の白いひも
  { const cy = (wp('J_Bip_C_UpperChest').y + neckY)/2, mon = (o, d, off)=>{ const h = hit(o, d, true); if(!h) return null; const g = new THREE.CircleGeometry(.02*s, 16); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0, 0, 1), h.n))); g.translate(h.p.x + h.n.x*.006, h.p.y + h.n.y*.006, h.p.z + h.n.z*.006); return toLocal(ub, g); };
    const gb = mon(new V(0, cy, -3), new V(0, 0, 1)); if(gb) chief.push({bone:'J_Bip_C_UpperChest', geo:gb, mat:white});
    for(const sg of [-1, 1]){ const gf = mon(new V(sg*.115*s, cy - .03*s, 3), new V(0, 0, -1)); if(gf) chief.push({bone:'J_Bip_C_UpperChest', geo:gf, mat:white}); }
    const pts = []; for(let i=0;i<=8;i++){ const x = (i/8 - .5)*.2*s, h = hit(new V(x, cy - .06*s, 3), new V(0, 0, -1), true); if(h) pts.push(h.p.clone().addScaledVector(h.n, .007)); }
    if(pts.length > 4){ const top = pts.map(p=> p.clone().add(new V(0, .008*s, 0))), bot = pts.map(p=> p.clone().add(new V(0, -.008*s, 0))); chief.push({bone:'J_Bip_C_UpperChest', geo:toLocal(ub, strip([top, bot], pts.length - 1)), mat:white}); } }
  scene3.userData.acc_smith = smith; scene3.userData.acc_chief = chief;
}
// ---- 目のハイライト: 黒目の手前に、大小2つの白い光を置く（頭の骨につける） ----
function _vrmEyes(scene3){
  scene3.updateMatrixWorld(true);
  const meshes = []; scene3.traverse(n=>{ if(n.isMesh) meshes.push(n); });
  const rc = new THREE.Raycaster(), V = THREE.Vector3, bones = {}; scene3.traverse(n=>{ if(n.isBone) bones[n.name] = n; });
  const head = bones['J_Bip_C_Head'], acc = scene3.userData.acc || (scene3.userData.acc = []);
  const mat = new THREE.MeshBasicMaterial({color:0xffffff}); mat.polygonOffset = true; mat.polygonOffsetFactor = -6; mat.polygonOffsetUnits = -6;
  // 黒目（EyeIris）の頂点から、左右それぞれの中心と大きさを測って、プレイヤーと同じ白いハイライト（左上に大、右下に小）をのせる
  const V3 = new V(), sides = [{s:1, a:[]}, {s:-1, a:[]}];
  for(const n of meshes){ const ms = Array.isArray(n.material) ? n.material : [n.material]; if(!ms.some(m=> /EyeIris/.test((m && m.name) || ''))) continue; const P = n.geometry.attributes.position, ia = n.geometry.index ? n.geometry.index.array : null, set = new Set(); if(ia) for(let k=0;k<ia.length;k++) set.add(ia[k]); else for(let v=0;v<P.count;v++) set.add(v);
    for(const v of set){ V3.fromBufferAttribute(P, v); n.localToWorld(V3); head.worldToLocal(V3); sides[V3.x >= 0 ? 0 : 1].a.push(V3.clone()); } }
  const geo = new THREE.BufferGeometry(), pos = [], idx = [], sph = new THREE.SphereGeometry(1, 12, 9);
  for(const e of sides){ if(e.a.length < 6) continue; let x0 = 9, x1 = -9, y0 = 9, y1 = -9, zf = -9; for(const q of e.a){ x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); zf = Math.max(zf, q.z); }
    const cx = (x0 + x1)/2, cy = (y0 + y1)/2, rx = (x1 - x0)/2, ry = (y1 - y0)/2, ra = Math.min(rx, ry);
    for(const [dx, dy, r] of [[-.3*rx, .36*ry, .34*ra], [.32*rx, -.4*ry, .16*ra]]){ const sp = sph.clone().scale(r, r, r*.6).translate(cx + dx, cy + dy, zf + .0015); const Q = sp.attributes.position, base = pos.length/3; for(let k=0;k<Q.count;k++) pos.push(Q.getX(k), Q.getY(k), Q.getZ(k)); const ix = sp.index.array; for(let k=0;k<ix.length;k++) idx.push(base + ix[k]); } }
  if(pos.length){ geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); acc.push({bone:'J_Bip_C_Head', geo, mat}); }
}
// ---- 村の四隅の焚き火（はじめから火がついている。まわりにはモンスターが湧かない） ----
function _villageFires(v){
  const S = 52, K = Math.ceil((v.r + 18)/S), spots = [];       // 52m 間隔の格子（村の大きさにあわせて増える。どこでも焚き火から40m以内で、モンスターが湧かない）
  for(let i=-K;i<K;i++) for(let j=-K;j<K;j++){ const sx = (i + .5)*S, sz = (j + .5)*S; if(Math.hypot(sx, sz) < v.r + 18) spots.push([sx, sz]); }
  spots.sort((a,b)=> Math.hypot(a[0],a[1]) - Math.hypot(b[0],b[1])); spots.length = Math.min(spots.length, 24);
  for(const [ox, oz] of spots){
    let x = v.x + ox, z = v.z + oz; const gx = Math.sign(ox) || 1, gz = Math.sign(oz) || 1;
    for(let k=0;k<10 && houseDist(x,z) < 5;k++){ x += gx*1.5; z += gz*1.5; }          // 家にかぶらないよう外へずらす
    const y = heightAt(x,z); if(y < WATER + .2) continue;
    const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
    for(let i=0;i<8;i++){ const a = i/8*Math.PI*2, s = new THREE.Mesh(new THREE.DodecahedronGeometry(.16 + Math.random()*.05, 0), stoneMatC); s.position.set(Math.cos(a)*.62, .09, Math.sin(a)*.62); s.rotation.set(Math.random()*3, Math.random()*3, 0); s.scale.y = .7; s.castShadow = true; g.add(s); }
    const logs = new THREE.Group(); g.add(logs);
    for(let i=0;i<7;i++){ const a = i/7*Math.PI*2 + .2, m = new THREE.Mesh(new THREE.CylinderGeometry(.075,.085,1.0,8), logCharMat); m.position.set(Math.cos(a)*.2, .46, Math.sin(a)*.2); m.rotation.set(Math.sin(a)*.5, 0, -Math.cos(a)*.5); m.castShadow = true; logs.add(m); }
    const flame = new THREE.Group(); g.add(flame); const fl = [];
    for(let i=0;i<7;i++){ const m = new THREE.Mesh(FLAME_GEO, flameMats[i < 3 ? 0 : i < 6 ? 1 : 2]); const a = i/7*6.283; m.position.set(i<6 ? Math.cos(a)*.14*(i<3?1.4:.8) : 0, .3, i<6 ? Math.sin(a)*.14*(i<3?1.4:.8) : 0); flame.add(m); fl.push({m, ph:Math.random()*6, s:(i<3?1:i<6?.75:.5)}); }
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(14,14).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({map:glowTex, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false})); glow.position.y = .08; g.add(glow);
    const em = [], emG = new THREE.Group(); g.add(emG);
    for(let i=0;i<14;i++){ const m = new THREE.Mesh(new THREE.SphereGeometry(.025,5,4), new THREE.MeshBasicMaterial({color:0xff9a3a, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false})); emG.add(m); em.push({m, t:Math.random()*2, vx:(Math.random()-.5)*.5, vz:(Math.random()-.5)*.5}); }
    camps.push({x, z, y, g, logs, flame, fl, glow, em, lit:true, t:0, village:true});
  }
}