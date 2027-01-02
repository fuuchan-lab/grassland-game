// ---------- 使い終わった形を手放す（patch195 が index.html に差し込む）----------
// three.js は、一度描いた形を dispose() するまで GPU とメモリに持ち続ける。遠ざかって消えた生き物・家などの形が、歩くほどたまっていた。
// 描いた形を覚えておき、世界のどこにも使われなくなって2回の見回り（30秒ほど）が過ぎたら手放す。
// 使い回しの形を手放しても、次に描くときに three.js が GPU へ送り直すだけなので、見た目も動きも変わらない。
var _gcLive = new Set(), _gcSeen = new WeakMap(), _gcNo = 1, _gcStack = null, _gcKill = [], _gcAt = 0;
{ const P = THREE.BufferGeometry.prototype, add = P.addEventListener, del = P.dispose;
  P.addEventListener = function(type, f){ if(type === 'dispose') _gcLive.add(this); return add.call(this, type, f); };      // three.js は、初めて描くときにこれを呼ぶ
  P.dispose = function(){ _gcLive.delete(this); return del.call(this); }; }
const _gcKey = g=> g.attributes.position || g;                                // 間引いた形は、頂点をもとの形と共有している。いっしょに数える
function _gcTick(){                                                          // 毎コマ少しずつ
  if(_gcKill.length){ for(let i=0;i<10 && _gcKill.length;i++){ const g = _gcKill.pop(); if(_gcLive.has(g)) g.dispose(); } return; }
  if(!_gcStack){ const now = performance.now(); if(now < _gcAt) return; _gcAt = now + 15000; _gcNo++; _gcStack = [scene]; }
  const S = _gcStack;
  for(let n=0;n<600 && S.length;n++){
    const o = S.pop(), g = o.geometry; for(const c of o.children) S.push(c);
    if(g && g.attributes){ _gcSeen.set(_gcKey(g), _gcNo); const u = g.userData, b = u.lod || u.base; if(b && b.attributes) _gcSeen.set(_gcKey(b), _gcNo); }
  }
  if(S.length) return; _gcStack = null;
  for(const g of _gcLive){ const k = _gcKey(g), s = _gcSeen.get(k); if(s === undefined) _gcSeen.set(k, _gcNo); else if(s < _gcNo - 1) _gcKill.push(g); }
}
