// 胸を大きくしたとき先端だけが伸びて尖るのをふせぐ: 変位の大きい頂点（先端）ほど伸びを少し抑え、まるいドームにする
function bustScale(k, w){ if(k <= 0) return k; const c = Math.min(.34, .28*k), q = w*w; return k*(1 - c*q) ; }
