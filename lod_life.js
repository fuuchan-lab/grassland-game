// ---------- 遠くの植物は、面を間引いた形で描く（patch162 が index.html に差し込む）----------
// 頂点のデータは近くの形と共有し、面の並び（index）だけを別に持つので、メモリも読み込みもほとんど増えない。株の位置・数・色は変わらない
const LOD_D = 60, SMALL_D = 80;                                        // 区画の中心までの距離: これより遠ければ間引いた形 / 小さな部品（りんごの軸・木いちご・枯れ枝）は描かない
function _quiet(f){ const r = Math.random; Math.random = ()=> .5; try{ return f(); }finally{ Math.random = r; } }      // three.js の部品の番号づけに、世界を作る乱数を使わせない（使うと地形が変わる）
function _lod(geo, idx){
  if(!geo.boundingSphere) geo.computeBoundingSphere();
  const g = _quiet(()=> new THREE.BufferGeometry());
  for(const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
  g.setIndex(idx); g.boundingSphere = geo.boundingSphere; g.userData.base = geo; geo.userData.lod = g; return geo;
}
function _lodStrip(idx, b, n, cols){                                    // 帯（n 段・横 cols 点）: 両はしの点だけで、段を減らしてつなぐ
  const rows = n <= 2 ? [0, n] : n <= 4 ? [0, n - 1, n] : n <= 6 ? [0, Math.ceil(n/2), n] : [0, 2, 4, n], w = cols - 1;
  for(let i=0;i<rows.length-1;i++){ const o = b + rows[i]*cols, p = b + rows[i+1]*cols; idx.push(o, p, o + w, o + w, p, p + w); }
}
function _lodTube(idx, b, seg, step){                                   // 円柱（高さ1段・toNonIndexed のあと）: 側面だけを、少ない角数で
  for(let x=0;x<seg;x+=step){ const e = Math.min(seg, x + step) - 1; idx.push(b + x*6, b + x*6 + 1, b + e*6 + 2, b + x*6 + 1, b + e*6 + 4, b + e*6 + 2); }
}
function _lodLathe(geo, P, seg, rows, cols){                            // 回転体: 段と角数を減らす
  const idx = []; for(let i=0;i<cols.length-1;i++) for(let j=0;j<rows.length-1;j++){ const a = rows[j] + cols[i]*P, b = rows[j] + cols[i+1]*P, c = rows[j+1] + cols[i+1]*P, d = rows[j+1] + cols[i]*P; idx.push(a, b, d, b, c, d); }
  return _lod(geo, idx);
}
