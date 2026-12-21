// ===== 鍛冶屋・村長・畑（ニンジン／トウモロコシ）（patch48 が index.html に差し込む）=====
// ・集落の家のうち 1〜2 軒の入口わきに「鍛冶場」（かまど・金床・鞴・水桶）があり、そこに鍛冶屋（青い着物・ハチマキの男性）が住む
//   → F キーで話しかけ、金貨100枚で「刀」を買える
// ・集落に 1 人、村長（白髪・白いひげ・黒い羽織の老人。対モンスターの体力 20）
// ・集落に畑があり、ニンジンやトウモロコシが植わっている。近づいて F キーで収穫（しばらくすると、また実る）。食べると体力+2
HEAL.carrot = 2; HEAL.corn = 2; FOODNAME.carrot = 'ニンジン'; FOODNAME.corn = 'トウモロコシ';
addEventListener('keydown', e=>{ if(e.code === 'Digit5' || e.code === 'Numpad5') eat('carrot'); else if(e.code === 'Digit6' || e.code === 'Numpad6') eat('corn'); });

// ---------- 小さなポリゴンのモデル作り（頂点に色を持たせて、1つのメッシュにまとめる） ----------
function _sfRand(seed){ let a = seed|0; return ()=>{ a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a>>>15, 1 | a); t = t + Math.imul(t ^ t>>>7, 61 | t) ^ t; return ((t ^ t>>>14) >>> 0)/4294967296; }; }
function _sfGeo(){
  const pos = [], col = [], C = new THREE.Color();
  const cr = (a, b)=> [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]], nm = a=>{ const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0]/l, a[1]/l, a[2]/l]; };
  const api = {
    tri(a, b, c, hex){ C.set(hex); for(const p of [a, b, c]){ pos.push(p[0], p[1], p[2]); col.push(C.r, C.g, C.b); } },
    quad(a, b, c, d, hex){ api.tri(a, b, c, hex); api.tri(a, c, d, hex); },
    tube(p0, p1, r0, r1, n, hex, hex2){                                  // p0 → p1 の筒（先すぼまり）。hex2 を指定すると、先のほうだけ別の色
      const d = nm([p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]), u = Math.abs(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0], a1 = nm(cr(d, u)), a2 = cr(d, a1), ring = (p, r, k)=> [p[0] + (a1[0]*Math.cos(k) + a2[0]*Math.sin(k))*r, p[1] + (a1[1]*Math.cos(k) + a2[1]*Math.sin(k))*r, p[2] + (a1[2]*Math.cos(k) + a2[2]*Math.sin(k))*r];
      for(let i=0;i<n;i++){ const k0 = i/n*6.2832, k1 = (i + 1)/n*6.2832; api.quad(ring(p0, r0, k0), ring(p0, r0, k1), ring(p1, r1, k1), ring(p1, r1, k0), (hex2 !== undefined && i%2) ? hex2 : hex); }
    },
    geo(){ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; }
  };
  return api;
}
let _sfMatCache = null;
function _sfMat(){ return _sfMatCache || (_sfMatCache = new THREE.MeshLambertMaterial({vertexColors:true, side:THREE.DoubleSide})); }
function _sfCarrotGeo(item){                                                  // ニンジン: 根（オレンジの円すい）と、細かく切れこんだ葉のかたまり。item=true なら根を丸ごと見せる（アイコン用）
  const G = _sfGeo(), R = _sfRand(item ? 5 : 11), top = item ? .02 : .05, len = item ? .34 : .17;
  G.tube([0, top, 0], [0, top - len*.4, 0], .036, .034, 8, 0xee7d1c, 0xe27118); G.tube([0, top - len*.4, 0], [0, top - len, 0], .034, .006, 8, 0xee7d1c, 0xe27118);
  G.tube([0, top + .012, 0], [0, top, 0], .02, .036, 8, 0xb6561a);                         // 根の肩（葉の付け根の、色のこいところ）
  const ns = item ? 5 : 7;
  for(let i=0;i<ns;i++){
    const a = i/ns*6.283 + R()*.5, lean = .3 + R()*.35, L = (item ? .34 : .28) + R()*.1, dx = Math.cos(a)*Math.sin(lean), dz = Math.sin(a)*Math.sin(lean), dy = Math.cos(lean), b = [0, top + .012, 0];
    G.tube(b, [dx*L, b[1] + dy*L, dz*L], .0055, .0025, 4, 0x4f8a2e);
    const tx = -Math.sin(a), tz = Math.cos(a);
    for(let k=1;k<=5;k++){ const f = k/5.4, p = [dx*L*f, b[1] + dy*L*f, dz*L*f], sz = .055*(1 - f*.45);
      for(const sg of [-1, 1]) G.tri(p, [p[0] + tx*sg*sz + dx*sz*.5, p[1] + sz*.35, p[2] + tz*sg*sz + dz*sz*.5], [p[0] + dx*sz*.95, p[1] + dy*sz*.95, p[2] + dz*sz*.95], k%2 ? 0x62a53a : 0x56962f); }
    G.tri([dx*L*.9, b[1] + dy*L*.9, dz*L*.9], [dx*L + tx*.02, b[1] + dy*L + .05, dz*L + tz*.02], [dx*L - tx*.02, b[1] + dy*L + .05, dz*L - tz*.02], 0x6cb040);
  }
  return G.geo();
}
function _sfCornGeo(){                                                         // トウモロコシの株: 太い茎・互い違いに垂れる長い葉・てっぺんの雄花（高さ 約2m）
  const G = _sfGeo(), R = _sfRand(23);
  G.tube([0, 0, 0], [0, 1.2, 0], .032, .022, 6, 0x72a03d, 0x669636); G.tube([0, 1.2, 0], [0, 2.0, 0], .022, .01, 6, 0x72a03d, 0x669636);
  for(let i=0;i<9;i++){
    const a = i*2.4 + R()*.3, h0 = .28 + i*.17, L = .95 - i*.045, wd = .085, dx = Math.cos(a), dz = Math.sin(a), tx = -dz, tz = dx; let prev = null;
    for(let s=0;s<=6;s++){ const f = s/6, out = L*f*.92, up = h0 + L*(.5*f - .8*f*f), w = wd*Math.sin(Math.PI*Math.min(1, f*.95 + .12)) + .004, c = [dx*out, up, dz*out], l = [c[0] - tx*w, c[1] - (s > 0 ? .01 : 0), c[2] - tz*w], r = [c[0] + tx*w, c[1] - (s > 0 ? .01 : 0), c[2] + tz*w];
      if(prev) G.quad(prev.l, prev.r, r, l, s%2 ? 0x5c9232 : 0x68a03a); prev = {l, r}; }
  }
  for(let i=0;i<6;i++){ const a = i/6*6.283; G.tube([0, 1.98, 0], [Math.cos(a)*.13, 2.16, Math.sin(a)*.13], .007, .002, 3, 0xd9c775); }
  G.tube([0, 1.98, 0], [0, 2.24, 0], .008, .002, 3, 0xd9c775);
  return G.geo();
}
function _sfEarGeo(){                                                          // トウモロコシの実（茎の高さ 約1mから斜め上へ）。皮をかぶっていて、先に黄色い粒がのぞき、茶色いひげが出る
  const G = _sfGeo(), a0 = [.035, 1.0, 0], d = [Math.cos(.62), Math.sin(.62), 0], at = (t)=> [a0[0] + d[0]*t, a0[1] + d[1]*t, a0[2] + d[2]*t];
  G.tube(at(0), at(.2), .046, .048, 8, 0x7aa84a, 0x6f9c40); G.tube(at(.2), at(.3), .04, .026, 8, 0xf0c93a, 0xe6b92c);
  for(const z of [-1, 1]) G.tri(at(.08), at(.26), [at(.14)[0], at(.14)[1] + .01, z*.07], 0x86b455);
  G.tri(at(.3), [at(.33)[0], at(.33)[1] + .03, .02], [at(.33)[0], at(.33)[1] - .03, -.02], 0x9b6a3a);
  return G.geo();
}
function _sfCarrotItem(){ return new THREE.Mesh(_sfCarrotGeo(true), _sfMat()); }
function _sfCornItem(){                                                        // 手に持つ実: 粒がびっしり並ぶ芯と、根もとの皮
  const G = _sfGeo(), n = 12;
  for(let k=0;k<n;k++) G.tube([0, k*.03, 0], [0, (k + 1)*.03, 0], k < n - 2 ? .05 : .05 - (k - n + 3)*.012, k < n - 2 ? .05 : .05 - (k - n + 4)*.012, 10, k%2 ? 0xf0c93a : 0xe8bb2c, 0xf6d552);
  G.tube([0, -.03, 0], [0, 0, 0], .022, .04, 8, 0xc9b27a);
  for(let i=0;i<4;i++){ const a = i*1.57 + .3, dx = Math.cos(a), dz = Math.sin(a), tx = -dz, tz = dx; G.tri([dx*.04, 0, dz*.04], [dx*.075 + tx*.05, .2, dz*.075 + tz*.05], [dx*.075 - tx*.05, .2, dz*.075 - tz*.05], i%2 ? 0x7aa84a : 0x6f9c40); }
  const m = new THREE.Mesh(G.geo(), _sfMat()); const w = new THREE.Group(); m.position.y = -.18; w.add(m); return w;
}

