// patch55: 胸を大きくしたときの尖りをおさえる + 村人の目のハイライト(villager_life.js) + 目の形 (v4.0 -> v4.1 の続き。バージョンは patch54 が付ける)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("function bustWeights(bD, n){", fs.readFileSync(__dirname + '/bust_round.js', 'utf8') + "function bustWeights(bD, n){");
rep("rig.setBust = s=>{ const k = s - 1; for(let n=0;n<bI.length;n++){ const i = bI[n]*3, d = n*6; pos[i] = base[i] = pos0[i] + k*bD[d]*1e-4; pos[i+1] = base[i+1] = pos0[i+1] + k*bD[d+1]*1e-4; pos[i+2] = base[i+2] = pos0[i+2] + k*bD[d+2]*1e-4;",
    "rig.setBust = s=>{ const k = s - 1; for(let n=0;n<bI.length;n++){ const i = bI[n]*3, d = n*6, kk = bustScale(k, bW[n]); pos[i] = base[i] = pos0[i] + kk*bD[d]*1e-4; pos[i+1] = base[i+1] = pos0[i+1] + kk*bD[d+1]*1e-4; pos[i+2] = base[i+2] = pos0[i+2] + kk*bD[d+2]*1e-4;");
rep("piece.setBust = s=>{ piece._k = s - 1; const k = s - 1; for(let n=0;n<bI.length;n++){ const i = bI[n]*3, d = n*6; pos[i] = p0[i] + k*bD[d]*1e-4; pos[i+1] = p0[i+1] + k*bD[d+1]*1e-4; pos[i+2] = p0[i+2] + k*bD[d+2]*1e-4;",
    "piece.setBust = s=>{ piece._k = s - 1; const k = s - 1; for(let n=0;n<bI.length;n++){ const i = bI[n]*3, d = n*6, kk = bustScale(k, bW[n]); pos[i] = p0[i] + kk*bD[d]*1e-4; pos[i+1] = p0[i+1] + kk*bD[d+1]*1e-4; pos[i+2] = p0[i+2] + kk*bD[d+2]*1e-4;");
rep("pos[i+1] = p0[i+1] + piece._k*bD[d+1]*1e-4 + oy*w; pos[i+2] = p0[i+2] + piece._k*bD[d+2]*1e-4 + oz*w;", "const kk = bustScale(piece._k, bW[n]); pos[i+1] = p0[i+1] + kk*bD[d+1]*1e-4 + oy*w; pos[i+2] = p0[i+2] + kk*bD[d+2]*1e-4 + oz*w;");
fs.writeFileSync(f, h);
