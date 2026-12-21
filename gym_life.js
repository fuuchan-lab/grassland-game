// ===== 体操着（ハーフパンツ）と、女性用のブルマ（patch24 が index.html に差し込む）=====
// 標準の服のズボンのメッシュから、ひざ上（ハーフパンツ）または太ももの付け根近く（ブルマ）より下の三角形を消して作る。
// 資料: 日本の体操着は白い半そでシャツに、紺のハーフパンツ。ブルマは太ももの付け根でぴったり止まる濃紺の短いパンツ。
function gymPrep(rig){
  if(rig._gy !== undefined) return rig._gy;
  const D = rig.D, m = rig.root.children.find(c=>c.isSkinnedMesh); let bi = -1; D.mats.forEach((mt,i)=>{ if(/Bottoms/.test(mt.n)) bi = i; });
  if(!m || bi < 0) return rig._gy = null;
  const g = m.geometry, p = g.attributes.position, idx = g.index, gr = D.groups[bi], s = gr[0], c = gr[1], verts = new Set();
  for(let i=s;i<s+c;i++) verts.add(idx.array[i]);
  const ys = {}, oy = {}, ox = {}, oz = {}, ring = new Set(); verts.forEach(v=>{ oy[v] = ys[v] = p.getY(v); ox[v] = p.getX(v); oz[v] = p.getZ(v); ring.add(Math.round(p.getY(v)*500)/500); });
  let ti = -1; D.mats.forEach((mt,i)=>{ if(/Tops/.test(mt.n)) ti = i; }); const tg = ti >= 0 ? D.groups[ti] : null, tys = {};
  if(tg) for(let i=tg[0];i<tg[0]+tg[1];i++){ const v = idx.array[i]; tys[v] = p.getY(v); }
  let ti2 = -1; D.mats.forEach((mt,i)=>{ if(/Tops/.test(mt.n)) ti2 = i; }); let bdi = -1; D.mats.forEach((mt,i)=>{ if(/_Body_/.test(mt.n)) bdi = i; }); const bmat = bdi >= 0 ? rig.mats[bdi] : null, tmat = ti2 >= 0 ? rig.mats[ti2] : null;
  const th = D.bones.find(b=>b.n === 'thighR'), cx = th ? Math.abs(th.o[0]) : .06, mat = rig.mats[bi];
  return rig._gy = {top:tmat, topO:tmat ? {map:tmat.map, em:tmat.emissiveMap} : null, body:bmat, bodyO:bmat ? {map:bmat.map, em:bmat.emissiveMap} : null, oy, tg, tys, torig:tg ? idx.array.slice(tg[0], tg[0]+tg[1]) : null, m, g, p, idx, s, c, orig:idx.array.slice(s, s+c), ys, ox, oz, ring:[...ring].sort((a,b)=>a-b), cx, mat, o:{map:mat.map, em:mat.emissiveMap, col:mat.color.getHex(), emc:mat.emissive.getHex(), emi:mat.emissiveIntensity}};
}
var _gymBodyTex = null;
var _gymTint = {};
function gymBodyTint(hex){                                                                          // 肌テクスチャの黒いペイント（ブルマの下地）を、選んだブルマの色にそろえた複製
  if(_gymTint[hex]) return _gymTint[hex];
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const tx = new THREE.CanvasTexture(cv); tx.anisotropy = 4; _gymTint[hex] = tx;
  const im = new Image(); im.onload = ()=>{ const c = cv.getContext('2d'); c.drawImage(im, 0, 0); const d = c.getImageData(0, 0, 1024, 1024), p = d.data, R = parseInt(hex.slice(1,3), 16), Gc = parseInt(hex.slice(3,5), 16), B = parseInt(hex.slice(5,7), 16);
    for(let i=0;i<p.length;i+=4){ const l = (p[i] + p[i+1] + p[i+2])/3; if(l > 225) continue; const a = Math.min(1, (225 - l)/165); p[i] = p[i]*(1 - a) + R*a; p[i+1] = p[i+1]*(1 - a) + Gc*a; p[i+2] = p[i+2]*(1 - a) + B*a; }
    c.putImageData(d, 0, 0); tx.needsUpdate = true; };
  im.src = GYM_TEX.v0; return tx;
}
function applyGym(rig){
  if(!rig || !rig.D) return; const G = gymPrep(rig); if(!G) return;
  const fem = !!rig.D.nb, kind = outfitId === 'bloomers' ? (fem ? 'bloomers' : 'gym') : outfitId === 'gym' ? 'gym' : '';
  const arr = G.idx.array, mat = G.mat;
  for(let i=0;i<G.c;i++) arr[G.s + i] = G.orig[i];
  if(G.tg) for(let i=0;i<G.tg[1];i++) arr[G.tg[0] + i] = G.torig[i];                                              // まず元に戻す
  G.verts || (G.verts = Object.keys(G.ys).map(Number));
  for(const v of G.verts){ G.p.setX(v, G.ox[v]); G.p.setY(v, G.oy[v]); G.p.setZ(v, G.oz[v]); }
  if(G.body){ G.body.map = G.bodyO.map; G.body.emissiveMap = G.bodyO.em; G.body.needsUpdate = true; } if(G.top){ G.top.map = G.topO.map; G.top.emissiveMap = G.topO.em; G.top.needsUpdate = true; }
  if(!kind){ mat.map = G.o.map; mat.emissiveMap = G.o.em; mat.color.setHex(G.o.col); mat.emissive.setHex(G.o.emc); mat.emissiveIntensity = G.o.emi; mat.needsUpdate = true; G.idx.needsUpdate = true; G.p.needsUpdate = true; return; }
  const saved = fem && kind === 'bloomers' && typeof GYM_TEX === 'object';                           // 女性ブルマ: エディタで保存した編集（テクスチャ3枚と消した面）をそのまま使う
  if(saved){
    G.tx = G.tx || {}; const tex = k=>{ if(!G.tx[k]){ G.tx[k] = new THREE.TextureLoader().load(GYM_TEX[k]); G.tx[k].anisotropy = 4; } return G.tx[k]; };
    if(G.body){ G.body.map = G.body.emissiveMap = tex('v0'); G.body.needsUpdate = true; } if(G.top){ G.top.map = G.top.emissiveMap = tex('v3'); G.top.needsUpdate = true; }
  }  const want = kind === 'bloomers' ? (fem ? .79 : .83) : (fem ? .64 : .69);
  let cut = G.ring[0]; for(const y of G.ring) if(Math.abs(y - want) < Math.abs(cut - want)) cut = y; cut -= .004;      // 三角形のならぶ段にそろえて切る
  if(saved){ G.sdel = G.sdel || new Set(GYM_DEL); for(const t of GYM_DEL){ const a = arr[t*3]; arr[t*3+1] = arr[t*3+2] = a; } }          // 消した面（シャツの裾を含む）はエディタの番号どおり
  if(saved){                                                                                         // 保存した編集のあと、正面に垂れ下がるベロやギザギザを、なめらかな裾の線で切りそろえる
    const hm = v=>.895 + .035*Math.min(1, Math.abs(G.ox[v])/.13);
    for(let i=0;i<G.c;i+=3){ const a = arr[G.s+i], b = arr[G.s+i+1], d = arr[G.s+i+2]; if(a === b) continue; if(G.ys[a] < hm(a) - .004 || G.ys[b] < hm(b) - .004 || G.ys[d] < hm(d) - .004) arr[G.s+i+1] = arr[G.s+i+2] = a; }      // 一か所でも線より下に出ている面は消す（とがった先を残さない）
  }
  if(kind === 'bloomers'){                                                                           // ブルマの裾はV型: 内もも側が低く、腰（外側）へ向かって斜めに高くなる
    const thr = v=>{ const t = Math.max(0, Math.min(1, (Math.abs(G.ox[v]) - G.cx + .07)/.17)); return cut + .005 - .018 + .115*t; }, keptV = new Set(), cutV = new Set();
    for(let i=0;i<G.c;i+=3){ const a = arr[G.s+i], b = arr[G.s+i+1], d = arr[G.s+i+2];
      if(saved ? G.sdel.has((G.s + i)/3) : (G.ys[a] < thr(a) - .001 || G.ys[b] < thr(b) - .001 || G.ys[d] < thr(d) - .001)){ cutV.add(a); cutV.add(b); cutV.add(d); arr[G.s+i] = arr[G.s+i+1] = arr[G.s+i+2] = a; }
      else { keptV.add(a); keptV.add(b); keptV.add(d); } }
    keptV.forEach(v=>{ if(cutV.has(v)) G.p.setY(v, thr(v)); });                                    // 切り口のふちの頂点を斜めの線にそろえて、ギザギザをなくす
  } else
  for(let i=0;i<G.c;i+=3){ const a = arr[G.s+i], b = arr[G.s+i+1], d = arr[G.s+i+2]; if(G.ys[a] < cut || G.ys[b] < cut || G.ys[d] < cut) arr[G.s+i] = arr[G.s+i+1] = arr[G.s+i+2] = a; }
  if(G.tg && !saved){ const top = G.ring[G.ring.length-1] - .075; for(let i=0;i<G.tg[1];i+=3){ const o = G.tg[0]+i, a = arr[o], b = arr[o+1], d = arr[o+2]; if(G.tys[a] < top || G.tys[b] < top || G.tys[d] < top) arr[o] = arr[o+1] = arr[o+2] = a; } }       // シャツの裾はズボンの中に入れる（ウエストより下のシャツを消す）
  if(kind === 'bloomers'){                                                                           // ブルマは足にぴったり: 太ももの幅をせばめる
    for(const v of G.verts){ const y = G.ys[v]; if(y > .93) continue; const f = .88 + .12*Math.min(1, Math.max(0, (y - .8)/.13)), c0 = (G.ox[v] < 0 ? -1 : 1)*G.cx; G.p.setX(v, c0 + (G.ox[v] - c0)*f); G.p.setZ(v, G.oz[v]*f); }
  }
  const col = kind === 'bloomers' ? 0x101012 : 0x17171a;
  const bcol = (typeof design === 'object' && design && design.bloomers && design.bloomers.color) || '#101012';
  if(saved && bcol.toLowerCase() !== '#101012'){ if(G.body){ const bt = gymBodyTint(bcol.toLowerCase()); G.body.map = G.body.emissiveMap = bt; G.body.needsUpdate = true; } mat.map = mat.emissiveMap = null; mat.color.set(bcol); mat.emissive.set(bcol); mat.emissiveIntensity = .3; mat.needsUpdate = true; G.idx.needsUpdate = true; G.p.needsUpdate = true; return; }   // ブルマの色を変えたときは、その色の無地にする
  if(saved){ G.tx.v1 = G.tx.v1 || new THREE.TextureLoader().load(GYM_TEX.v1); G.tx.v1.anisotropy = 4; mat.map = mat.emissiveMap = G.tx.v1; mat.color.setHex(G.o.col); mat.emissive.setHex(G.o.emc); mat.emissiveIntensity = G.o.emi; mat.needsUpdate = true; G.idx.needsUpdate = true; G.p.needsUpdate = true; return; }
  mat.map = null; mat.emissiveMap = null; mat.color.setHex(col); mat.emissive.setHex(col); mat.emissiveIntensity = .3; mat.needsUpdate = true; G.idx.needsUpdate = true; G.p.needsUpdate = true;
}