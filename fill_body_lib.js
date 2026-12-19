// 体のメッシュ（肌）は、服で隠れる胸まわり・肩に穴があいている。その穴をふさぐ三角形を足す（patch33 が使う）。
// 穴の縁（境界の輪）を見つけ、胸は「おなかの輪」と「首の下の輪」を帯でつなぎ、肩（うでの切り口）はドーム形にふさぐ。性器・乳首は作らない。
function fillBody(D){
  const dec = s => new Uint8Array(Buffer.from(s, 'base64')), enc = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
  const nv = D.nv, nf = D.nf, pb = dec(D.p), ub = dec(D.u), nb = dec(D.n), sib = dec(D.si), swb = dec(D.sw), ib = dec(D.i);
  const dp = new DataView(pb.buffer, pb.byteOffset), di = new DataView(ib.buffer, ib.byteOffset);
  const P = (v, c)=> dp.getInt16((v*3 + c)*2, true)/1e4, I = i=> di.getUint16(i*2, true);
  const g0 = D.groups[0], key = v=> Math.round(P(v,0)*2000) + ',' + Math.round(P(v,1)*2000) + ',' + Math.round(P(v,2)*2000);
  const E = new Map(), rep = new Map();
  for(let t=g0[0]/3; t<(g0[0]+g0[1])/3; t++){ const vs = [I(t*3), I(t*3+1), I(t*3+2)]; for(let q=0;q<3;q++){ const a = key(vs[q]), b = key(vs[(q+1)%3]); rep.set(a, vs[q]); const e = a < b ? a + '|' + b : b + '|' + a; E.set(e, (E.get(e) || 0) + 1); } }
  const adj = new Map(); for(const [e, c] of E) if(c === 1){ const [a, b] = e.split('|'); (adj.get(a) || adj.set(a, []).get(a)).push(b); (adj.get(b) || adj.set(b, []).get(b)).push(a); }
  const seen = new Set(), loops = [];
  for(const s of adj.keys()){ if(seen.has(s)) continue; const cyc = [s]; seen.add(s); let prev = null, cur = s;
    for(;;){ const nx = adj.get(cur).find(x=> x !== prev && !seen.has(x)); if(!nx) break; seen.add(nx); cyc.push(nx); prev = cur; cur = nx; } loops.push(cyc.map(k=> rep.get(k))); }
  const info = loops.map(l=>{ let cx = 0, cy = 0, cz = 0, mn = 9, mx = -9; l.forEach(v=>{ cx += P(v,0); cy += P(v,1); cz += P(v,2); mn = Math.min(mn, P(v,1)); mx = Math.max(mx, P(v,1)); }); return {l, n:l.length, cx:cx/l.length, cy:cy/l.length, cz:cz/l.length, mn, mx}; });
  const belly = info.find(o=> o.n === 26), neck = info.find(o=> o.n === 32), arms = info.filter(o=> o.n === 12);
  if(!belly || !neck || arms.length !== 2) return D;
  const nvx = [], tri = []; // 新しい頂点（元の頂点のコピー）と三角形
  let uv0 = null;                                                                                     // 肌色が確実に入っている場所: おなかの輪に接する三角形の、UVの中心
  for(let t=g0[0]/3; t<(g0[0]+g0[1])/3 && !uv0; t++){ const vs = [I(t*3), I(t*3+1), I(t*3+2)]; if(vs.includes(belly.l[0])){ let su = 0, sv = 0; vs.forEach(v=>{ su += ub[v*4] | (ub[v*4+1] << 8); sv += ub[v*4+2] | (ub[v*4+3] << 8); }); uv0 = [Math.round(su/3), Math.round(sv/3)]; } }
  const addV = (src, x, y, z, nx, ny, nz)=>{ nvx.push({src, x, y, z, nx, ny, nz}); return nv + nvx.length - 1; };
  const cz0 = (belly.cz + neck.cz)/2, cx0 = 0;
  const ring = (o, up)=>{ const a = o.l.map(v=>({v, ang:Math.atan2(P(v,2) - cz0, P(v,0) - cx0)})); a.sort((p, q)=> p.ang - q.ang);
    return a.map(r=>{ const x = P(r.v,0), y = P(r.v,1), z = P(r.v,2), dx = x - cx0, dz = z - cz0, L = Math.hypot(dx, dz) || 1; return {id:addV(r.v, x, y, z, dx/L, up, dz/L), ang:r.ang}; }); };
  const A = ring(belly, 0), B = ring(neck, 0);
  // 胸の帯: 2つの輪を角度の順にジッパーのようにつなぐ（角度は一周ぶん連続になるよう直す）
  { const un = arr=>{ let off = 0, last = -9; return arr.map(r=>{ let u = r.ang + off; if(u < last){ off += 2*Math.PI; u += 2*Math.PI; } last = u; return u; }); };
    let k0 = 0, bd = 9; B.forEach((r, k)=>{ const d = Math.abs(r.ang - A[0].ang); if(d < bd){ bd = d; k0 = k; } }); const Br = B.slice(k0).concat(B.slice(0, k0)), ua = un(A), ub2 = un(Br), n1 = A.length, n2 = Br.length;
    ua.push(ua[0] + 2*Math.PI); ub2.push(ub2[0] + 2*Math.PI); let i = 0, j = 0;
    while(i < n1 || j < n2){ const a0 = A[i % n1], b0 = Br[j % n2], a1 = A[(i + 1) % n1], b1 = Br[(j + 1) % n2];
      if(j >= n2 || (i < n1 && ua[i + 1] <= ub2[j + 1])){ tri.push(a0.id, a1.id, b0.id); i++; } else { tri.push(b0.id, a0.id, b1.id); j++; } } }  // 肩: うでの切り口をドーム形にふさぐ
  for(const o of arms){ const sd = o.cx > 0 ? 1 : -1, ids = o.l.map(v=> addV(v, P(v,0), P(v,1), P(v,2), sd*.6, .8, 0)), c = addV(o.l[0], o.cx, o.cy + .035, o.cz, sd*.3, 1, 0);
    for(let k=0;k<ids.length;k++) tri.push(ids[k], ids[(k+1) % ids.length], c); }
  // 配列に書きもどす
  const NV = nv + nvx.length, np = new Uint8Array(NV*3*2), nu = new Uint8Array(NV*2*2), nn = new Uint8Array(NV*3), nsi = new Uint8Array(NV*4), nsw = new Uint8Array(NV*4);
  np.set(pb.subarray(0, nv*6)); nu.set(ub.subarray(0, nv*4)); nn.set(nb.subarray(0, nv*3)); nsi.set(sib.subarray(0, nv*4)); nsw.set(swb.subarray(0, nv*4));
  const dnp = new DataView(np.buffer);
  nvx.forEach((q, k)=>{ const v = nv + k; dnp.setInt16((v*3)*2, Math.round(q.x*1e4), true); dnp.setInt16((v*3+1)*2, Math.round(q.y*1e4), true); dnp.setInt16((v*3+2)*2, Math.round(q.z*1e4), true);
    nu[v*4] = uv0[0] & 255; nu[v*4+1] = uv0[0] >> 8; nu[v*4+2] = uv0[1] & 255; nu[v*4+3] = uv0[1] >> 8;
    const L = Math.hypot(q.nx, q.ny, q.nz) || 1; nn[v*3] = Math.round(q.nx/L*127) & 255; nn[v*3+1] = Math.round(q.ny/L*127) & 255; nn[v*3+2] = Math.round(q.nz/L*127) & 255;
    for(let c=0;c<4;c++){ nsi[v*4+c] = sib[q.src*4+c]; nsw[v*4+c] = swb[q.src*4+c]; } });
  const end0 = g0[0] + g0[1], nt = tri.length, oldI = new Uint16Array(ib.buffer.slice(ib.byteOffset, ib.byteOffset + nf*6)), ni = new Uint16Array(nf*3 + nt);
  ni.set(oldI.subarray(0, end0)); ni.set(tri, end0); ni.set(oldI.subarray(end0), end0 + nt);
  const o = JSON.parse(JSON.stringify(D)); o.nv = NV; o.nf = nf + nt/3; o.p = enc(np); o.u = enc(nu); o.n = enc(nn); o.si = enc(nsi); o.sw = enc(nsw); o.i = enc(ni);
  o._shift = [end0/3, nt/3];
  o.groups = D.groups.map((g, i)=> i === 0 ? [g[0], g[1] + nt] : [g[0] + nt, g[1]]);
  return o;
}
module.exports = {fillBody};
