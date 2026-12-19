// patch22: 女性アバターのウエストをさらに細く（胸は 0% が最小＝男性並みの平らさのまま）(v2.7 -> v2.7.1)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 70)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '2.7';", "const GAME_VERSION = '2.7.1';");
// 胴（hips/torso）の骨に付いた頂点だけ、腰まわりの高さ 1.03〜1.31m で左右・前後を内側へ寄せる（腕・髪・脚・しっぽは動かさない）
const slim = "function slimWaist(pos, si, sw, nv, bn){\n  const dom = i=>{ let b = 0, w = 0; for(let k=0;k<4;k++) if(sw[i*4+k] > w){ w = sw[i*4+k]; b = si[i*4+k]; } return bn[b]; };\n  let zs = 0, zn = 0; for(let i=0;i<nv;i++){ const y = pos[i*3+1]; if(y > 1.05 && y < 1.3 && dom(i) === 'torso'){ zs += pos[i*3+2]; zn++; } } const zc = zn ? zs/zn : 0;\n  for(let i=0;i<nv;i++){ const y = pos[i*3+1], t = (y - 1.03)/.28; if(t <= 0 || t >= 1) continue; const d = dom(i); if(d !== 'torso' && d !== 'hips') continue;\n    const w = Math.pow(Math.sin(Math.PI*t), 1.3); pos[i*3] *= 1 - .24*w; pos[i*3+2] = zc + (pos[i*3+2] - zc)*(1 - .16*w); }\n}\n";
rep("function buildPlayerRig(D){", slim + "function buildPlayerRig(D){");
rep("for(let i=0;i<D.nf*3;i++) idx[i] = di.getUint16(i*2, true);", "for(let i=0;i<D.nf*3;i++) idx[i] = di.getUint16(i*2, true);\n  if(D.nb) slimWaist(pos, si, sw, nv, D.bones.map(b=>b.n));");
rep("for(let i=0;i<G.nf*3;i++) idx[i] = di.getUint16(i*2, true);", "for(let i=0;i<G.nf*3;i++) idx[i] = di.getUint16(i*2, true);\n    if(D.nb) slimWaist(pos, si, sw, nv, D.bones.map(b=>b.n));");
fs.writeFileSync(f, h); console.log('OK');
