// patch158: 計算のむだを省く（v2.2 の一部。見た目と結果は変えない）
//  行列の計算しなおし・海の生き物の模様・海岸線・部品のまとめ・人魚のヒトデ。しくみは swift_life.js
// 使い方: node patch158.js index.html   ※patch157適用済みに対して実行
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
rep("function hash(x, z){ const s = ", fs.readFileSync(path.join(__dirname, 'swift_life.js'), 'utf8') + "function hash(x, z){ const s = ");
rep("  updatePlayerRig(dt, t); hbHandUpdate(playerRig.by);", "  paintTick(); updatePlayerRig(dt, t); hbHandUpdate(playerRig.by);");
// 海岸線: 区間ごとの乱数を覚えておく。海から遠い所は調べない
rep("const _coastN = (s, L, k)=>{ const i = Math.floor(s/L), f = s/L - i, u = f*f*(3 - 2*f); return cellRand(i, k, 7)*(1 - u) + cellRand(i + 1, k, 7)*u; };",
    "const _crM = new Map(), _cr7 = (i, k)=>{ const q = i*1024 + k; let v = _crM.get(q); if(v === undefined) _crM.set(q, v = cellRand(i, k, 7)); return v; };\nconst _coastN = (s, L, k)=>{ const i = Math.floor(s/L), f = s/L - i, u = f*f*(3 - 2*f); return _cr7(i, k)*(1 - u) + _cr7(i + 1, k)*u; };");
