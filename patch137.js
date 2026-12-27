// patch137: 鳥の更新で、同じ場所の地面の高さ(heightAt)を毎フレーム計算し直さない（v8.7 -> v8.8）。動きは完全に同じ。
//  とまっている・歩いている鳥は位置が変わらないので、前フレームの結果を使う。洞窟の中かどうか(self._ctd)や高さ(self._py)が変わったら取り直す。
// 使い方: node patch137.js index.html   ※patch136適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 80)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '8.7';", "const GAME_VERSION = '8.8';");
rep("function updateBirds(dt, t){",
`function _birdH(b, x, z){                                           // 鳥の足もとの高さ。同じ場所・同じ洞窟状態なら前の結果を使う
  if(b._hx === x && b._hz === z && b._hc === self._ctd && b._hy === self._py) return b._hh;
  b._hx = x; b._hz = z; b._hc = self._ctd; b._hy = self._py; return b._hh = heightAt(x, z);
}
function updateBirds(dt, t){`);
rep("        b.pos.y = heightAt(b.pos.x,b.pos.z) + b.legH*b.sc;", "        b.pos.y = _birdH(b, b.pos.x, b.pos.z) + b.legH*b.sc;");
rep("    { const fl = Math.max(heightAt(b.pos.x, b.pos.z), WATER);", "    { const fl = Math.max(_birdH(b, b.pos.x, b.pos.z), WATER);");
fs.writeFileSync(f, t);
