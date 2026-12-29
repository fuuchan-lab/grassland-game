// patch156: 馬・イルカ・フライングレイに乗ったとき、体が突き抜けないようにする（v2.1 -> v2.1.1）
//  姿勢と鞍は ride_life.js
// 使い方: node patch156.js index.html   ※patch155適用済みに対して実行
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '2.1';", "const GAME_VERSION = '2.1.1';");
rep("    ['2.1','2026-12-29',", "    ['2.1.1','2026-12-30','馬とイルカにまたがり、フライングレイに正座で乗るように。体の突き抜けを修正','You now sit astride horses and dolphins and kneel on the flying ray, without clipping through them'],\n    ['2.1','2026-12-29',");
rep("function updatePlayerRig(dt, t){", fs.readFileSync(path.join(__dirname, 'ride_life.js'), 'utf8') + "function updatePlayerRig(dt, t){");
rep("+ Math.sin(swimPh*.5)*.025*swimBlend, player.pos.z);\n}", "+ Math.sin(swimPh*.5)*.025*swimBlend, player.pos.z);\n  rideSeat(playerRig, armed || !!inv.bowEq || swinging);\n}");
{ const a = t.indexOf("  // --- 鞍（乗っているときだけ） ---"), b = t.indexOf("  // --- 尾 ---", a); if(a < 0 || b < 0 || b - a > 6000) throw new Error('saddle'); t = t.slice(0, a) + "  P.saddle = buildSaddle(body);                                       // 鞍（乗っているとき・なついたとき）\n" + t.slice(b); }
fs.writeFileSync(f, t); console.log('OK');
