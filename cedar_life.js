// ===== 針葉樹の森・神社・イービルオウル（patch181 が index.html に差し込む）=====
// 針葉樹の森はスギを参考にした: まっすぐな赤褐色の幹（縦に細長く裂ける樹皮）、上のほうに円すい形の濃い緑の葉。
// 森の中心には神社（明神鳥居・石の参道・拝殿・賽銭箱・鈴と注連縄・石灯籠）。
const CEDAR_P = .2, PRECINCT = 30, PRECINCT_EDGE = 38, PRECINCT_RISE = 2.6, _cdCells = new Map();
let _cdStart, _cdA = null;
const _cdNb = new Map();

// ---- 場所 ----
function _cdSiteOK(x, z, r){
  if(riverLat(x, z) < RIVER_W + 24 || seaD(x, z) > -SAND_W - r) return false;
  const y = heightBase(x, z); if(y < WATER + 1.2 || y > 26) return false;
  let lo = y, hi = y, sum = 0;                                            // 境内のまわりが、あまり起伏の大きくない土地
  for(let k=0;k<12;k++){ const a = k*.5236; for(const d of [18, PRECINCT_EDGE]){ const h = heightBase(x + Math.cos(a)*d, z + Math.sin(a)*d); lo = Math.min(lo, h); hi = Math.max(hi, h); if(d === PRECINCT_EDGE) sum += h; } }
  if(hi - lo > 6.5 || sum/12 - lo > 2.2 || lo < WATER + .4 || relief(x, z, true) > 4) return false;
  if(Math.hypot(x - SPAWN.x, z - SPAWN.z) < r + 40 || Math.hypot(x - RUIN.x, z - RUIN.z) < r + 40) return false;
  if(ruinsNear(x, z).some(u=> Math.hypot(x - u.x, z - u.z) < r + 26)) return false;
  for(const p of pondsNear(x, z)) if(pondD(p, x, z) < p.r + 30) return false;
  // 集落・遺跡・竹林は、生成せずに「候補の場所」だけを見て避ける（地形の高さの計算から呼ばれるので、呼び合いを避ける）
  const ccx = Math.floor(x/CELL), ccz = Math.floor(z/CELL);
  for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){
    const cx = ccx + i, cz = ccz + j, near = (k, d)=> Math.hypot(x - (cx + .2 + cellRand(cx, cz, k + 1)*.6)*CELL, z - (cz + .2 + cellRand(cx, cz, k + 2)*.6)*CELL) < d;
    const v = _vilSeed(cx, cz); if(v && Math.hypot(x - v.px, z - v.pz) < r*.5 + 95) return false;
    if(cellRand(cx, cz, 100) < .3 && Math.hypot(x - (cx + .18 + cellRand(cx, cz, 101)*.64)*CELL, z - (cz + .18 + cellRand(cx, cz, 102)*.64)*CELL) < r + 28) return false;
    if(cellRand(cx, cz, 320) < .3 && near(321, r + 40)) return false;
  }
  return true;
}
function _cdMake(x, z, r){
  let sum = 0; for(let k=0;k<12;k++){ const a = k*.5236; sum += heightBase(x + Math.cos(a)*PRECINCT_EDGE, z + Math.sin(a)*PRECINCT_EDGE); }
  return {x, z, r, id:Math.round(x) + ',' + Math.round(z), y:sum/12 + PRECINCT_RISE, yaw:cellRand(Math.round(x), Math.round(z), 612)*6.283};      // 境内は、まわりより一段高い
}
function cedarStart(){                                                    // はじまりの場所から歩いて行ける所に、必ず1つ
  if(_cdStart !== undefined) return _cdStart;
  _cdStart = null;
  for(let i=0;i<1500 && !_cdStart;i++){
    const a = cellRand(9, 5, 600 + i*2)*6.283, d = 150 + cellRand(9, 5, 601 + i*2)*(i < 600 ? 250 : 800), x = SPAWN.x + Math.cos(a)*d, z = SPAWN.z + Math.sin(a)*d, r = i < 600 ? 72 : 60;
    if(_cdSiteOK(x, z, r)) _cdStart = _cdMake(x, z, r);
  }
  return _cdStart;
}
function cellCedar(cx, cz){
  const key = cx + ',' + cz; if(_cdCells.has(key)) return _cdCells.get(key);
  let g = null; const R = k => cellRand(cx, cz, 620 + k);
  if(R(0) < CEDAR_P){
    const r = 62 + R(1)*16, x = (cx + .3 + R(2)*.4)*CELL, z = (cz + .3 + R(3)*.4)*CELL;
    const s = cedarStart();
    if(!(s && Math.hypot(x - s.x, z - s.z) < s.r + r + 30) && _cdSiteOK(x, z, r)) g = _cdMake(x, z, r);
  }
  _cdCells.set(key, g); return g;
}
function cedarGroves(x, z){                                                // まわりの森（区画ごとに覚えておく）
  const ccx = Math.floor(x/CELL), ccz = Math.floor(z/CELL), key = ccx*4194304 + ccz;
  let out = _cdNb.get(key); if(out) return out;
  out = []; const s0 = cedarStart(); if(s0) out.push(s0);
  for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){ const g = cellCedar(ccx + i, ccz + j); if(g) out.push(g); }
  _cdNb.set(key, out); return out;
}
function cedarAt(x, z){                                                   // 針葉樹の濃さ 0〜1
  if(!RUINS_ON) return 0;
  let m = 0;
  for(const g of cedarGroves(x, z)){
    const q = Math.hypot(x - g.x, z - g.z); if(q > g.r*1.35) continue;
    const d = q/g.r*(1 + (fbm(x*.05, z*.05, 2) - .5)*.5); if(d < 1) m = Math.max(m, 1 - smooth(.7, 1, d));
  }
  return m;
}
const cedarQuiet = (x, z)=> cedarAt(x, z) > 0 && Math.random() < .75;      // 針葉樹の森では、モンスターや野生動物は控えめ
function shrineNear(x, z, r){
  if(!RUINS_ON) return false;
  for(const g of cedarGroves(x, z)) if(Math.abs(x - g.x) < r && Math.hypot(x - g.x, z - g.z) < r) return true;
  return false;
}
const SHRINE_SPOTS = [[0,-11.5,13.5,10.5], [0,-25.5,5.4,3.4], [17,9,4.6,6.4], [-8,18,2.2,2], [-12,5,1.2,2.6], [-18,-8,2.8,2.8], [19,-12,2.4,2.4], [0,22,4.2,1.2]];   // [横, 奥行き, 半幅, 半奥行き]
function shrineClear(x, z, m, bm = m){                                            // まっすぐの参道と社殿の場所（ここ以外は草と木が生える）
  if(!RUINS_ON) return false;
  for(const g of cedarGroves(x, z)){
    const dx = x - g.x, dz = z - g.z; if(dx > 46 || dx < -46 || dz > 46 || dz < -46) continue;
    const c = Math.cos(g.yaw), s = Math.sin(g.yaw), lx = dx*c - dz*s, lz = dx*s + dz*c;
    if(Math.abs(lx) < 1.4 + m && lz > -2 && lz < 40 + m) return true;        // 参道
    for(const [a, b, hx, hz] of SHRINE_SPOTS) if(Math.abs(lx - a) < hx + bm && Math.abs(lz - b) < hz + bm) return true;
  }
  return false;
}
function shrineFlat(x, z, h){                                             // 境内は平らで、一段高い
  for(const g of cedarGroves(x, z)){ const dx = x - g.x; if(dx > PRECINCT_EDGE || dx < -PRECINCT_EDGE) continue; const d = Math.hypot(dx, z - g.z); if(d < PRECINCT_EDGE) h += (g.y - h)*(1 - smooth(PRECINCT, PRECINCT_EDGE, d)); }
  return h;
}

