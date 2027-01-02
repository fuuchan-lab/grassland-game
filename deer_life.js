// ---------- ニホンジカの群れ（testpatch1 が差し込む）----------
// 森と針葉樹の森に群れで暮らす。プレイヤーを見つけると群れごと逃げる。雄は攻撃されると角で突き返す。
const SCORE_DEER = 50, DEER_HP = 15, DEER_ATK = 4, DEER_SEE = 12;
const deer = [];
let _deerSp = 3, _deerHerd = 0;
const deerHome = (x, z)=>{ const y = heightAt(x, z); return (forestAt(x, z) > .25 || cedarAt(x, z) > .1) && y > WATER + .6 && y < 34 && seaD(x, z) < -SAND_W && bambooAt(x, z) <= 0 && !inVillage(x, z, 30); };
function makeDeer(x, z, kind, herd){
  kind = kind || ['stag', 'doe', 'doe', 'fawn'][Math.floor(Math.random()*4)];
  const A = DeerModel.make(kind), g = new THREE.Group(), inner = new THREE.Group(), size = kind === 'stag' ? 1.18 : 1.14;
  inner.rotation.y = -Math.PI/2; inner.scale.setScalar(size); inner.add(A.g); g.add(inner); scene.add(g);      // 形は +x が前。ゲームは +z が前
  const s = {g, A, name:'シカ', kind:'deer', sex:kind, herd:herd || ++_deerHerd, hp:DEER_HP, maxHp:DEER_HP, atk:DEER_ATK, dead:false, deadT:0, x, z, y:heightAt(x, z), h:rndS(0, 6.28),
    state:'graze', t:rndS(0, 4), tx:x, tz:z, v:0, flash:0, kb:null, atkCd:0, atkHit:false, angry:0, baseScale:(kind === 'stag' ? .9 : kind === 'doe' ? .8 : .55)};
  g.position.set(x, s.y, z); g.rotation.y = s.h; deer.push(s); return s;
}
function makeDeerHerd(x, z){                                                          // 雄1頭、雌2〜3頭、子0〜2頭
  const herd = ++_deerHerd, kinds = ['stag', 'doe', 'doe']; if(Math.random() < .5) kinds.push('doe');
  for(let i=0, n=Math.floor(Math.random()*3); i<n; i++) kinds.push('fawn');
  const out = [];
  for(const k of kinds){ let px = x, pz = z; for(let i=0;i<10;i++){ const qx = x + rndS(-5, 5), qz = z + rndS(-5, 5); if(heightAt(qx, qz) > WATER + .4){ px = qx; pz = qz; break; } } out.push(makeDeer(px, pz, k, herd)); }
  return out;
}
function deerAlarm(herd){ for(const o of deer) if(o.herd === herd && !o.dead && o.state !== 'charge' && o.state !== 'gore'){ o.state = 'flee'; o.t = rndS(-.25, 0); } }
function deerHurt(s){                                                                 // 攻撃された: 群れは逃げ、雄は向かってくる
  deerAlarm(s.herd);
  if(s.sex === 'stag'){ s.angry = 12; if(s.state !== 'gore'){ s.state = 'charge'; s.t = 0; } }
}
function killDeer(s){
  burst(centerOf(s), 0xb07850, 18, 3.5); Snd.sfx('hit'); deerAlarm(s.herd);
  for(let i=0, n=2 + Math.floor(Math.random()*5); i<n; i++) dropItem('meat', s.x, s.y + .7, s.z, false);        // 干し肉を2〜6
  for(let i=0, n=1 + Math.floor(Math.random()*4); i<n; i++) dropItem('hide', s.x, s.y + .7, s.z, false);        // 獣皮を1〜4
}
function updateDeer(s, dt, t){
  const A = s.A;
  if(s.dead){                                                                          // 横倒しになり、やがて沈んで消える
    s.deadT += dt; const u = Math.min(1, s.deadT/.6);
    s.g.rotation.z = u*1.45; s.g.position.set(s.x, s.y + u*.12 - Math.max(0, s.deadT - 3)*.4, s.z);
    if(s.deadT > 6 && !s.gone){ scene.remove(s.g); s.gone = true; }
    return;
  }
  s.t += dt; s.atkCd -= dt; s.flash = Math.max(0, s.flash - dt); s.angry = Math.max(0, s.angry - dt);
  if(s.kb){ s.kb.t -= dt; s.x += s.kb.x*dt; s.z += s.kb.z*dt; if(s.kb.t <= 0) s.kb = null; }
  const dx = player.pos.x - s.x, dz = player.pos.z - s.z, dp = Math.hypot(dx, dz), toP = Math.atan2(dx, dz);
  const calm = s.state === 'graze' || s.state === 'walk' || s.state === 'stand';
  if(calm && !pstat.dead && dp < DEER_SEE){ deerAlarm(s.herd); s.t = 0; }                 // 1頭が見つけると、群れごと逃げる
  let speed = 0, face = s.h, mode = 'stand';
  switch(s.state){
    case 'graze': case 'stand':
      mode = s.state; if(s.t > 5){ s.t = rndS(-3, 1); const r = Math.random();
        if(r < .45){                                                                   // 群れから離れすぎないように歩く
          let cx = 0, cz = 0, n = 0; for(const o of deer) if(o.herd === s.herd && !o.dead){ cx += o.x; cz += o.z; n++; } cx /= n; cz /= n;
          for(let i=0;i<8;i++){ const x = cx + rndS(-9, 9), z = cz + rndS(-9, 9); if(deerHome(x, z)){ s.tx = x; s.tz = z; s.state = 'walk'; s.t = 0; break; } } }
        else s.state = r < .8 ? 'graze' : 'stand'; }
      break;
    case 'walk':
      mode = 'walk'; speed = .9; face = Math.atan2(s.tx - s.x, s.tz - s.z); if(Math.hypot(s.tx - s.x, s.tz - s.z) < 1 || s.t > 9){ s.state = 'graze'; s.t = 0; }
      break;
    case 'flee':
      if(s.t > 0){ mode = 'run'; speed = s.sex === 'fawn' ? 6.4 : 7; face = toP + Math.PI + Math.sin(s.herd*7.3)*.35; } else { face = toP; }
      if(s.t > 2 && (dp > 42 || s.t > 12)){ s.state = 'stand'; s.t = 0; }
      break;
    case 'charge':
      mode = 'run'; speed = 6.2; face = toP;
      if(dp < 1.9){ s.state = 'gore'; s.t = 0; s.atkHit = false; }
      else if(pstat.dead || dp > 26 || s.angry <= 0){ s.state = 'flee'; s.t = 0; }
      break;
    case 'gore':                                                                       // 頭を下げて、角で突き上げる
      face = toP; mode = 'stand';
      if(s.t > .3 && !s.atkHit){ s.atkHit = true; if(dp < 2.6 && Math.abs(player.pos.y - EYE - s.y) < 2) hurtPlayer(s.atk, s); }
      if(s.t > 1.1){ s.state = s.angry > 0 && !pstat.dead ? 'charge' : 'flee'; s.t = 0; }
      break;
  }
  if(speed > 0){
    const nx = s.x + Math.sin(face)*speed*dt, nz = s.z + Math.cos(face)*speed*dt;
    if(!mobStep(s, nx, nz, .5, (a, b)=> wadeOK(s.x, s.z, a, b, s.state === 'charge'), s.state === 'charge' ? player.pos : null)){ if(s.state === 'walk') s.state = 'graze'; } else if(s._avA !== null) face = s._avA;
  }
  for(const tr of _treesNear(s.x, s.z)){ const ex = s.x - tr.x; if(ex > 3 || ex < -3) continue; const ez = s.z - tr.z, d = Math.hypot(ex, ez), m = tr.r + .45; if(d < m && d > 1e-3){ s.x = tr.x + ex/d*m; s.z = tr.z + ez/d*m; } }
  const q = {x:s.x, z:s.z}; resolveRuin(q); s.x = q.x; s.z = q.z;
  s.y = heightAt(s.x, s.z);
  let da = face - s.g.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); s.g.rotation.y += da*Math.min(1, dt*(speed > 4 ? 9 : 4)); s.h = s.g.rotation.y;
  s.g.position.set(s.x, s.y, s.z); s.g.scale.setScalar(s.flash > 0 ? 1.05 : 1);
  const dv = Math.hypot(camera.position.x - s.x, camera.position.z - s.z);               // 遠くは脚を動かさず、毛の重ねは近くだけ描く（見ている位置から測る）
  const far = dv > 70, near = dv < 16; if(s.near !== near){ s.near = near; for(const m of A.shags) m.visible = near; }
  if(!far){ DeerModel.time(t); A.pose(mode, dt, speed > 4 ? 2.4 : 1.3);
    if(s.state === 'gore'){ const u = Math.sin(Math.min(1, s.t/.6)*Math.PI); A.neck.rotation.z -= 1.2*u; A.head.rotation.z -= .5*u; } }
}
function spawnDeerNear(){
  for(let i=0;i<60;i++){ const a = rndS(0, 6.283), r = rndS(NO_SPAWN, 100), x = player.pos.x + Math.cos(a)*r, z = player.pos.z + Math.sin(a)*r;
    if(deerHome(x, z) && Math.hypot(x - SPAWN.x, z - SPAWN.z) > 40){ makeDeerHerd(x, z); return; } }
}
function deerTick(dt, t, active){
  for(const s of deer) if(active || s.dead) updateDeer(s, dt, t);
  for(let i=deer.length-1;i>=0;i--){ const s = deer[i]; if(!s.dead && Math.hypot(s.x - player.pos.x, s.z - player.pos.z) > 190){ scene.remove(s.g); s.gone = true; } if(s.gone) deer.splice(i, 1); }
  if(!active) return;
  _deerSp -= dt; if(_deerSp > 0) return; _deerSp = 6;
  const herds = new Set(); for(const s of deer) if(!s.dead && Math.hypot(s.x - player.pos.x, s.z - player.pos.z) < 140) herds.add(s.herd);
  if(herds.size < 2) spawnDeerNear();
}
