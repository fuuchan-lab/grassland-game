// v6.8.1: カニの干し肉ドロップを2倍（4～6個）。地図に遺跡を表示（始まりの遺跡・塔の遺跡）
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '6.8'", "const GAME_VERSION = '6.8.1'");
rep("const n = 2 + Math.floor(Math.random()*2); for(let i=0;i<n;i++) dropItem('meat', c.x, c.y + .8, c.z, false); inv.gold += 50;",
    "const n = 4 + Math.floor(Math.random()*3); for(let i=0;i<n;i++) dropItem('meat', c.x, c.y + .8, c.z, false); inv.gold += 50;");
rep("  // 自分（向きの矢印）\n", `  // 遺跡
  if(typeof cellRuin === 'function' && RUINS_ON){
    const list = START_RUIN ? [RUIN, START_RUIN] : [RUIN];
    for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){ const u = cellRuin(i, j); if(u) list.push(u); }
    for(const u of list){
      const sx = X(u.x), sz = Z(u.z); if(sx < -20 || sx > W + 20 || sz < -20 || sz > W + 20) continue;
      const rr = Math.max(6, 12*sc), col = u.temple ? '#d9a8ff' : '#f2f2ea';
      c.fillStyle = col; c.strokeStyle = '#2a2430'; c.lineWidth = 2; c.beginPath(); c.moveTo(sx, sz - rr); c.lineTo(sx + rr, sz); c.lineTo(sx, sz + rr); c.lineTo(sx - rr, sz); c.closePath(); c.fill(); c.stroke();
      if(span <= 1600){ const name = u.temple ? '塔の遺跡' : '始まりの遺跡'; c.font = 'bold 12px sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeText(name, sx, sz + rr + 13); c.fillText(name, sx, sz + rr + 13); c.textAlign = 'left'; }
    }
  }
  // 自分（向きの矢印）
`);
fs.writeFileSync(f, h);
