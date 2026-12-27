// patch139: 起動時のカニのテクスチャ(crabCanvas)を速くする（v8.9 -> v9.0）。絵は1ビットも変わらない。
//  ノイズ _cn は、格子点ごとの乱数 f(整数,整数) を Math.sin で毎回計算していた（1ピクセルで約28回、512×512×2枚）。
//  格子点の値は整数の組で決まるので、表に覚えて使い回す。式は元と同じなので、結果は完全に同じ。
// 使い方: node patch139.js index.html   ※patch138適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 80)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '8.9';", "const GAME_VERSION = '9.0';");
const a = t.indexOf("function crabCanvas(kind){"), b = t.indexOf("const _cm = (a, b, t)=>", a);
if(a < 0 || b < 0 || t.indexOf("function crabCanvas(kind){", a + 1) >= 0) throw new Error('crabCanvas range');
let body = t.slice(a, b);
const nCf = body.split('_cf(').length - 1, nCn = body.split('_cn(').length - 1;
if(nCf !== 2 || nCn !== 1) throw new Error('crabCanvas uses: ' + nCf + ',' + nCn);
body = body.split('_cf(').join('_cfT(').split('_cn(').join('_cnT(');
const helper = `const _cnTab = {}, _CNN = 176;                                              // 格子点の乱数の表（s ごと）。範囲外は表を使わず、その場で計算
const _cnT = (x, y, s)=>{
  const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, su = u*u*(3 - 2*u), sv = v*v*(3 - 2*v);
  let T = _cnTab[s]; if(!T) T = _cnTab[s] = new Float64Array(_CNN*_CNN).fill(NaN);
  const g = (a, b)=>{ if(a >= 0 && b >= 0 && a < _CNN && b < _CNN){ const i = b*_CNN + a, c = T[i]; if(c === c) return c; const k = Math.sin(a*127.1 + b*311.7 + s*74.7)*43758.5453; return T[i] = k - Math.floor(k); }
    const k = Math.sin(a*127.1 + b*311.7 + s*74.7)*43758.5453; return k - Math.floor(k); };
  return (g(xi, yi)*(1 - su) + g(xi+1, yi)*su)*(1 - sv) + (g(xi, yi+1)*(1 - su) + g(xi+1, yi+1)*su)*sv; };
const _cfT = (x, y, s)=> _cnT(x, y, s)*.5 + _cnT(x*2.1, y*2.1, s+1)*.3 + _cnT(x*4.3, y*4.3, s+2)*.2;
`;
t = t.slice(0, a) + helper + body + t.slice(b);
fs.writeFileSync(f, t);
