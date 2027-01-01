// ---------- 近くの木だけを返す（patch192 が index.html に差し込む）----------
// 世界の木は約2,000本。生き物ごとに毎コマ全部を調べるのをやめ、12m の升目ごとに「升目の外側8mまでの木」を覚えておく。
// 並びは trees と同じなので、当たり判定の結果は、全部を調べたときとまったく同じ。木を並べ直したとき（updateChunks）に捨てる。
var _tnMap = new Map(), _tnPeach = null, _tnX = NaN, _tnZ = NaN, _tnL = null;
function _treesReset(){ _tnMap.clear(); _tnPeach = null; _tnX = _tnZ = NaN; _tnL = null; }
function _treesNear(x, z){
  const cx = Math.floor(x/12), cz = Math.floor(z/12); if(cx === _tnX && cz === _tnZ) return _tnL;
  const k = cx*4194304 + cz; let l = _tnMap.get(k);
  if(l === undefined){
    l = []; const x0 = cx*12 - 8, x1 = x0 + 28, z0 = cz*12 - 8, z1 = z0 + 28;
    for(const t of trees) if(t.x >= x0 && t.x <= x1 && t.z >= z0 && t.z <= z1) l.push(t);
    _tnMap.set(k, l);
  }
  _tnX = cx; _tnZ = cz; return _tnL = l;
}
function _treesPeach(){ return _tnPeach || (_tnPeach = trees.filter(t=> t.peach)); }