// ---------- 畑 ----------
const _fields = []; let _sfGrow = [], _sfVisT = 0, _sfFl = 0;
const _sfQ = new THREE.Quaternion(), _sfM = new THREE.Matrix4(), _sfV = new THREE.Vector3(), _sfS = new THREE.Vector3(), _sfY = new THREE.Vector3(0, 1, 0);
function _sfSet(im, i, p, s){ _sfS.setScalar(Math.max(.0001, s)); _sfQ.setFromAxisAngle(_sfY, p.yaw); _sfV.set(p.x, p.y, p.z); im.setMatrixAt(i, _sfM.compose(_sfV, _sfQ, _sfS)); im.instanceMatrix.needsUpdate = true; }
function _sfDistSeg(px, pz, s){ const dx = s.bx - s.ax, dz = s.bz - s.az, l2 = dx*dx + dz*dz || 1; let t = ((px - s.ax)*dx + (pz - s.az)*dz)/l2; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - (s.ax + dx*t), pz - (s.az + dz*t)); }
function _sfFieldOk(v, cx, cz, yaw, W, D, others){
  const c = Math.cos(yaw), s = Math.sin(yaw); let mn = 1e9, mx = -1e9;
  for(let i=0;i<=4;i++) for(let k=0;k<=3;k++){
    const lx = (i/4 - .5)*W, lz = (k/3 - .5)*D, x = cx + lx*c + lz*s, z = cz - lx*s + lz*c, y = heightAt(x, z);
    if(y < WATER + .9 || houseDist(x, z) < 9.5) return false; for(const hh of v.houses) if(hh.type === 'kawara' && Math.hypot(x - hh.x, z - hh.z) < 17.5) return false; mn = Math.min(mn, y); mx = Math.max(mx, y);
    for(const p of (v.paths || [])) if(_sfDistSeg(x, z, p) < 2.6) return false;
    for(const w of _wells) if(Math.hypot(x - w.x, z - w.z) < 4.5) return false;
    for(const q of camps) if(Math.hypot(x - q.x, z - q.z) < 4.5) return false;
  }
  if(mx - mn > 1.2) return false;
  for(const o of others) if(Math.hypot(cx - o.x, cz - o.z) < (W + o.W)*.55) return false;
  for(const tr of trees){ const dx = tr.x - cx, dz = tr.z - cz; if(Math.abs(dx) > 7 || Math.abs(dz) > 7) continue; const lx = dx*c - dz*s, lz = dx*s + dz*c; if(Math.abs(lx) < W/2 + tr.r + .4 && Math.abs(lz) < D/2 + tr.r + .4) return false; }
  return true;
}
function _sfMakeField(v, x, z, yaw, kind, W, D, R){
  const carrot = kind === 'carrot', rs = carrot ? .72 : 1.05, sp = carrot ? .42 : .72, c = Math.cos(yaw), s = Math.sin(yaw), grp = new THREE.Group();
  const toW = (lx, lz)=> [x + lx*c + lz*s, z - lx*s + lz*c];
  // 土: 畝（うね）のある、耕された地面。地形に沿わせる
  const nx = Math.round(W/.5), nz = Math.round(D/.22), pg = new THREE.PlaneGeometry(W, D, nx, nz).rotateX(-Math.PI/2), P = pg.attributes.position, cols = [], k0 = -D/2 + rs*.5;
  for(let i=0;i<P.count;i++){
    const lx = P.getX(i), lz = P.getZ(i), ph = .5 + .5*Math.cos(6.2832*(lz - k0)/rs), w = toW(lx, lz), edge = Math.min(1, Math.min(W/2 - Math.abs(lx), D/2 - Math.abs(lz))/.5);
    P.setXYZ(i, w[0], heightAt(w[0], w[1]) + .02 + .075*ph*Math.max(.2, edge), w[1]); const k = .6 + .4*ph; cols.push(.36*k, .24*k, .15*k);
  }
  pg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); pg.computeVertexNormals();
  const soil = new THREE.Mesh(pg, new THREE.MeshLambertMaterial({vertexColors:true})); soil.receiveShadow = false; grp.add(soil);
  // 作物（畝の頂上に、等間隔）
  const plants = [], rows = Math.floor(D/rs);
  for(let r=0;r<rows;r++){ const lz = -D/2 + rs*(r + .5); for(let lx = -W/2 + sp*.6; lx < W/2 - sp*.3; lx += sp){ const jx = lx + (R() - .5)*.1, jz = lz + (R() - .5)*.08, w = toW(jx, jz); plants.push({x:w[0], z:w[1], y:heightAt(w[0], w[1]) + .1, yaw:R()*6.283, sc:.9 + R()*.2, ripe:true, rt:0, gr:1}); } }
  const mat = _sfMat(), n = plants.length;
  const im = new THREE.InstancedMesh(carrot ? _sfCarrotGeo(false) : _sfCornGeo(), mat, n); im.frustumCulled = false; grp.add(im);
  let im2 = null; if(!carrot){ im2 = new THREE.InstancedMesh(_sfEarGeo(), mat, n); im2.frustumCulled = false; grp.add(im2); }
  plants.forEach((p, i)=>{ _sfSet(im, i, p, p.sc); if(im2) _sfSet(im2, i, p, p.sc); });
  scene.add(grp);
  const f = {x, z, kind, grp, im, im2, plants, rad:Math.hypot(W, D)/2, v}; _fields.push(f); return f;
}
function _sfPlaceFields(v){
  let h = 7; const sid = String(v.id); for(let k=0;k<sid.length;k++) h = (Math.imul(h, 31) + sid.charCodeAt(k)) >>> 0; const R = _sfRand(h ^ 0x5bd1e995);
  const want = Math.max(1, Math.min(4, Math.round(v.houses.length/7))), others = []; let kindA = R() < .5;
  for(let tr=0; tr<900 && others.length<want; tr++){
    const a = R()*6.283, d = R()*(v.r - 14)*.85, x = v.x + Math.cos(a)*d, z = v.z + Math.sin(a)*d, yaw = R()*6.283, W = 7.2, D = 5.2;
    if(!_sfFieldOk(v, x, z, yaw, W, D, others)) continue;
    others.push({x, z, W}); _sfMakeField(v, x, z, yaw, kindA ? 'carrot' : 'corn', W, D, R); kindA = !kindA;
  }
}
function _sfNearCrop(){
  if(!playing || bagOpen || pstat.dead) return null;
  let best = null, bd = 2.2;
  for(const f of _fields){ if(!f.grp.visible || Math.hypot(player.pos.x - f.x, player.pos.z - f.z) > f.rad + 3) continue;
    for(let i=0;i<f.plants.length;i++){ const p = f.plants[i]; if(!p.ripe) continue; const d = Math.hypot(player.pos.x - p.x, player.pos.z - p.z); if(d < bd){ bd = d; best = {f, p, i}; } } }
  return best;
}
function tryHarvest(){
  const c = _sfNearCrop(); if(!c) return false;
  const {f, p, i} = c, carrot = f.kind === 'carrot';
  p.ripe = false; p.rt = 200 + Math.random()*120; p.gr = 0; _sfGrow.push({f, p, i});
  if(carrot) _sfSet(f.im, i, p, 0); else _sfSet(f.im2, i, p, 0);
  if(carrot) inv.carrot++; else inv.corn++;
  renderGear(); if(bagOpen) renderBag();
  const pt = new THREE.Vector3(p.x, p.y + .5, p.z); Snd.sfx('pick'); popText(pt, carrot ? 'ニンジン +1' : 'トウモロコシ +1', carrot ? '#ffb36a' : '#ffe27a'); burst(pt, carrot ? 0xd9843a : 0xe6c24a, 6, 1.6);
  return true;
}

