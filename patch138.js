// patch138: ウサギ・ザリガニの更新で、動いていないときは地面の高さ(heightAt)を計算し直さない（v8.8 -> v8.9）。動きは完全に同じ。
//  patch137 の _birdH（同じ場所・同じ洞窟状態なら前の結果を使う）を、そのまま使い回す。
// 使い方: node patch138.js index.html   ※patch137適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 80)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '8.8';", "const GAME_VERSION = '8.9';");
rep("  r.y = heightAt(r.x, r.z);\n", "  r.y = _birdH(r, r.x, r.z);\n");
t = t.split("  s.y = heightAt(s.x, s.z);\n").join("  s.y = _birdH(s, s.x, s.z);\n");  // スケルトン・ザリガニの2か所
fs.writeFileSync(f, t);
