// ---------- 中ボス: 暁の鹿王ヤマブキ（testpatch2 が差し込む）----------
// 雄ジカの形を白くし、角を大きくして、3倍にしたもの。体当たり（15）と、力を溜めて半径10mを撃つ「大地の怒り」（35）を使う。
const YB_HP = 600, YB_SIZE = 3, YB_TACKLE = 15, YB_RAGE = 35, YB_RAGE_R = 10, YB_SEE = 22, SCORE_YAMABUKI = 800;
let _ybT = null;
function _ybWhite(tex){                                                               // 毛の絵を白くする（濃淡だけを薄く残す）
  const src = tex.image, cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height;
  const c = cv.getContext('2d'); c.drawImage(src, 0, 0);
  const d = c.getImageData(0, 0, cv.width, cv.height), p = d.data;
  for(let i=0;i<p.length;i+=4){ const l = p[i]*.3 + p[i+1]*.59 + p[i+2]*.11, v = Math.min(255, 196 + l*.25); p[i] = v; p[i+1] = v*.99; p[i+2] = v*.965; }
  c.putImageData(d, 0, 0);
  const t = tex.clone(); t.image = cv; t.needsUpdate = true; return t;
}
// 角: 赤鹿の大角にならう。太い幹から、眉枝・第二枝・中枝を前へ張り出し、先は枝分かれした王冠にする（片側9本）。根元は濃い茶、中ほどは象牙色、先は金
let _ybAnt = null, _ybHairG = null;
function _ybAntler(){
  if(_ybAnt) return _ybAnt;
  const pos = [], col = [], idx = [], c = new THREE.Color(), V = a=> new THREE.Vector3(a[0], a[1], a[2]);
  const horn = (pts, r0, r1, t0)=>{ const q = new THREE.CatmullRomCurve3(pts.map(V)), n = 24, m = 9, g = new THREE.TubeGeometry(q, n, 1, m), p = g.attributes.position, o = new THREE.Vector3(), base = pos.length/3;
    for(let i=0;i<=n;i++){ const t = i/n; q.getPointAt(t, o); const r = (r0 + (r1 - r0)*Math.pow(t, .8))*(i === n ? .12 : 1);
      for(let j=0;j<=m;j++){ const e = i*(m + 1) + j, k = r*(1 + .16*Math.sin(j*2.36 + i*.3)*(1 - t)); pos.push(o.x + (p.getX(e) - o.x)*k, o.y + (p.getY(e) - o.y)*k, o.z + (p.getZ(e) - o.z)*k);
        const w = t0 + (1 - t0)*t, d = .9 + .1*Math.sin(j*2.36 + i*.7); if(w < .6) c.setRGB(.22 + .62*(w/.6), .13 + .58*(w/.6), .07 + .42*(w/.6)); else { const u = (w - .6)/.4; c.setRGB(.84 + .16*u, .71 + .05*u, .49 - .33*u); } col.push(c.r*d, c.g*d, c.b*d); } }
    for(let i=0;i<g.index.count;i++) idx.push(g.index.getX(i) + base); g.dispose(); };
  for(const s of [-1, 1]){
    const P = a=> a.map(p=> [p[0], p[1], p[2]*s]);
    horn(P([[-.028,.082,.027],[-.065,.16,.085],[-.125,.27,.18],[-.17,.4,.27],[-.165,.54,.32],[-.11,.66,.33]]), .031, .017, 0);        // 幹
    horn(P([[-.035,.11,.042],[.05,.13,.085],[.125,.19,.11],[.15,.29,.105]]), .019, .002, .15);                                        // 眉枝
    horn(P([[-.07,.17,.095],[.005,.22,.155],[.055,.3,.19],[.06,.4,.19]]), .017, .002, .2);                                            // 第二枝
    horn(P([[-.135,.29,.19],[-.055,.36,.255],[.0,.45,.285],[.005,.57,.27]]), .017, .002, .2);                                         // 中枝
    horn(P([[-.172,.43,.285],[-.265,.5,.31],[-.31,.6,.3],[-.31,.7,.27]]), .015, .002, .3);                                            // 後ろ枝
    horn(P([[-.11,.655,.33],[-.04,.74,.335],[.0,.85,.3],[.0,.94,.25]]), .017, .002, .35);                                             // 王冠
    horn(P([[-.11,.66,.33],[-.12,.77,.39],[-.11,.88,.43],[-.07,.97,.42]]), .016, .002, .35);
    horn(P([[-.115,.65,.33],[-.19,.75,.34],[-.235,.86,.31],[-.235,.95,.25]]), .016, .002, .35);
    horn(P([[-.105,.66,.325],[-.07,.72,.25],[-.055,.8,.19],[-.06,.87,.16]]), .013, .002, .45);
    horn(P([[-.026,.075,.025],[-.036,.1,.037]]), .044, .036, 0);                                                                      // 根元のこぶ（角座）
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  return _ybAnt = {geo, mat:new THREE.MeshPhongMaterial({vertexColors:true, shininess:90, specular:0x8a7440, emissive:0x241a04})};
}
// 首のたてがみ: 秋冬の雄鹿の、のどから胸へ垂れる長い毛。首の面のあちこちから、下へ流れる毛束を生やす
function _ybMane(A){
  if(!_ybHairG){
    const src = A.neck.children.find(o=> o.isMesh && o.geometry.attributes.uv); if(!src) return;
    const G = src.geometry, P = G.attributes.position, N = G.attributes.normal, I = G.index, tri = [], pos = [], col = [], nor = []; let total = 0;
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), tmp = new THREE.Vector3();
    for(let i=0;i<I.count;i+=3){ a.fromBufferAttribute(P, I.getX(i)); b.fromBufferAttribute(P, I.getX(i+1)); c.fromBufferAttribute(P, I.getX(i+2)); const area = tmp.subVectors(b, a).cross(n.subVectors(c, a)).length()/2; if(area > 0){ total += area; tri.push([i, total]); } }
    const box = new THREE.Box3().setFromBufferAttribute(P), R = (x, y)=> x + Math.random()*(y - x);
    for(let k=0;k<6500;k++){
      const want = Math.random()*total; let lo = 0, hi = tri.length - 1; while(lo < hi){ const m = (lo + hi) >> 1; if(tri[m][1] < want) lo = m + 1; else hi = m; }
      const i = tri[lo][0]; let u = Math.random(), v = Math.random(); if(u + v > 1){ u = 1 - u; v = 1 - v; }
      const at = (attr, out)=>{ out.set(0, 0, 0); for(const [j, w] of [[0, 1 - u - v], [1, u], [2, v]]){ const e = I.getX(i + j); out.x += attr.getX(e)*w; out.y += attr.getY(e)*w; out.z += attr.getZ(e)*w; } return out; };
      const root = at(P, new THREE.Vector3()), nm = at(N, new THREE.Vector3()).normalize(), hy = (root.y - box.min.y)/(box.max.y - box.min.y);
      const front = Math.max(0, nm.x), len = (.045 + .085*front + .03*(1 - Math.abs(nm.z)))*(1.15 - .6*Math.max(0, hy - .55)/.45)*R(.65, 1.25);     // のどと胸の側ほど長い
      if(hy > .93) continue;
      const dir = nm.clone().multiplyScalar(.5).add(tmp.set(R(-.25, .25) - .15, -1, R(-.25, .25))).normalize(), side = new THREE.Vector3().crossVectors(dir, nm).normalize().multiplyScalar(R(.0028, .0052));
      const p0 = root.clone().addScaledVector(nm, -.002), p1 = root.clone().addScaledVector(nm, len*.3).addScaledVector(dir, len*.45), p2 = p1.clone().addScaledVector(dir, len*.55).add(tmp.set(0, -len*.18, 0));
      const q = [p0.clone().add(side), p0.clone().sub(side), p1.clone().addScaledVector(side, .7), p1.clone().addScaledVector(side, -.7), p2], s0 = R(.8, .9), s1 = R(.93, 1), s = [s0, s0, s1*.97, s1*.97, 1];
      for(const j of [0,1,2, 2,1,3, 2,3,4]){ pos.push(q[j].x, q[j].y, q[j].z); nor.push(nm.x, nm.y, nm.z); col.push(s[j], s[j]*.985, s[j]*.94); }
    }
    _ybHairG = new THREE.BufferGeometry(); for(const [k, arr] of [['position', pos], ['normal', nor], ['color', col]]) _ybHairG.setAttribute(k, new THREE.Float32BufferAttribute(arr, 3));
  }
  const m = new THREE.Mesh(_ybHairG, _ybHairM || (_ybHairM = new THREE.MeshLambertMaterial({vertexColors:true, side:THREE.DoubleSide, emissive:0x2c2c30})));
  m.userData.hair = true; m.castShadow = false; A.neck.add(m); A.shags.push(m);
}
let _ybHairM = null;
function _ybModel(){                                                                  // 形と白い材質は1回だけ作る
  const A = DeerModel.make('stag'), maps = new Map(), mats = new Map(), seen = new Set();
  if(!_ybT) _ybT = {maps, mats};
  A.g.traverse(m=>{
    if(!m.isMesh) return; const o = m.material; if(!o || seen.has(m)) return; seen.add(m);
    if(o.vertexColors && !o.map){                                                       // 首・頭・脚は頂点の色で塗ってある
      if(m.parent === A.head && Math.abs(m.scale.x - .74) < .01){ const h = _ybAntler(); m.geometry = h.geo; m.material = h.mat; m.position.set(0, 0, 0); m.scale.setScalar(1); return; }   // 角: 王冠の形の大角に取りかえる
      let geo = _ybT.maps.get(m.geometry); if(!geo){ geo = m.geometry.clone(); const c = geo.attributes.color = geo.attributes.color.clone();
        for(let k=0;k<c.count;k++){ const v = Math.min(1, .76 + .28*(c.getX(k)*.3 + c.getY(k)*.59 + c.getZ(k)*.11)); c.setXYZ(k, v, v*.99, v*.965); } _ybT.maps.set(m.geometry, geo); }
      m.geometry = geo; return; }
    if(!o.map) return;
    let w = _ybT.mats.get(o); if(!w){ let t = _ybT.maps.get(o.map); if(!t){ t = _ybWhite(o.map); _ybT.maps.set(o.map, t); }
      w = o.clone(); w.map = t; w.vertexColors = false; w.color.set(0xffffff); w.emissive = new THREE.Color(0x2a2a30); _ybT.mats.set(o, w); }
    m.material = w;
  });
  _ybMane(A);
  return A;
}
function makeYamabuki(x, z){
  const A = _ybModel(), g = new THREE.Group(), inner = new THREE.Group();
  inner.rotation.y = -Math.PI/2; inner.scale.setScalar(1.18*YB_SIZE); inner.add(A.g); g.add(inner); scene.add(g);
  const s = {g, A, name:'暁の鹿王ヤマブキ', kind:'deer', boss:true, sex:'stag', herd:++_deerHerd, hp:YB_HP, maxHp:YB_HP, atk:YB_TACKLE, dead:false, deadT:0, x, z, y:heightAt(x, z), h:Math.atan2(player.pos.x - x, player.pos.z - z),
    state:'stand', t:0, flash:0, kb:null, atkCd:1.5, rageCd:6, seen:false, wt:0, tx:x, tz:z, atkHit:false, angry:0, fx:null, baseScale:.9*YB_SIZE};
  g.position.set(x, s.y, z); g.rotation.y = s.h; deer.push(s); return s;
}
// 大地の怒り: 届く範囲を地面に示し、溜め終わると衝撃が広がる
function _ybRing(s){
  const g = new THREE.Group(), mat = (c, o)=> new THREE.MeshBasicMaterial({color:c, transparent:true, opacity:o, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide});
  const edge = new THREE.Mesh(new THREE.RingGeometry(YB_RAGE_R - .35, YB_RAGE_R, 64).rotateX(-Math.PI/2), mat(0xffb030, .9));
  const fill = new THREE.Mesh(new THREE.CircleGeometry(YB_RAGE_R, 64).rotateX(-Math.PI/2), mat(0xff7a10, .28));
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 48, 1, true).translate(0, .5, 0), mat(0xffd070, 0));
  g.add(edge, fill, wall); g.position.set(s.x, s.y + .25, s.z); scene.add(g); return {g, edge, fill, wall};
}
function _ybFxEnd(s){ if(s.fx){ scene.remove(s.fx.g); s.fx = null; } }
function updateYamabuki(s, dt, t){
  const A = s.A;
  if(s.dead){
    _ybFxEnd(s); s.deadT += dt; const u = Math.min(1, s.deadT/1.4);
    s.g.rotation.z = u*1.45; s.g.position.set(s.x, s.y + u*.5 - Math.max(0, s.deadT - 5)*1.2, s.z);
    if(s.deadT > 9 && !s.gone){ scene.remove(s.g); s.gone = true; }
    return;
  }
  s.t += dt; s.atkCd -= dt; s.rageCd -= dt; s.flash = Math.max(0, s.flash - dt); s.angry = Math.max(0, s.angry - dt); s.kb = null;
  const dx = player.pos.x - s.x, dz = player.pos.z - s.z, dp = Math.hypot(dx, dz), toP = Math.atan2(dx, dz);
  let speed = 0, face = s.h, mode = 'stand';
  switch(s.state){
    case 'stand':
      if(!pstat.dead && dp < (s.angry > 0 ? 60 : YB_SEE*sneak())){ s.state = 'hunt'; s.t = 0; s.seen = true; mobVoice(s.x, s.z, 'boar'); break; }
      s.wt -= dt;                                                                          // 気づくまでは、針葉樹の森をゆっくり歩き回る
      if(s.wt <= 0){ s.wt = rndS(7, 13); for(let i=0;i<12;i++){ const a = rndS(0, 6.283), r = rndS(6, 20), x = s.x + Math.cos(a)*r, z = s.z + Math.sin(a)*r; if(cedarAt(x, z) > .5){ s.tx = x; s.tz = z; break; } } }
      if(s.wt > 3 && Math.hypot(s.tx - s.x, s.tz - s.z) > 1.5){ face = Math.atan2(s.tx - s.x, s.tz - s.z); mode = 'walk'; speed = 1.4; }
      break;
    case 'hunt':
      face = toP;
      if(pstat.dead || dp > 60){ s.state = 'stand'; s.t = 0; break; }
      if(s.rageCd <= 0 && dp < YB_RAGE_R + 1){ s.state = 'charge'; s.t = 0; s.fx = _ybRing(s); Snd.sfx('rise'); }
      else if(s.atkCd <= 0 && dp < 16){ s.state = 'ready'; s.t = 0; }
      else if(dp > 2.8){ mode = 'walk'; speed = dp > 14 ? 6 : 3.2; }
      break;
    case 'ready':                                                                      // 体当たりの前ぶれ: 頭を下げて狙う
      face = toP; if(s.t > .8){ s.state = 'tackle'; s.t = 0; s.atkHit = false; s.h = toP; s.g.rotation.y = toP; Snd.sfx('swing'); }
      break;
    case 'tackle':                                                                     // まっすぐ突進する（横へよければ当たらない）
      face = s.h; mode = 'run'; speed = 13;
      if(!s.atkHit && dp < 2.8 && Math.abs(player.pos.y - EYE - s.y) < 4){ s.atkHit = true; hurtPlayer(YB_TACKLE, s); }
      if(s.t > 1.3){ s.state = 'hunt'; s.t = 0; s.atkCd = 3.5; }
      break;
    case 'charge': {                                                                   // 大地の怒り: 2.5秒溜める
      const u = Math.min(1, s.t/2.5), f = s.fx; mode = 'stand';
      f.fill.scale.setScalar(Math.max(.05, u)); f.edge.material.opacity = .55 + .4*Math.sin(s.t*14);
      if(Math.random() < dt*14) burst(new THREE.Vector3(s.x + rndS(-4, 4), s.y + rndS(.2, 1), s.z + rndS(-4, 4)), 0xffb040, 3, 2.2);
      if(s.t >= 2.5){ s.state = 'blast'; s.t = 0; Snd.sfx('slash'); Snd.sfx('rise');
        if(dp <= YB_RAGE_R && player.pos.y - EYE - s.y < 4) hurtPlayer(YB_RAGE, s);
        for(let i=0;i<40;i++){ const a = i/40*6.283, r = rndS(3, YB_RAGE_R), bx = s.x + Math.cos(a)*r, bz = s.z + Math.sin(a)*r; burst(new THREE.Vector3(bx, heightAt(bx, bz) + .3, bz), i%2 ? 0x8a6a40 : 0xffc050, 3, 5); } }
      break; }
    case 'blast': {
      const u = Math.min(1, s.t/.7), f = s.fx; mode = 'stand';
      if(f){ f.wall.scale.set(2 + (YB_RAGE_R - 2)*u, 3.5*(1 - u) + .1, 2 + (YB_RAGE_R - 2)*u); f.wall.material.opacity = .8*(1 - u); f.fill.material.opacity = .28*(1 - u); f.edge.material.opacity = 1 - u; }
      if(s.t > 1.6){ _ybFxEnd(s); s.state = 'hunt'; s.t = 0; s.rageCd = 12; s.atkCd = 1; }
      break; }
    default: s.state = 'stand';
  }
  if(speed > 0){
    const nx = s.x + Math.sin(face)*speed*dt, nz = s.z + Math.cos(face)*speed*dt;
    if(!mobStep(s, nx, nz, .5, (a, b)=> wadeOK(s.x, s.z, a, b, true), s.state === 'hunt' ? player.pos : null)){ if(s.state === 'tackle'){ s.state = 'hunt'; s.t = 0; s.atkCd = 3; } } else if(s.state === 'hunt' && s._avA !== null) face = s._avA;
  }
  for(const tr of _treesNear(s.x, s.z)){ const ex = s.x - tr.x; if(ex > 4 || ex < -4) continue; const ez = s.z - tr.z, d = Math.hypot(ex, ez), m = tr.r + .8; if(d < m && d > 1e-3){ s.x = tr.x + ex/d*m; s.z = tr.z + ez/d*m; } }
  const q = {x:s.x, z:s.z}; resolveRuin(q); s.x = q.x; s.z = q.z;
  s.y = heightAt(s.x, s.z);
  if(s.state !== 'tackle'){ let da = face - s.g.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); s.g.rotation.y += da*Math.min(1, dt*3); s.h = s.g.rotation.y; }
  s.g.position.set(s.x, s.y, s.z); s.g.scale.setScalar(s.flash > 0 ? 1.02 : 1);
  if(s.fx) s.fx.g.position.set(s.x, s.y + .25, s.z);
  const dv = Math.hypot(camera.position.x - s.x, camera.position.z - s.z), near = dv < 45; if(s.near !== near){ s.near = near; for(const m of A.shags) m.visible = near; }
  if(dv < 150){ DeerModel.time(t*.6); A.pose(mode, dt, s.state === 'tackle' ? 1.6 : speed > 4 ? 1.1 : .7);
    if(s.state === 'ready' || s.state === 'tackle'){ const u = s.state === 'ready' ? Math.min(1, s.t/.5) : 1; A.neck.rotation.z -= 1.0*u; A.head.rotation.z -= .4*u; }
    else if(s.state === 'charge'){ const u = Math.min(1, s.t/.8); A.neck.rotation.z += .35*u; A.head.rotation.z += .3*u; } }
}
// ---------- ヤマブキの落とし物: 干し肉50・金貨500・鎧・神弓・マナの刀 ----------
const ybLoot = [];
function _ybLootAdd(mesh, x, y, z, label, color, give){
  const g = new THREE.Group(); g.add(mesh);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 2, 10, 1, true).translate(0, 1, 0), new THREE.MeshBasicMaterial({color, transparent:true, opacity:.2, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide})); g.add(beam);
  scene.add(g); ybLoot.push({g, mesh, x, z, y, vy:rndS(3, 5), air:true, label, give, t:0});
}
function ybDrop(s){
  const at = (i, n, r)=>{ const a = i/n*6.283 + rndS(-.15, .15); return [s.x + Math.cos(a)*r, s.z + Math.sin(a)*r]; }, y = s.y + 2;
  for(let i=0;i<10;i++){ const [x, z] = at(i, 10, 3.2), m = buildMeat(); m.scale.setScalar(2.2); _ybLootAdd(m, x, y, z, '干し肉 +5', 0xff9a60, ()=>{ inv.meat += 5; }); }
  const coinG = new THREE.CylinderGeometry(.16, .16, .05, 14), coinM = new THREE.MeshPhongMaterial({color:0xffcc33, emissive:0x5a3c00, shininess:90});
  for(let i=0;i<10;i++){ const [x, z] = at(i + .5, 10, 4.4), m = new THREE.Group(); for(let k=0;k<5;k++){ const c = new THREE.Mesh(coinG, coinM); c.position.set(rndS(-.08, .08), k*.055, rndS(-.08, .08)); m.add(c); } _ybLootAdd(m, x, y, z, '金貨 +50', 0xffd050, ()=>{ inv.gold += 50; }); }
  const own = [inv.yoroi, inv.holyBow, inv.manaKatana], left = [0, 1, 2].filter(i=> !own[i]), pool = left.length ? left : [0, 1, 2], rare = pool[Math.floor(Math.random()*pool.length)];      // 持っていないものから1つ
  if(rare === 0){ const [x, z] = at(0, 3, 1.8), m = new THREE.Group(), lac = new THREE.MeshPhongMaterial({color:0x8a1c14, shininess:60}), au = new THREE.MeshPhongMaterial({color:0xd8a832, emissive:0x3a2800});      // 鎧
    const dou = new THREE.Mesh(new THREE.CylinderGeometry(.24, .2, .42, 14), lac); dou.position.y = .3; const kabuto = new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 10, 0, 6.3, 0, 1.7), lac); kabuto.position.y = .58;
    const crest = new THREE.Mesh(new THREE.TorusGeometry(.14, .018, 6, 18, Math.PI), au); crest.rotation.z = Math.PI; crest.position.set(0, .82, .14); m.add(dou, kabuto, crest);
    for(const sg of [-1, 1]){ const sode = new THREE.Mesh(new THREE.BoxGeometry(.08, .22, .2), lac); sode.position.set(sg*.3, .36, 0); m.add(sode); }
    _ybLootAdd(m, x, y, z, '鎧', 0xff6050, ()=>{ inv.yoroi = 1; inv.yoroiOn = 1; inv.yoroiDur = YOROI_DUR; armorTick(); }); }
  if(rare === 1){ const [x, z] = at(1, 3, 1.8), holder = {g:new THREE.Group()}; _mkBow(holder); holder.g.position.y = .6; const m = new THREE.Group(); m.add(holder.g);
    _ybLootAdd(m, x, y, z, '神弓', 0xfff0c0, ()=>{ inv.bow = true; inv.holyBow = 1; inv.arrow = Math.max(inv.arrow, 20); ybBowLook(); }); }
  if(rare === 2){ const [x, z] = at(2, 3, 1.8), k = buildKatana(); k.rotation.z = .35; k.position.y = .35; ybGlow(k).set(1); const m = new THREE.Group(); m.add(k);
    _ybLootAdd(m, x, y, z, 'マナの刀', 0x70d8ff, ()=>{ if(!inv.manaKatana) inv.katanaPlain = inv.katana ? 1 : 0; inv.katana = true; inv.manaKatana = 1; inv.manaOn = 1; if(!inv.bowEq){ inv.kind = 'katana'; inv.equipped = true; } }); }
}
function ybLootTick(dt, t){
  for(let i=ybLoot.length-1;i>=0;i--){ const d = ybLoot[i]; d.t += dt; const fl = heightAt(d.x, d.z) + .15;
    if(d.air){ d.vy -= 12*dt; d.y += d.vy*dt; if(d.y <= fl){ d.y = fl; d.air = false; } } else d.y = fl;
    d.g.position.set(d.x, d.y, d.z); d.mesh.rotation.y += dt*1.2;
    if(d.t > 1.2 && !pstat.dead && Math.hypot(player.pos.x - d.x, player.pos.z - d.z) < 1.8 && Math.abs(player.pos.y - EYE - d.y) < 3){
      d.give(); renderGear(); if(bagOpen) renderBag(); popText(new THREE.Vector3(d.x, d.y + .9, d.z), d.label, '#ffe6a0'); Snd.sfx('coin'); scene.remove(d.g); ybLoot.splice(i, 1); }
  }
}
function killYamabuki(s){
  _ybFxEnd(s); for(let i=0;i<6;i++) burst(new THREE.Vector3(s.x + rndS(-2, 2), s.y + rndS(1, 4), s.z + rndS(-2, 2)), i%2 ? 0xffffff : 0xffd060, 14, 4); Snd.sfx('rise'); ybDrop(s);
}
// ---------- 出現: 朝4時〜8時、針葉樹の森に1体。気づかれていなければ8時を過ぎると去る ----------
const YB_FROM = 4/24, YB_TO = 8/24;
let _ybDone = false, _ybSpT = 0, _ybBarEl = null;
function ybSpawnTry(){
  for(const g of cedarGroves(player.pos.x, player.pos.z)){
    if(Math.hypot(player.pos.x - g.x, player.pos.z - g.z) > g.r + 120) continue;
    for(let i=0;i<60;i++){ const a = rndS(0, 6.283), r = g.r*rndS(.3, .85), x = g.x + Math.cos(a)*r, z = g.z + Math.sin(a)*r, d = Math.hypot(x - player.pos.x, z - player.pos.z);
      if(d > 28 && d < 150 && cedarAt(x, z) > .6 && !shrineClear(x, z, 2) && heightAt(x, z) > WATER + .5 && houseDist(x, z) > 8) return makeYamabuki(x, z); }
  }
  return null;
}
function ybWorldTick(dt){
  const inWin = tod >= YB_FROM && tod < YB_TO;
  if(!inWin){ _ybDone = false;
    for(const s of deer) if(s.boss && !s.dead && !s.gone && !s.seen && !s.tw){ for(let i=0;i<5;i++) burst(new THREE.Vector3(s.x + rndS(-1.5, 1.5), s.y + rndS(.5, 3), s.z + rndS(-1.5, 1.5)), 0xfff2d0, 10, 2.5); _ybFxEnd(s); scene.remove(s.g); s.gone = true; } }
  _ybSpT -= dt; if(_ybSpT > 0) return; _ybSpT = 2;
  if(inWin && !_ybDone && !deer.some(s=> s.boss && !s.dead && !s.gone) && ybSpawnTry()) _ybDone = true;
}
// ---------- ボス戦のBGM（gen_yb_bgm.html が書き出した録音。前奏のあと、本編をくり返す）----------
const YB_LOOP_FROM = 12.05, YB_LOOP_LEN = 28*16*60/144/4;
const _ybm = {buf:null, asked:false, src:null, g:null, level:0, on:false};
function ybBgmTick(dt, want){
  const s = Snd.ctxGet && Snd.ctxGet(); if(!s) return;
  _ybm.on = want; _ybm.level += ((want ? 1 : 0) - _ybm.level)*Math.min(1, dt*(want ? 1.6 : .6));
  if(_ybm.level < .01 && !want){ if(_ybm.src){ _ybm.src.stop(); _ybm.src.disconnect(); _ybm.src = null; } return; }
  if(!_ybm.buf){ if(!_ybm.asked){ _ybm.asked = true; ASSETS.bytes(_YB_AAC).then(ab=> s.ctx.decodeAudioData(ab, b=>{ _ybm.buf = b; }, ()=>{})).catch(()=>{ _ybm.asked = false; }); } return; }
  if(!_ybm.g){ _ybm.g = s.ctx.createGain(); _ybm.g.gain.value = 0; _ybm.g.connect(s.master); }
  if(!_ybm.src && want && s.ctx.state !== 'suspended'){ const o = _ybm.src = s.ctx.createBufferSource(); o.buffer = _ybm.buf; o.loop = true; o.loopStart = YB_LOOP_FROM; o.loopEnd = YB_LOOP_FROM + YB_LOOP_LEN; o.connect(_ybm.g); o.start(); }
  _ybm.g.gain.setTargetAtTime(_ybm.level*.7, s.ctx.currentTime, .06);
}
// ---------- ボスの体力バーとBGM ----------
function ybBossTick(dt, active){
  let boss = null, bd = 1e9;
  for(const s of deer) if(s.boss && !s.dead && !s.gone){ const d = Math.hypot(s.x - player.pos.x, s.z - player.pos.z); if(d < bd){ bd = d; boss = s; } }
  const fight = !!boss && active && !pstat.dead && boss.state !== 'stand';
  ybBgmTick(dt, fight);
  const show = !!boss && active && (fight ? bd < 90 : bd < 40);
  if(!_ybBarEl){ const e = _ybBarEl = document.createElement('div'); e.id = 'ybbar';
    e.style.cssText = 'position:fixed;left:50%;top:52px;transform:translateX(-50%);width:min(560px,62vw);z-index:5;pointer-events:none;display:none;text-align:center;font:700 16px/1.3 serif;color:#fff6dc;text-shadow:0 1px 3px #000,0 0 8px #000';
    e.innerHTML = '<div class="n"></div><div style="margin-top:3px;height:12px;border:1px solid #d9b45a;border-radius:3px;background:rgba(20,8,6,.7);box-shadow:0 0 8px rgba(0,0,0,.6);position:relative;overflow:hidden"><i class="lag" style="position:absolute;left:0;top:0;bottom:0;background:#e8c36a;transition:width .8s .25s"></i><i class="hp" style="position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#ff6a4a,#a8170c)"></i></div>';
    document.body.appendChild(e); }
  _ybBarEl.style.display = show ? 'block' : 'none';
  if(!show) return;
  const n = _ybBarEl.querySelector('.n'), name = _mt(boss.name); if(n.textContent !== name) n.textContent = name;
  const w = (100*boss.hp/boss.maxHp).toFixed(1) + '%'; _ybBarEl.querySelector('.hp').style.width = w; _ybBarEl.querySelector('.lag').style.width = w;
}
// ---------- 炎の粒: ゆらぐ炎の舌と火の粉 ----------
// 炎は1粒ごとにノイズで形が崩れる。生まれは白に近い黄、昇るにつれて橙、赤、暗い煙へ。剣が動くと、あとに尾を引く
const _ybFireU = {uTime:{value:0}, uScale:{value:600}};
const _ybNoise = 'float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); } float fbm(vec2 p){ return .55*n(p) + .3*n(p*2.1) + .15*n(p*4.3); }';
function ybFireSystem(max, ember, overlay){
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(max*3), age = new Float32Array(max).fill(1), seed = new Float32Array(max), size = new Float32Array(max);
  for(const [k, a, n] of [['position', pos, 3], ['aAge', age, 1], ['aSeed', seed, 1], ['aSize', size, 1]]) geo.setAttribute(k, new THREE.BufferAttribute(a, n));
  const mat = new THREE.ShaderMaterial({uniforms:_ybFireU, transparent:true, depthWrite:false, depthTest:!overlay, blending:THREE.AdditiveBlending,
    vertexShader:'attribute float aAge, aSeed, aSize; uniform float uScale; varying float vA, vS; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*mv; vA = aAge; vS = aSeed; gl_PointSize = aAge >= 1. ? 0. : min(700., aSize*uScale/max(-mv.z, .15)); }',
    fragmentShader: ember
      ? 'varying float vA, vS; uniform float uTime; void main(){ float d = length(gl_PointCoord - .5)*2.; float a = pow(max(0., 1.-d), 1.6)*(1.-vA)*(.6 + .4*sin(uTime*23. + vS*40.)); if(a < .01) discard; vec3 c = mix(vec3(1.,.85,.45), vec3(1.,.25,.03), vA); gl_FragColor = vec4(c*1.6, a); }'
      : 'varying float vA, vS; uniform float uTime; ' + _ybNoise + ' void main(){ if(vA >= 1.) discard; vec2 p = vec2(gl_PointCoord.x - .5, .5 - gl_PointCoord.y)*2.; float up = p.y*.5 + .5; vec2 q = p*2.1 + vec2(vS*17., vS*9. - uTime*3.4); p.x += (fbm(q) - .5)*1.1*(.35 + up); p.y += (fbm(q + 5.2) - .5)*.5; float wid = mix(.72, .08, smoothstep(.15, 1., up)); float d = length(vec2(p.x/max(wid,.05), (p.y + .2)/.95)); float body = 1. - smoothstep(.25, 1.05, d); body *= smoothstep(.12, .75, fbm(q*1.7 + 2.3) + .35 - vA*.35); float heat = clamp(body*(1.25 - vA*1.2) + (1.-vA)*.12 - up*.18, 0., 1.); vec3 c = mix(vec3(.35,.02,.0), vec3(1.,.2,.01), smoothstep(.05,.35,heat)); c = mix(c, vec3(1.,.55,.05), smoothstep(.35,.65,heat)); c = mix(c, vec3(1.,.93,.62), smoothstep(.68,.98,heat)); float a = body*(1. - smoothstep(.55, 1., vA))*smoothstep(0., .08, vA + .04); if(a < .01) discard; gl_FragColor = vec4(c, a*.8); }'});
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = overlay ? 1000 : 5;
  const vel = new Float32Array(max*3), life = new Float32Array(max).fill(1), s0 = new Float32Array(max); let next = 0, alive = 0;
  return {pts,
    emit(x, y, z, vx, vy, vz, sz, lf){ const i = next; next = (next + 1) % max; pos[i*3] = x; pos[i*3+1] = y; pos[i*3+2] = z; vel[i*3] = vx; vel[i*3+1] = vy; vel[i*3+2] = vz; s0[i] = sz; size[i] = sz; life[i] = lf; age[i] = 0; seed[i] = Math.random(); alive = Math.max(alive, lf); },
    tick(dt, up){ if(alive <= 0) return; alive -= dt; const ux = up ? up.x : 0, uy = up ? up.y : 1, uz = up ? up.z : 0;
      for(let i=0;i<max;i++){ if(age[i] >= 1) continue; age[i] = Math.min(1, age[i] + dt/life[i]); const lift = (ember ? 1.1 : 2.2)*dt*(overlay ? .35 : 1), sway = ember ? Math.sin(_ybFireU.uTime.value*9 + seed[i]*30)*dt*.8 : 0;
        vel[i*3] += ux*lift + sway; vel[i*3+1] += uy*lift; vel[i*3+2] += uz*lift; const k = Math.max(0, 1 - dt*(ember ? 1.2 : 2.6)); vel[i*3] *= k; vel[i*3+1] *= k; vel[i*3+2] *= k;
        pos[i*3] += vel[i*3]*dt; pos[i*3+1] += vel[i*3+1]*dt; pos[i*3+2] += vel[i*3+2]*dt; size[i] = s0[i]*(ember ? 1 : (.65 + 1.5*age[i] - 1.25*age[i]*age[i])); }
      for(const k of ['position', 'aAge', 'aSeed', 'aSize']) geo.attributes[k].needsUpdate = true; }};
}
let _ybF = null;
function ybFires(){
  if(!_ybF){ _ybF = {world:ybFireSystem(700, false), spark:ybFireSystem(260, true), fp:ybFireSystem(260, false, true), fpSpark:ybFireSystem(60, true, true)};
    scene.add(_ybF.world.pts, _ybF.spark.pts); camera.add(_ybF.fp.pts, _ybF.fpSpark.pts); }
  return _ybF;
}
// 刀身の各所から炎を出す。前のコマの位置との間にも置くので、振ると炎の帯になる
const _ybBladeLast = {tp:null, fp:null};
function ybBladeFire(obj, fp, dt){
  const F = ybFires(), key = fp ? 'fp' : 'tp', pts = []; obj.updateWorldMatrix(true, false);
  for(let i=0;i<9;i++){ const u = i/8, v = new THREE.Vector3(-.052*u*u, .09 + 1.02*u, 0).applyMatrix4(obj.matrixWorld); if(fp) camera.worldToLocal(v); pts.push(v); }
  const prev = _ybBladeLast[key]; _ybBladeLast[key] = pts;
  const sys = fp ? F.fp : F.world, spk = fp ? F.fpSpark : F.spark, sc = fp ? .42 : 1, want = dt*(fp ? 230 : 330);
  let n = Math.floor(want) + (Math.random() < want % 1 ? 1 : 0);
  while(n-- > 0){ const u = Math.random()*8, i = Math.min(7, Math.floor(u)), f = u - i, w = prev && prev[i].distanceTo(pts[i]) < 2.5 ? Math.random() : 1;
    const p = pts[i].clone().lerp(pts[i+1], f); if(w < 1) p.lerp(prev[i].clone().lerp(prev[i+1], f), 1 - w);
    const s = (.13 + .11*Math.random())*(1 - .35*u/8)*(fp ? .6 : 1);
    sys.emit(p.x + rndS(-.012,.012), p.y + rndS(-.012,.012), p.z + rndS(-.012,.012), rndS(-.18,.18)*sc, rndS(-.05,.3)*sc, rndS(-.18,.18)*sc, s, rndS(.22,.42));
    if(Math.random() < .07) spk.emit(p.x, p.y, p.z, rndS(-.7,.7)*sc, rndS(.2,1.1)*sc, rndS(-.7,.7)*sc, fp ? .011 : .035, rndS(.5,1.0)); }
}
function ybFireTick(dt, t){
  const F = _ybF; if(!F) return;
  _ybFireU.uTime.value = t; _ybFireU.uScale.value = renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360));
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.getWorldQuaternion(new THREE.Quaternion()).invert());
  F.world.tick(dt); F.spark.tick(dt); F.fp.tick(dt, up); F.fpSpark.tick(dt, up);
}
// ---------- 神弓: 手に持つ弓を白木と朱と金にする ----------
function ybBowLook(){
  const holy = !!inv.holyBow;
  for(const B of [bowFP, bowTP]){ if(!!B.holy === holy) continue; B.holy = holy;
    if(!holy){ for(const [m, mat] of B.plain.mats) m.material = mat; B.arrow.clear(); for(const o of B.plain.arrow) B.arrow.add(o); continue; }      // ふつうの弓へ戻す
    const white = new THREE.MeshLambertMaterial({color:0xf4eedc, emissive:0x3a3420}), gold = new THREE.MeshLambertMaterial({color:0xe0b23a, emissive:0x4a3406}), keep = [];
    B.g.traverse(m=>{ if(!m.isMesh) return; const to = m === B.limb ? white : m.geometry.type === 'SphereGeometry' && m.geometry.parameters.radius < .03 ? gold : null; if(to){ keep.push([m, m.material]); m.material = to; } });
    B.plain = {mats:keep, arrow:B.arrow.children.slice()};
    if(typeof buildHamaya === 'function'){ const h = buildHamaya(); h.traverse(m=>{ if(m.isMesh){ m.material = m.material.clone(); m.castShadow = false; } }); B.arrow.clear(); while(h.children.length) B.arrow.add(h.children[0]); }       // つがえる矢は破魔矢
    if(B === bowFP){ if(_bh) B.g.traverse(_bhFront); else B.g.traverse(o=>{ if(o.material){ o.material.depthTest = false; o.renderOrder = 999; } }); } }
}
// ---------- マナの刀と火の刀 ----------
// 武器の表は早い時点（起動時の表示）からも読まれるので、var と関数宣言で書く
var MANA_KATANA = {name:'マナの刀', atk:7, reach:.8, sp:WEAPONS.katana.sp};
var FIRE_KATANA = {name:'火の刀', atk:7, reach:.8, sp:{name:'昇炎斬', cd:6, mult:2, range:8.5, arc:1.6}};
var FIRE_KATANA_MANA = 200;
var WATER_KATANA = {name:'水の刀', atk:11, reach:.8, sp:{name:'渦潮斬', cd:12, mult:2, range:7, arc:6.3}};     // 素手の2を足して、攻撃力13
var WATER_KATANA_MANA = 200, YB_WATER_INVUL = 5, ybInvul = 0;
function ybWaterOn(){ return !!inv.manaOn && !!inv.waterKatana; }
function ybFireOn(){ return !!inv.manaOn && !!inv.fireKatana; }                              // 火のマナ100を使って変化させた火の刀（元には戻らない）
// マナの刀は、火か水のどちらか一方に、一度だけ変えられる
function ybForge(kind){ const water = kind === 'water', need = water ? WATER_KATANA_MANA : FIRE_KATANA_MANA, have = (water ? inv.wmana : inv.mana) || 0;
  if(!inv.manaKatana || inv.fireKatana || inv.waterKatana || have < need) return false;
  if(water){ inv.wmana -= need; inv.waterKatana = 1; } else { inv.mana -= need; inv.fireKatana = 1; } Snd.sfx('rise'); renderGear(); if(bagOpen) renderBag(); return true; }