// ---------- 鍛冶場 ----------
const _sfFM = {};
function _sfLam(c){ return _sfFM[c] || (_sfFM[c] = new THREE.MeshLambertMaterial({color:c})); }
let _sfCoal = null;
function _sfSign(){
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = '#7a5530'; c.fillRect(0, 0, 128, 256); c.strokeStyle = '#4a3018'; c.lineWidth = 8; c.strokeRect(4, 4, 120, 248);
  c.fillStyle = '#f1e4c3'; c.font = 'bold 84px "Yu Mincho","MS Mincho",serif'; c.textAlign = 'center'; c.fillText('鍛', 64, 98); c.fillText('冶', 64, 204);
  const t = new THREE.CanvasTexture(cv); return new THREE.Mesh(new THREE.PlaneGeometry(.38, .76), new THREE.MeshLambertMaterial({map:t, side:THREE.DoubleSide}));
}
function _sfForge(v, h){
  const D = HOUSE_DIM[h.type], S = h.s, c = Math.cos(h.yaw), s = Math.sin(h.yaw), lx0 = D.hx*.5 + .6, lz0 = D.hz + 2.5;
  const ox = h.x + (lx0*c + lz0*s)*S, oz = h.z + (-lx0*s + lz0*c)*S, oy = heightAt(ox, oz), g = new THREE.Group(); g.position.set(ox, oy, oz); g.rotation.y = h.yaw;
  const wood = _sfLam(0x7b5a3a), dark = _sfLam(0x2f3036), stone = _sfLam(0x77736c), box = (w, hh, d, mat, x, y, z)=>{ const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), mat); m.position.set(x, y, z); g.add(m); return m; };
  for(const [px, pz] of [[-1.7, -1.3], [1.7, -1.3], [-1.7, 1.3], [1.7, 1.3]]){ const m = new THREE.Mesh(new THREE.CylinderGeometry(.07, .08, 3.0, 8), wood); m.position.set(px, .9, pz); g.add(m); }       // 柱（斜面でも浮かないよう、地面の下まで）
  const roof = box(4.1, .12, 3.5, new THREE.MeshLambertMaterial({color:0x8a7240, emissive:0x3a2e16}), 0, 2.45, 0); roof.rotation.x = .14; box(4.1, .08, .12, wood, 0, 2.28, 1.55); box(3.5, 1.7, .08, _sfLam(0x5e4630), 0, .85, -1.35);      // 屋根（わらぶき）・裏の板壁
  box(1.15, .85, .85, stone, -.8, .42, -.85);                                                          // かまど（石積み）
  box(.55, 1.9, .5, stone, -.8, 1.35, -1.12);                                                          // 煙突
  if(!_sfCoal) _sfCoal = new THREE.MeshBasicMaterial({color:0xff7a22});
  const coal = new THREE.Mesh(new THREE.PlaneGeometry(.8, .5).rotateX(-Math.PI/2), _sfCoal); coal.position.set(-.8, .87, -.78); g.add(coal);      // 燃える炭
  box(.6, .22, .4, wood, -1.55, .55, -.5); box(.5, .12, .3, _sfLam(0x6a4a30), -1.55, .72, -.5); { const nz = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .45, 6).rotateZ(Math.PI/2), dark); nz.position.set(-1.28, .58, -.65); g.add(nz); }      // 鞴（ふいご）
  { const st = new THREE.Mesh(new THREE.CylinderGeometry(.3, .33, .5, 12), wood); st.position.set(.75, .25, .05); g.add(st);                                                  // 切り株の台に金床
    box(.34, .12, .22, dark, .75, .56, .05); box(.2, .14, .15, dark, .75, .69, .05); box(.64, .09, .22, dark, .75, .8, .05);
    const horn = new THREE.Mesh(new THREE.ConeGeometry(.07, .3, 8).rotateZ(-Math.PI/2), dark); horn.position.set(1.2, .8, .05); g.add(horn); }
  { const tb = new THREE.Mesh(new THREE.CylinderGeometry(.3, .27, .46, 14), wood); tb.position.set(1.3, .23, -.7); g.add(tb); const wt = new THREE.Mesh(new THREE.CircleGeometry(.26, 14).rotateX(-Math.PI/2), _sfLam(0x2f4f6a)); wt.position.set(1.3, .42, -.7); g.add(wt); }      // 水桶
  for(let k=0;k<2;k++){ const bl = box(.04, 1.05, .012, _sfLam(0xb9c2cb), .9 + k*.16, .6, -1.28); bl.rotation.z = .14 - k*.07; }          // 壁に立てかけた刀身
  for(let k=0;k<3;k++) box(.22, .1, .16, _sfLam(0x1c1c1e), -.1 + k*.2, .06 + (k%2)*.1, -1.0);                                      // 炭
  const sg = _sfSign(); sg.position.set(-1.25, 1.85, 1.5); g.add(sg); for(const dx of [-.12, .12]) box(.012, .5, .012, dark, -1.25 + dx, 2.25, 1.5);
  scene.add(g);
  const wp = (gx, gz)=> ({x:ox + gx*c + gz*s, z:oz - gx*s + gz*c});
  const st = wp(.1, 1.0), an = wp(.75, .05); _wells.push({x:an.x, z:an.z}); const fu = wp(-.8, -.85); _wells.push({x:fu.x, z:fu.z});
  return {sx:st.x, sz:st.z, ax:an.x, az:an.z, g};
}
function _villageExtras(v){
  const R = _vlRoles(v); v._fg = {};
  for(const i of R.sm){ try{ v._fg[i] = _sfForge(v, v.houses[i % v.houses.length]); }catch(e){ console.warn('forge', e); } }
  _sfPlaceFields(v);
}
function updateVillageExtras(dt){
  _sfFl += dt; if(_sfCoal) _sfCoal.color.setRGB(1, .38 + .18*Math.sin(_sfFl*9) + .08*Math.sin(_sfFl*23), .08 + .06*Math.sin(_sfFl*13));
  for(let k=_sfGrow.length-1;k>=0;k--){ const q = _sfGrow[k], p = q.p; p.rt -= dt;
    if(p.rt <= 0){ p.gr = Math.min(1, p.gr + dt/40); const sc = p.sc*(.15 + .85*p.gr); if(q.f.kind === 'carrot') _sfSet(q.f.im, q.i, p, sc); else _sfSet(q.f.im2, q.i, p, sc); if(p.gr >= 1){ p.ripe = true; _sfGrow.splice(k, 1); } } }
  _sfVisT -= dt; if(_sfVisT <= 0){ _sfVisT = 1.2; for(const f of _fields) f.grp.visible = Math.hypot(player.pos.x - f.x, player.pos.z - f.z) < 190; }
}