rep("const _coastIrr = i=> cellRand(i, 877, 1) < .55 ? 1 : 0;", "const _coIr = new Map(), _coastIrr = i=>{ let v = _coIr.get(i); if(v === undefined) _coIr.set(i, v = cellRand(i, 877, 1) < .55 ? 1 : 0); return v; };\nconst _isM = new Map(), _isoSeg = j=>{ let v = _isM.get(j); if(v === undefined) _isM.set(j, v = cellRand(j, 991, 5) > .45 ? null : [(j + .2 + cellRand(j, 991, 6)*.6)*150, 24 + cellRand(j, 991, 7)*28]); return v; };      // 磯の区間: [中心, 半分の長さ]");
rep("  const s = coastS(x, z), cape = -isoK(x, z)*12*fade,", "  const s = coastS(x, z), iso = isoK(x, z), cape = -iso*12*fade,");
rep("return cape + fade*m*w*(1 - isoK(x, z)*.6);", "return cape + fade*m*w*(1 - iso*.6);");
rep("    if(cellRand(j, 991, 5) > .45) continue;\n    const c = (j + .2 + cellRand(j, 991, 6)*.6)*L, half = 24 + cellRand(j, 991, 7)*28; k = ", "    const g = _isoSeg(j); if(!g) continue; const c = g[0], half = g[1]; k = ");
rep("if(cellRand(j, 991, 5) > .45) continue; const c = (j + .2 + cellRand(j, 991, 6)*.6)*L, half = 24 + cellRand(j, 991, 7)*28; q = ", "const g = _isoSeg(j); if(!g) continue; const c = g[0], half = g[1]; q = ");
rep("  { const sd = seaD(x, z);\n    if(sd > -80){", "  if(SEA_DIR.x*x + SEA_DIR.z*z - SEA_COAST > -230){ const sd = seaD(x, z);      // これより内陸は、海岸線のゆらぎ(35m)を足しても海に届かない\n    if(sd > -80){");
rep("  { const rm = reefMask(x, z); if(rm > 0) h = h*(1 - rm) + reefH(x, z)*rm; }", "  if(SEA_DIR.x*x + SEA_DIR.z*z - SEA_COAST > -230){ const rm = reefMask(x, z); if(rm > 0) h = h*(1 - rm) + reefH(x, z)*rm; }");
// 海の魚の模様
rep("im = x.createImageData(W, H), bm = y.createImageData(W, H);\n  for(let py=0;py<H;py++){ const v = 1 - (py+.5)/H,", "tex = new THREE.CanvasTexture(cv), btex = new THREE.CanvasTexture(bv);\n  paintLater({cvs:[cv, bv], tex:[tex, btex], row:(py, [A, C])=>{ const v = 1 - (py+.5)/H,");
rep("      im.data[i] = k[0]*255; im.data[i+1] = k[1]*255; im.data[i+2] = k[2]*255; im.data[i+3] = 255;\n      const bb", "      A[i] = k[0]*255; A[i+1] = k[1]*255; A[i+2] = k[2]*255; A[i+3] = 255;\n      const bb");
rep("bm.data[i] = bm.data[i+1] = bm.data[i+2] = bb; bm.data[i+3] = 255; } }\n  x.putImageData(im, 0, 0); y.putImageData(bm, 0, 0);\n  const tex = new THREE.CanvasTexture(cv), btex = new THREE.CanvasTexture(bv); tex.anisotropy", "C[i] = C[i+1] = C[i+2] = bb; C[i+3] = 255; } }}, {aji:'#8fa79f', saba:'#7f9c9c', tai:'#dd8f88', hirame:'#6b5236'}[sp]);\n  tex.anisotropy");
rep("const x = cv.getContext('2d'), im = x.createImageData(N, N), D = im.data;\n  for(let py=0;py<N;py++) for(let px=0;px<N;px++){\n    const u = (px+.5)/N, v = 1 - (py+.5)/N, ray", "const t = new THREE.CanvasTexture(cv); t.anisotropy = 4;\n  paintLater({cvs:[cv], tex:[t], row:(py, [D])=>{ for(let px=0;px<N;px++){\n    const u = (px+.5)/N, v = 1 - (py+.5)/N, ray");
rep("D[i] = k[0]*255; D[i+1] = k[1]*255; D[i+2] = k[2]*255; D[i+3] = a*255;\n  }\n  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; return t;", "D[i] = k[0]*255; D[i+1] = k[1]*255; D[i+2] = k[2]*255; D[i+3] = a*255;\n  } }}); return t;");
// タコの模様: その行に届く斑点だけを調べる。乱数の並びは変えない（描く分だけ先へ送る）
rep("const c = cv.getContext('2d'), im = c.createImageData(W, H);\n  const spots = []; for(let k=0;k<120;k++)", "const skT = new THREE.CanvasTexture(cv);\n  const spots = []; for(let k=0;k<120;k++)");
rep("  for(let j=0;j<H;j++){ const z = Z0 + (Z1 - Z0)*(1 - (j + .5)/H), [w, top, bot] = takoProf(z);\n", "  let sd2 = seed; { let b = 16807n, n = W*H, r = 1n; const M7 = 2147483647n; while(n){ if(n & 1) r = r*b % M7; b = b*b % M7; n >>= 1; } seed = Number(BigInt(seed)*r % M7); }\n  const R2 = ()=> (sd2 = (sd2*16807) % 2147483647)/2147483647;\n  paintLater({cvs:[cv], tex:[skT], row:(j, [im])=>{ const z = Z0 + (Z1 - Z0)*(1 - (j + .5)/H), [w, top, bot] = takoProf(z), near = spots.filter(q=> Math.abs(z - q[2]) < q[3] + .0081), bl = blot.filter(q=> Math.abs(z - q[2])*.92 < .1241);\n");
rep("if(back > .3) for(const q of spots){ const d", "if(back > .3) for(const q of near){ const d");
rep("      for(const q of blot){ const d = Math.hypot(x-q[0], (y-q[1])*1.08", "      for(const q of bl){ const d = Math.hypot(x-q[0], (y-q[1])*1.08");
rep("gr = (R() - .5)*14; im.data[k] = r + gr; im.data[k+1] = g + gr; im.data[k+2] = b + gr; im.data[k+3] = 255; } }\n  c.putImageData(im, 0, 0);\n  const skin = new THREE.MeshPhongMaterial({map:new THREE.CanvasTexture(cv),", "gr = (R2() - .5)*14; im[k] = r + gr; im[k+1] = g + gr; im[k+2] = b + gr; im[k+3] = 255; } }}, '#4d4f49');\n  const skin = new THREE.MeshPhongMaterial({map:skT,");
// 部品をまとめるとき: 配列をのばしながら作らず、最初から決まった大きさに写す
{ const a = t.indexOf("function _pfBake(meshes, names){"), b = t.indexOf("function _pfSkelUpdate(){", a); if(a < 0 || b < 0 || b - a > 2500) throw new Error('bake'); t = t.slice(0, a) + `function _pfBake(meshes, names){
  let nv = 0, ni = 0; for(const m of meshes){ const g = m.geometry, c = g.attributes.position.count; nv += c; ni += g.index ? g.index.count : c; }
  const out = new THREE.BufferGeometry();
  for(const n of names){ const sz = meshes[0].geometry.attributes[n].itemSize, A = new Float32Array(nv*sz); let o = 0;
    for(const m of meshes){ const a = m.geometry.attributes[n], c = m.geometry.attributes.position.count;
      if(a.array && !a.isInterleavedBufferAttribute && !a.normalized && a.itemSize === sz) A.set(a.count === c ? a.array.subarray(0, c*sz) : a.array.subarray(0, Math.min(a.array.length, c*sz)), o);
      else for(let i=0;i<c;i++){ const q = o + i*sz; A[q] = a.getX(i); if(sz > 1) A[q+1] = a.getY(i); if(sz > 2) A[q+2] = a.getZ(i); if(sz > 3) A[q+3] = a.getW(i); }
      o += c*sz; }
    out.setAttribute(n, new THREE.BufferAttribute(A, sz)); }
  const si = new (meshes.length > 255 ? Uint16Array : Uint8Array)(nv*4), sw = new Uint8Array(nv*4), idx = new (nv > 65535 ? Uint32Array : Uint16Array)(ni); let base = 0, k = 0;
  meshes.forEach((m, bone)=>{ const g = m.geometry, c = g.attributes.position.count, I = g.index, n3 = I ? I.count : c;
    for(let i=base*4, e=(base + c)*4; i<e; i+=4){ si[i] = bone; sw[i] = 1; }
    if(I) for(let i=0;i<n3;i++) idx[k++] = base + I.array[i]; else for(let i=0;i<n3;i++) idx[k++] = base + i;
    base += c; });
  out.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); out.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); out.setIndex(new THREE.BufferAttribute(idx, 1)); return out;
}
` + t.slice(b); }
rep("  const hide = o=>{ if(o.visible){ o.visible = false; hid.push(o); } };", "  const hide = o=>{ if(o.visible){ o.visible = false; o._pfH = true; hid.push(o); } };");
rep("  for(const o of hid) o.visible = true; hid.length = 0;", "  for(const o of hid){ o.visible = true; o._pfH = false; } hid.length = 0;");
// 人魚の胸のヒトデ: 真上から見た三角形の当たりだけを計算する（光線の部品を使わない）
rep("  const probe = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({side:THREE.DoubleSide})), ray = new THREE.Raycaster(), from = new THREE.Vector3(), dir = new THREE.Vector3(0, 0, -1);\n  const surf = (x, y)=>{ ray.set(from.set(x, y, 1), dir); const h = ray.intersectObject(probe); return h.length ? h[0].point.z : null; };",
    "  const T9 = new Float64Array(tris.length*3); tris.forEach((v, i)=>{ T9[i*3] = P.getX(v); T9[i*3+1] = P.getY(v); T9[i*3+2] = P.getZ(v); });\n  const surf = (x, y)=>{ let best = null; for(let i=0;i<T9.length;i+=9){ const ax = T9[i], ay = T9[i+1], bx = T9[i+3], by = T9[i+4], cx = T9[i+6], cy = T9[i+7]; if((ax < x && bx < x && cx < x) || (ax > x && bx > x && cx > x) || (ay < y && by < y && cy < y) || (ay > y && by > y && cy > y)) continue;\n    const D = (bx - ax)*(cy - ay) - (cx - ax)*(by - ay); if(D === 0) continue; const u = ((x - ax)*(cy - ay) - (cx - ax)*(y - ay))/D, v = ((bx - ax)*(y - ay) - (x - ax)*(by - ay))/D; if(u < 0 || v < 0 || u + v > 1) continue;\n    const z = T9[i+2] + u*(T9[i+5] - T9[i+2]) + v*(T9[i+8] - T9[i+2]); if(z <= 1 && (best === null || z > best)) best = z; } return best; };");
fs.writeFileSync(f, t); console.log('OK');