// ---- 絵柄 ----
function _cdAssets(){
  if(_cdA) return _cdA;
  const rnd = (a, b)=> a + Math.random()*(b - a);
  const bark = _bbCanvas(128, 512, c=>{                                    // 赤褐色の、縦に細長く裂ける樹皮
    c.fillStyle = '#6e4430'; c.fillRect(0, 0, 128, 512);
    for(let i=0;i<520;i++){ const x = rnd(0,128), y = rnd(-40,512), L = rnd(30,130); c.strokeStyle = Math.random() < .5 ? `rgba(38,20,12,${rnd(.25,.6)})` : `rgba(178,126,92,${rnd(.2,.5)})`; c.lineWidth = rnd(.8, 3.2);
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + rnd(-4,4), y + L/2, x + rnd(-3,3), y + L); c.stroke(); }
    for(let i=0;i<60;i++){ c.fillStyle = `rgba(150,156,136,${rnd(.08,.22)})`; c.fillRect(rnd(0,128), rnd(0,512), rnd(2,6), rnd(6,22)); }
  });
  const spray = _bbCanvas(256, 256, c=>{                                  // 鎌のような小さな針葉が、らせん状につく枝
    const twig = (x, y, a, L)=>{
      c.strokeStyle = '#4a3a22'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y); const ex = x + Math.cos(a)*L, ey = y + Math.sin(a)*L; c.lineTo(ex, ey); c.stroke();
      for(let i=0;i<L*.9;i++){ const u = i/(L*.9), px = x + (ex - x)*u, py = y + (ey - y)*u, side = i % 2 ? 1 : -1, b = a + side*rnd(.5, 1.1), n = rnd(9, 17);
        c.strokeStyle = `hsl(${rnd(100,132)},${rnd(30,46)}%,${rnd(15,31)}%)`; c.lineWidth = rnd(3, 4.6); c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + Math.cos(b)*n*.7, py + Math.sin(b)*n*.7, px + Math.cos(b - side*.45)*n, py + Math.sin(b - side*.45)*n); c.stroke(); }
    };
    twig(6, 128, 0, 232); for(let i=0;i<9;i++){ const x = 24 + i*22; twig(x, 128, (i % 2 ? 1 : -1)*rnd(.5, .95), rnd(52, 92)*(1 - i*.045)); }
  });
  const needle = _bbCanvas(128, 128, c=>{                                  // 地面に積もった、茶色い枯れ葉
    for(let i=0;i<340;i++){ const x = 64 + rnd(-52,52), y = 64 + rnd(-52,52); if(Math.hypot(x - 64, y - 64) > 56) continue; const a = rnd(0, 6.28); c.strokeStyle = `hsl(${rnd(20,38)},${rnd(35,60)}%,${rnd(22,44)}%)`; c.lineWidth = rnd(1, 2.4); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a)*rnd(7,14), y + Math.sin(a)*rnd(7,14)); c.stroke(); }
  });
  // 幹: 高さ1・根元の半径1。根元は少し張る
  const trunk = new THREE.LatheGeometry([new THREE.Vector2(1.45, 0), new THREE.Vector2(1.08, .03), new THREE.Vector2(.92, .12), new THREE.Vector2(.62, .6), new THREE.Vector2(.12, 1)], 8);
  // 葉: 高さ1の木の、上の 2/3。下ほど長い枝が少し垂れる
  const pos = [], uv = [], nor = [], idx = [], q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3();
  const card = (y, yaw, droop, roll, L)=>{
    q.setFromEuler(e.set(roll, yaw, droop, 'YZX')); const b = pos.length/3, nx = Math.cos(yaw)*.6, nz = -Math.sin(yaw)*.6;
    for(const [u, w] of [[0,0],[1,0],[1,1],[0,1]]){ v.set(u*L, 0, (w - .5)*L*.9).applyQuaternion(q); pos.push(v.x, y + v.y, v.z); uv.push(u, w); nor.push(nx, .8, nz); }
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  };
  for(let i=0;i<132;i++){ const k = i/132; card(.38 + .58*k + rnd(-.012,.012), i*2.399 + rnd(-.3,.3), rnd(-.42, -.08), rnd(-.6, .6), (.235 - .175*k)*rnd(.85, 1.15)); }
  for(let i=0;i<7;i++) card(.95, i*.9, rnd(.6, 1.25), rnd(-.4,.4), .06);
  const crown = new THREE.BufferGeometry(); crown.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); crown.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); crown.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); crown.setIndex(idx);
  const core = new THREE.ConeGeometry(.11, .56, 8, 1, true).translate(0, .68, 0);      // 葉の奥の、暗いしん
  _cdA = {
    trunk, crown, core, litter:new THREE.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI/2),
    barkMat:new THREE.MeshLambertMaterial({map:bark, emissive:0x120a06}),
    leafMat:new THREE.MeshLambertMaterial({map:spray, alphaTest:.45, side:THREE.DoubleSide, emissive:0x0a1408}),
    coreMat:new THREE.MeshLambertMaterial({color:0x17301a, side:THREE.DoubleSide}),
    litterMat:new THREE.MeshLambertMaterial({map:needle, alphaTest:.35})};
  return _cdA;
}

