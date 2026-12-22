// ===== 口（patch68 が installBlink の前に差し込む）=====
// ふだんは口を閉じて、平らにする（口の中のメッシュはしまい、唇のまわりをなめらかな面にして、細い線を引く）。
// ダメージを受けたとき（setHurt(true)）だけ、もとの形にもどして、いつもの苦しい表情の口になる。
function installMouth(rig, D, idx, pos, base, geo){
  const fi = D.mats.findIndex(m=> /Face_00_SKIN/.test(m.n)), mi = D.mats.findIndex(m=> /FaceMouth/.test(m.n)); if(fi < 0 || mi < 0) return;
  const verts = gi=>{ const gr = D.groups[gi], s = new Set(); for(let q=gr[0]; q<gr[0]+gr[1]; q++) s.add(idx[q]); return [...s]; };
  const face = verts(fi), mouth = verts(mi);
  // 唇のすき間（顔の穴のふち）: 三角形1枚にしか使われていない辺のうち、鼻より下・中央にあるもの
  const key = v=> Math.round(base[v*3]*1e5) + ',' + Math.round(base[v*3+1]*1e5) + ',' + Math.round(base[v*3+2]*1e5), edge = new Map(), gr = D.groups[fi];
  for(let q=gr[0]; q<gr[0]+gr[1]; q+=3) for(let e=0; e<3; e++){ const a = idx[q+e], b = idx[q+(e+1)%3], ka = key(a), kb = key(b); if(ka === kb) continue; const k = ka < kb ? ka + '|' + kb : kb + '|' + ka, o = edge.get(k); if(o) o.n++; else edge.set(k, {n:1, a, b}); }
  let my = 0, mn = 0; for(const v of mouth){ my += base[v*3+1]; mn++; } my /= mn;
  const lip = new Set(); for(const e of edge.values()) if(e.n === 1) for(const v of [e.a, e.b]) if(Math.abs(base[v*3]) < .03 && Math.abs(base[v*3+1] - my) < .012 && base[v*3+2] > .03) lip.add(key(v));
  const L = face.filter(v=> lip.has(key(v))); if(!L.length) return;
  let ly = 0, lw = 0; for(const v of L){ ly += base[v*3+1]; lw = Math.max(lw, Math.abs(base[v*3])); } ly /= L.length;
  // 唇のまわりのリング（少し外側の肌）に、なめらかな面 z = a + b·x² + c·y + d·y² を当てはめる
  const rx = lw*1.75, ry = .0135, dn = v=> Math.hypot(base[v*3]/rx, (base[v*3+1] - ly)/ry);
  const A = [[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]], B = [0,0,0,0], basis = v=>{ const x = base[v*3]*40, y = (base[v*3+1] - ly)*60; return [1, x*x, y, y*y]; };
  for(const v of face){ const d = dn(v); if(d < 1 || d > 1.6 || base[v*3+2] < .03) continue; const f = basis(v); for(let i=0;i<4;i++){ B[i] += f[i]*base[v*3+2]; for(let j=0;j<4;j++) A[i][j] += f[i]*f[j]; } }
  for(let i=0;i<4;i++){ A[i][i] += 1e-9; for(let r=i+1;r<4;r++){ const k = A[r][i]/A[i][i]; for(let j=i;j<4;j++) A[r][j] -= k*A[i][j]; B[r] -= k*B[i]; } }
  const C = [0,0,0,0]; for(let i=3;i>=0;i--){ let s = B[i]; for(let j=i+1;j<4;j++) s -= A[i][j]*C[j]; C[i] = s/A[i][i]; }
  const surf = v=>{ const f = basis(v); return f[0]*C[0] + f[1]*C[1] + f[2]*C[2] + f[3]*C[3]; };
  const all = face.filter(v=> dn(v) < 1 && base[v*3+2] > .03).concat(mouth), open = new Float32Array(all.length*3), shut = new Float32Array(all.length*3);
  all.forEach((v, n)=>{
    const x = base[v*3], y = base[v*3+1], z = base[v*3+2]; open.set([x, y, z], n*3);
    if(n >= all.length - mouth.length){ shut.set([0, ly, .02], n*3); return; }                              // 口の中（歯・舌）は1点にまとめて見えなくする
    const d = dn(v), w = d < .7 ? 1 : (1 - d)/.3, ny = lip.has(key(v)) ? ly : y;                              // 上下の唇のふちを同じ高さに合わせて、すき間をなくす
    shut.set([x, ny, z + (surf(v) - z)*w], n*3);
  });
  let zc = -9; all.forEach((v, n)=>{ if(lip.has(key(v)) && Math.abs(shut[n*3]) < .004) zc = Math.max(zc, shut[n*3+2]); });
  // 閉じた口の線（両はしが細くなる、平らな一本線）
  const N = 12, hw = lw*.92, lp = [], li = [];
  for(let k=0;k<=N;k++){ const u = k/N*2 - 1, x = u*hw, th = .00085*(1 - u*u*.8); let z = -9, bd = 9; all.forEach((v, n)=>{ if(!lip.has(key(v))) return; const d = Math.abs(shut[n*3] - x); if(d < bd){ bd = d; z = shut[n*3+2]; } }); const y = ly + .0019*u*u - .0004; lp.push(x, y + th, z + .0009, x, y - th, z + .0009); }        // 口角を少しだけ上げる
  for(let k=0;k<N;k++){ const a = k*2; li.push(a, a+1, a+2, a+2, a+1, a+3); }
  rig.root.updateMatrixWorld(true); const hp = rig.by.head.getWorldPosition(new THREE.Vector3()), rp = rig.root.getWorldPosition(new THREE.Vector3()); hp.sub(rp);
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lg.setIndex(li); lg.translate(-hp.x, -hp.y, -hp.z); lg.computeVertexNormals();
  const line = new THREE.Mesh(lg, new THREE.MeshLambertMaterial({color:0x8c4038, emissive:0x2a100e, side:THREE.DoubleSide, polygonOffset:true, polygonOffsetFactor:-3, polygonOffsetUnits:-3}));
  line.name = 'mouthLine'; rig.by.head.add(line); rig.mouthLine = line;
  // 法線も平らな面のものにそろえる（ふくらんだ唇の光り方が残らないように）
  const na = geo.attributes.normal, nOpen = new Float32Array(all.length*3), nShut = new Float32Array(all.length*3);
  all.forEach((v, n)=>{
    const o = [na.array[v*3], na.array[v*3+1], na.array[v*3+2]]; nOpen.set(o, n*3); nShut.set(o, n*3); if(n >= all.length - mouth.length) return;
    const bx = open[n*3], by = open[n*3+1], d = Math.hypot(bx/rx, (by - ly)/ry), w = d < .7 ? 1 : (1 - d)/.3;
    const gx = 2*C[1]*bx*1600, gy = (C[2] + 2*C[3]*(by - ly)*60)*60, f = new THREE.Vector3(-gx, -gy, 1).normalize(), m = new THREE.Vector3(o[0], o[1], o[2]).lerp(f, Math.max(0, w)).normalize();
    nShut.set([m.x, m.y, m.z], n*3);
  });
  const put = closed=>{ const S = closed ? shut : open, Nn = closed ? nShut : nOpen; all.forEach((v, n)=>{ for(let c=0;c<3;c++){ pos[v*3+c] = base[v*3+c] = S[n*3+c]; na.array[v*3+c] = Nn[n*3+c]; } }); line.visible = closed; geo.attributes.position.needsUpdate = true; na.needsUpdate = true; };
  const hurt0 = rig.setHurt; rig.setHurt = on=>{ put(!on); hurt0(on); };
  put(true);
}
