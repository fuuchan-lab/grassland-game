
// ===== 釣り（patch81 が index.html の末尾に差し込む）=====
// ※ 起動の途中から呼ばれるので、関数宣言だけで書く
function fsState(){ return window._fsS || (window._fsS = {st:null, bob:null, line:null, el:null}); }
function fsKinds(){ return ['funa','oikawa','ugui','aji','saba','koi','hirame','tai']; }            // この順にバッグの枠 19〜26
function fsName(sp){ return {funa:'フナ', oikawa:'オイカワ', ugui:'ウグイ', aji:'アジ', saba:'サバ', koi:'コイ', hirame:'ヒラメ', tai:'タイ'}[sp]; }
function fsRodName(id){ return id === 'rod2' ? '普通の釣り竿' : '素朴な釣り竿'; }
function fsIsRod(id){ return id === 'rod' || id === 'rod2'; }
function fsIsFish(id){ return typeof id === 'string' && id.slice(0, 2) === 'f_'; }
function fsIsItem(id){ return fsIsRod(id) || fsIsFish(id); }
function fsItemName(id){ return fsIsRod(id) ? fsRodName(id) : fsIsFish(id) ? fsName(id.slice(2)) : ''; }
function fsOrder(){ return ['rod','rod2'].concat(fsKinds().map(s=> 'f_' + s)); }
function fsSlotId(i){ if(i === 18) return inv.rod2 ? 'rod2' : inv.rod ? 'rod' : undefined; const sp = fsKinds()[i - 19]; return sp ? 'f_' + sp : undefined; }
function fsBagSlot(i){
  const id = fsSlotId(i); if(!id || !(inv[id] > 0)) return '';
  return `${icoImg(id)}${fsIsFish(id) ? `<span class="cnt">${inv[id]}</span>` : ''}`;
}
function fsBagDetail(i){
  const id = fsSlotId(i); if(!id || !(inv[id] > 0)) return '';
  return `<h3>${fsItemName(id)}${fsIsFish(id) ? ` <small style="font-size:13px;opacity:.8">×${inv[id]}</small>` : ''}</h3>`;
}
function fsCraftRow(){
  const up = document.getElementById('upg'); if(!up) return;
  const c1 = !inv.rod && !inv.rod2 && inv.stick >= 7 && inv.string >= 7, c2 = inv.rod && !inv.rod2 && inv.stick >= 10 && inv.string >= 10;
  up.insertAdjacentHTML('beforeend', `
    <div class="urow"><span>${icoImg('rod',26)}素朴な釣り竿を作る <small>木の棒7本＋糸7個（棒${inv.stick}・糸${inv.string}）${inv.rod || inv.rod2 ? '　作成済み' : ''}</small></span><button id="craftRod" ${c1 ? '' : 'disabled'}>作る</button></div>
    <div class="urow"><span>${icoImg('rod2',26)}普通の釣り竿を作る <small>素朴な釣り竿＋木の棒10本＋糸10個${inv.rod2 ? '　作成済み' : ''}</small></span><button id="craftRod2" ${c2 ? '' : 'disabled'}>作る</button></div>`);
  const done = msg=>{ Snd.sfx('coin'); toast(msg); renderGear(); renderBag(); };
  document.getElementById('craftRod').onclick = ()=>{ if(inv.rod || inv.rod2 || inv.stick < 7 || inv.string < 7) return; inv.stick -= 7; inv.string -= 7; inv.rod = 1; done('素朴な釣り竿を作った！'); };
  document.getElementById('craftRod2').onclick = ()=>{ if(!inv.rod || inv.rod2 || inv.stick < 10 || inv.string < 10) return; inv.stick -= 10; inv.string -= 10; inv.rod = 0; inv.rod2 = 1;
    const i = inv.slots.indexOf('rod'); if(i >= 0) inv.slots[i] = 'rod2'; done('普通の釣り竿を作った！'); };
}
// ---- モデル ----
function fsRodObj(id){                                                    // 素朴な竿は延べ竿（竹の一本竿・糸は先に結ぶ）、普通の竿はリール竿
  const g = new THREE.Group(), fine = id === 'rod2', L = fine ? 1.7 : 2.0;
  const mat = (c, s)=> new THREE.MeshPhongMaterial({color:c, shininess:s === undefined ? (fine ? 70 : 14) : s});
  const add = (geo, m, x, y, z)=>{ const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  const cyl = (r0, r1, h, y, m, x, z)=> add(new THREE.CylinderGeometry(r1, r0, h, 10), m, x || 0, y, z || 0);
  if(fine){
    const blank = mat(0x1d2b45, 90), cork = mat(0xc8985c, 6), metal = mat(0xc9ccd2, 110), black = mat(0x202228, 50);
    cyl(.018, .004, L, L/2, blank);
    cyl(.03, .028, .2, .1, cork); cyl(.033, .033, .02, .01, black); cyl(.022, .022, .16, .28, black); cyl(.028, .027, .12, .42, cork); cyl(.026, .02, .03, .5, metal);      // コルクの握りとリールシート
    cyl(.009, .009, .11, .28, metal, 0, -.055).rotation.x = Math.PI/2;                                          // リールの脚
    cyl(.045, .03, .09, .275, black, 0, -.125);                                                                  // 胴
    cyl(.052, .052, .018, .33, metal, 0, -.125); cyl(.038, .038, .05, .36, mat(0xf2f2ec, 30), 0, -.125); cyl(.048, .048, .014, .392, metal, 0, -.125);      // 糸を巻いたスプール
    const bail = add(new THREE.TorusGeometry(.062, .004, 6, 20, Math.PI*1.15), metal, 0, .35, -.125); bail.rotation.x = Math.PI/2; bail.rotation.z = Math.PI*.9;      // ベール
    cyl(.007, .007, .09, .265, metal, .07, -.125).rotation.z = Math.PI/2; cyl(.007, .007, .08, .235, metal, .115, -.125); cyl(.016, .016, .05, .195, black, .115, -.125);      // ハンドル
    for(let i=0;i<6;i++){ const y = [.72, .98, 1.2, 1.39, 1.55, 1.69][i], r = .028 - i*.0035; const ring = add(new THREE.TorusGeometry(r, .0035, 6, 16), metal, 0, y, -r - .012); ring.rotation.x = Math.PI/2; cyl(.003, .003, r*.9, y, black, 0, -.012).rotation.x = Math.PI/2; }      // ガイド
    const tip = new THREE.Object3D(); tip.name = 'tip'; tip.position.set(0, L, -.02); g.add(tip);
  } else {
    const bamboo = mat(0xb9954f), dark = mat(0x6e5426);
    const n = 7; for(let i=0;i<n;i++){ const a = i/n, b = (i + 1)/n, r = k=> .019*(1 - k) + .0035*k; cyl(r(a), r(b), L/n, L*(a + b)/2, bamboo); if(i) cyl(r(a)*1.25, r(a)*1.25, .016, L*a, dark); }      // 節のある竹
    cyl(.022, .021, .24, .12, mat(0x8a6a44, 4)); for(let k=0;k<6;k++) cyl(.0235, .0235, .012, .03 + k*.038, dark);      // 手元に巻いたひも
    cyl(.006, .006, .03, L + .012, mat(0xd8342a, 30));                                                             // 穂先の糸結び
    const tip = new THREE.Object3D(); tip.name = 'tip'; tip.position.y = L + .02; g.add(tip);
  }
  return g;
}
function fsFishObj(sp){                                                        // 横向き（右が頭）にした魚。大きさは長さ1にそろえる
  let o;
  if(sp === 'koi'){ o = new THREE.Group(); o.add(new THREE.Mesh(buildKoiBody(), koiBodyMat), new THREE.Mesh(buildKoiFins(), koiFinMat)); }
  else if(sp === 'funa' || sp === 'oikawa' || sp === 'ugui') o = rfFish(sp, false);
  else o = buildSeaFish(sp).g;
  const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0), Math.PI/2);
  if(sp === 'hirame') q.setFromAxisAngle(new THREE.Vector3(0,0,1), Math.PI/2).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0), Math.PI/2));      // ヒラメは上から見た形
  const turn = new THREE.Group(), w = new THREE.Group(); turn.add(o); turn.quaternion.copy(q); w.add(turn); w.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(w), c = new THREE.Vector3(), s = new THREE.Vector3(); box.getCenter(c); box.getSize(s);
  const k = 1/Math.max(s.x, s.y, .001); w.scale.setScalar(k); turn.position.sub(c);
  w.traverse(m=>{ m.frustumCulled = false; });
  return w;
}
function fsModel(id){ return fsIsRod(id) ? fsRodObj(id) : fsFishObj(id.slice(2)); }
function fsHeld(id, inCam){                                                     // 手に持つモデル
  const w = new THREE.Group(), o = fsModel(id);
  if(fsIsRod(id)){ const d = inCam ? new THREE.Vector3(-.28, .42, -1) : new THREE.Vector3(0, .55, 1); o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), d.normalize()); o.position.addScaledVector(d, -.12); if(!inCam) o.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0), Math.PI)); }
  else o.scale.multiplyScalar(inCam ? .34 : .42);
  w.add(o);
  if(inCam) w.quaternion.setFromEuler(new THREE.Euler(.25, -.5, .1)).invert();   // 手元のグループの傾きを打ち消す
  return w;
}
// ---- 竿を投げる・放流する場所 ----
function fsReach(rod){ return rod === 'rod2' ? 18 : 7; }                             // リール竿は遠くまで投げられる
function fsAim(max){
  const h = Math.max(.4, player.pos.y - WATER), base = Math.max(2.5, Math.min(max, player.pitch < -.06 ? h/Math.tan(-player.pitch) : max*.65));
  const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
  for(let k=0;k<=18;k++) for(const sg of [1,-1]){ const d = base + sg*k; if(d < 2 || d > max) continue; const x = player.pos.x + fx*d, z = player.pos.z + fz*d; if(WATER - heightAt(x, z) > .35) return {x, z}; }
  return null;
}
function fsClear(){
  const S = fsState();
  if(S.bob){ scene.remove(S.bob); scene.remove(S.line); S.bob = S.line = null; }
  if(S.el) S.el.style.display = 'none';
  S.st = null;
}
function fsCast(){
  const S = fsState(), p = fsAim(fsReach(heldItem())); if(!p) return;
  const bob = new THREE.Group();
  for(const [c, a] of [[0xd8342a, 0], [0xf2f2ee, Math.PI/2]]) bob.add(new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 8, 0, 6.2832, a, Math.PI/2), new THREE.MeshPhongMaterial({color:c, shininess:80})));
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .12, 6), new THREE.MeshPhongMaterial({color:0x222222})); stem.position.y = .12; bob.add(stem);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(13*3), 3));
  const line = new THREE.Line(g, new THREE.LineBasicMaterial({color:0xf4f4f4, transparent:true, opacity:.75})); line.frustumCulled = false;
  scene.add(bob); scene.add(line); S.bob = bob; S.line = line;
  S.st = {mode:'fly', t:0, x:p.x, z:p.z, from:new THREE.Vector3(player.pos.x, player.pos.y, player.pos.z), rod:heldItem(), fish:null};
  bob.position.copy(S.st.from); Snd.sfx('swing'); heldSwing = heldMax = .42; swingKind = 0;
}
// ---- 魚 ----
function fsList(rod){
  const out = [];
  if(rod === 'rod2') for(const f of koi) if(!f.dead && !f.gone) out.push({o:f, sp:'koi', t:'koi'});
  for(const f of rfish) if(!f.dead && !f.gone) out.push({o:f, sp:f.sp, t:'r'});
  for(const f of seaMobs) if(!f.dead && !f.gone && (f.sp === 'aji' || f.sp === 'saba' || (rod === 'rod2' && (f.sp === 'hirame' || f.sp === 'tai')))) out.push({o:f, sp:f.sp, t:'sea'});
  return out;
}
function fsMesh(F){ return F.t === 'koi' ? F.o.mesh : F.t === 'r' ? F.o.m : F.o.g; }
function fsLen(F){ return F.t === 'koi' ? F.o.mesh.scale.x : F.t === 'r' ? rfSpec(F.sp).len*F.o.sc : SEA_SPEC[F.sp].L*F.o.baseScale; }
function fsScare(F){ if(F.o.dead || F.o.gone) return; if(F.t === 'r') F.o.flee = 2.5; else F.o.fleeT = 3; }
function fsTake(F){ if(F.t === 'r') _rfDrop(F.o); else { scene.remove(fsMesh(F)); F.o.gone = true; } }
function fsBite(){
  const S = fsState(), s = S.st, len = fsLen(s.fish);
  s.mode = 'bite'; s.t = 0; s.u = 0; s.dir = 1; s.hits = 0;
  s.need = len < .55 ? 1 : len < .9 ? 2 : 3;                                  // 大きい魚ほど、合わせる回数が多く・的が狭く・針が速い
  s.zw = Math.max(.09, Math.min(.27, .34 - len*.2)); s.speed = .6 + len*.65; s.zc = .2 + Math.random()*.6;
  Snd.sfx('splash', .8); burst(new THREE.Vector3(s.x, WATER + .05, s.z), 0xdff4ff, 14, 2);
  if(!S.el){
    const e = document.createElement('div'); e.style.cssText = 'position:fixed;left:50%;bottom:96px;transform:translateX(-50%);width:300px;z-index:6;pointer-events:none;text-align:center;color:#ffd24a;font:700 14px system-ui,sans-serif;text-shadow:0 1px 3px #000';
    e.innerHTML = '<div></div><div style="position:relative;height:18px;border-radius:9px;background:rgba(12,18,14,.7);border:2px solid rgba(255,255,255,.6);overflow:hidden"><div style="position:absolute;top:0;bottom:0;background:#4ecb5a"></div><div style="position:absolute;top:0;bottom:0;width:4px;margin-left:-2px;background:#fff"></div></div>';
    document.body.appendChild(e); S.el = e;
  }
  S.el.style.display = 'block'; fsDraw();
}
function fsDraw(){
  const S = fsState(), s = S.st, bar = S.el.children[1];
  S.el.children[0].textContent = '●'.repeat(s.hits) + '○'.repeat(s.need - s.hits);
  bar.children[0].style.left = ((s.zc - s.zw/2)*100) + '%'; bar.children[0].style.width = (s.zw*100) + '%'; bar.children[1].style.left = (s.u*100) + '%';
}
function fsFail(){ const s = fsState().st; if(s.fish){ fsScare(s.fish); popText(new THREE.Vector3(s.x, WATER + .4, s.z), '逃げられた…', '#cfe0ff'); } fsClear(); }
function fsCatch(){
  const s = fsState().st, F = s.fish, id = 'f_' + F.sp, fine = s.rod === 'rod2';
  const gold = fine ? 3 + Math.floor(Math.random()*8) : 1 + Math.floor(Math.random()*3);      // おまけの金貨
  fsTake(F); inv[id] = (inv[id] || 0) + 1; inv.gold += gold;
  Snd.sfx('splash'); Snd.sfx('coin'); burst(new THREE.Vector3(s.x, WATER + .1, s.z), 0xdff4ff, 24, 3.5);
  popText(new THREE.Vector3(s.x, WATER + .5, s.z), `${fsName(F.sp)}を釣った！ 金貨+${gold}`, '#ffe27a');
  fsClear(); renderGear(); if(bagOpen) renderBag();
}
// ---- クリック ----
function fsClick(){                                                             // 左クリック: 投げる / 引き上げる / メーターに合わせる
  if(!playing || bagOpen || pstat.dead || mmLured() || !fsIsRod(heldItem())) return false;
  const S = fsState(), s = S.st;
  if(!s){ fsCast(); return true; }
  if(s.mode === 'bite'){
    if(Math.abs(s.u - s.zc) <= s.zw/2 + .008){ s.hits++; heldSwing = heldMax = .34; if(s.hits >= s.need) fsCatch(); else { Snd.sfx('splash', .6); s.zc = .15 + Math.random()*.7; fsDraw(); } }
    else fsFail();
  } else if(s.mode === 'wait') fsClear();
  return true;
}
function fsRelease(){                                                           // 右クリック: 持っている魚を水に放す
  if(!playing || bagOpen || pstat.dead || mmLured()) return false;
  const id = heldItem(); if(!fsIsFish(id)) return false;
  const p = fsAim(12); if(!p) return true;
  const sp = id.slice(2), key = Math.floor(p.x/CHUNK) + ',' + Math.floor(p.z/CHUNK);
  if(sp === 'koi'){ addKoiGroup(p.x, p.z, 1, key); const f = koi[koi.length - 1]; f.free = true; f.y = WATER - .25; }
  else if(sp === 'funa' || sp === 'oikawa' || sp === 'ugui'){ addRFishSchool(p.x, p.z, sp, 1, key); const f = rfish[rfish.length - 1]; f.free = true; f.lead.free = true; f.x = p.x; f.z = p.z; f.y = WATER - .25; }
  else { const m = makeSea(sp, p.x, p.z); m.free = true; m.y = WATER - .35; m.g.position.y = m.y; }
  inv[id]--; Snd.sfx('splash'); burst(new THREE.Vector3(p.x, WATER + .1, p.z), 0xdff4ff, 18, 2.6); renderGear();
  return true;
}
// ---- 毎コマ ----
function fsUpdate(dt, t){
  const S = fsState(), s = S.st; if(!s || !playing || bagOpen) return;
  if(pstat.dead || mmLured() || heldItem() !== s.rod || Math.hypot(s.x - player.pos.x, s.z - player.pos.z) > fsReach(s.rod) + 4){ fsClear(); return; }
  s.t += dt;
  const bob = S.bob;
  if(s.mode === 'fly'){
    const k = Math.min(1, s.t/.5); bob.position.set(s.from.x + (s.x - s.from.x)*k, s.from.y + (WATER - s.from.y)*k + Math.sin(k*Math.PI)*1.4, s.from.z + (s.z - s.from.z)*k);
    if(k >= 1){ s.mode = 'wait'; s.t = 0; Snd.sfx('splash', .5); burst(new THREE.Vector3(s.x, WATER + .05, s.z), 0xdff4ff, 8, 1.4); }
  } else {
    let dip = Math.sin(t*2.4)*.015;
    if(s.mode === 'wait'){
      let F = s.fish;
      if(F && (F.o.dead || F.o.gone)) F = s.fish = null;
      if(!F){                                                                   // 近くにいる魚が寄ってくる
        let bd = 4.5; for(const c of fsList(s.rod)){ const d = Math.hypot(c.o.x - s.x, c.o.z - s.z); if(d < bd){ bd = d; F = c; } }
        if(F){ s.fish = F; F.x = F.o.x; F.z = F.o.z; F.y = F.o.y; F.wait = .8 + Math.random()*1.6; }
      }
    }
    const F = s.fish;
    if(F && !F.o.dead && !F.o.gone){                                            // 寄ってきた魚は、浮きの下で食いつく
      const o = F.o, dx = s.x - F.x, dz = s.z - F.z, d = Math.hypot(dx, dz), len = fsLen(F), h = Math.atan2(dx, dz), m = fsMesh(F);
      if(d > len*.55){ const v = Math.min(d - len*.55, 1.3*dt); F.x += dx/d*v; F.z += dz/d*v; }
      F.y += (Math.max(heightAt(F.x, F.z) + .12, WATER - .28) - F.y)*Math.min(1, dt*1.8);
      let ox = F.x, oz = F.z; if(s.mode === 'bite'){ ox += Math.sin(t*17)*.12; oz += Math.cos(t*13)*.12; }
      o.x = ox; o.z = oz; o.y = F.y; o.h = h; m.position.set(ox, F.y, oz); m.rotation.set(0, h + (s.mode === 'bite' ? Math.sin(t*19)*.35 : 0), 0);
      if(s.mode === 'wait' && d < len*.55 + .15){ F.wait -= dt; dip -= Math.max(0, Math.sin(t*11))*.04; if(F.wait <= 0) fsBite(); }
    }
    if(s.mode === 'bite'){
      dip = -.09 + Math.sin(t*18)*.035;
      s.u += s.dir*s.speed*dt; if(s.u > 1){ s.u = 2 - s.u; s.dir = -1; } else if(s.u < 0){ s.u = -s.u; s.dir = 1; }
      if(!F || F.o.dead || F.o.gone || s.t > 6 + s.need*2){ fsFail(); return; }
      fsDraw();
    }
    bob.position.set(s.x, WATER + dip, s.z);
  }
  // 糸: 竿の先から浮きまで
  const src = (viewMode === 0 ? _hbCam : _hbRig), tip = src && src.getObjectByName('tip'), a = new THREE.Vector3();
  if(tip){ src.updateWorldMatrix(true, true); tip.getWorldPosition(a); } else a.set(player.pos.x, player.pos.y, player.pos.z);
  const P = S.line.geometry.attributes.position, b = bob.position, sag = s.mode === 'bite' ? .05 : .45;
  for(let i=0;i<13;i++){ const k = i/12; P.setXYZ(i, a.x + (b.x - a.x)*k, a.y + (b.y + .17 - a.y)*k - Math.sin(k*Math.PI)*sag, a.z + (b.z - a.z)*k); }
  P.needsUpdate = true;
}