// ---- 区画ごとの木 ----
function buildChunkCedar(cx, cz){
  const out = {meshes:[], list:[]};
  if(!RUINS_ON) return out;
  const x0 = cx*CHUNK, z0 = cz*CHUNK, mx = x0 + CHUNK/2, mz = z0 + CHUNK/2;
  if(!cedarGroves(mx, mz).some(g=> Math.hypot(mx - g.x, mz - g.z) < g.r*1.35 + CHUNK*.75)) return out;
  const A = _cdAssets(), list = [], lit = [];
  withChunkRng(cx, cz, 43, ()=>{
    const N = 12, c = CHUNK/N;                                             // 約5.3m ごとに1本
    for(let i=0;i<N*N;i++){
      const x = x0 + (i % N + .5)*c + (Math.random() - .5)*c*.7, z = z0 + (Math.floor(i/N) + .5)*c + (Math.random() - .5)*c*.7, pick = Math.random(), a = [Math.random(), Math.random(), Math.random(), Math.random()];
      const w = cedarAt(x, z); if(w <= 0 || pick > w*.95) continue;
      const y = heightAt(x, z);
      if(y < WATER + .9 || y > 34 || bambooAt(x, z) > 0 || riverLat(x, z) < RIVER_W + 6 || seaD(x, z) > -SAND_W || shrineClear(x, z, 2.2, 6) || nearRuin(x, z, 17) || inVillage(x, z, 4) || caveWaterHide(x, z)) continue;
      const H = 17 + a[0]*10, t = {x, z, gy:y, sc:1, ys:1, H, r:.16 + H*.012 + a[1]*.08, rot:a[2]*6.283, tone:a[3], cedar:true};
      list.push(t); lit.push({x, z, ry:t.rot, s:.7 + a[1]*.7});
    }
  });
  if(!list.length) return out;
  const geo = [A.trunk, A.crown, A.core, A.litter].map(g=> _bbShared(g, cx, cz));
  const tr = new THREE.InstancedMesh(geo[0], A.barkMat, list.length), lf = new THREE.InstancedMesh(geo[1], A.leafMat, list.length), co = new THREE.InstancedMesh(geo[2], A.coreMat, list.length), li = new THREE.InstancedMesh(geo[3], A.litterMat, list.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color(), up = new THREE.Vector3(0,1,0);
  list.forEach((t, i)=>{
    q.setFromAxisAngle(up, t.rot); p.set(t.x, t.gy - .1, t.z);
    tr.setMatrixAt(i, m.compose(p, q, s.set(t.r, t.H, t.r))); s.set(t.H*(.9 + t.tone*.25), t.H, t.H*(.9 + t.tone*.25)); m.compose(p, q, s); lf.setMatrixAt(i, m); co.setMatrixAt(i, m);
    lf.setColorAt(i, col.setRGB(.82 + t.tone*.3, .9 + t.tone*.2, .85 + (1 - t.tone)*.15));
  });
  lit.forEach((l, i)=>{ q.setFromAxisAngle(up, l.ry); p.set(l.x, heightAt(l.x, l.z) + .04 + (i % 5)*.004, l.z); li.setMatrixAt(i, m.compose(p, q, s.set(l.s, 1, l.s))); });
  tr.castShadow = co.castShadow = true; li.receiveShadow = true;
  out.meshes = [tr, lf, co, li]; out.list = list; return out;
}

// ---- 神社 ----
function _cdMerge(parts){                                                 // 同じ素材の部品を、1つにまとめる
  const by = new Map();
  for(const m of parts){ m.updateMatrix(); const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g.applyMatrix4(m.matrix); (by.get(m.material) || by.set(m.material, []).get(m.material)).push(g); }
  const grp = new THREE.Group();
  for(const [mat, L] of by){
    const geo = new THREE.BufferGeometry();
    for(const [name, size] of [['position',3],['normal',3],['uv',2]]){
      let n = 0; for(const g of L) n += g.attributes.position.count*size;
      const a = new Float32Array(n); let o = 0; for(const g of L){ const src = g.attributes[name]; if(src) a.set(src.array, o); o += g.attributes.position.count*size; }
      geo.setAttribute(name, new THREE.BufferAttribute(a, size));
    }
    for(const g of L) g.dispose();
    const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; m.userData.ownGeo = true; grp.add(m);
  }
  return grp;
}
let _cdS = null;
function _cdShrineMats(){
  if(_cdS) return _cdS;
  const rnd = (a, b)=> a + Math.random()*(b - a);
  const grain = (base, dark, light)=> _bbCanvas(128, 128, c=>{ c.fillStyle = base; c.fillRect(0, 0, 128, 128); for(let i=0;i<150;i++){ c.strokeStyle = Math.random() < .5 ? dark : light; c.lineWidth = rnd(.6, 2); const y = rnd(0,128); c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(40, y + rnd(-3,3), 90, y + rnd(-3,3), 128, y + rnd(-2,2)); c.stroke(); } });
  const speck = (base, n, lo, hi)=> _bbCanvas(256, 256, c=>{ c.fillStyle = base; c.fillRect(0, 0, 256, 256); for(let i=0;i<n;i++){ const v = rnd(lo, hi)|0; c.fillStyle = `rgb(${v},${v},${v*.95|0})`; c.beginPath(); c.arc(rnd(0,256), rnd(0,256), rnd(.8, 2.6), 0, 6.29); c.fill(); } });
  const L = o=> new THREE.MeshLambertMaterial(o);
  _cdS = {
    red:L({color:0xc23a22, emissive:0x1c0502}), black:L({color:0x17140f}), gold:L({color:0xd8ae3c, emissive:0x3a2a04}), white:L({color:0xf2efe6, emissive:0x2a2a28, side:THREE.DoubleSide}),
    wood:L({map:grain('#8a6038', 'rgba(50,28,12,.35)', 'rgba(190,150,100,.28)')}), dark:L({map:grain('#4c3320', 'rgba(20,10,4,.4)', 'rgba(130,95,60,.25)')}),
    roof:L({map:grain('#3f5248', 'rgba(10,20,16,.55)', 'rgba(120,150,135,.3)'), side:THREE.DoubleSide}), straw:L({color:0xc8a866}),
    plaster:L({color:0xece7da, emissive:0x1c1b18, side:THREE.DoubleSide}), paper:L({color:0xf4f0e2, emissive:0x2a2a26}), purple:L({color:0x6a3f8a}),
    water:L({color:0x5fa8b8, emissive:0x10262a, transparent:true, opacity:.85}), tile:L({map:grain('#565c63', 'rgba(14,16,20,.6)', 'rgba(170,180,190,.35)'), side:THREE.DoubleSide}),
    signwood:L({color:0x4c3320}), sign:L({map:_bbCanvas(256, 80, c=>{ c.fillStyle = '#d9c9a0'; c.fillRect(0, 0, 256, 80); c.fillStyle = '#1c140a'; c.font = 'bold 54px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('社務所', 128, 44); })}),
    stone:L({map:speck('#7c7a72', 1500, 70, 160)}), slot:L({color:0x0a0806})};
  return _cdS;
}
function buildShrine(g){
  const TZ = 26, LANTERNS = [2.5, 8, 14, 20];                              // 鳥居と石灯籠の位置
  const M = _cdShrineMats(), parts = [], rnd = (a, b)=> a + Math.random()*(b - a);
  const add = (geo, mat, x, y, z, rx, ry, rz)=>{ const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); parts.push(m); return m; };
  const box = (w, h, d, mat, x, y, z, rx, ry, rz)=> add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, rx, ry, rz);
  const cyl = (r0, r1, h, mat, x, y, z, rx, ry, rz)=> add(new THREE.CylinderGeometry(r0, r1, h, 12), mat, x, y, z, rx, ry, rz);
  const sy = Math.sin(g.yaw), cy = Math.cos(g.yaw), gy = heightAt(g.x, g.z), ground = (lx, lz)=> heightAt(g.x + lx*cy + lz*sy, g.z - lx*sy + lz*cy) - gy;
  for(let z=39.4; z>-2.2; z-=.82) for(let k=-1;k<=1;k++){                     // 石の参道（石段は作らず、地面の傾きに沿って敷く）
    const lx = k*.78 + rnd(-.03,.03), lz = z + (k ? .2 : 0), tilt = Math.atan2(ground(lx, lz - .4) - ground(lx, lz + .4), .8);
    box(rnd(.68,.76), .12, rnd(.7,.8), M.stone, lx, ground(lx, lz) + .015, lz, tilt, rnd(-.04,.04), 0);
  }
  // 明神鳥居: 内へ少し傾く柱、貫、額束、両端が反り上がる笠木
  for(const s of [-1,1]){ cyl(.19, .23, 4.5, M.red, s*2.05, 2.25, TZ, 0, 0, s*.028); cyl(.3, .33, .4, M.black, s*2.12, .2, TZ); }
  box(5.1, .26, .2, M.red, 0, 3.45, TZ); box(.3, .56, .14, M.red, 0, 3.86, TZ); box(.5, .62, .06, M.black, 0, 3.87, TZ + .1); box(.38, .5, .02, M.gold, 0, 3.87, TZ + .14);
  for(const [mat, y, h, d, w] of [[M.red, 4.3, .24, .34, 5.8], [M.black, 4.54, .2, .46, 6.1]]) for(let i=0;i<12;i++){
    const u0 = i/12*2 - 1, u1 = (i + 1)/12*2 - 1, f = u=> y + .3*Math.pow(Math.abs(u), 3), x0 = u0*w/2, x1 = u1*w/2;
    box(Math.hypot(x1 - x0, f(u1) - f(u0)) + .02, h, d, mat, (x0 + x1)/2, (f(u0) + f(u1))/2, TZ, 0, 0, Math.atan2(f(u1) - f(u0), x1 - x0));
  }
  const place = (from, x, z, ry, sc, ox, oz, y)=>{                          // from 以降の部品を、(ox,oz) を中心に sc 倍して (x,z) へ置く
    const M4 = new THREE.Matrix4().compose(new THREE.Vector3(x, y || 0, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0), ry), new THREE.Vector3(sc, sc, sc)).multiply(new THREE.Matrix4().makeTranslation(-(ox || 0), 0, -(oz || 0)));
    for(let i=from;i<parts.length;i++) parts[i].applyMatrix4(M4);
  };
  let mark = parts.length;
  // 拝殿: 低い石の基壇、柱、板の壁、切妻の屋根
  box(8.2, .16, 6, M.stone, 0, .08, -6);
  box(7.4, .1, 5.2, M.wood, 0, .2, -6);
  for(const x of [-3.4, -1.35, 1.35, 3.4]) for(const z of [-3.7, -8.3]) cyl(.15, .15, 3.1, M.red, x, 1.75, z);
  box(6.8, 2.9, .14, M.wood, 0, 1.7, -8.3); for(const s of [-1,1]){ box(.14, 2.9, 4.6, M.wood, s*3.4, 1.7, -6); box(.18, .1, 4.6, M.dark, s*3.4, 2.1, -6); }
  for(const x of [-2.35, 2.35]){ box(1.8, 2.3, .08, M.dark, x, 1.4, -3.7); for(let k=0;k<4;k++) box(.05, 2.3, .03, M.wood, x - .6 + k*.4, 1.4, -3.64); for(let k=0;k<4;k++) box(1.8, .05, .03, M.wood, x, .55 + k*.55, -3.64); }
  for(const z of [-3.7, -8.3]) box(7.4, .28, .3, M.red, 0, 3.35, z);
  for(const s of [-1,1]) box(.3, .28, 4.9, M.red, s*3.4, 3.35, -6);
  const rise = 1.9, run = 3.35, a = Math.atan2(rise, run), len = Math.hypot(rise, run);
  for(const s of [-1,1]){
    box(8.9, .2, len + .25, M.roof, 0, 3.45 + rise/2, -6 + s*run/2, s*a, 0, 0);
    for(let k=0;k<5;k++) box(8.94, .05, .1, M.dark, 0, 3.58 + rise*(1 - (k + .5)/5), -6 + s*run*(k + .5)/5, s*a, 0, 0);
    const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([0,0,-2.3, 0,0,2.3, 0,1.3,0], 3)); tri.setAttribute('uv', new THREE.Float32BufferAttribute([0,0, 1,0, .5,1], 2)); tri.computeVertexNormals();
    add(tri, M.roof, s*3.4, 3.48, -6);
    for(const t of [-1,1]) box(.14, 1.7, .16, M.dark, s*4.2, 3.45 + rise + .45, -6 + t*.3, t*.6, 0, 0);          // 千木
    box(.3, .14, .5, M.gold, s*4.47, 3.45 + rise + .06, -6);
  }
  box(8.95, .34, .42, M.dark, 0, 3.5 + rise, -6);
  for(const x of [-2.4, 0, 2.4]) cyl(.16, .16, 1.2, M.wood, x, 3.8 + rise, -6, Math.PI/2);                        // 鰹木
  // 注連縄と紙垂
  for(let i=0;i<10;i++){ const u = (i + .5)/10*2 - 1, sag = .18*u*u, t = .11 - .055*Math.abs(u); cyl(t, t, .3, M.straw, u*1.34, 2.88 + sag, -3.52, 0, 0, Math.PI/2 + Math.atan(.27*u)); }
  for(const x of [-.9, -.3, .3, .9]) for(let k=0;k<3;k++) box(.13, .15, .015, M.white, x + (k % 2 ? .06 : -.02), 2.66 - k*.14, -3.5);
  // 鈴と鈴緒
  add(new THREE.SphereGeometry(.19, 14, 10), M.gold, 0, 2.72, -3.15); box(.2, .025, .03, M.slot, 0, 2.62, -2.99);
  for(let k=0;k<14;k++) cyl(.04, .04, .14, k % 4 < 2 ? M.red : M.white, Math.sin(k*1.4)*.012, 2.45 - k*.125, -3.15);
  for(const x of [-.05, 0, .05]) cyl(.02, .05, .34, M.red, x, .72, -3.15);
  place(mark, 0, -12, 0, 3, 0, -6); mark = parts.length;
  // 賽銭箱: 上は、すのこ状の桟
  box(1.5, .62, .72, M.wood, 0, .56, -2.55); box(1.4, .02, .62, M.slot, 0, .88, -2.55);
  for(let k=0;k<6;k++) box(1.42, .06, .045, M.dark, 0, .9, -2.83 + k*.112);
  for(const s of [-1,1]){ box(.1, .12, .8, M.dark, s*.75, .9, -2.55); box(.1, .66, .1, M.dark, s*.72, .57, -2.2); box(.12, .05, .03, M.gold, s*.62, .62, -2.18); }
  box(.34, .34, .02, M.gold, 0, .58, -2.18);
  place(mark, 0, -1.9, 0, 1.6, 0, -2.55, -.4);
  // 石灯籠
  for(const s of [-1,1]) for(const z of LANTERNS){
    cyl(.3, .36, .18, M.stone, s*2.3, .09, z); cyl(.11, .14, .9, M.stone, s*2.3, .63, z); box(.48, .12, .48, M.stone, s*2.3, 1.14, z); box(.34, .34, .34, M.stone, s*2.3, 1.37, z);
    for(let k=0;k<4;k++) box(.17, .17, .02, M.gold, s*2.3 + Math.sin(k*1.5708)*.175, 1.37, z + Math.cos(k*1.5708)*.175, 0, k*1.5708, 0);
    add(new THREE.ConeGeometry(.46, .3, 4), M.stone, s*2.3, 1.69, z, 0, .785, 0); add(new THREE.SphereGeometry(.09, 8, 6), M.stone, s*2.3, 1.9, z);
  }
  const gable = (w, d, h, rise, over, mat)=>{                              // 切妻屋根（棟は横向き）
    const run = d/2 + over, a = Math.atan2(rise, run), len = Math.hypot(rise, run);
    for(const s of [-1,1]) box(w + over*2, .14, len + .1, mat, 0, h + rise/2, s*run/2, s*a, 0, 0);
    box(w + over*2 + .1, .24, .3, M.dark, 0, h + rise + .05, 0);
    for(const s of [-1,1]){ const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute([0,0,-d/2, 0,0,d/2, 0,rise*(d/2)/run,0], 3)); t.setAttribute('uv', new THREE.Float32BufferAttribute([0,0, 1,0, .5,1], 2)); t.computeVertexNormals(); add(t, M.plaster, s*w/2, h + .05, 0); }
  };
  // 社務所: 白壁と黒い柱、瓦屋根。お守りなどを授ける窓口と、引き戸の玄関
  mark = parts.length;
  box(10.4, .35, 6.8, M.stone, 0, .17, 0);
  box(10, 2.9, 6, M.plaster, 0, 1.8, -.1);
  for(const x of [-5, -1.6, 1.8, 5]) for(const z of [-3.1, 2.9]) box(.22, 3.05, .22, M.dark, x, 1.85, z);
  for(const y of [.45, 1.2, 3.25]) box(10.2, .16, .12, M.dark, 0, y, 2.93);
  box(3.1, 1.35, .06, M.slot, -3.3, 2.05, 2.92);                               // 授与所の窓口
  box(3.3, .12, .8, M.wood, -3.3, 1.34, 3.25); box(3.5, .08, .9, M.dark, -3.3, 2.95, 3.3, .3, 0, 0);
  for(let i=0;i<14;i++) box(.13, .2, .08, [M.red, M.white, M.gold, M.purple][i % 4], -4.6 + i*.2, 1.5, 3.35, -.3, 0, 0);
  for(const x of [-4.3, -3.3, -2.3]) box(.7, .05, .2, M.wood, x, 2.15, 2.98);
  for(const x of [-.45, .65]){ box(1.05, 2.3, .06, M.wood, x, 1.5, 2.94); for(let k=0;k<4;k++) box(.05, 2.2, .03, M.dark, x - .36 + k*.24, 1.5, 2.99); }      // 引き戸
  box(2.6, 1.3, .05, M.paper, 3.4, 1.95, 2.93); for(let k=0;k<7;k++) box(.05, 1.35, .04, M.dark, 2.15 + k*.42, 1.95, 2.97); for(const y of [1.6, 2.0, 2.4]) box(2.6, .05, .04, M.dark, 3.4, y, 2.97);      // 障子窓
  box(1.5, .46, .08, M.signwood, .1, 3.0, 3.06); add(new THREE.PlaneGeometry(1.4, .42), M.sign, .1, 3.0, 3.11);      // 「社務所」の札
  gable(10, 6, 3.35, 1.9, .9, M.tile);
  place(mark, 17, 9, -Math.PI/2, 1);
  // 手水舎: 四本柱の屋根と、石の水盤、ひしゃく
  mark = parts.length;
  for(const x of [-1.5, 1.5]) for(const z of [-1, 1]){ cyl(.11, .13, 2.5, M.wood, x, 1.25, z); cyl(.2, .22, .16, M.stone, x, .08, z); }
  for(const z of [-1, 1]) box(3.3, .16, .14, M.dark, 0, 2.45, z);
  gable(3, 2, 2.55, .85, .55, M.roof);
  box(1.9, .5, 1, M.stone, 0, .55, 0); box(1.2, .32, .6, M.stone, 0, .16, 0); box(1.66, .04, .76, M.water, 0, .805, 0);
  for(const x of [-.5, 0, .5]){ cyl(.07, .06, .1, M.wood, x, .87, .34); box(.03, .03, .55, M.straw, x, .9, .06); }
  cyl(.035, .035, .7, M.straw, -.85, 1.0, -.2, 0, 0, -1.15);
  place(mark, -8, 18, Math.PI/2, 1);
  // 狛犬: 参道の両わき。右は口を開け（阿）、左は閉じる（吽）
  for(const side of [1, -1]){
    mark = parts.length;
    const ball = (r, x, y, z, sx, sy, sz, mat)=>{ const m = add(new THREE.SphereGeometry(r, 10, 8), mat || M.stone, x, y, z); m.scale.set(sx || 1, sy || 1, sz || 1); };
    box(1.1, .3, 1.2, M.stone, 0, .15, 0); box(.85, .8, .95, M.stone, 0, .7, 0); box(1, .16, 1.1, M.stone, 0, 1.18, 0);
    ball(.3, 0, 1.5, -.18, 1, .95, 1.15); ball(.26, 0, 1.68, .14, 1, 1.25, .9);
    for(const x of [-.17, .17]){ cyl(.07, .09, .52, M.stone, x, 1.52, .36); ball(.11, x, 1.3, .42, 1, .6, 1.3); ball(.17, x*1.35, 1.42, -.2, .8, 1, 1.2); }
    ball(.25, 0, 2.08, .24);
    for(let k=0;k<11;k++){ const a = k/11*6.283; ball(.11, Math.cos(a)*.23, 2.06 + Math.sin(a)*.22, .15); }
    box(.22, .1, .16, M.stone, 0, 2.04, .5); box(.2, .07, .15, M.stone, 0, side > 0 ? 1.9 : 1.95, .48, side > 0 ? .3 : 0, 0, 0); if(side > 0) box(.15, .05, .08, M.red, 0, 1.96, .48);
    for(const x of [-.1, .1]){ ball(.035, x, 2.14, .47, 1, 1, 1, M.black); add(new THREE.ConeGeometry(.07, .16, 4), M.stone, x*1.8, 2.33, .2, 0, 0, -x*3); }
    for(let k=0;k<3;k++) ball(.11 - k*.02, 0, 1.55 + k*.19, -.52 - k*.02);
    place(mark, side*3.2, 22, -side*.55, 1);
  }
  // 絵馬掛け
  mark = parts.length;
  for(const x of [-2, 2]) box(.18, 2.3, .18, M.dark, x, 1.15, 0);
  box(4.4, .14, .2, M.dark, 0, 2.25, 0); gable(4, .5, 2.33, .25, .2, M.roof);
  for(let r=0;r<3;r++){ box(4, .07, .06, M.wood, 0, 1.95 - r*.45, 0); for(let k=0;k<13;k++) for(const fz of [.06, -.06]){ const x = -1.75 + k*.29 + rnd(-.03,.03), y = 1.74 - r*.45 + rnd(-.03,.02); box(.23, .16, .025, M.wood, x, y, fz, 0, 0, rnd(-.12,.12)); box(.015, .1, .01, M.red, x, y + .12, fz); } }
  place(mark, -12, 5, Math.PI/2, 1);
  // 末社: 小さな社と、小さな赤い鳥居
  mark = parts.length;
  box(2.2, .5, 1.9, M.stone, 0, .25, -.6); box(1.4, 1.2, 1.1, M.wood, 0, 1.1, -.8); box(.5, .85, .04, M.dark, 0, 1.0, -.23); box(.06, .06, .04, M.gold, .1, 1.0, -.2);
  for(const x of [-.65, .65]) cyl(.07, .07, 1.3, M.red, x, 1.15, -.2);
  { const back = parts.length; gable(1.6, 1.4, 1.75, .7, .3, M.roof); place(back, 0, -.7, 0, 1); }
  for(const x of [-.75, .75]) cyl(.07, .08, 1.7, M.red, x, .85, 1.3);
  box(1.9, .12, .12, M.red, 0, 1.4, 1.3); box(2.15, .14, .18, M.black, 0, 1.74, 1.3);
  place(mark, 19, -12, -Math.PI/2, 1);
  // 本殿: 拝殿の奥の、高床の社。まわりを玉垣で囲う
  mark = parts.length;
  box(6.4, .5, 4.2, M.stone, 0, .25, 0);
  for(const x of [-2, 0, 2]) for(const z of [-1.2, 1.2]) cyl(.14, .14, 1.3, M.red, x, 1.1, z);
  box(4.8, .2, 3.2, M.wood, 0, 1.7, 0); box(4.2, 2, 2.5, M.wood, 0, 2.8, -.1); box(1.3, 1.7, .05, M.dark, 0, 2.65, 1.17); box(.1, .1, .05, M.gold, .2, 2.65, 1.22);
  for(const x of [-2.15, -.75, .75, 2.15]) cyl(.11, .11, 2.1, M.red, x, 2.85, 1.25);
  gable(4.4, 2.8, 3.85, 1.5, .7, M.roof);
  for(const s of [-1,1]) for(const t of [-1,1]) box(.12, 1.3, .14, M.dark, s*2.75, 5.75, t*.24, t*.6, 0, 0);
  for(const x of [-1.4, 0, 1.4]) cyl(.13, .13, .9, M.gold, x, 5.55, 0, Math.PI/2);
  for(const z of [-2.8, 2.8]){ for(let x=-4.8; x<=4.81; x+=.4) box(.14, .95, .1, M.red, x, .48, z); box(9.8, .1, .14, M.red, 0, .85, z); }
  for(const x of [-4.8, 4.8]){ for(let z=-2.4; z<=2.41; z+=.4) box(.1, .95, .14, M.red, x, .48, z); box(.14, .1, 5.6, M.red, x, .85, 0); }
  place(mark, 0, -25.5, 0, 1);
  // 御神木: ひときわ太い杉に、注連縄と紙垂
  { const C = _cdAssets();
    mark = parts.length;
    add(C.trunk.clone(), C.barkMat, 0, 0, 0).scale.set(1.35, 32, 1.35);
    for(const [geo, mat] of [[C.crown, C.leafMat], [C.core, C.coreMat]]) add(geo.clone(), mat, 0, 0, 0).scale.set(34, 32, 34);
    add(new THREE.TorusGeometry(1.3, .14, 8, 24), M.straw, 0, 2.1, 0, Math.PI/2);
    for(let k=0;k<6;k++){ const a = k/6*6.283; for(let j=0;j<3;j++) box(.2, .24, .02, M.white, Math.sin(a)*1.47 + Math.cos(a)*(j % 2 ? .08 : -.05), 1.85 - j*.22, Math.cos(a)*1.47 - Math.sin(a)*(j % 2 ? .08 : -.05), 0, a, 0); }
    for(let k=0;k<16;k++){ const a = k/16*6.283; box(.1, .7, .1, M.wood, Math.sin(a)*2.5, .35, Math.cos(a)*2.5, 0, a, 0); box(.98, .08, .06, M.wood, Math.sin(a + .196)*2.46, .55, Math.cos(a + .196)*2.46, 0, a + .196, 0); }
    place(mark, -18, -8, 0, 1);
  }
  const grp = _cdMerge(parts); grp.position.set(g.x, heightAt(g.x, g.z), g.z); grp.rotation.y = g.yaw;
  // ぶつかる所（木の幹と同じ扱い）
  const c = Math.cos(g.yaw), s = Math.sin(g.yaw), col = [], put = (lx, lz, r, h)=>{ const x = g.x + lx*c + lz*s, z = g.z - lx*s + lz*c; col.push({x, z, r, gy:heightAt(x, z), sc:h/3.7, ys:1, shrine:true, cedar:true}); };
  for(const sx of [-2.1, 2.1]){ put(sx, TZ, .24, 4); for(const z of LANTERNS) put(sx*1.095, z, .28, 1.9); }
  const wall = (x0, z0, x1, z1, r, h)=>{ const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0)/(r*1.4))); for(let i=0;i<=n;i++) put(x0 + (x1 - x0)*i/n, z0 + (z1 - z0)*i/n, r, h); };
  wall(-10.2, -18.9, 10.2, -18.9, 1.1, 10); wall(-10.2, -18.9, -10.2, -5.2, 1.1, 10); wall(10.2, -18.9, 10.2, -5.2, 1.1, 10); wall(-10.2, -4.9, 10.2, -4.9, 1.1, 10);      // 拝殿
  wall(-.8, -1.9, .8, -1.9, .65, 1.6);                                        // 賽銭箱
  wall(15.4, 4.8, 15.4, 13.2, 1.6, 3.4); wall(18.6, 4.8, 18.6, 13.2, 1.6, 3.4);      // 社務所
  put(-8, 18, 1.05, 1); put(-12, 3.6, .5, 2.2); put(-12, 5, .5, 2.2); put(-12, 6.4, .5, 2.2); put(19, -12, .9, 1.7); put(-18, -8, 2.5, 8);
  for(const x of [-3.2, 3.2]) put(x, 22, .62, 2.4);
  wall(-4.8, -22.7, 4.8, -22.7, .4, 1); wall(-4.8, -28.3, 4.8, -28.3, .4, 1); wall(-4.8, -28.3, -4.8, -22.7, .4, 1); wall(4.8, -28.3, 4.8, -22.7, .4, 1);
  return {grp, col};
}
function buildChunkShrine(cx, cz){                                        // 中心がこの区画にある神社
  const out = {meshes:[], list:[]};
  if(!RUINS_ON) return out;
  for(const g of cedarGroves((cx + .5)*CHUNK, (cz + .5)*CHUNK)) if(Math.floor(g.x/CHUNK) === cx && Math.floor(g.z/CHUNK) === cz){
    const S = buildShrine(g); out.meshes.push(S.grp); out.list.push(...S.col);
  }
  return out;
}

