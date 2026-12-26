// patch127: 高さ計算の重複を省く（v7.8 -> v7.9）。結果は1ビットも変わらない。
//  - heightBase / seaD は、同じ地点を続けて呼ばれることが多い（魚の seaOK → heightAt、heightAt の中の seaD など）ので、直前の1地点だけ覚える。
//    （どちらも地形の定数だけで決まる関数。heightBase は池が確定する RUINS_ON のあとだけ覚える）
//  - relief: 山・丘の中心から遠い（x方向だけで d>=1 が確実な）ものは、Math.hypot を呼ぶ前に飛ばす。
// 使い方: node patch127.js index.html   ※patch126 適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 80)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '7.8';", "const GAME_VERSION = '7.9';");
rep("const seaD = (x, z)=> SEA_DIR.x*x + SEA_DIR.z*z - SEA_COAST + (fbm(x*.011+5, z*.011+9, 2) - .5)*70;",
    "let _sdx = NaN, _sdz = NaN, _sdv = 0;\nconst seaD = (x, z)=>{ if(x === _sdx && z === _sdz) return _sdv; _sdx = x; _sdz = z; return _sdv = SEA_DIR.x*x + SEA_DIR.z*z - SEA_COAST + (fbm(x*.011+5, z*.011+9, 2) - .5)*70; };");
rep("function heightBase(x, z){\n  const rel = relief(x, z);",
    "let _hbx = NaN, _hbz = NaN, _hbv = 0, _hbn = -1;\nfunction heightBase(x, z){\n  if(!RUINS_ON) return _heightBase0(x, z);\n  if(x === _hbx && z === _hbz && _hbn === extraPonds.length) return _hbv;\n  const v = _heightBase0(x, z); _hbx = x; _hbz = z; _hbn = extraPonds.length; return _hbv = v;\n}\nfunction _heightBase0(x, z){\n  const rel = relief(x, z);");
rep("const dd = Math.hypot(x-b.x, z-b.z)/b.r; if(dd*.77 >= 1) continue;", "const bx = x-b.x, br = b.r*1.3; if(bx >= br || -bx >= br) continue;                    // x方向だけで遠すぎるものは、hypot も要らない\n    const dd = Math.hypot(bx, z-b.z)/b.r; if(dd*.77 >= 1) continue;");
fs.writeFileSync(f, t);
