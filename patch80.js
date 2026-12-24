// patch80: 人魚の歌を3曲に・仲間は先に歌い出した曲に合わせる・大きな岩の当たり判定と乗れる動き (v6.0 -> v6.0.1)。歌と外周の計算は mermaid.js にある
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '6.0';", "const GAME_VERSION = '6.0.1';");
// ---- 大きな岩: 離れた所からも当たり判定に含め、見た目の外周で止める ----
rep("Math.abs(r.x - x) < 3.5 && Math.abs(r.z - z) < 3.5) out.push(r);", "Math.abs(r.x - x) < (r.big ? r.sc*1.7 : 3.5) && Math.abs(r.z - z) < (r.big ? r.sc*1.7 : 3.5)) out.push(r);");
rep("if(p === player.pos && p.y - EYE > r.y + r.sc*.6) continue; const R = r.sc*.85 + .4,", "if(p === player.pos && p.y - EYE > r.y + r.sc*(r.big ? .1 + .7*_mmTop() : .6) - (r.big ? .35 : 0)) continue; const R = r.big ? _bigRockR(r, p.x, p.z) + .3 : r.sc*.85 + .4,");
rep("const R = pad > 0 ? r.sc*.85 + pad : r.sc*.7; const dx = x - r.x, dz = z - r.z; if(dx*dx + dz*dz < R*R) up(r.y + r.sc*.1 + r.sc*.7*.8);", "const R = r.big ? _bigRockR(r, x, z) + (pad > 0 ? pad : -.15) : pad > 0 ? r.sc*.85 + pad : r.sc*.7; const dx = x - r.x, dz = z - r.z; if(dx*dx + dz*dz < R*R) up(r.y + r.sc*.1 + r.sc*.7*(r.big ? _mmTop() : .8));");
rep("if(player.pos.y <= ground){ player.pos.y = ground; player.vy = 0; player.onGround = true; }", "_mmMount(dt);\n  if(player.pos.y <= ground){ player.pos.y = ground; player.vy = 0; player.onGround = true; }");
fs.writeFileSync(f, h);
