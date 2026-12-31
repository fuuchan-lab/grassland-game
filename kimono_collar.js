  const cy = neckY - .02*s, yb = hipsY + .2*s;
  const mk = (color, name, order)=>{ const m = new THREE.MeshLambertMaterial({color, side:THREE.DoubleSide, emissive:0x1c1b18}); m.name = name; m.polygonOffset = true; m.polygonOffsetFactor = -order; m.polygonOffsetUnits = -order; return m; };
  const han = mk(0xfbfaf6, '', 3), under = mk(0xd8d2c4, 'eri', 4), underL = mk(0x8a857a, 'eriLine', 5), over = mk(0xd8d2c4, 'eri', 7), overL = mk(0x8a857a, 'eriLine', 8);
  const add = (pts, nrm, w, mat, lift)=>{ if(pts.length < 5) return; const q = pts.map((p, i)=> p.clone().addScaledVector(nrm[i], lift)); acc.push({bone:'J_Bip_C_UpperChest', geo:ribbon(q, nrm, w, 'J_Bip_C_UpperChest'), mat}); };
  // 衿の線: 胸の表面をなぞる（x0 から x1、高さ y0 から y1）
  const trace = (x0, x1, y0, y1)=>{ const pts = [], nn = []; for(let i=0;i<=18;i++){ const t = i/18, x = (x0 + (x1 - x0)*t)*s, y = y0 + (y1 - y0)*t, h = hit(new V(x, y, 2), new V(0, 0, -1)); if(h){ pts.push(h.p); nn.push(h.n); } } return {pts, nn}; };
  // 帯の1本: 衿の帯と、その両側のふちの線
  const band = (p, w, mat, line, lift)=>{ add(p.pts, p.nn, w, mat, lift); for(const k of [-1, 1]){ const e = p.pts.map((q, i)=>{ const d = new V().subVectors(p.pts[Math.min(i+1, p.pts.length-1)], p.pts[Math.max(i-1, 0)]).normalize(), bi = new V().crossVectors(d, p.nn[i]).normalize(); return q.clone().addScaledVector(bi, k*w/2); }); add(e, p.nn, .0055*s, line, lift + .0015); } };
  // 首のまわり（背中側〜肩）: 後ろ衿と、内側の半衿
  const ring = (r, drop)=>{ const pts = [], nn = []; for(let a=1.25; a<=Math.PI*2 - 1.24; a+=.19){ const o = new V(Math.sin(a)*r*s, cy + .25, -.035*s + Math.cos(a)*(r - .01)*s), h = hit(o, new V(0, -1, 0)); if(h && Math.abs(h.p.y - (cy - drop)) < .07*s){ pts.push(h.p); nn.push(h.n); } } return {pts, nn}; };
  { const a = ring(.072, 0); add(a.pts, a.nn, .02*s, han, .004); band(ring(.096, .01*s), .032*s, under, underL, .006); }
  // 襟元は素肌（合わせ目の上の V の部分）。その両ふちに、白い半衿を細くのぞかせる
  { const cols = 10, rows = [], pos = [], idx = [], bn = bone('J_Bip_C_UpperChest');
    for(let j=0;j<=24;j++){ const f = -.24 + .72*j/24, y = cy - (cy - yb)*f, xl = Math.min(-.064 + .1226*Math.max(0, f) + .008, -.002), xr = Math.max(.064 - .134*Math.max(0, f) - .008, .002), row = [];
      for(let i=0;i<=cols;i++){ const h = hit(new V((xl + (xr - xl)*i/cols)*s, y, 2), new V(0, 0, -1)); if(!h || h.p.z < -.01) break; row.push(h.p.addScaledVector(h.n, .0162)); }      // 首の穴で当たらない段は、とばす
      if(row.length === cols + 1) rows.push(row); }
    for(const row of rows) for(const q of row){ const p = q.clone(); bn.worldToLocal(p); pos.push(p.x, p.y, p.z); }
    for(let j=0;j<rows.length-1;j++) for(let i=0;i<cols;i++){ const o = j*(cols+1) + i; idx.push(o, o+cols+1, o+1, o+1, o+cols+1, o+cols+2); }
    if(idx.length){ const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      const skin = mk(0xdcbba6, '', 4); skin.emissive.setHex(0x2a1b14); acc.push({bone:'J_Bip_C_UpperChest', geo, mat:skin}); } }
  add(trace(-.039, -.001, cy, cy - (cy - yb)*.33).pts, trace(-.039, -.001, cy, cy - (cy - yb)*.33).nn, .01*s, han, .0075);
  add(trace(.047, .006, cy, cy - (cy - yb)*.31).pts, trace(.047, .006, cy, cy - (cy - yb)*.31).nn, .01*s, han, .008);
  // 掛け衿: 左前（向かって右が上）。下の衿は合わせ目の下へもぐり、上の衿は帯の下まで通る
  band(trace(-.064, .012, cy, cy - (cy - yb)*.62), .044*s, under, underL, .006);
  band(trace(.064, -.07, cy, yb), .046*s, over, overL, .012);