// ---------- 話しかける（鍛冶屋・村長） ----------
let talkOpen = false, _sfEl = null;
const _SF_CHIEF = [
  '「よう来なすった。ここは平和な村じゃが、夜になると鬼が出る。家の中におるのが一番じゃ」',
  '「畑のニンジンもトウモロコシも、好きに食べてかまわんよ。体力がつくぞ」',
  '「鍛冶屋の刀は、そりゃあ見事なもんじゃ。金貨があるなら、一度見てくるとええ」',
  '「鬼は大きな金棒を振り回す。まともに受けたら、ひとたまりもないぞ」',
  '「村の焚き火は、魔除けになっておる。火のそばなら、モンスターも寄りつかん」',
  '「わしはこの村の長を、もう四十年も務めておる。腰は曲がったが、目はまだ確かじゃ」',
  '「鬼の背丈は大人の倍ほどもある。じゃが、図体が大きいぶん、横なぎの前にはふところがあくそうじゃ」',
  '「旅の人かい。この辺りは草原が広い。迷ったら、焚き火の明かりを目印にするとええ」',
  '「井戸の水は冷たくてうまい。……落ちんように気をつけなされよ」',
  '「夜、外に出ておる村人がおったら、声をかけてやっておくれ。たまに家に入りそびれる者がおるでな」',
  '「森の奥には、骸骨や蜘蛛が棲んでおる。刀や剣がなければ、近づかんことじゃ」',
  '「イノシシの肉は干しておくと日持ちする。旅には干し肉が一番じゃ」',
  '「リンゴの木は、ごくまれにしか生えておらん。見つけたら、運がええぞ」',
  '「川や海の水には、不思議な粒がただよっておる。触れると力になるそうじゃ」',
  '「馬を見つけたら、乗ってみるとええ。広い草原も、あっという間じゃ」',
  '「昔は、この村にも鬼など出んかった。いつからじゃろうなあ……夜が長くなったのは」',
  '「腹が減っては戦はできん。ニンジンを一本かじっていきなされ」',
  '「鍛冶屋は無口じゃが、腕はたしかじゃ。刀が欲しければ、金貨を百枚持っていくがええ」',
  '「遺跡の宝箱には、昔の剣が眠っておるという。拾ったら、大切に使うんじゃぞ」',
  '「若いもんはええのう。わしも昔は、猪を素手で追い払ったもんじゃ……と言いたいところじゃが、嘘じゃ」',
  '「村人たちを、どうか守ってやっておくれ。鬼を追い払ってくれたら、この村は恩を忘れんぞ」',
  '「夜明けは、ええもんじゃ。鬼どもも、朝日には勝てんでな」',
  '「焚き火の薪が足らんときは、森で木の棒を拾うとええ。五本で一つ置けるそうじゃ」',
  '「畑の作物は、とってもしばらくすればまた実る。遠慮せんでええ」'];
