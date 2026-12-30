// ---------- 離れた生き物は、面を間引いて描く（patch164 が index.html に差し込む）----------
// 頂点は近くの形と共有し、面の並び（index）だけを別に作る。同じ部品の中で、約4cm以内の頂点をひとつにまとめる（16m先では1〜2ドット）。
// 毛や糸のように細くて消えてしまう部品は、もとの面のまま残す。
var CREATURE_LOD = 16, _CL_CELL = .04, _clBudget = 0;
function _clGeo(mesh){
  const g = mesh.geometry, P = g.attributes.position, n = P.count, idx = g.index ? g.index.array : null, tri = (idx ? idx.length : n)/3;
  const sk = mesh.isSkinnedMesh && mesh.skeleton.update === _pfSkelUpdate ? mesh.skeleton.bones : null, SI = sk ? g.attributes.skinIndex : null;
  mesh.updateWorldMatrix(true, false);
  const sm = mesh.matrixWorld.getMaxScaleOnAxis(), bs = sk ? sk.map(b=> b.matrixWorld.getMaxScaleOnAxis()) : null;
  const rep = new Uint32Array(n), map = new Map();
  for(let i=0;i<n;i++){
    const b = SI ? SI.getX(i) : 0, q = (bs ? bs[b] : sm)/_CL_CELL, k = b + ',' + Math.round(P.getX(i)*q) + ',' + Math.round(P.getY(i)*q) + ',' + Math.round(P.getZ(i)*q);
    const r = map.get(k); if(r === undefined){ map.set(k, i); rep[i] = i; } else rep[i] = r;
  }
  const parts = new Map();                                                    // 部品ごとに、間引いた面ともとの面
  for(let t=0;t<tri;t++){
    const a = idx ? idx[t*3] : t*3, b = idx ? idx[t*3+1] : t*3+1, c = idx ? idx[t*3+2] : t*3+2, p = SI ? SI.getX(a) : 0;
    let e = parts.get(p); if(!e) parts.set(p, e = {all:[], low:[]}); e.all.push(a, b, c);
    const x = rep[a], y = rep[b], z = rep[c]; if(x !== y && y !== z && z !== x) e.low.push(x, y, z);
  }
  const out = []; for(const e of parts.values()){ const use = e.low.length < e.all.length*.12 ? e.all : e.low; for(let i=0;i<use.length;i++) out.push(use[i]); }
  if(out.length > tri*3*.8) return g;                                         // あまり減らないものは、そのまま
  const r = Math.random; Math.random = ()=> .5;                               // three.js の部品の番号づけに、世界を作る乱数を使わせない
  try{
    const lo = new THREE.BufferGeometry(); for(const k in g.attributes) lo.setAttribute(k, g.attributes[k]);
    lo.setIndex(out); if(!g.boundingSphere) g.computeBoundingSphere(); lo.boundingSphere = g.boundingSphere; return lo;
  }finally{ Math.random = r; }
}
function _clList(root){                                                       // 間引ける部品の一覧（体が小さい面数のもの・形が変わる表情のものは対象外）
  const out = [];
  root.traverse(m=>{
    if(!m.isMesh || m.isInstancedMesh || !m.layers.test(camera.layers)) return; const g = m.geometry;
    if(!g || !g.attributes.position || g.morphAttributes.position || g.groups.length > 1 || g.drawRange.count !== Infinity) return;
    if((g.index ? g.index.count : g.attributes.position.count) >= 600) out.push(m);
  });
  return out;
}
function _clSet(r, far){
  let done = true;
  for(const m of r._clList){
    const U = m.userData; if(!U.clHi) U.clHi = m.geometry;
    if(m.geometry !== U.clHi && m.geometry !== U.clLo) continue;              // ゲーム側が形を差し替えた部品は、さわらない
    if(far && !U.clLo){ if(_clBudget <= 0){ done = false; continue; } _clBudget--; try{ U.clLo = _clGeo(m); }catch(e){ U.clLo = U.clHi; } }
    m.geometry = far ? U.clLo : U.clHi;
  }
  if(done) r._clFar = far;
}
function _clFree(r){ for(const m of (r._clList || [])){ const U = m.userData; if(U.clLo && U.clLo !== U.clHi){ U.clLo.dispose(); U.clLo = null; } if(U.clHi) m.geometry = U.clHi; } }
