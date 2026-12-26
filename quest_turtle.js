// ===== クエスト「ウミガメの産卵」（patch110 が index.html に差し込む）=====
// 18:30～23:30 に、ウミガメが1匹ずつ一晩に一度だけ抽選（20%）。引き受けると浜に卵を産み、夜明けまで守る。
var QUESTS = [];
var _q = {night:0, inW:false, prevTod:null, mark:null, el:null, jade:null};
const Q_FROM = (18 + 30/60)/24, Q_TO = (23 + 30/60)/24, Q_CHANCE = .2, Q_EGG_HP = 10, Q_SCORE = 300, Q_BABY = .18;
const questGuarding = ()=> QUESTS.some(q=> q.state === 'go' || q.state === 'guard');

function _qSprite(w, h, draw){
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new THREE.CanvasTexture(cv);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map:t, transparent:true, depthWrite:false})); s.userData = {cv, t}; draw(cv.getContext('2d')); t.needsUpdate = true; return s;
}
function _qMark(){
  const s = _qSprite(64, 64, c=>{ c.fillStyle = '#ffd24a'; c.strokeStyle = '#4a3000'; c.lineWidth = 4; c.beginPath(); c.arc(32, 32, 27, 0, 6.283); c.fill(); c.stroke(); c.fillStyle = '#3a2400'; c.font = 'bold 42px sans-serif'; c.textAlign = 'center'; c.fillText('！', 32, 47); });
  s.scale.set(.7, .7, 1); scene.add(s); return s;
}
function _qEggBar(q){
  const u = q.bar.userData, c = u.cv.getContext('2d'); c.clearRect(0, 0, 128, 40);
  c.font = 'bold 20px sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#000'; c.strokeText('卵', 64, 18); c.fillStyle = '#fff'; c.fillText('卵', 64, 18);
  c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(8, 24, 112, 12); c.fillStyle = q.hp > 4 ? '#6ee06e' : '#ff6a4a'; c.fillRect(10, 26, 108*Math.max(0, q.hp)/Q_EGG_HP, 8); u.t.needsUpdate = true;
}
function _qLay(q){                                                     // 卵を産む
  const n = q.nest, g = new THREE.Group(), y = heightAt(n.x, n.z);
  const sand = new THREE.Mesh(new THREE.TorusGeometry(.5, .11, 8, 24), new THREE.MeshPhongMaterial({color:0xc9b27c, shininess:4})); sand.rotation.x = Math.PI/2; sand.scale.z = .6; sand.position.y = .02; g.add(sand);
  const eg = new THREE.SphereGeometry(.11, 14, 10), em = new THREE.MeshPhongMaterial({color:0xf6f1e2, shininess:36, emissive:0x2a2820});
  for(const [ex, ey, ez] of [[0,.1,0],[.2,.09,.05],[-.2,.09,.02],[.08,.09,.2],[-.1,.09,.19],[.09,.09,-.19],[-.11,.09,-.18],[.02,.24,.04],[-.06,.23,-.08]]){ const m = new THREE.Mesh(eg, em); m.position.set(ex, ey, ez); m.castShadow = true; g.add(m); }
  g.position.set(n.x, y, n.z); scene.add(g); q.egg = g;
  q.bar = _qSprite(128, 40, ()=>{}); q.bar.scale.set(1.3, .41, 1); q.bar.position.set(n.x, y + 1.1, n.z); scene.add(q.bar); _qEggBar(q);
  q.state = 'guard'; q.spawnT = 12;
  const c = q.turtle; if(c && !c.dead){ c.crawl = false; c.rest = 0; c.tt = 0; c.q = null; }
}
function _qEnd(q){
  for(const o of [q.egg, q.bar, q.mark]) if(o) scene.remove(o);
  const c = q.turtle; if(c && c.q === q){ c.q = null; c.crawl = false; c.tt = 0; c.rest = 0; }
  for(const r of q.raiders) r.c.raidCd = 0;
  const i = QUESTS.indexOf(q); if(i >= 0) QUESTS.splice(i, 1);
}
function _qNest(c){                                                    // 近くの乾いた砂浜
  for(let r=2;r<=60;r+=2) for(let a=0;a<24;a++){
    const t = a/24*6.283, x = c.x + Math.cos(t)*r, z = c.z + Math.sin(t)*r, sd = seaD(x, z);
    if(sd < -2 && sd > -SAND_W + 8 && crabOK(x, z)) return {x, z};
  }
  return null;
}
function _qHatch(q){                                                   // 夜明け: 子ガメが生まれて海へ向かう
  const n = 4 + Math.floor(Math.random()*4), p = q.nest;
  for(let i=0;i<n;i++){
    const x = p.x + (Math.random() - .5)*1.6, z = p.z + (Math.random() - .5)*1.6, b = makeSea('turtle', x, z);
    b.full = b.baseScale; b.baseScale = Q_BABY; b.g.scale.setScalar(Q_BABY); b.baby = {age:0}; b.crawl = true; b.spdK = 2.4; b.y = heightAt(x, z) + .02; b.g.position.y = b.y; b.h = Math.atan2(SEA_DIR.x, SEA_DIR.z) + (Math.random() - .5)*.5;
  }
  inv.jade = (inv.jade || 0) + 1; addScore(Q_SCORE); burst(new THREE.Vector3(p.x, heightAt(p.x, p.z) + .4, p.z), 0xfff3d0, 24, 3); Snd.sfx('coin');
  toast(`子ガメが${n}匹生まれた！ +${Q_SCORE}　翡翠を手に入れた`); renderGear(); if(bagOpen) renderBag();
}
function _qRaidSpawn(q){
  const n = q.nest, r0 = Math.random(); if(r0 >= .75) return;          // イノシシは半分に（カニの出る割合はそのまま）
  const boar = r0 >= .5;
  for(let i=0;i<40;i++){
    const a = Math.random()*6.283, r = 16 + Math.random()*10, x = n.x + Math.cos(a)*r, z = n.z + Math.sin(a)*r;
    if(Math.hypot(x - player.pos.x, z - player.pos.z) < 8 || (boar ? heightAt(x, z) < WATER + .4 : !crabOK(x, z))) continue;
    q.raiders.push({c: boar ? makeBoar(x, z) : makeCrab(x, z), boar}); return;
  }
}
function _qRaid(q, dt){                                                // カニとイノシシは卵をねらう。プレイヤーが近ければ、そちらと戦う
  const n = q.nest;
  for(let i=q.raiders.length-1;i>=0;i--){
    const {c, boar} = q.raiders[i]; if(c.dead || c.gone){ q.raiders.splice(i, 1); continue; }
    const dp = Math.hypot(player.pos.x - c.x, player.pos.z - c.z), dx = n.x - c.x, dz = n.z - c.z, d = Math.hypot(dx, dz), reach = boar ? 2.2 : 2.6;
    const engaged = !pstat.dead && (boar ? (c.provoked || c.state !== 'wander' || dp < 9) : (c.aggro > 0 || dp < 9));
    c.raidCd = Math.max(0, (c.raidCd || 0) - dt);
    if(engaged) continue;
    if(d > reach){ c.tx = n.x; c.tz = n.z; c.tt = 9; if(boar) c.rootT = 0; else c.rest = 0; continue; }
    const th = Math.atan2(dx, dz);
    if(boar){ c.rootT = .5; c.tt = 9; c.h = th; } else { c.rest = .5; c.tt = .5; c.yaw = th; }
    if(c.raidCd <= 0){
      c.raidCd = 1.6; if(!boar) c.snap = .3;
      q.hp -= boar ? c.atk : CRAB_ATK; _qEggBar(q); burst(new THREE.Vector3(n.x, heightAt(n.x, n.z) + .3, n.z), 0xf6f1e2, 10, 2); Snd.sfx('hit', .7);
    }
  }
}
function updateQuest(dt, active){
  if(!active) return;
  let dDay = _q.prevTod === null ? 0 : ((tod - _q.prevTod) % 1 + 1) % 1; if(dDay > .5) dDay = 0; _q.prevTod = tod;
  for(const b of seaMobs){ if(!b.baby || b.dead) continue;                          // 子ガメは海へ向かい、丸一日で大人になる
    b.baby.age += dDay; const k = Math.min(1, b.baby.age); b.baseScale = Q_BABY + (b.full - Q_BABY)*k; b.g.scale.setScalar(b.baseScale);
    if(b.crawl){ if(WATER - heightAt(b.x, b.z) > .6){ b.crawl = false; b.tt = 0; } else { b.tx = b.x + SEA_DIR.x*12; b.tz = b.z + SEA_DIR.z*12; b.tt = 3; b.rest = 0; } }
    if(k >= 1) b.baby = null;
  }
  const inW = tod >= Q_FROM && tod < Q_TO; if(inW && !_q.inW) _q.night++; _q.inW = inW;
  if(inW) for(const c of seaMobs){                                                   // 抽選（1匹につき一晩に一度）
    if(c.sp !== 'turtle' || c.dead || c.gone || c.baby || c.q || c.qNight === _q.night) continue;
    c.qNight = _q.night; if(Math.random() >= Q_CHANCE) continue;
    const nest = _qNest(c); if(!nest) continue;
    const q = {state:'ask', turtle:c, nest, hp:Q_EGG_HP, raiders:[], t:0, away:0, mark:_qMark()}; c.q = q; QUESTS.push(q);
  }
  for(let i=QUESTS.length-1;i>=0;i--){
    const q = QUESTS[i], c = q.turtle;
    if(q.state !== 'guard' && (!c || c.dead || c.gone)){ _qEnd(q); continue; }
    if(q.mark) q.mark.position.set(c.x, c.y + 1.3, c.z);
    if(q.state === 'ask'){ if(!inW) _qEnd(q); continue; }
    const dawn = tod >= .25 && tod < Q_FROM;
    if(q.state === 'go'){
      q.t += dt; const d = Math.hypot(q.nest.x - c.x, q.nest.z - c.z); c.tx = q.nest.x; c.tz = q.nest.z; c.tt = 5; c.rest = d < 2.2 ? 1 : 0;
      if(d < 2.2 || q.t > 30 || dawn) _qLay(q);
      continue;
    }
    if(q.hp <= 0){ toast('卵が壊されてしまった'); Snd.sfx('squish'); _qEnd(q); continue; }
    if(dawn){ _qHatch(q); _qEnd(q); continue; }
    if(Math.hypot(player.pos.x - q.nest.x, player.pos.z - q.nest.z) > 100){ q.away += dt; if(q.away >= 12){ q.away = 0; q.hp -= 1; _qEggBar(q); } continue; }      // 離れている間は守れない
    q.spawnT -= dt; if(q.spawnT <= 0){ q.spawnT = 30; if(q.raiders.length < 2) _qRaidSpawn(q); }
    _qRaid(q, dt);
  }
}
function _qNear(){
  if(!playing || bagOpen || pstat.dead) return null;
  return QUESTS.find(q=> q.state === 'ask' && Math.hypot(q.turtle.x - player.pos.x, q.turtle.z - player.pos.z) < 4.5 && Math.abs(player.pos.y - EYE - q.turtle.y) < 3) || null;
}
function questHint(){ return !talkOpen && _qNear() ? 'F キーで話す（ウミガメ）' : ''; }
function tryQuest(){
  const q = _qNear(); if(!q) return false;
  talkOpen = true; bagOpen = true; for(const k in keys) keys[k] = false;
  if(!_q.el){ _q.el = document.createElement('div'); _q.el.style.cssText = 'position:fixed;left:50%;bottom:7%;transform:translateX(-50%);width:min(660px,92vw);background:rgba(26,19,10,.94);border:2px solid #b8893a;border-radius:12px;color:#f4e8d0;font:16px/1.7 sans-serif;padding:16px 22px;z-index:45'; document.body.appendChild(_q.el); }
  const btn = 'margin:10px 10px 0 0;padding:8px 16px;font:15px sans-serif;border-radius:8px;border:1px solid #b8893a;background:#4a3418;color:#fff3d6;cursor:pointer';
  _q.el.innerHTML = `<div style="color:#ffd27a;font-weight:700;margin-bottom:2px">ウミガメ</div><div>「今夜、この浜で卵を産みたいのです。夜が明けるまで、守ってくれませんか」</div><button id="qYes" style="${btn}">引き受ける</button><button id="qNo" style="${btn}">断る</button>`;
  _q.el.style.display = 'block';
  const close = ()=>{ _q.el.style.display = 'none'; talkOpen = false; bagOpen = false; };
  document.getElementById('qYes').onclick = ()=>{ close(); if(QUESTS.indexOf(q) < 0 || q.state !== 'ask') return; q.state = 'go'; q.t = 0; scene.remove(q.mark); q.mark = null; q.turtle.crawl = true; q.turtle.spdK = 2.5; q.turtle.rest = 0; };
  document.getElementById('qNo').onclick = ()=>{ close(); _qEnd(q); };
  return true;
}
function jadeIcon(){                                                   // 翡翠（勾玉）の絵
  if(_q.jade) return _q.jade;
  const cv = document.createElement('canvas'); cv.width = cv.height = 96; const c = cv.getContext('2d');
  const g = c.createRadialGradient(36, 30, 6, 50, 52, 48); g.addColorStop(0, '#d9ffe6'); g.addColorStop(.4, '#4fc98a'); g.addColorStop(1, '#146b48');
  c.fillStyle = g; c.strokeStyle = '#0d4a32'; c.lineWidth = 3;
  c.beginPath(); c.arc(48, 38, 28, Math.PI, 0); c.bezierCurveTo(76, 68, 56, 86, 28, 82); c.bezierCurveTo(48, 72, 52, 60, 48, 52); c.arc(34, 44, 15, .5, Math.PI); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#10251c'; c.beginPath(); c.arc(50, 30, 6, 0, 6.283); c.fill();
  return _q.jade = cv.toDataURL();
}
