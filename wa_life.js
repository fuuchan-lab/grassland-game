// ===== プレイヤーの和装: 振袖（女性）と黒紋付の羽織袴（男性）（patch187 が差し込む）=====
// 見た目は実物を調べて合わせた:
//  振袖（大振袖）: 足首近くまで垂れる長い袂。肩から裾・袖まで柄がつながる絵羽模様。白い半衿、右前（向かって右の衿が上）。帯揚げ・帯締め、背はふくら雀の帯結び。白足袋と草履
//  黒紋付羽織袴（男性の第一礼装）: 黒の長着と羽織、五つ紋（背中の中心・両胸・両袖の後ろ）、白い羽織紐、縞の仙台平の袴、白足袋、白い鼻緒の雪駄
const WA_DEFAULT = {furiColor:'#c3203c', obiColor:'#d6a436'};
const isWa = o=> o === 'furisode' || o === 'hakama';
const _waTex = {};
function _waCanvas(key, w, h, draw){
  if(_waTex[key]) return _waTex[key];
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return _waTex[key] = t;
}
function _waRand(a){ return ()=>{ a = (a*16807) % 2147483647; return a/2147483647; }; }
function _waFlower(c, x, y, r, sx, petal, core, kind){
  c.save(); c.translate(x, y); c.scale(sx, 1);
  if(kind === 0){                                                    // 桜: 先の割れた5枚の花びら
    c.fillStyle = petal; for(let i=0;i<5;i++){ c.rotate(Math.PI*2/5); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-r*.75, -r*.45, -r*.55, -r, -r*.14, -r); c.lineTo(0, -r*.84); c.lineTo(r*.14, -r); c.bezierCurveTo(r*.55, -r, r*.75, -r*.45, 0, 0); c.fill(); }
  } else {                                                           // 菊・牡丹: 重なる花びら
    for(let k=0;k<3;k++){ const n = 14 - k*3, rr = r*(1 - k*.27); c.fillStyle = k === 1 ? core : petal; for(let i=0;i<n;i++){ const a = i/n*6.283 + k*.3; c.beginPath(); c.ellipse(Math.cos(a)*rr*.55, Math.sin(a)*rr*.55, rr*.46, rr*.2, a, 0, 6.283); c.fill(); } }
  }
  c.strokeStyle = '#e8c260'; c.lineWidth = Math.max(1, r*.05); for(let i=0;i<7;i++){ const a = i/7*6.283; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a)*r*.34, Math.sin(a)*r*.34); c.stroke(); }
  c.fillStyle = '#f3d36a'; c.beginPath(); c.arc(0, 0, r*.13, 0, 6.283); c.fill(); c.restore();
}
function _waPattern(c, w, h, base, sx, spots, R){                    // 地色・金の霞・流水・花
  const g = c.createLinearGradient(0, 0, 0, h), dk = '#' + new THREE.Color(base).multiplyScalar(.58).getHexString(); g.addColorStop(0, base); g.addColorStop(.55, base); g.addColorStop(1, dk); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const wrap = f=>{ for(const ox of [-w, 0, w]){ c.save(); c.translate(ox, 0); f(); c.restore(); } };
  for(const [y, n] of [[h*.16, 3], [h*.5, 2], [h*.7, 4], [h*.88, 3]]) for(let i=0;i<n;i++){ const x = R()*w, len = w*(.12 + R()*.2); wrap(()=>{ c.fillStyle = 'rgba(232,194,96,.5)'; for(let k=0;k<3;k++){ c.beginPath(); c.ellipse(x + k*len*.28, y + k*13 - 10, len*.5, 9, 0, 0, 6.283); c.fill(); } }); }
  c.strokeStyle = 'rgba(255,240,215,.75)'; c.lineWidth = 2.4;
  for(let i=0;i<7;i++){ const x = R()*w, y = h*(.58 + R()*.4); wrap(()=>{ for(let k=0;k<4;k++){ c.beginPath(); c.moveTo(x, y + k*8); c.bezierCurveTo(x + 50, y - 26 + k*8, x + 100, y + 30 + k*8, x + 170, y - 4 + k*8); c.stroke(); } }); }
  const cols = [['#fdf3ee','#f2a7b8'], ['#f7b9c8','#e0607f'], ['#f6dc86','#d79a2c'], ['#ffffff','#e8c260'], ['#b9d6ee','#5c86bd']];
  for(const [y0, y1, n, r0, r1] of spots) for(let i=0;i<n;i++){ const x = (i + R()*.8)/n*w, y = h*(y0 + R()*(y1 - y0)), r = r0 + R()*(r1 - r0), col = cols[Math.floor(R()*cols.length)];
    wrap(()=>{ c.fillStyle = '#3f7a4a'; for(let k=0;k<3;k++){ const a = R()*6.283; c.beginPath(); c.ellipse(x + Math.cos(a)*r*sx, y + Math.sin(a)*r, r*.55*sx, r*.24, a, 0, 6.283); c.fill(); } _waFlower(c, x, y, r, sx, col[0], col[1], i % 3 === 2 ? 1 : 0); }); }
}
const WA_H = 1.55;                                                   // 胴と裾の絵は、足もと(0)から 1.55m まで
function _waBodyTex(color, neck, obiTop){
  return _waCanvas('b' + color + neck + obiTop, 1024, 1024, (c, w, h)=>{
    const R = _waRand(11);
    _waPattern(c, w, h, color, 1.6, [[.08,.2,9,20,34], [.2,.28,5,12,20], [.52,.66,5,12,22], [.68,.8,8,18,32], [.8,.96,11,22,46]], R);
  });
}
function _waSleeveTex(color){ return _waCanvas('s' + color, 512, 1024, (c, w, h)=>{ const R = _waRand(29); _waPattern(c, w, h, color, 1.15, [[.04,.18,3,22,38], [.34,.5,3,18,30], [.6,.76,4,26,46], [.8,.94,5,24,40]], R); }); }
function _waObiTex(color){
  return _waCanvas('o' + color, 512, 128, (c, w, h)=>{
    c.fillStyle = color; c.fillRect(0, 0, w, h);
    const dk = '#' + new THREE.Color(color).multiplyScalar(.6).getHexString();
    c.strokeStyle = dk; c.lineWidth = 2; for(let j=0;j<6;j++) for(let i=-1;i<17;i++){ const x = i*32 + (j % 2)*16, y = 18 + j*22; for(const r of [16, 10, 5]){ c.beginPath(); c.arc(x, y, r, Math.PI, Math.PI*2); c.stroke(); } }      // 青海波
    for(let i=0;i<8;i++) _waFlower(c, i*64 + 32, 64 + (i % 2 ? 26 : -26), 17, 1.2, '#fff6e6', '#f2a7b8', 0);
    c.fillStyle = '#f6e3a1'; c.fillRect(0, 2, w, 5); c.fillRect(0, h - 7, w, 5);
  });
}
function _waStripeTex(){                                              // 仙台平: 黒と灰の縦縞
  return _waCanvas('hk', 512, 256, (c, w, h)=>{ c.fillStyle = '#3a3a40'; c.fillRect(0, 0, w, h); for(let x=0;x<w;x+=16){ c.fillStyle = '#17171b'; c.fillRect(x, 0, 6, h); c.fillStyle = '#8b8b92'; c.fillRect(x + 9, 0, 1.6, h); c.fillStyle = '#b9b6ad'; c.fillRect(x + 13, 0, 1, h); }
    for(let i=0;i<14;i++){ const x = i/14*w; const g = c.createLinearGradient(x, 0, x + w/14, 0); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(.25, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(255,255,255,.06)'); c.fillStyle = g; c.fillRect(x, 0, w/14, h); } });
}
function _waKamonTex(){                                               // 紋: 丸に三つ星（このゲーム用の図柄）
  return _waCanvas('km', 64, 64, c=>{ c.strokeStyle = '#f4f2ea'; c.fillStyle = '#f4f2ea'; c.lineWidth = 5; c.beginPath(); c.arc(32, 32, 27, 0, 6.283); c.stroke(); for(let i=0;i<3;i++){ const a = i*2.094 - 1.571; c.beginPath(); c.arc(32 + Math.cos(a)*11, 32 + Math.sin(a)*11, 8, 0, 6.283); c.fill(); } });
}
const _waMat = (o)=> new THREE.MeshLambertMaterial(Object.assign({side:THREE.DoubleSide}, o));
const _waCloth = (tex, extra)=> _waMat(Object.assign({map:tex, emissive:0xffffff, emissiveMap:tex, emissiveIntensity:.24}, extra));

// 胴と腕: ブレザーの型紙を写して少しふくらませ、体を一周する座標で絵を貼る
function _waTorso(rig, mat, puff, openHalf){
  const p = rig.pieces.blazer, g = p.mesh.geometry, P = g.attributes.position, N = g.attributes.normal, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, idx = g.index.array;
  const pos = [], nor = [], uv = [], si = [], sw = [];
  for(const gr of g.groups){
    if(p.mesh.material[gr.materialIndex] === p.mats.TARTAN) continue;
    for(let k=gr.start;k<gr.start+gr.count;k+=3){
      const tri = [idx[k], idx[k+1], idx[k+2]], us = tri.map(i=> .5 + Math.atan2(P.getX(i), P.getZ(i) + .02)/(Math.PI*2));
      if(openHalf){ let x = 0, z = 0, y = 0; for(const i of tri){ x += P.getX(i)/3; y += P.getY(i)/3; z += P.getZ(i)/3; } if(z > 0 && Math.abs(x) < openHalf(y)) continue; }
      if(Math.max(...us) - Math.min(...us) > .5) for(let j=0;j<3;j++) if(us[j] < .5) us[j] += 1;
      tri.forEach((i, j)=>{ pos.push(P.getX(i) + N.getX(i)*puff, P.getY(i) + N.getY(i)*puff, P.getZ(i) + N.getZ(i)*puff); nor.push(N.getX(i), N.getY(i), N.getZ(i)); uv.push(us[j], P.getY(i)/WA_H);
        si.push(SI.getX(i), SI.getY(i), SI.getZ(i), SI.getW(i)); sw.push(SW.getX(i), SW.getY(i), SW.getZ(i), SW.getW(i)); });
    }
  }
  return _waSkin(rig, pos, nor, uv, si, sw, null, mat);
}
function _waSkin(rig, pos, nor, uv, si, sw, idx, mat){
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); if(idx) g.setIndex(idx);
  if(nor) g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); else g.computeVertexNormals();
  mat.skinning = true; const m = new THREE.SkinnedMesh(g, mat), src = rig.pieces.blazer.mesh; m.frustumCulled = false; rig.root.add(m); m.bind(src.skeleton, src.bindMatrix); return m;
}
// 裾・袴・羽織のすそ: 腰から下の筒。脚の骨に合わせて動く。rings = [y, 横半径, 前後半径, ひだ]
function _waSkirt(rig, rings, mat, o){
  const sk = rig.pieces.blazer.mesh.skeleton.bones, B = n=> Math.max(0, sk.indexOf(rig.by[n])), ty = _waY(rig, 'thighL'), ky = _waY(rig, 'shinL'), ss = (a, b, v)=>{ const t = Math.max(0, Math.min(1, (v - a)/(b - a))); return t*t*(3 - 2*t); };
  const NA = 56, fine = [], pos = [], uv = [], si = [], sw = [], idx = [], gap = (o && o.gap) || 0;
  for(let j=0;j<rings.length-1;j++) for(let k=0;k<6;k++){ const u = k/6; fine.push(rings[j].map((v, i)=> v + (rings[j+1][i] - v)*u)); }
  fine.push(rings[rings.length-1]);
  fine.forEach(([y, a, bb, fold, bf, cz], j)=>{
    for(let i=0;i<=NA;i++){
      const f = gap + i/NA*(Math.PI*2 - gap*2), x = Math.sin(f), z = Math.cos(f), k = 1 + (fold || 0)*Math.sin(f*16), px = x*a*k, b = z > 0 && bf ? bf : bb;
      pos.push(px, y, z*b*k + (cz === undefined ? -.01 : cz)); uv.push(((o && o.rep) || 1)*(f + Math.PI)/(Math.PI*2), (o && o.vTop) ? j/(fine.length - 1) : y/WA_H);
      const leg = ss(ty + .02, ty - .2, y)*(o && o.follow !== undefined ? o.follow : 1), low = ss(ky + .1, ky - .1, y), s = ss(-.07, .07, px);
      if(low > 0){ si.push(B('thighL'), B('thighR'), B('shinL'), B('shinR')); sw.push((1 - low)*s, (1 - low)*(1 - s), low*s, low*(1 - s)); }
      else { si.push(B('hips'), B('thighL'), B('thighR'), 0); sw.push(1 - leg, leg*s, leg*(1 - s), 0); }
    }
  });
  for(let j=0;j<fine.length-1;j++) for(let i=0;i<NA;i++){ const q = j*(NA+1) + i; idx.push(q, q+NA+1, q+1, q+1, q+NA+1, q+NA+2); }
  return _waSkin(rig, pos, null, uv, si, sw, idx, mat);
}
function _waY(rig, n){ let y = 0; for(let d = rig.D.bones.find(q=> q.n === n); d; d = d.p ? rig.D.bones.find(q=> q.n === d.p) : null) y += d.o[1]; return y; }
// 高さ y で型紙を輪切りにし、そこへ巻いた布の形（外周の包み）を返す。腕はのぞく
let _waArms = new Set();                                             // 腕の骨の番号
function _waIsArm(m, i){ const SI = m.geometry.attributes.skinIndex, W = m.geometry.attributes.skinWeight; if(!SI) return false; let w = 0;
  for(const c of ['getX','getY','getZ','getW']) if(_waArms.has(SI[c](i))) w += W[c](i); return w > .35; }
function _waRing(meshes, y, pad){
  const pts = [];
  for(const m of meshes){ const P = m.geometry.attributes.position, I = m.geometry.index, n = I ? I.count : P.count;
    for(let k=0;k<n;k+=3) for(let e=0;e<3;e++){ const i = I ? I.getX(k+e) : k+e, j = I ? I.getX(k+(e+1)%3) : k+(e+1)%3, a = P.getY(i), b = P.getY(j); if((a - y)*(b - y) > 0 || a === b || _waIsArm(m, i) || _waIsArm(m, j)) continue;
      const u = (y - a)/(b - a), x = P.getX(i) + (P.getX(j) - P.getX(i))*u; if(Math.abs(x) < .17) pts.push([x, P.getZ(i) + (P.getZ(j) - P.getZ(i))*u]); } }
  if(pts.length < 3) return null;
  pts.sort((p, q)=> p[0] - q[0] || p[1] - q[1]);
  const cr = (o, a, b)=> (a[0]-o[0])*(b[1]-o[1]) - (a[1]-o[1])*(b[0]-o[0]), half = l=>{ const h = []; for(const p of l){ while(h.length > 1 && cr(h[h.length-2], h[h.length-1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
  const hull = half(pts).concat(half(pts.slice().reverse()));
  let x0 = 9, x1 = -9, z0 = 9, z1 = -9; for(const [x, z] of hull){ x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const cx = 0, cz = (z0 + z1)/2, ring = [];
  for(let i=0;i<=48;i++){ const f = i/48*Math.PI*2 - Math.PI, dx = Math.sin(f), dz = Math.cos(f); let r = 0;
    for(let k=0;k<hull.length;k++){ const p = hull[k], q = hull[(k+1)%hull.length], ex = q[0]-p[0], ez = q[1]-p[1], d = dx*ez - dz*ex; if(Math.abs(d) < 1e-9) continue;
      const t = ((p[0]-cx)*ez - (p[1]-cz)*ex)/d, u = ((p[0]-cx)*dz - (p[1]-cz)*dx)/d; if(t > 0 && u >= -.001 && u <= 1.001) r = Math.max(r, t); }
    ring.push([cx + dx*(r + pad), cz + dz*(r + pad)]); }
  return {ring, a:Math.max(-x0, x1), zf:z1, zb:z0, cz};
}
function _waBand(meshes, y0, y1, pad, rep, wid){
  const rows = 6, pos = [], uv = [], idx = []; let last = null;
  for(let j=0;j<=rows;j++){ const y = y0 + (y1 - y0)*j/rows, q = _waRing(meshes, y, pad) || last; last = q; const k = wid ? (wid(y) + pad)/q.a : 1; q.ring.forEach(([x, z], i)=>{ pos.push(x*k, y, z); uv.push(i/48*(rep || 1), j/rows); }); }
  for(let j=0;j<rows;j++) for(let i=0;i<48;i++){ const q = j*49 + i; idx.push(q, q+1, q+49, q+1, q+50, q+49); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function _waZ(rig, n){ let z = 0; for(let d = rig.D.bones.find(q=> q.n === n); d; d = d.p ? rig.D.bones.find(q=> q.n === d.p) : null) z += d.o[2]; return z; }
// 衿: 首のうしろから胸の表面に沿って下りる帯。前は向かって右の衿が上
function _waSurf(rig, top){                                           // (x, y) の位置の、体の前と後ろの面
  const tris = [], add = (g, a, b)=>{ const P = g.attributes.position, I = g.index; for(let k=a;k<b;k+=3){ const t = [0,1,2].map(e=>{ const i = I ? I.getX(k+e) : k+e; return [P.getX(i), P.getY(i), P.getZ(i)]; }); if(Math.max(t[0][1], t[1][1], t[2][1]) > .8 && Math.min(Math.abs(t[0][0]), Math.abs(t[1][0]), Math.abs(t[2][0])) < .14) tris.push(t); } };
  add(top.geometry, 0, top.geometry.index ? top.geometry.index.count : top.geometry.attributes.position.count);
  const body = rig.root.children.find(c=> c.isSkinnedMesh); rig.D.mats.forEach((m, i)=>{ if(/Body_.*SKIN|Tops/.test(m.n)){ const g = rig.D.groups[i]; add(body.geometry, g[0], g[0] + g[1]); } });
  return (x, y)=>{ let f = -9, b = 9;
    for(const [A, B, C] of tris){ const d = (B[1]-C[1])*(A[0]-C[0]) + (C[0]-B[0])*(A[1]-C[1]); if(Math.abs(d) < 1e-10) continue; const u = ((B[1]-C[1])*(x-C[0]) + (C[0]-B[0])*(y-C[1]))/d, v = ((C[1]-A[1])*(x-C[0]) + (A[0]-C[0])*(y-C[1]))/d, w = 1 - u - v;
      if(u < -.01 || v < -.01 || w < -.01) continue; const z = u*A[2] + v*B[2] + w*C[2]; f = Math.max(f, z); b = Math.min(b, z); }
    return f < -8 ? null : [f, b]; };
}
function _waEri(surf, path, off, width, lift, s){                     // path: [x, y, 面（-1 後ろ, 0 横, 1 前）, 衣紋の抜き]  s: 衿の外側の向き
  const pts = [], pos = [], idx = [];
  for(let k=0;k<path.length-1;k++) for(let i=0;i<(k === path.length-2 ? 13 : 12);i++){ const u = i/12; pts.push(path[k].map((v, n)=> v + (path[k+1][n] - v)*u)); }
  let last = [.06, -.06];
  pts.forEach((p, i)=>{ const a = pts[Math.max(0, i-1)], b = pts[Math.min(pts.length-1, i+1)]; let dx = b[0]-a[0], dy = b[1]-a[1]; const l = Math.hypot(dx, dy) || 1; let nx = -dy/l, ny = dx/l;
    if(nx*s < 0){ nx = -nx; ny = -ny; }                                   // 幅は首から外向きに取る（交差の先でも同じ側）
    const bw = Math.max(0, Math.min(1, -p[2])); nx *= 1 - bw; ny = ny*(1 - bw) - bw; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;   // うしろは下向きにそろえる
    for(let j=0;j<=3;j++){ const d = off + width*j/3, x = p[0] + nx*d, y = p[1] + ny*d, sy = y - .03*bw, q = surf(x, sy) || surf(x*.7, sy) || surf(x*.7, sy - .02) || last; last = q;
      const t = (p[2] + 1)/2, z = q[1] + (q[0] - q[1])*t; pos.push(x, y, z + (t*2 - 1)*lift - (p[3] || 0)); } });
  for(let i=0;i<pts.length-1;i++) for(let j=0;j<3;j++){ const q = i*4 + j; idx.push(q, q+4, q+1, q+1, q+4, q+5); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function _waNeckline(top, neck){                                      // 型紙の襟ぐりの高さ [首の横, うしろ]
  const P = top.geometry.attributes.position; let side = neck, back = neck;
  for(let i=0;i<P.count;i++){ const x = Math.abs(P.getX(i)), y = P.getY(i); if(y < neck - .05 || x > .07 || _waIsArm(top, i)) continue; if(x > .03) side = Math.max(side, y); else if(P.getZ(i) < 0) back = Math.max(back, y); }
  return [side, back];
}
// 参考: 衿は首の横からまっすぐ斜めに下りて交差する。女性は喉のくぼみで合わせて衣紋を抜き、男性は少し低く合わせて首に沿わせる
function _waCollar(surf, [n], endY, fem, mats, lift, add, nape){
  const cross = n - (fem ? .065 : .115), ex = fem ? .082 : .062;
  const path = s=> fem ? [[0, n - .032, -1, .022], [s*.036, n - .022, -.85, .016], [s*.054, n + .002, 0, 0], [s*.04, n - .02, 1, 0], [0, cross, 1, 0]]
                      : [[0, n - .018, -1, 0], [s*.036, n - .01, -.8, 0], [s*.053, n - .002, 0, 0], [s*.042, n - .038, 1, 0], [0, cross, 1, 0]];
  if(nape) add(_waEri(surf, [[-.066, n + .002, -1, 0], [0, n - .016, -1, 0], [.066, n + .002, -1, 0]], 0, .085, lift - .003, 0), nape);   // えりあしの下をふさぐ布
  for(const s of [-1, 1]){
    const p = path(s).concat(s > 0 ? [[-ex, endY, 1, 0]] : [[.016, cross - (endY < cross ? .022 : 0), 1, 0]]), up = s > 0 ? .007 : 0;   // 右前: 向かって右の衿が上
    let off = -.006;
    for(const [w, m] of mats){ add(_waEri(surf, p, off, w, lift + up + (off + .006)*.04, s), m); off += w; }
  }
}
// 袂: 腕に沿った上の辺から、いつも下へ垂れる布。毎コマ作り直す
function _waSleeve(rig, side, drop, tex, color){
  const N = 10, M = 16, g = new THREE.BufferGeometry(), n = (N+1)*(M+1), pos = new Float32Array(n*2*3), uv = new Float32Array(n*2*2), idx = [];
  for(let l=0;l<2;l++){ const base = l*n; for(let j=0;j<=M;j++) for(let i=0;i<=N;i++){ const k = (base + j*(N+1) + i)*2; uv[k] = i/N*.9 + l*.5; uv[k+1] = 1 - j/M; }
    for(let j=0;j<M;j++) for(let i=0;i<N;i++){ const q = base + j*(N+1) + i; idx.push(q, q+N+1, q+1, q+1, q+N+1, q+N+2); } }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  const mat = tex ? _waCloth(tex) : _waMat({color, emissive:0x0b0b0d}), m = new THREE.Mesh(g, mat); m.frustumCulled = false; rig.root.add(m);
  return {m, side, drop, N, M, sw:null, kamon:null};
}
const _waV = [0,1,2,3,4,5].map(()=> new THREE.Vector3()), _waQ = new THREE.Quaternion();
// 袖の揺れ: 手首の動きの変化を受ける重り2つ（中ほどと下端）。下ほど大きく、おくれて揺れる
function _waSwing(rig, s, H, dt){
  if(!s.sw) s.sw = {p:null, v:new THREE.Vector3(), a:new THREE.Vector3(), o:new THREE.Vector3(), ov:new THREE.Vector3(), q:new THREE.Vector3(), qv:new THREE.Vector3(), t:Math.random()*9};
  const w = s.sw, W = rig.root.localToWorld(_waV[5].copy(H)); w.t += dt;
  if(!w.p || w.p.distanceTo(W) > 2){ w.p = W.clone(); w.v.set(0, 0, 0); w.o.set(0, 0, 0); w.q.set(0, 0, 0); w.ov.set(0, 0, 0); w.qv.set(0, 0, 0); return w; }     // 瞬間移動は揺らさない
  const v = W.clone().sub(w.p).divideScalar(Math.max(dt, 1e-3)); w.p.copy(W);
  const a = v.clone().sub(w.v).divideScalar(Math.max(dt, 1e-3)); w.v.lerp(v, Math.min(1, dt*18)); a.clampLength(0, 14);
  rig.root.getWorldQuaternion(_waQ).invert(); a.applyQuaternion(_waQ); const vl = v.clone().applyQuaternion(_waQ);
  w.a.lerp(a, Math.min(1, dt*12)); vl.y = 0; vl.clampLength(0, 8);
  const move = vl.length(), n = Math.max(1, Math.ceil(dt*90)), h = dt/n;
  const tx = -vl.x*.018 + Math.sin(w.t*1.7)*.006, tz = -vl.z*.035 + Math.sin(w.t*1.3 + 1)*.008 + Math.sin(w.t*9)*Math.min(.03, move*.007);   // 進むとうしろへ流れ、歩く拍子ではためく
  for(let i=0;i<n;i++){
    w.ov.x += ((tx - w.o.x)*24 - w.a.x*.55 - w.ov.x*2.6)*h; w.ov.z += ((tz - w.o.z)*24 - w.a.z*.55 - w.ov.z*2.6)*h; w.o.addScaledVector(w.ov, h);
    w.qv.x += ((w.o.x*1.35 - w.q.x)*30 - w.qv.x*2.4)*h; w.qv.z += ((w.o.z*1.35 - w.q.z)*30 - w.qv.z*2.4)*h; w.q.addScaledVector(w.qv, h);
  }
  w.o.clampLength(0, .2); w.q.clampLength(0, .28);
  return w;
}
function _waSleeveTick(rig, s, dt){
  const up = rig.by['upperArm' + s.side], fo = rig.by['foreArm' + s.side], [S, E, H, P, T] = _waV, sx = Math.sign(up.position.x) || 1, long = s.drop > .4;
  up.getWorldPosition(S); fo.getWorldPosition(E); fo.localToWorld(H.set(fo.position.x*.8, fo.position.y*.82, 0)); rig.root.worldToLocal(S); rig.root.worldToLocal(E); rig.root.worldToLocal(H);
  const w = _waSwing(rig, s, H, dt), len = H.distanceTo(S) || 1, dn = Math.max(0, Math.min(1, ((S.y - H.y)/len - .45)/.47)), vert = dn*dn*(3 - 2*dn);   // 腕を下ろしているほど 1
  const pos = s.m.geometry.attributes.position, {N, M} = s, k = long ? 1 : .35;
  const yTop = S.y - .035, yBot = long ? Math.max(.2, H.y - s.drop*.78) : H.y - .13, wide = long ? .15 : .085;
  const armAt = (y, out)=> y > E.y ? out.copy(E).lerp(S, Math.min(1, (y - E.y)/Math.max(.01, S.y - E.y))) : out.copy(H).lerp(E, Math.max(0, Math.min(1, (y - H.y)/Math.max(.01, E.y - H.y))));
  for(let l=0;l<2;l++) for(let j=0;j<=M;j++) for(let i=0;i<=N;i++){
    const f = i/N, r = j/M, edge = Math.pow(Math.abs(f*2 - 1), 4), side = l ? 1 : -1;
    // 腕を上げたとき: 腕の下辺からまっすぐ下がる
    const g = .25 + f*.75; if(g < .5) P.copy(S).lerp(E, g*2); else P.copy(E).lerp(H, (g - .5)*2);
    const ax = P.x + sx*(.028 + .02*r), ay = Math.max(.1, P.y - s.drop*Math.min(1, .3 + f*1.6)*(1 - .16*edge)*r), az = P.z - .04 - side*.012*Math.sin(r*Math.PI);
    // 腕を下ろしたとき: 体の脇に垂れる、下の角が丸い長方形
    const y = yTop + (yBot + .055*edge - yTop)*r, under = Math.max(0, Math.min(1, (H.y - y)/.14));
    armAt(y, T);
    const ox = Math.abs(H.x), t = Math.max(0, Math.min(1, (S.y - y)/Math.max(.01, S.y - H.y)));
    const outer = Math.abs(S.x) + .035 + (ox + .055 - Math.abs(S.x) - .035)*t;
    const inner = y > H.y ? Math.abs(T.x) - .045 - .005*t : ox - .05 - (wide - .09)*under*.7;
    const bx = sx*(inner + (outer - inner)*f + side*.006*Math.sin(r*Math.PI)), bz = T.z - .025 - (long ? .25*(f - .18)*Math.min(1, r*2.2) : 0) - side*.014*Math.sin(Math.PI*Math.min(1, r*1.4)*.8) + .008*Math.sin(f*6.3 + r*2)*r;
    // 混ぜて、揺れを足す
    const m = r <= .5 ? r*2 : 1, dx = (w.o.x*(1 - r) + w.q.x*r)*r*m*k, dz = (w.o.z*(1 - r) + w.q.z*r)*r*m*k, flut = Math.sin(w.t*7 + f*3 + r*5)*Math.min(.02, Math.hypot(w.o.x, w.o.z)*.12)*r*r;
    let x = ax + (bx - ax)*vert + dx; const yy = ay + (y - ay)*vert + (dx*dx + dz*dz)*1.3*r, z = az + (bz - az)*vert + dz + flut;
    const lim = .14*Math.max(0, Math.min(1, (yTop - yy)/.35)); if(sx*x < lim) x = sx*lim;        // 体の中へは入らない
    pos.setXYZ(l*(N+1)*(M+1) + j*(N+1) + i, x, yy - (l ? .004 : 0), z);
  }
  pos.needsUpdate = true; s.m.geometry.computeVertexNormals();
  if(s.kamon){ P.copy(S).lerp(E, .75); s.kamon.position.set(P.x + sx*.055, P.y - .03, P.z - .045); s.kamon.rotation.y = sx*2.1; }
}
function waRemove(rig){
  const w = rig._wa; if(!w) return;
  waRestore(rig);
  for(const m of w.parts){ if(m.parent) m.parent.remove(m); m.geometry.dispose(); m.material.dispose(); }
  rig._wa = null;
}
function waWear(rig, o){
  if(!rig.pieces || !rig.pieces.blazer) return;
  _waArms = new Set(['upperArmL','upperArmR','foreArmL','foreArmR'].map(n=> rig.pieces.blazer.mesh.skeleton.bones.indexOf(rig.by[n])));
  const L = xLook(), fem = o === 'furisode', key = [o, L.furiColor, L.obiColor, bustS].join('|');
  if(rig._wa && rig._wa.key === key) return;
  waRemove(rig);
  const parts = [], sleeves = [], hips = _waY(rig, 'hips'), tor = rig.by.torso, torY = _waY(rig, 'torso'), neck = _waY(rig, 'head') - .03, torZ = _waZ(rig, 'torso');
  const onBone = (bone, boneY, geo, mat, x, y, z, rx, ry, rz)=>{ const m = new THREE.Mesh(geo, mat); m.position.set(x, y - boneY, z - (bone === tor ? torZ : 0)); m.rotation.set(rx || 0, ry || 0, rz || 0); bone.add(m); parts.push(m); return m; };
  const obiY = hips + (fem ? .09 : .04), obiH = fem ? .17 : .06;
  const band = (meshes, y0, y1, pad, mat, rep, wid)=>{ const g = _waBand(meshes, y0, y1, pad, rep, wid); g.translate(0, -torY, -torZ); const m = new THREE.Mesh(g, mat); tor.add(m); parts.push(m); return m; };
  const foot = (white, sole, strap)=>{ for(const s of ['L','R']){ const sh = rig.by['shin' + s], sy = _waY(rig, 'shin' + s), x = 0;
    onBone(sh, sy, new THREE.SphereGeometry(1, 16, 10).scale(.045, .04, .1), _waMat({color:white, emissive:0x2a2a28}), x, .062, .04);
    onBone(sh, sy, new THREE.CylinderGeometry(.038, .042, .1, 12), _waMat({color:white, emissive:0x2a2a28}), x, .11, 0);
    onBone(sh, sy, new THREE.BoxGeometry(.095, .03, .23), _waMat({color:sole, emissive:0x141008}), x, .018, .038);
    for(const t of [-1,1]) onBone(sh, sy, new THREE.BoxGeometry(.014, .012, .08), _waMat({color:strap, emissive:0x221c18}), x + t*.019, .096, .1, .25, t*.55); } };
  if(fem){
    const tex = _waBodyTex(L.furiColor, +neck.toFixed(2), +(obiY + obiH/2).toFixed(2));
    const top = _waTorso(rig, _waCloth(tex), .005); parts.push(top);
    // 胴の脇は、帯の上の幅から腰までまっすぐ（わずかに末広がり）
    const oy = obiY - obiH/2, oy1 = obiY + obiH/2, wT = _waRing([top], oy1, 0).a, wid = y=> wT*(1 + .13*(oy1 - y)/obiH);
    { const P = top.geometry.attributes.position; for(let i=0;i<P.count;i++){ const y = P.getY(i), x = P.getX(i); if(y < oy1 + .012 && !_waIsArm(top, i) && Math.abs(x) > wid(y) - .004) P.setX(i, Math.sign(x)*(wid(y) - .004)); } }
    const w0 = _waRing([top], obiY, 0), h0 = _waRing([top], hips - .04, 0), hc = h0.cz, ha = wid(hips - .04) - .002, hf = h0.zf - hc + .008, hb = hc - h0.zb + .018;
    const skirt = _waSkirt(rig, [[obiY, wid(obiY) - .003, w0.cz - w0.zb - .002, 0, w0.zf - w0.cz - .002, w0.cz], [oy, wid(oy) - .003, w0.cz - w0.zb, 0, w0.zf - w0.cz, w0.cz], [hips - .04, ha, hb, 0, hf, hc], [_waY(rig, 'shinL'), Math.min(.132, ha), .112, 0, Math.min(hf, .1), -.01], [.075, .165, .145, 0, .125, -.01]], _waCloth(tex)); parts.push(skirt);
    // 帯・帯揚げ・帯締め・ふくら雀
    const obiTex = _waObiTex(L.obiColor), obiM = _waCloth(obiTex);
    { const P = top.geometry.attributes.position, keep = []; for(let k=0;k<P.count;k+=3) if((P.getY(k) + P.getY(k+1) + P.getY(k+2))/3 > obiY - .02) keep.push(k, k+1, k+2); top.geometry.setIndex(keep); }
    const skinMat = (c, e)=> _waMat({color:c, emissive:e}), onTor = (g, m)=>{ g.translate(0, -torY, -torZ); const q = new THREE.Mesh(g, m); tor.add(q); parts.push(q); };
    _waCollar(_waSurf(rig, top), _waNeckline(top, neck), obiY + obiH/2 + .02, true,           // 白い半衿・重ね衿・掛け衿（着物と同じ色）
      [[.014, skinMat(0xfbf7ee, 0x44423c)], [.006, skinMat(0xe8c260, 0x3a2c08)], [.03, skinMat(new THREE.Color(L.furiColor).multiplyScalar(.82).getHex(), 0x24060c)], [.003, skinMat(new THREE.Color(L.furiColor).multiplyScalar(.45).getHex(), 0x0c0203)]], .007, onTor);
    const wear = [top, skirt], mid = _waRing(wear, obiY, 0), a = mid.a + .012, zf = mid.zf, zb = mid.zb;
    const oy0 = oy;
    band(wear, oy0, oy1, .007, obiM, 1, wid);
    band(wear, obiY + obiH/2 - .004, obiY + obiH/2 + .024, .008, _waMat({color:0xf2a7b8, emissive:0x3a1e24}), 1, wid);
    band(wear, obiY - .013, obiY + .003, .012, _waMat({color:0x2c8a6a, emissive:0x0c2a20}), 1, wid);
    onBone(tor, torY, new THREE.SphereGeometry(.022, 12, 8).scale(1.4, 1, .6), _waMat({color:0xe8c260, emissive:0x3a2c08}), 0, obiY - .005, zf + .016);
    const back = zb - .03;
    onBone(tor, torY, new THREE.BoxGeometry(a*1.45, .13, .055), obiM, 0, obiY + .03, back + .005);                                                  // お太鼓
    for(const s of [-1,1]){ onBone(tor, torY, new THREE.SphereGeometry(1, 18, 12).scale(.108, .052, .038), obiM, s*.092, obiY + .11, back - .008, 0, s*.18, s*.5);      // 上の羽
      onBone(tor, torY, new THREE.SphereGeometry(1, 14, 10).scale(.06, .036, .03), obiM, s*.058, obiY - .04, back - .004, 0, 0, -s*.45); }                  // 下の羽
    onBone(tor, torY, new THREE.BoxGeometry(.09, .065, .055), _waMat({color:0xf2a7b8, emissive:0x3a1e24}), 0, obiY + .1, back - .035);
    const stex = _waSleeveTex(L.furiColor);
    for(const s of ['L','R']){ const sl = _waSleeve(rig, s, .72, stex); parts.push(sl.m); sleeves.push(sl); }
    foot(0xf6f4ee, 0xcaa45a, 0xc4231b);
  } else {
    const black = _waMat({color:0x131316, emissive:0x08080a});
    const tex = _waBodyTex('#141417', +neck.toFixed(2), +(obiY + obiH/2).toFixed(2));
    // 黒い長着（絵は使わず無地）と、白い半衿
    const top = _waTorso(rig, _waMat({color:0x151518, emissive:0x070709}), .004); parts.push(top);
    const chest = _waRing([top], neck - .15, 0), fz = chest.zf + .022;
    const skinMat = (c, e)=> _waMat({color:c, emissive:e}), onTor = (g, m)=>{ g.translate(0, -torY, -torZ); const q = new THREE.Mesh(g, m); tor.add(q); parts.push(q); };
    const surf = _waSurf(rig, top);
    // 羽織（前を開ける）と、そのすそ
    const haori = _waMat({color:0x101013, emissive:0x060608});
    parts.push(_waTorso(rig, haori, .012, y=> .045 + Math.max(0, y - (neck - .16))*.25));
    const w0 = _waRing([top], obiY + .035, 0), h0 = _waRing([top], hips - .03, 0), wc = w0.cz, hc = h0.cz, hf = h0.zf - hc + .006, hb = hc - h0.zb + .022, ha = h0.a + .022;
    parts.push(_waSkirt(rig, [[obiY + .05, w0.a + .02, wc - w0.zb + .022, 0, w0.zf - wc + .018, wc], [hips - .05, ha + .028, hb + .024, 0, hf + .022, hc], [_waY(rig, 'thighL') - .22, ha + .04, hb + .03, 0, hf + .024, hc]], haori.clone(), {gap:.42, follow:.45}));
    _waCollar(surf, _waNeckline(top, neck), obiY + .05, false, [[.014, skinMat(0xf6f3ea, 0x3a3a36)], [.032, skinMat(0x24242b, 0x0a0a0d)], [.003, skinMat(0x4a4a54, 0x101014)]], .015, onTor, skinMat(0x111114, 0x060608));
    // 袴: 前は平らに、ひだは裾にかけて開く
    const st = _waStripeTex();
    const hk = _waSkirt(rig, [[obiY + .035, w0.a + .006, wc - w0.zb + .008, 0, w0.zf - wc + .006, wc], [hips - .05, ha, hb, .012, hf, hc], [_waY(rig, 'shinL'), .17, .135, .045, hf + .004, hc], [.105, .2, .155, .06, hf + .016, hc]], _waCloth(st), {rep:1, vTop:true}); parts.push(hk);
    band([top, hk], obiY + .008, obiY + .046, .006, _waCloth(st), 2);
    const zf = _waRing([top, hk], obiY + .025, 0).zf;
    onBone(tor, torY, new THREE.BoxGeometry(.09, .022, .01), black, 0, obiY + .025, zf + .01);
    onBone(tor, torY, new THREE.BoxGeometry(.024, .075, .012), black, 0, obiY + .02, zf + .014);
    // 白い羽織紐（丸く結んだ房）
    const himo = _waMat({color:0xf6f3ea, emissive:0x45453f}), hy = neck - .2, hz = fz + .022;
    for(const s of [-1,1]){ onBone(tor, torY, new THREE.CylinderGeometry(.006, .006, .06, 8), himo, s*.032, hy + .012, hz - .004, 0, 0, s*1.15);
      onBone(tor, torY, new THREE.CylinderGeometry(.008, .016, .06, 8), himo, s*.012, hy - .038, hz + .006, 0, 0, s*.16); }
    onBone(tor, torY, new THREE.SphereGeometry(.017, 12, 8), himo, 0, hy, hz + .004);
    // 五つ紋
    const km = ()=> _waMat({map:_waKamonTex(), transparent:true, alphaTest:.3, emissive:0x55554e, polygonOffset:true, polygonOffsetFactor:-4, polygonOffsetUnits:-4});
    const bk = _waRing([top], neck - .12, 0);
    onBone(tor, torY, new THREE.PlaneGeometry(.052, .052), km(), 0, neck - .12, bk.zb - .02, 0, Math.PI);
    for(const s of [-1,1]) onBone(tor, torY, new THREE.PlaneGeometry(.04, .04), km(), s*.092, neck - .15, chest.zf + .016, 0, s*.35);
    for(const s of ['L','R']){ const sl = _waSleeve(rig, s, .2, null, 0x101013); sl.kamon = new THREE.Mesh(new THREE.PlaneGeometry(.04, .04), km()); rig.root.add(sl.kamon); parts.push(sl.m, sl.kamon); sleeves.push(sl); }
    foot(0xf6f4ee, 0x2a2622, 0xf4f1e8);
  }
  for(const m of parts) m.castShadow = true;
  rig._wa = {key, parts, sleeves, last:performance.now()};
}
// 和服は歩幅が小さい: 描くときだけ脚の振りをおさえ、次の動きの前に元へ戻す
function waRestore(rig){ const w = rig && rig._wa; if(!w || !w.legs) return; for(const [b, x] of w.legs) b.rotation.x = x; w.legs = null; }
function waStep(rig){
  waRestore(rig); const w = rig._wa, k = w.key.startsWith('furisode') ? .5 : .75;
  w.legs = ['thighL','thighR','shinL','shinR'].map(n=> [rig.by[n], rig.by[n].rotation.x]);
  for(const [b, x] of w.legs) if(Math.abs(x) < 1) b.rotation.x = x*k;        // 座る・乗るなど大きく曲げるときは、そのまま
}
function waTick(rig){
  const w = rig && rig._wa; if(!w || !rig.root.visible) return;
  const now = performance.now(), dt = Math.min(.1, (now - w.last)/1000); w.last = now;
  waStep(rig); rig.root.updateMatrixWorld(true);
  for(const s of w.sleeves) _waSleeveTick(rig, s, dt);
}