let _sfLast = -1;
function _sfNearTalk(){
  if(!playing || bagOpen || pstat.dead) return null; let best = null, bd = 3.2;
  for(const o of villagers){ if(!o.role || o.dead || o.gone || o.mode !== 'day') continue; const d = Math.hypot(o.x - player.pos.x, o.z - player.pos.z); if(d < bd){ bd = d; best = o; } }
  return best;
}
function vilHint(){
  if(talkOpen) return '';
  const o = _sfNearTalk(); if(o) return `F キーで話す（${o.role === 'smith' ? '鍛冶屋' : '村長'}）`;
  const c = _sfNearCrop(); if(c) return `F キーで収穫（${c.f.kind === 'carrot' ? 'ニンジン' : 'トウモロコシ'}）`;
  return '';
}
function closeTalk(){ talkOpen = false; bagOpen = false; if(_sfEl) _sfEl.style.display = 'none'; }
function _sfShow(o, text){
  if(!_sfEl){ _sfEl = document.createElement('div'); _sfEl.style.cssText = 'position:fixed;left:50%;bottom:7%;transform:translateX(-50%);width:min(660px,92vw);background:rgba(26,19,10,.94);border:2px solid #b8893a;border-radius:12px;color:#f4e8d0;font:16px/1.7 sans-serif;padding:16px 22px;z-index:45'; document.body.appendChild(_sfEl); }
  const smith = o.role === 'smith', btn = 'margin:10px 10px 0 0;padding:8px 16px;font:15px sans-serif;border-radius:8px;border:1px solid #b8893a;background:#4a3418;color:#fff3d6;cursor:pointer';
  let html = `<div style="color:#ffd27a;font-weight:700;margin-bottom:2px">${smith ? '鍛冶屋' : '村長'}</div><div>${text}</div>`;
  if(smith){ const have = inv.katana, can = inv.gold >= 100; html += `<div style="margin-top:8px;opacity:.85">所持金貨 <b style="color:#ffd24a">${inv.gold}</b> 枚</div><button id="sfBuy" style="${btn}" ${(have || !can) ? 'disabled' : ''}>${have ? '刀（購入ずみ）' : '刀を買う（金貨100枚）'}</button>`; }
  html += `<button id="sfClose" style="${btn}">${smith ? 'やめる' : '閉じる'}</button>`;
  _sfEl.innerHTML = html; _sfEl.style.display = 'block';
  const b = document.getElementById('sfBuy'); if(b) b.onclick = ()=>{
    if(inv.katana || inv.gold < 100) return;
    inv.gold -= 100; inv.katana = true; if(!inv.equipped && !inv.bowEq){ inv.kind = 'katana'; inv.equipped = true; } renderGear(); Snd.sfx('coin');
    toast('刀を手に入れた！ B キーのバッグで装備できる'); _sfShow(o, '「いい刀だ。大事に使ってくれ。切れ味と振りの速さは、剣とは違うぞ」');
  };
  document.getElementById('sfClose').onclick = closeTalk;
}
function _sfChief(){ let k; do{ k = Math.floor(Math.random()*_SF_CHIEF.length); }while(k === _sfLast); _sfLast = k; return _SF_CHIEF[k]; }
function tryTalk(){
  const o = _sfNearTalk(); if(!o) return false;
  talkOpen = true; bagOpen = true; for(const k in keys) keys[k] = false;
  const dx = o.x - player.pos.x, dz = o.z - player.pos.z; o.yaw = Math.atan2(-dx, -dz);
  _sfShow(o, o.role === 'smith' ? (inv.katana ? '「よう来たな。刀の調子はどうだ」' : '「いらっしゃい。ここは鍛冶場だ。刀が欲しいなら、金貨100枚で打ってやろう」') : _sfChief());
  return true;
}
function toggleMelee(kind){
  if(inv.equipped && inv.kind === kind) inv.equipped = false;
  else { inv.kind = kind; inv.equipped = true; inv.bowEq = false; bowCancel(); pstat.spCd = Math.min(pstat.spCd, WEAPONS[kind].sp.cd); }
  renderGear(); if(bagOpen) renderBag();
}
