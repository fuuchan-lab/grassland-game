// ---- 布団と睡眠: 村の家の畳の座敷に布団が敷いてある。近づいて F キーで7時間眠って時刻を進められる（そのあと7時間ぶんは眠れない） ----
// 布団の形: 敷布団（約100×200cm・厚み7〜8cm、白〜生成りの木綿）、掛布団（約150×210cm・厚め、藍の木綿に絣と縞）、枕（そばがら・約43×63cm）。
function futonKit(){
  if(window.__fK) return window.__fK;
  const cvs = (w, h, f)=>{ const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
  const rnd = (a, b)=> a + Math.random()*(b - a);
  const shiki = cvs(128, 256, (c, w, h)=>{                               // 敷布団: 生成りの木綿。綿の厚みを留める綴じ糸の玉と、うっすらした織り目
    c.fillStyle = '#ebe5d4'; c.fillRect(0, 0, w, h);
    for(let i=0;i<260;i++){ c.fillStyle = 'rgba(' + (rnd(170, 205)|0) + ',' + (rnd(160, 195)|0) + ',' + (rnd(140, 175)|0) + ',' + rnd(.05, .12) + ')'; c.fillRect(rnd(0, w), rnd(0, h), rnd(6, 20), 1); }
    for(let y=32;y<h;y+=64) for(let x=32;x<w;x+=64){ c.fillStyle = 'rgba(120,110,90,.5)'; c.beginPath(); c.arc(x, y, 2.2, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,252,240,.55)'; c.beginPath(); c.arc(x - .7, y - .7, 1.1, 0, 6.3); c.fill(); }
  });
  const kake = cvs(256, 256, (c, w, h)=>{                                // 掛布団: 藍染の木綿。細かい絣の十字と、ゆるい縞。ところどころ色むら
    c.fillStyle = '#233f66'; c.fillRect(0, 0, w, h);
    for(let i=0;i<120;i++){ c.fillStyle = 'rgba(' + (rnd(20, 50)|0) + ',' + (rnd(50, 80)|0) + ',' + (rnd(90, 130)|0) + ',' + rnd(.08, .2) + ')'; c.beginPath(); c.ellipse(rnd(0, w), rnd(0, h), rnd(10, 36), rnd(8, 28), rnd(0, 3), 0, 6.3); c.fill(); }
    for(let x=0;x<w;x+=64){ c.fillStyle = 'rgba(200,215,232,.16)'; c.fillRect(x, 0, 6, h); c.fillStyle = 'rgba(12,26,48,.35)'; c.fillRect(x + 9, 0, 2, h); }
    for(let y=8;y<h;y+=16) for(let x=8;x<w;x+=16){ const j = rnd(-1, 1); c.fillStyle = 'rgba(226,234,242,' + rnd(.5, .85) + ')'; c.fillRect(x - 3 + j, y - .8, 6, 1.6); c.fillRect(x - .8, y - 3 + j, 1.6, 6); }
    c.strokeStyle = 'rgba(220,228,238,.35)'; c.lineWidth = 1; c.setLineDash([5, 4]); for(let k=0;k<=w;k+=64){ c.beginPath(); c.moveTo(0, k); c.lineTo(w, k); c.stroke(); }      // キルトの縫い目
  });
  const eri = cvs(64, 64, (c, w, h)=>{ c.fillStyle = '#f1eee6'; c.fillRect(0, 0, w, h); for(let i=0;i<60;i++){ c.fillStyle = 'rgba(160,150,130,.12)'; c.fillRect(rnd(0, w), rnd(0, h), rnd(4, 14), 1); } });
  const mats = {shiki:new THREE.MeshLambertMaterial({map:shiki}), kake:new THREE.MeshLambertMaterial({map:kake}), eri:new THREE.MeshLambertMaterial({map:eri}), makura:new THREE.MeshLambertMaterial({map:eri, color:0xf0ebe0})};
  mats.shiki.map.repeat.set(1, 1); mats.kake.map.repeat.set(3, 3); mats.eri.map.repeat.set(2, 1);
  return window.__fK = mats;
}
function puffBox(w, h, d, bulge, round){                                // ふっくらした綿の塊（上面が盛り上がり、ふちが丸い）
  const g = new THREE.BoxGeometry(w, h, d, 14, 3, 14), P = g.attributes.position;
  for(let i=0;i<P.count;i++){
    let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const nx = x/(w/2), nz = z/(d/2), e = Math.max(Math.abs(nx), Math.abs(nz)), top = y > 0 ? 1 : (y < 0 ? -1 : 0);
    y *= 1 - round*Math.pow(e, 5);
    if(top > 0) y += bulge*Math.cos(nx*Math.PI/2)*Math.cos(nz*Math.PI/2);
    y += top*bulge*.15*Math.sin(x*23 + z*17)*Math.pow(e, 2);            // ふちのしわ
    P.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals(); return g;
}
function makeFuton(){
  const K = futonKit(), g = new THREE.Group(), add = (geo, mat, x, y, z, ry)=>{ const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if(ry) m.rotation.y = ry; m.castShadow = false; m.receiveShadow = true; g.add(m); return m; };
  add(puffBox(1.0, .075, 2.0, .018, .5), K.shiki, 0, .045, 0);                          // 敷布団
  add(puffBox(1.32, .13, 1.32, .04, .55), K.kake, 0.02, .13, .47, .05);                // 掛布団（足のほうへ、半分ほどかけてある）
  add(puffBox(1.34, .03, .22, .012, .3), K.eri, 0.02, .21, -.24, .05);                 // 襟カバー（掛布団の頭側の白いふち）
  add(puffBox(.5, .1, .34, .03, .5), K.makura, 0, .1, -.78);                            // 枕
  g.userData.futon = true; return g;
}
let sleepCd = 0, sleepT = -1, sleepEl = null;                                      // sleepCd: 次に眠れるまでの残り（1日=1.0）
const SLEEP_FRAC = 7/24;
function futonSpots(){                                                             // プレイヤーの近くにある、村の家の布団の位置
  const out = [];
  for(const v of villagesNear(player.pos.x, player.pos.z)){
    if(Math.hypot(player.pos.x - v.x, player.pos.z - v.z) > v.r + 10) continue;
    for(const h of v.houses){
      const D = HOUSE_DIM[h.type], T = HOUSE_T, lx = -D.hx + T + 1.1, lz = -D.hz + T + 2.35, c = Math.cos(h.yaw), s = Math.sin(h.yaw);
      out.push({x:h.x + (lx*c + lz*s)*h.s, z:h.z + (-lx*s + lz*c)*h.s, y:h.y});
    }
  }
  return out;
}
function nearFuton(){
  if(!playing || bagOpen || sleepT >= 0) return null;
  for(const f of futonSpots()){ if(Math.hypot(player.pos.x - f.x, player.pos.z - f.z) < 1.9 && Math.abs((player.pos.y - EYE) - (f.y + .15)) < 1.3) return f; }
  return null;
}
function sleepHint(){ if(!nearFuton()) return ''; return sleepCd > 0 ? 'まだ眠れない（あと約' + Math.ceil(sleepCd*24) + '時間）' : 'F キーで眠る（7時間）'; }
function trySleep(){
  const f = nearFuton(); if(!f) return false;
  if(typeof nearestChest === 'function' && nearestChest()) return false;
  if(sleepCd > 0){ toast('まだ眠れない（あと約' + Math.ceil(sleepCd*24) + '時間）'); return true; }
  sleepT = 0; if(!sleepEl){ sleepEl = document.createElement('div'); sleepEl.style.cssText = 'position:fixed;inset:0;background:#05060c;opacity:0;pointer-events:none;z-index:50;display:flex;align-items:center;justify-content:center;color:#9aa8c8;font:600 34px sans-serif;letter-spacing:.3em;transition:none'; sleepEl.textContent = 'Zzz…'; document.body.appendChild(sleepEl); }
  return true;
}
function updateSleep(dt){
  if(playing && !bagOpen && sleepT < 0 && sleepCd > 0) sleepCd = Math.max(0, sleepCd - dt/DAY_LEN);
  if(sleepT < 0) return;
  sleepT += dt; for(const k in keys) keys[k] = false; player.vy = 0;
  const a = sleepT < 1 ? sleepT : (sleepT < 2.2 ? 1 : Math.max(0, 1 - (sleepT - 2.2)/1.1));
  sleepEl.style.opacity = String(a);
  if(sleepT >= 1 && !sleepEl.__done){ sleepEl.__done = true; tod = (tod + SLEEP_FRAC) % 1; sleepCd = SLEEP_FRAC; if(!pstat.dead){ pstat.hp = Math.min(pstat.maxHp, pstat.hp + 10); renderHp(); } }
  if(sleepT >= 3.3){ sleepT = -1; sleepEl.style.opacity = '0'; sleepEl.__done = false; toast('ぐっすり眠った（7時間経過・体力が回復）'); }
}