function katW(){ return inv.manaOn && MANA_KATANA ? (ybFireOn() ? FIRE_KATANA : ybWaterOn() && WATER_KATANA ? WATER_KATANA : MANA_KATANA) : WEAPONS.katana; }
function ybGlow(k){                                                                   // 刀身にまとう光
  const pts = []; for(let i=0;i<=12;i++){ const u = i/12; pts.push(new THREE.Vector3(-.052*u*u, .05 + 1.08*u, 0)); }
  const c = new THREE.CatmullRomCurve3(pts), mat = o=> new THREE.MeshBasicMaterial({color:0x60d0ff, transparent:true, opacity:o, blending:THREE.AdditiveBlending, depthWrite:false});
  const inner = new THREE.Mesh(new THREE.TubeGeometry(c, 20, .022, 8, false), mat(.45)), outer = new THREE.Mesh(new THREE.TubeGeometry(c, 20, .048, 8, false), mat(.18));
  k.add(inner, outer);
  return {set(state, t){                                                               // 0: ふつう、1: マナ、2: 火、3: 水
    inner.visible = outer.visible = state > 0; if(!state) return;
    if(state === 3){ inner.material.opacity = .4; inner.material.color.set(0x3aa8ff); outer.material.color.set(0x0a48d8); outer.material.opacity = .24 + .06*Math.sin((t || 0)*7); return; }
    inner.material.opacity = state === 2 ? .22 : .35; inner.material.color.set(state === 2 ? 0xff8a20 : 0x90e4ff); outer.material.color.set(state === 2 ? 0xff4a08 : 0x2a8cff);
    outer.material.opacity = state === 2 ? .13 + .05*Math.sin((t || 0)*19) + .03*Math.sin((t || 0)*31) : .18;
  }};
}
let _ybHeld = null, _ybRigG = new WeakMap(), _ybWas = 0;
function ybKatanaTick(dt, t){
  const state = inv.manaOn && inv.kind === 'katana' ? (ybFireOn() ? 2 : ybWaterOn() ? 3 : 1) : 0;
  if(!_ybHeld){ _ybHeld = ybGlow(heldKatana); heldKatana.traverse(o=>{ if(o.material){ o.material.depthTest = false; o.renderOrder = 999; } }); }
  _ybHeld.set(state, t);
  const km = playerRig && playerRig.by && playerRig.by.katMesh; if(km){ let G = _ybRigG.get(km); if(!G){ G = ybGlow(km); _ybRigG.set(km, G); } G.set(state, t); }
  ybBowLook();
  if(state === 2 && !pstat.dead){ if(heldKatana.visible) ybBladeFire(heldKatana, true, dt); else _ybBladeLast.fp = null;
    if(km && viewMode !== 0 && km.visible) ybBladeFire(km, false, dt); else _ybBladeLast.tp = null; } else _ybBladeLast.fp = _ybBladeLast.tp = null;
  ybFireTick(dt, t);
  if(state === 3 && !pstat.dead){ if(heldKatana.visible) ybBladeDrip(heldKatana, true, dt); if(km && viewMode !== 0 && km.visible) ybBladeDrip(km, false, dt); }
  ybWaterTick(dt, t);
  if(state !== _ybWas){ _ybWas = state; renderGear(); if(state === 2){ Snd.sfx('rise'); } }
}
// ---------- 水の刀: しずく、旋回斬り、水の守り ----------
let _ybW = null, _ybSp = null, _ybVeil = null;
function ybDrops(max, overlay){                                                       // 水のしずく（丸い粒。重力で落ちる）
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), g = c.createRadialGradient(28, 26, 2, 32, 32, 30); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, '#a8e4ff'); g.addColorStop(.75, 'rgba(40,140,255,.75)'); g.addColorStop(1, 'rgba(20,90,220,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(max*3).fill(-9999), vel = new Float32Array(max*3), life = new Float32Array(max); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({map:new THREE.CanvasTexture(cv), size:overlay ? .016 : .12, transparent:true, depthWrite:false, depthTest:!overlay})); pts.frustumCulled = false; pts.renderOrder = overlay ? 1000 : 6;
  let next = 0, alive = 0;
  return {pts,
    emit(x, y, z, vx, vy, vz, lf){ const i = next; next = (next + 1) % max; pos[i*3] = x; pos[i*3+1] = y; pos[i*3+2] = z; vel[i*3] = vx; vel[i*3+1] = vy; vel[i*3+2] = vz; life[i] = lf; alive = Math.max(alive, lf); },
    tick(dt, down){ if(alive <= 0) return; alive -= dt; for(let i=0;i<max;i++){ if(life[i] <= 0) continue; life[i] -= dt; if(life[i] <= 0){ pos[i*3+1] = -9999; continue; } vel[i*3] += down.x*dt; vel[i*3+1] += down.y*dt; vel[i*3+2] += down.z*dt; for(let k=0;k<3;k++) pos[i*3+k] += vel[i*3+k]*dt; } geo.attributes.position.needsUpdate = true; }};
}
function ybWater(){ if(!_ybW){ _ybW = {world:ybDrops(700, false), fp:ybDrops(120, true)}; scene.add(_ybW.world.pts); camera.add(_ybW.fp.pts); } return _ybW; }
function ybBladeDrip(obj, fp, dt){
  const W = ybWater(), sys = fp ? W.fp : W.world; obj.updateWorldMatrix(true, false); const want = dt*(fp ? 26 : 40); let n = Math.floor(want) + (Math.random() < want % 1 ? 1 : 0);
  while(n-- > 0){ const u = Math.random(), v = new THREE.Vector3(-.052*u*u + rndS(-.02,.02), .09 + 1.02*u, rndS(-.02,.02)).applyMatrix4(obj.matrixWorld); if(fp) camera.worldToLocal(v); sys.emit(v.x, v.y, v.z, rndS(-.1,.1)*(fp ? .3 : 1), 0, rndS(-.1,.1)*(fp ? .3 : 1), rndS(.25,.55)); }
}
const YB_SPIN = .8;
function _ybArc(r0, r1, color, op, len){ return new THREE.Mesh(new THREE.RingGeometry(r0, r1, 48, 1, 0, len).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({color, transparent:true, opacity:op, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide})); }
// 渦潮斬: 体を2回転して周りをなぎ払い、水の渦が広がる。そのあと5秒間はダメージを受けない
function ybSpinStart(){
  ybWater(); const grp = new THREE.Group(), arcs = [];
  for(let i=0;i<9;i++){ const R = 2.2 + i*.55, a = _ybArc(R, R + rndS(.18, .5), i % 3 === 2 ? 0xdff6ff : i % 2 ? 0x2f8cff : 0x58c4ff, .7, rndS(1.6, 3.6)); a.position.y = .5 + (i % 4)*.3; a.userData = {rot:rndS(0, 6.28), v:rndS(11, 17)}; grp.add(a); arcs.push(a); }
  grp.position.set(player.pos.x, player.pos.y - EYE, player.pos.z); scene.add(grp);
  if(_ybSp) scene.remove(_ybSp.grp); _ybSp = {t:0, grp, arcs}; ybInvul = YB_WATER_INVUL;
}
function ybSpinTurn(rig){ if(_ybSp && rig && rig.root){ const u = Math.min(1, _ybSp.t/YB_SPIN); if(u < 1) rig.root.rotation.y += Math.PI*4*(u*u*(3 - 2*u)); } }
function ybWaterTick(dt, t){
  ybInvul = Math.max(0, ybInvul - dt); if(pstat.dead) ybInvul = 0;
  if(_ybSp){ const S = _ybSp; S.t += dt; const u = Math.min(1, S.t/1.1); S.grp.position.set(player.pos.x, player.pos.y - EYE, player.pos.z);
    for(const a of S.arcs){ a.userData.rot += a.userData.v*dt; a.rotation.y = a.userData.rot; a.scale.setScalar(.45 + .75*Math.min(1, u*1.6)); a.material.opacity = .7*(1 - u*u); }
    if(S.t < YB_SPIN) for(let i=0;i<14;i++){ const a = rndS(0, 6.283), r = rndS(2, 6.5); _ybW.world.emit(S.grp.position.x + Math.cos(a)*r, S.grp.position.y + rndS(.4, 1.6), S.grp.position.z + Math.sin(a)*r, -Math.sin(a)*rndS(3, 7), rndS(.5, 3), Math.cos(a)*rndS(3, 7), rndS(.4, .9)); }
    if(S.t >= 1.1){ scene.remove(S.grp); _ybSp = null; } }
  // 水の守り: 足元の水の輪と、画面のふちの青。切れる前の1秒は点滅する
  const on = ybInvul > 0, blink = ybInvul > 1 || Math.sin(t*18) > 0;
  if(on && !_ybVeil){ const grp = new THREE.Group(); for(let i=0;i<3;i++){ const a = _ybArc(.75 + i*.08, .83 + i*.08, i === 1 ? 0xdff6ff : 0x48b0ff, .65, 4.2); a.position.y = .15 + i*.55; grp.add(a); } scene.add(grp);
    const e = document.createElement('div'); e.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:1;box-shadow:inset 0 0 90px 18px rgba(60,170,255,.55)'; document.body.appendChild(e); _ybVeil = {grp, e}; }
  if(_ybVeil){ const V = _ybVeil; if(!on){ scene.remove(V.grp); V.e.remove(); _ybVeil = null; } else { V.grp.position.set(player.pos.x, player.pos.y - EYE, player.pos.z); V.grp.children.forEach((a, i)=>{ a.rotation.y = t*(i % 2 ? -5 : 4) + i*2; }); V.grp.visible = blink; V.e.style.opacity = blink ? 1 : .25;
    if(Math.random() < dt*30){ const a = rndS(0, 6.283); ybWater().world.emit(player.pos.x + Math.cos(a)*.85, player.pos.y - EYE + rndS(.1, 1.5), player.pos.z + Math.sin(a)*.85, -Math.sin(a)*1.5, rndS(0, .8), Math.cos(a)*1.5, .5); } } }
  if(_ybW){ _ybW.world.tick(dt, {x:0, y:-7, z:0}); const d = new THREE.Vector3(0, -1.4, 0).applyQuaternion(camera.getWorldQuaternion(new THREE.Quaternion()).invert()); _ybW.fp.tick(dt, d); }
}
// 周りのマナを引き寄せる（マナの刀を手にしているあいだ）
const YB_PULL_R = 14, YB_PULL_V = 9;
function ybPull(x, y, z, dt){                                                          // 引き寄せたあとの位置を返す。遠ければ null
  if(!inv.manaOn || !inv.equipped || inv.kind !== 'katana' || pstat.dead) return null;
  const dx = player.pos.x - x, dy = player.pos.y - EYE*.5 - y, dz = player.pos.z - z, d = Math.hypot(dx, dz);
  if(d > YB_PULL_R || d < .01) return null;
  const k = Math.min(1, YB_PULL_V*dt/Math.hypot(dx, dy, dz)); return [x + dx*k, y + dy*k, z + dz*k];
}
// 引き寄せた火のマナを取ったときは、丸い粒ではなく火の粉を散らす
function ybSparks(p){ const F = ybFires(); for(let i=0;i<14;i++) F.spark.emit(p.x, p.y, p.z, rndS(-1.4,1.4), rndS(.2,2), rndS(-1.4,1.4), rndS(.03,.06), rndS(.4,.9)); }
// 昇炎斬: 足元から頭上へ、炎の弧が斬り上がる
let ybFlame = null;
function ybRiseFx(){
  ybFires(); const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw), y = player.pos.y - EYE;
  ybFlame = {t:0, x:player.pos.x, z:player.pos.z, y, fx, fz};
  for(let i=0;i<50;i++){ const a = Math.random()*6.283, r = rndS(.2, 1.4); _ybF.world.emit(player.pos.x + fx*1.2 + Math.cos(a)*r, y + .15, player.pos.z + fz*1.2 + Math.sin(a)*r, Math.cos(a)*1.8, rndS(.2,1.4), Math.sin(a)*1.8, rndS(.35,.7), rndS(.3,.6)); }
}
function ybFlameTick(dt){
  const F = ybFlame; if(!F) return; const before = F.t; F.t += dt; const DUR = .38;
  if(before >= DUR){ if(F.t > DUR + .5) ybFlame = null; return; }
  const u0 = before/DUR, u1 = Math.min(1, F.t/DUR), sx = F.fz, sz = -F.fx;                 // 足元の前 → 前方へふくらみ → 頭の上へ
  const at = (u, R)=>{ const a = -1.35 + 2.9*u; return [Math.cos(a)*R, 1.35 + Math.sin(a)*R*.82]; };
  const steps = 14;
  for(let k=0;k<steps;k++){ const u = u0 + (u1 - u0)*(k + Math.random())/steps, a = -1.35 + 2.9*u;
    for(let j=0;j<4;j++){ const R = rndS(2.5, 3.5), p = at(u, R), fwd = F.t*3.5, tan = [-Math.sin(a), Math.cos(a)*.82], v = rndS(1.2, 3.4), side = rndS(-.09,.09);
      const x = F.x + F.fx*(p[0] + fwd) + sx*side, y = F.y + Math.max(.1, p[1]), z = F.z + F.fz*(p[0] + fwd) + sz*side;
      _ybF.world.emit(x, y, z, F.fx*(tan[0]*v + 1.5) + sx*rndS(-.5,.5), tan[1]*v, F.fz*(tan[0]*v + 1.5) + sz*rndS(-.5,.5), rndS(.26,.6)*(R/3), rndS(.2,.46));
      if(Math.random() < .12) _ybF.spark.emit(x, y, z, F.fx*(tan[0]*3 + rndS(-1,3)) + sx*rndS(-2,2), tan[1]*3 + rndS(0,2.5), F.fz*(tan[0]*3 + rndS(-1,3)) + sz*rndS(-2,2), rndS(.035,.07), rndS(.6,1.3)); } }
}
