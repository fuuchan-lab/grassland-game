// ---------- まばたき: まぶた（patch161 が index.html の installBlink と入れ替える）----------
// 顔の肌は目のところが穴になっているので、穴のふちから「まぶた」を作って下ろす。
// ふちでは肌と同じ位置・色（UV）・法線にして境目を出さず、中ほどは目玉の丸みに沿ってふくらませる。
function installBlink(rig, D, idx, pos, base, geo){
  const ey = new Set(), ln = new Set();
  D.mats.forEach((mt, mi)=>{ const gr = D.groups[mi], s = /EyeIris|EyeHighlight|EyeWhite/.test(mt.n) ? ey : /Eyeline/.test(mt.n) ? ln : null; if(s) for(let q=gr[0]; q<gr[0]+gr[1]; q++) s.add(idx[q]); });
  rig.eyeV = [...ey]; rig.lashV = [...ln]; rig.blink = 0; if(!rig.eyeV.length) return;
  let lids = null;                                        // 本体のメッシュができてから（最初のまばたきで）作る
  rig.setBlink = b=>{
    if(rig.hurt) return; rig.blink = b;
    for(const v of rig.eyeV){ const i = v*3; pos[i+1] = base[i+1]; pos[i+2] = base[i+2] - .006*b; }                 // 目玉はそのまま、少し奥へ
    for(const v of rig.lashV){ const i = v*3; pos[i+1] = base[i+1]; pos[i+2] = base[i+2]; }
    if(!lids && b > 0) lids = lidBuild(rig, D, idx, base, geo);
    if(lids) lids(b, pos);
    geo.attributes.position.needsUpdate = true;
  };
  const hurt0 = rig.setHurt; if(hurt0) rig.setHurt = on=>{ if(on) rig.setBlink(0); hurt0(on); };
}
function lidBuild(rig, D, idx, base, geo){
  const fi = D.mats.findIndex(m=> /Face_00_SKIN/.test(m.n)), body = rig.root.children.find(c=>c.isSkinnedMesh); if(fi < 0 || !body || !rig.by.head) return null;
  const gr = D.groups[fi], U = geo.attributes.uv.array, NA = geo.attributes.normal.array, head = body.skeleton.bones.indexOf(rig.by.head);
  const key = v=> Math.round(base[v*3]*1e5) + ',' + Math.round(base[v*3+1]*1e5) + ',' + Math.round(base[v*3+2]*1e5), edge = new Map();
  for(let q=gr[0]; q<gr[0]+gr[1]; q+=3) for(let e=0;e<3;e++){ const a = idx[q+e], b = idx[q+(e+1)%3], ka = key(a), kb = key(b); if(ka === kb) continue; const k = ka < kb ? ka + '|' + kb : kb + '|' + ka, o = edge.get(k); if(o) o.n++; else edge.set(k, {n:1, a, b}); }
  const eyes = [];
  for(const sg of [1, -1]){
    const E = rig.eyeV.filter(v=> base[v*3]*sg > 0); if(!E.length) continue;
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for(const v of E){ x0 = Math.min(x0, base[v*3]); x1 = Math.max(x1, base[v*3]); y0 = Math.min(y0, base[v*3+1]); y1 = Math.max(y1, base[v*3+1]); }
    const cx = (x0 + x1)/2, cy = (y0 + y1)/2, hw = (x1 - x0)/2, hh = (y1 - y0)/2;
    // 目の穴のふち（三角形1枚にしか使われない辺）を、つながった輪にして、いちばん大きいものを使う
    const next = new Map(); for(const e of edge.values()) if(e.n === 1) for(const [a, b] of [[e.a, e.b], [e.b, e.a]]) if(Math.abs(base[a*3] - cx) < hw*1.7 && Math.abs(base[a*3+1] - cy) < hh*1.9 && base[a*3+2] > 0){ const k = key(a); (next.get(k) || next.set(k, {v:a, to:new Set()}).get(k)).to.add(key(b)); }
    const seen = new Set(); let ring = [];
    for(const k of next.keys()){ if(seen.has(k)) continue; const comp = [], st = [k]; seen.add(k); while(st.length){ const c = st.pop(), n = next.get(c); comp.push(n.v); for(const t of n.to) if(next.has(t) && !seen.has(t)){ seen.add(t); st.push(t); } } if(comp.length > ring.length) ring = comp; }
    if(ring.length < 6) continue;
    let l = ring[0], r = ring[0]; for(const v of ring){ if(base[v*3] < base[l*3]) l = v; if(base[v*3] > base[r*3]) r = v; }
    const lx = base[l*3], ly = base[l*3+1], rx = base[r*3], ry = base[r*3+1], mid = v=> ly + (ry - ly)*(base[v*3] - lx)/(rx - lx);
    const up = ring.filter(v=> v === l || v === r || base[v*3+1] > mid(v)).sort((a, b)=> base[a*3] - base[b*3]), lo = ring.filter(v=> v === l || v === r || base[v*3+1] <= mid(v)).sort((a, b)=> base[a*3] - base[b*3]);
    const xs = [...new Set(ring.map(v=> Math.round(base[v*3]*1e5)/1e5))].sort((a, b)=> a - b);
    eyes.push({E, up, lo, xs, lx, rx});
  }
  if(!eyes.length) return null;
  const M = 8, R = 3, cols = eyes.reduce((n, e)=> n + e.xs.length, 0), nv = cols*(M + R + 2);
  const g = new THREE.BufferGeometry(), P = new Float32Array(nv*3), N = new Float32Array(nv*3), T = new Float32Array(nv*2), SI = new Uint16Array(nv*4), SW = new Float32Array(nv*4), I = [];
  for(let i=0;i<nv;i++){ SI[i*4] = head; SW[i*4] = 1; }
  let off = 0; for(const e of eyes){ e.off = off; const n = e.xs.length;
    for(const [o, rows] of [[0, M], [M + 1, R]]) for(let c=0;c+1<n;c++) for(let j=0;j<rows;j++){ const a = off + c*(M + R + 2) + o + j, b = a + M + R + 2; if(o) I.push(a, b, a+1, b, b+1, a+1); else I.push(a, a+1, b, b, a+1, b+1); }      // 下まぶたは下から上へ並ぶので、面の向きを逆に（裏返ると暗い帯になる）
    off += n*(M + R + 2); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(T, 2));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4)); g.setIndex(I);
  const mat = rig.mats[fi].clone(); mat.side = THREE.DoubleSide;
  const m = new THREE.SkinnedMesh(g, mat); m.name = 'eyelid'; m.frustumCulled = false; m.visible = false; rig.root.add(m); m.bind(body.skeleton, body.bindMatrix); rig.lids = m;
  // ふちの列から、横位置 x の所の値を取り出す: [y, z, u, v, nx, ny, nz]
  const at = (line, x, out)=>{ let i = 1; while(i < line.length - 1 && base[line[i]*3] < x) i++; const a = line[i-1], b = line[i], d = base[b*3] - base[a*3], t = d > 1e-7 ? Math.max(0, Math.min(1, (x - base[a*3])/d)) : 0, mix = (p, q)=> p + (q - p)*t;
    out[0] = mix(base[a*3+1], base[b*3+1]); out[1] = mix(base[a*3+2], base[b*3+2]); out[2] = mix(U[a*2], U[b*2]); out[3] = mix(U[a*2+1], U[b*2+1]); for(let k=0;k<3;k++) out[4+k] = mix(NA[a*3+k], NA[b*3+k]); return out; };
  const A = [], B = [];
  return (b, pos)=>{
    m.visible = b > .02; if(!m.visible) return;
    for(const e of eyes){
      const n = e.xs.length, w = e.rx - e.lx, cz = [];
      // 目玉より手前に出るための、列ごとの目玉のいちばん手前
      for(let c=0;c<n;c++){ let z = -9; for(const v of e.E) if(Math.abs(base[v*3] - e.xs[c]) < w/n*1.3) z = Math.max(z, base[v*3+2] - .006*b); cz[c] = z; }
      const se = .82*b;                                                        // 上まぶたのふちの高さ（穴の上から下へ 0〜1）
      // 面の上の点: s は穴の上ふち(0)から下ふち(1)まで。ふくらみは、ふちで傾きが 0 になる形（境目が出ない）
      const surf = (c, s, out)=>{ const x = e.xs[c], q = (x - e.lx)/w, hx = Math.sin(Math.PI*q), bul = .0042*hx*hx, sn = Math.sin(Math.PI*s), ua = at(e.up, x, A), la = at(e.lo, x, B), mix = k=> ua[k] + (la[k] - ua[k])*s;
        let z = mix(1) + bul*sn*sn; const need = cz[c] + .0009; if(cz[c] > -9 && z < need) z += (need - z)*Math.min(1, hx*hx*4);
        const dy = la[0] - ua[0], gy = Math.abs(dy) > .002 ? bul*Math.PI*Math.sin(2*Math.PI*s)/dy : 0, gx = .0042*Math.PI*Math.sin(2*Math.PI*q)/w*sn*sn;
        // 陰影はふちの法線をつないで、上まぶたのふくらみの傾きを少しだけ足す
        const k = s < .83 ? .5 : 0; let nx = mix(4), ny = mix(5), nz = mix(6); const l0 = Math.hypot(nx, ny, nz) || 1; nx = nx/l0 - gx*k; ny = ny/l0 - gy*k; nz = nz/l0; const l1 = Math.hypot(nx, ny, nz) || 1;
        out[0] = x; out[1] = mix(0); out[2] = z; out[3] = mix(2); out[4] = mix(3); out[5] = nx/l1; out[6] = ny/l1; out[7] = nz/l1; return out; };
      const put = (i, c, s)=>{ const o = surf(c, s, put.o); P[i*3] = o[0]; P[i*3+1] = o[1]; P[i*3+2] = o[2]; T[i*2] = o[3]; T[i*2+1] = o[4]; N[i*3] = o[5]; N[i*3+1] = o[6]; N[i*3+2] = o[7]; }; put.o = [];
      for(let c=0;c<n;c++){ const i0 = e.off + c*(M + R + 2);
        for(let j=0;j<=M;j++) put(i0 + j, c, se*j/M);
        for(let j=0;j<=R;j++) put(i0 + M + 1 + j, c, 1 - (1 - se)*b*j/R); }
      // 上まつげは、下りてきたまぶたのふちに乗せる
      const k = Math.min(1, b*3), tmp = [];
      for(const v of rig.lashV){ const x = base[v*3]; if(x < e.lx - w*.25 || x > e.rx + w*.25) continue;
        const xc = Math.max(e.lx, Math.min(e.rx, x)), ua = at(e.up, xc, A), uy = ua[0], uz = ua[1], ly = at(e.lo, xc, B)[0]; if(base[v*3+1] < (uy + ly)/2) continue;
        let c = 0; while(c < n - 1 && e.xs[c] < xc) c++; const o = surf(c, se, tmp);
        // まぶたのふちに乗せ、上下の幅はたたむ（閉じたまつげは細く。二重の線はまつげに重なる）
        pos[v*3+1] = base[v*3+1] + (o[1] - uy) - (base[v*3+1] - uy)*.62*b; pos[v*3+2] = base[v*3+2] + (o[2] + .0012 + (base[v*3+2] - uz)*.3 - base[v*3+2])*k; }
    }
    for(const a of ['position', 'normal', 'uv']) g.attributes[a].needsUpdate = true;
  };
}