// ---- 葉が日光をさえぎる: 針葉樹の森と竹林の中は暗い ----
let _shade = 0;
function canopyShade(){
  const x = player.pos.x, z = player.pos.z;
  let s = Math.max(cedarAt(x, z), bambooAt(x, z));
  if(s > 0 && shrineClear(x, z, 1.5)) s *= .55;                             // 参道の上は、空が少し開ける
  _shade += (s - _shade)*.05;
  const k = _shade*(.35 + .65*smooth(0, .6, DAY));                         // 夜はもともと暗いので、控えめに
  sun.intensity *= 1 - .82*k; hemi.intensity *= 1 - .5*k;
}

// ========== イービルオウル ==========
// 針葉樹の森の中を旋回して飛び、プレイヤーを足でつかんで持ち上げ、落とす。つかまれたときのダメージは3。
// つかまれている間に10ダメージ与えると放す。体力45。夜は目が赤く光る
const owls = [], OWL_HP = 45, OWL_GRAB = 3, OWL_FREE = 10, OWL_SCORE = 150, OWL_RESPAWN = 180;
const _owlGone = new Map();                                               // 倒した森（しばらく出ない）
let _owlA = null, _owlT = 0;
function _owlAssets(){
  if(_owlA) return _owlA;
  const rnd = (a, b)=> a + Math.random()*(b - a);
  const mottled = _bbCanvas(256, 256, c=>{                                // 黒褐色のまだら模様の羽毛
    c.fillStyle = '#3a2c22'; c.fillRect(0, 0, 256, 256);
    for(let i=0;i<900;i++){ const x = rnd(0,256), y = rnd(0,256), v = Math.random(); c.fillStyle = v < .45 ? `rgba(16,10,8,${rnd(.4,.8)})` : v < .8 ? `rgba(122,96,70,${rnd(.3,.65)})` : `rgba(190,168,140,${rnd(.25,.55)})`; c.beginPath(); c.ellipse(x, y, rnd(2,5), rnd(5,12), rnd(-.3,.3), 0, 6.29); c.fill(); }
  });
  const wing = _bbCanvas(256, 128, c=>{                                    // 風切り羽: 横じまと、先の割れた指のような羽
    const feather = (x, y, a, L, W)=>{ c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = `hsl(${rnd(18,30)},${rnd(22,32)}%,${rnd(13,24)}%)`; c.beginPath(); c.moveTo(0, -W/2); c.quadraticCurveTo(L*.8, -W*.6, L, 0); c.quadraticCurveTo(L*.8, W*.6, 0, W/2); c.fill();
      c.fillStyle = 'rgba(170,146,112,.4)'; for(let k=.25;k<.9;k+=.18) c.fillRect(L*k, -W*.4, L*.06, W*.8); c.restore(); };
    for(let x=6;x<250;x+=13) feather(x, 40, Math.PI/2 + (x/256)*-.55, rnd(58,82)*(x > 190 ? 1 - (x - 190)/190 : 1), 17);
    for(let k=0;k<6;k++) feather(196, 22 + k*9, -.25 + k*.16, 60 - k*3, 9);
    c.fillStyle = '#2a1e16'; c.beginPath(); c.moveTo(0, 6); c.quadraticCurveTo(130, -4, 236, 20); c.lineTo(200, 46); c.quadraticCurveTo(110, 56, 0, 58); c.fill();
    for(let i=0;i<220;i++){ c.fillStyle = `rgba(${Math.random() < .5 ? '140,112,82' : '18,12,8'},${rnd(.3,.7)})`; c.beginPath(); c.ellipse(rnd(4,215), rnd(10,48), rnd(2,5), rnd(1.5,3), 0, 0, 6.29); c.fill(); }
  });
  const glow = _bbCanvas(64, 64, c=>{ const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,200,180,1)'); g.addColorStop(.18, 'rgba(255,40,20,.95)'); g.addColorStop(1, 'rgba(255,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const L = o=> new THREE.MeshLambertMaterial(o);
  _owlA = {body:L({map:mottled}), wing:L({map:wing, alphaTest:.4, side:THREE.DoubleSide}), face:L({color:0x9c8468}), rim:L({color:0x1c130d}), horn:L({color:0x241a14}), beak:L({color:0xc0a458}), claw:L({color:0x14100c}), leg:L({color:0x6a543c}), pupil:new THREE.MeshBasicMaterial({color:0x080404}), glow};
  return _owlA;
}
function makeOwl(x, z, grove){
  const A = _owlAssets(), g = new THREE.Group(), add = (p, geo, mat, x, y, z, sx, sy, sz, rx, ry, rz)=>{ const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx || 0, ry || 0, rz || 0); p.add(m); return m; };
  const sph = new THREE.SphereGeometry(1, 16, 12), cone = new THREE.ConeGeometry(1, 1, 8), disc = new THREE.CircleGeometry(1, 20);
  // 体: 肩と胸が張り、尾へ向かって細くなるしずく形。首はなく、大きな頭がそのまま乗る
  const prof = [[0,-.62],[.12,-.56],[.24,-.4],[.35,-.16],[.42,.1],[.43,.28],[.37,.45],[.22,.56],[0,.6]].map(p=> new THREE.Vector2(p[0], p[1]));
  add(g, new THREE.LatheGeometry(prof, 18), A.body, 0, 0, -.04, 1.05, 1, .88, .62);
  const head = new THREE.Group(); head.position.set(0, .5, .32); g.add(head);
  add(head, sph, A.body, 0, 0, 0, .46, .37, .33);                              // 横に広く、上が平たい頭
  const eyeMat = new THREE.MeshBasicMaterial({color:0xf0a018}), glows = [];
  for(const s of [-1,1]){
    add(head, disc, A.rim, s*.19, -.005, .318, .24, .265, 1, 0, s*.3); add(head, disc, A.face, s*.182, -.005, .332, .205, .23, 1, 0, s*.3);      // 左右に大きく開く顔盤（中央で合わさってハート形）
    add(head, sph, eyeMat, s*.155, .03, .345, .092, .092, .045); add(head, sph, A.pupil, s*.152, .03, .392, .042, .047, .012);
    add(head, cone, A.horn, s*.31, .32, .02, .07, .2, .05, 0, 0, -s*.55);                                // 短い羽角
    add(head, cone, A.rim, s*.17, .2, .33, .034, .3, .03, 0, 0, s*1.2);                                  // つり上がった眉
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({map:A.glow, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false})); sp.position.set(s*.155, .03, .43); sp.scale.setScalar(.4); sp.visible = false; head.add(sp); glows.push(sp);
  }
  add(head, cone, A.beak, 0, -.1, .385, .055, .19, .06, 2.85);
  // 翼: 幅が広く、先が丸い。先端は指のように分かれる風切り羽
  const wings = [];
  const poly = (pts, u0, u1, w)=>{ const geo = new THREE.ShapeGeometry(new THREE.Shape(pts.map(p=> new THREE.Vector2(p[0], p[1])))), P = geo.attributes.position, uv = geo.attributes.uv;
    for(let i=0;i<P.count;i++) uv.setXY(i, u0 + Math.max(0, Math.min(1, P.getX(i)/w))*(u1 - u0), Math.max(0, Math.min(1, (P.getY(i) + .72)/1.05)));
    geo.rotateX(Math.PI/2); geo.computeVertexNormals(); return geo; };                      // (x, y) → (x, 0, y)。+y が前
  const inner = [[0,.2],[.3,.32],[.65,.33],[.95,.28],[.95,-.62],[.82,-.55],[.7,-.68],[.56,-.6],[.42,-.7],[.28,-.6],[.14,-.64],[0,-.45]];
  const outer = [[0,.28],[.34,.27],[.64,.2],[.95,.07],[1.2,-.06],[.93,-.13],[1.18,-.26],[.88,-.29],[1.06,-.46],[.76,-.43],[.86,-.64],[.56,-.52],[.54,-.72],[.3,-.57],[.2,-.68],[0,-.62]];
  for(const s of [-1,1]){
    const root = new THREE.Group(), mid = new THREE.Group(), side = new THREE.Group(); side.scale.x = s; side.position.set(s*.27, .2, .06); g.add(side); side.add(root);
    add(root, poly(inner, 0, .48, .95), A.wing, 0, 0, 0, 1, 1, 1); mid.position.x = .93; root.add(mid); add(mid, poly(outer, .48, 1, 1.2), A.wing, 0, 0, 0, 1, 1, 1);
    add(root, sph, A.body, .46, 0, .2, .52, .08, .14); add(mid, sph, A.body, .28, 0, .18, .4, .055, .1);      // 前縁の肉づき
    root.rotation.x = -.32;                                              // 前の縁を起こして、正面からも翼が見えるように
    wings.push({root, mid});
  }
  for(let k=-3;k<=3;k++) add(g, poly([[0,.08],[.28,.1],[.46,.07],[.52,0],[.46,-.07],[.28,-.1],[0,-.08]], .05, .5, .52), A.wing, k*.035, -.34 - Math.abs(k)*.008, -.45, 1, 1, 1, -.18, Math.PI/2 + k*.17, 0);      // 扇形の短い尾
  // 足と鉤爪
  const legs = new THREE.Group(); g.add(legs);
  for(const s of [-1,1]){
    add(legs, cone, A.leg, s*.17, -.5, .06, .1, .36, .1, Math.PI);
    for(const [dx, dz, ry] of [[-.07,.11,-.4],[0,.14,0],[.07,.11,.4],[0,-.1,Math.PI]]){ add(legs, cone, A.leg, s*.17 + dx*.6, -.68, .06 + dz*.55, .035, .18, .035, Math.PI/2, ry); add(legs, cone, A.claw, s*.17 + dx*1.15, -.73, .06 + dz*1.1, .026, .13, .026, 2.5, ry); }
  }
  g.traverse(m=>{ if(m.isMesh) m.castShadow = true; });
  g.scale.setScalar(1.35); g.rotation.order = 'YXZ';
  const y = heightAt(x, z) + 7;
  const o = {g, head, wings, legs, eyeMat, glows, kind:'owl', name:'イービルオウル', hp:OWL_HP, maxHp:OWL_HP, x, y, z, h:0, grove:grove || null, hx:x, hz:z, state:'circle', t:0, cd:4, ang:Math.random()*6.283, ph:Math.random()*6, hoot:3, held:0, dead:false, deadT:0, flash:0, kb:null, barT:0, baseScale:1.35, gone:false};
  g.position.set(x, y, z); scene.add(g); owls.push(o); return o;
}
function owlVoice(c, out, t0, cry, amp){                                  // 鳴き声。普段は丸い「ホー、ホー」、襲うとき・痛いときは鋭い「ギャアーッ」
  const tone = (type, at, d, pts, peak, dest)=>{
    const t = t0 + at, os = c.createOscillator(), gn = c.createGain();
    os.type = type; os.frequency.setValueAtTime(pts[0], t); for(let i=1;i<pts.length;i++) os.frequency.exponentialRampToValueAtTime(pts[i], t + d*i/(pts.length - 1));
    gn.gain.setValueAtTime(.001, t); gn.gain.linearRampToValueAtTime(peak*amp, t + .05); gn.gain.setValueAtTime(peak*amp, t + d*.7); gn.gain.exponentialRampToValueAtTime(.001, t + d);
    os.connect(gn); gn.connect(dest || out); os.start(t); os.stop(t + d + .05); return os;
  };
  if(!cry){
    for(const [at, d] of [[0, .42], [.7, .95]]) for(const [k, g] of [[1, .72], [2, .2], [3, .06]]) tone('sine', at, d, [370*k, 340*k, 325*k], g);
    return;
  }
  _owlScream(c, out, t0, amp);
}
function _owlScream(c, out, t0, amp){                                    // 生き物の叫び: 毎回少し違う、かすれて息の混じった声
  const sr = c.sampleRate, dur = .8, n = sr*dur|0, buf = c.createBuffer(1, n, sr), d = buf.getChannelData(0);
  const base = .92 + Math.random()*.16, P = [[0, 430], [.12, 760], [.45, 660], [1, 330]];      // 声の高さ: せり上がって、尻下がり
  let ph = 0, jit = 0, jt = 0, shim = 1, sub = 1, br = 0, rough = 1, rt = 0;
  for(let i=0;i<n;i++){
    const u = i/n; let k = 1; while(k < P.length - 1 && u > P[k][0]) k++;
    const f0 = P[k-1][1] + (P[k][1] - P[k-1][1])*(u - P[k-1][0])/(P[k][0] - P[k-1][0]);
    if(i % 220 === 0) jt = (Math.random() - .5)*.16;                    // 高さの不規則な揺れ
    jit += (jt - jit)*.012; ph += f0*base*(1 + jit)/sr;
    if(ph >= 1){ ph -= 1; shim = .65 + Math.random()*.7; sub = -sub; }  // ひと波ごとに強さが違い、1つおきに弱くなる（しわがれ）
    if(i % 700 === 0) rt = .55 + Math.random()*.45;
    rough += (rt - rough)*.008;
    const voice = (Math.pow(1 - ph, 3)*2 - .5)*shim*(sub > 0 ? 1 : .55);
    br += (Math.random()*2 - 1 - br)*.45;                              // 息の雑音
    const env = Math.min(1, u/.07)*Math.min(1, (1 - u)/.35);
    d[i] = (voice*.75 + br*(.5 + .5*u))*rough*env;
  }
  const src = c.createBufferSource(); src.buffer = buf;
  const sat = c.createWaveShaper(), lim = c.createGain(); sat.curve = Float32Array.from({length:513}, (_, i)=> Math.tanh((i/256 - 1)*3.2)); lim.gain.value = .9*amp; sat.connect(lim); lim.connect(out);      // 音を詰めて、大きく聞こえるように
  for(const [type, f, q, g] of [['bandpass', 1050, 2.6, 1.9], ['bandpass', 2300, 4, 1.1], ['lowpass', 700, .7, .35]]){      // くちばしと喉の響き
    const bq = c.createBiquadFilter(), gn = c.createGain(); bq.type = type; bq.frequency.value = f; bq.Q.value = q; gn.gain.value = g*1.3; src.connect(bq); bq.connect(gn); gn.connect(sat);
  }
  src.start(t0);
}
function owlHoot(o, cry){
  const s = Snd.ctxGet && Snd.ctxGet(); if(!s || s.ctx.state === 'suspended' || s.master.gain.value === 0) return;
  const v = Math.max(0, 1 - Math.hypot(o.x - player.pos.x, o.z - player.pos.z)/85); if(v <= .02) return;
  owlVoice(s.ctx, s.master, s.ctx.currentTime, cry, Math.min(1, v*1.2));
}
const owlHolding = ()=> owls.find(o=> !o.dead && o.state === 'carry') || null;
function _owlRelease(o){ o.state = 'climb'; o.t = 0; o.cd = 9 + Math.random()*5; fallPeak = null; player.vy = 0; player.onGround = false; }
function owlDamaged(o, dmg){                                              // つかんでいる間のダメージが10に達したら放す
  owlHoot(o, true);
  if(o.state === 'carry'){ o.held += dmg; if(o.held >= OWL_FREE) _owlRelease(o); }
  else if(o.state === 'swoop'){ o.state = 'climb'; o.t = 0; o.cd = 4; }
}
function killOwl(o){
  if(o.state === 'carry') _owlRelease(o);
  o.state = 'dead'; o.vy = 0;
  burst(new THREE.Vector3(o.x, o.y, o.z), 0x6a543c, 34, 4); burst(new THREE.Vector3(o.x, o.y, o.z), 0x1c130d, 14, 3); Snd.sfx('hit'); owlHoot(o, true);
  if(o.grove) _owlGone.set(o.grove.id, performance.now());
}
function _owlFree(o){ scene.remove(o.g); o.gone = true; o.g.traverse(m=>{ if(m.isSprite) m.material.dispose(); }); o.eyeMat.dispose(); }
function updateOwl(o, dt, t){
  const night = tod > .73 || tod < .25;
  o.flash = Math.max(0, o.flash - dt); o.kb = null;
  o.eyeMat.color.setHex(night && !o.dead ? 0xff1e0a : 0xf0a018); for(const s of o.glows) s.visible = night && !o.dead;
  if(o.dead){
    o.deadT += dt; const bed = heightAt(o.x, o.z) + .5; o.vy = (o.vy || 0) - 14*dt; o.y = Math.max(bed, o.y + o.vy*dt);
    o.g.rotation.set(o.y > bed ? o.deadT*3 : 1.4, o.h, o.y > bed ? o.deadT*2 : .5); o.g.position.set(o.x, o.y, o.z);
    for(const w of o.wings){ w.root.rotation.z = .5; w.mid.rotation.z = .7; }
    if(o.deadT > 4) o.g.scale.setScalar(1.35*Math.max(0, 1 - (o.deadT - 4)/1.2));
    if(o.deadT > 5.3 && !o.gone) _owlFree(o);
    return;
  }
  const P = player.pos, px = P.x, pz = P.z, d = Math.hypot(px - o.x, pz - o.z);
  o.cd -= dt; o.t += dt; o.hoot -= dt; if(o.hoot <= 0){ o.hoot = 7 + Math.random()*9; owlHoot(o); }
  const home = o.grove, inWood = !home || Math.hypot(px - home.x, pz - home.z) < home.r*1.15;
  let tx, ty, tz, speed, flap = 1, pitch = 0;
  if(o.state === 'circle'){
    const cx = inWood && d < 70 ? px : (home ? home.x : o.hx), cz = inWood && d < 70 ? pz : (home ? home.z : o.hz);
    o.ang += dt*.55; tx = cx + Math.cos(o.ang)*14; tz = cz + Math.sin(o.ang)*14; ty = heightAt(tx, tz) + 7 + Math.sin(o.ang*2.3)*1.2; speed = 8.5;
    flap = Math.sin(t*.7 + o.ph) > .1 ? 1 : .18;                            // ときどき羽ばたき、あとは滑空
    if(night && o.cd <= 0 && inWood && d < 26 && !pstat.dead && !ride.horse && !owlHolding() && !shrineNear(px, pz, 4)){ o.state = 'swoop'; o.t = 0; o.aim = new THREE.Vector3(px, P.y, pz); owlHoot(o, true); }
  } else if(o.state === 'swoop'){
    if(!night){ o.state = 'climb'; o.t = 0; o.cd = 4; }
    if(Math.hypot(o.aim.x - o.x, o.aim.z - o.z) > 4.5 && o.t < 1.6) o.aim.set(px, P.y, pz);      // 近づいたら狙いを固定（横へ走ればかわせる）
    tx = o.aim.x; ty = o.aim.y + .75; tz = o.aim.z; speed = 13; flap = .25; pitch = .35;
    const dd = Math.hypot(px - o.x, P.y + .75 - o.y, pz - o.z);
    if(night && dd < 1.5 && !pstat.dead && !ride.horse){
      o.state = 'carry'; o.t = 0; o.held = 0; pstat.inv = 0; hurtPlayer(OWL_GRAB, o); kbT = 0; player.vy = 0;
    } else if(o.t > 3.5 || Math.hypot(tx - o.x, ty - o.y, tz - o.z) < .8 || o.y < heightAt(o.x, o.z) + 1.2){ o.state = 'climb'; o.t = 0; o.cd = 5 + Math.random()*4; }
  } else if(o.state === 'carry'){
    tx = o.x + Math.sin(o.h)*8; tz = o.z + Math.cos(o.h)*8; ty = heightAt(o.x, o.z) + 9.6; speed = 5; flap = 1.7;
    if(o.t > 2.8 || !night || pstat.dead || ride.horse || bagOpen) _owlRelease(o);
  } else {                                                                // 上昇して離れる
    tx = o.x + Math.sin(o.h)*10; tz = o.z + Math.cos(o.h)*10; ty = heightAt(o.x, o.z) + 10; speed = 9; flap = 1.4; pitch = -.3;
    if(o.t > 1.8) o.state = 'circle';
  }
  if(home && o.state !== 'swoop' && o.state !== 'carry' && Math.hypot(o.x - home.x - Math.sin(home.yaw)*-12, o.z - home.z - Math.cos(home.yaw)*-12) < 19) ty = Math.max(ty, home.y + 19);      // 拝殿の上は高く越える
  const dx = tx - o.x, dy = ty - o.y, dz = tz - o.z, L = Math.hypot(dx, dy, dz) || 1, st = Math.min(L, speed*dt);
  o.x += dx/L*st; o.z += dz/L*st; o.y += o.state === 'carry' || o.state === 'climb' ? Math.max(-speed*dt, Math.min(speed*dt*.8, dy)) : dy/L*st;
  if(o.state !== 'carry' && Math.hypot(dx, dz) > .3){ let da = Math.atan2(dx, dz) - o.h; da = Math.atan2(Math.sin(da), Math.cos(da)); o.h += da*Math.min(1, dt*5); o.roll = Math.max(-.5, Math.min(.5, -da*1.2)); } else o.roll = 0;
  if(home){ const R = home.r*.85, ex = o.x - home.x, ez = o.z - home.z, e = Math.hypot(ex, ez); if(e > R){ o.x = home.x + ex/e*R; o.z = home.z + ez/e*R; } }      // 森からは出ない
  o.y = Math.max(o.y, heightAt(o.x, o.z) + 1);
  if(o.state === 'carry'){                                                // つかまれている: 足の下にぶら下がる
    P.set(o.x, Math.max(o.y - 1.55, heightAt(o.x, o.z) + EYE), o.z); player.vy = 0; player.onGround = false; kbT = 0; fallPeak = null;
  }
  o.ph += dt*(o.state === 'carry' ? 11 : 7.5)*(flap > .5 ? 1 : .35);
  const amp = Math.min(1, flap), a = Math.sin(o.ph)*.75*amp + .08, b = Math.sin(o.ph - .9)*.55*amp + .04;
  for(const w of o.wings){ w.root.rotation.z = a; w.mid.rotation.z = b - a*.15; }
  o.legs.position.set(0, o.state === 'carry' || (o.state === 'swoop' && d < 7) ? -.08 : .12, o.state === 'swoop' ? .22 : 0);
  o.head.rotation.y = o.state === 'circle' ? Math.max(-1.1, Math.min(1.1, Math.atan2(Math.sin(Math.atan2(px - o.x, pz - o.z) - o.h), Math.cos(Math.atan2(px - o.x, pz - o.z) - o.h)))) : 0;      // 回りながら、顔はこちらへ
  o.g.position.set(o.x, o.y, o.z); o.g.rotation.set(pitch, o.h, o.roll || 0); o.g.scale.setScalar(o.flash > 0 ? 1.4 : 1.35);
}
function owlTick(dt, t){
  for(const o of owls) updateOwl(o, dt, t);
  for(let i=owls.length-1;i>=0;i--){ const o = owls[i];
    if(o.gone){ owls.splice(i, 1); continue; }
    if(!o.dead && Math.hypot(o.x - player.pos.x, o.z - player.pos.z) > 180){ _owlFree(o); owls.splice(i, 1); } }
  _owlT -= dt; if(_owlT > 0) return; _owlT = 2;
  for(const g of cedarGroves(player.pos.x, player.pos.z)){                  // 針葉樹の森に1羽
    if(Math.hypot(player.pos.x - g.x, player.pos.z - g.z) > g.r + 40 || owls.some(o=> !o.dead && o.grove && o.grove.id === g.id)) continue;
    if(performance.now() - (_owlGone.get(g.id) ?? -1e12) < OWL_RESPAWN*1000) continue;
    const a = Math.random()*6.283; makeOwl(g.x + Math.cos(a)*g.r*.6, g.z + Math.sin(a)*g.r*.6, g); break;
  }
}
