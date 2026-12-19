// patch13: 砂浜には花のモンスター・うさぎ・蝶が出ない (v1.8 -> v1.9)。海の生き物の増量・ウミガメの泳ぎ・タイ2倍は sea_life.js 側（patch10を再適用）
// 使い方: node patch13.js index.html   ※patch12適用済み(v1.8)に対して実行
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 70)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '1.8';", "const GAME_VERSION = '1.9';");
// 砂浜 = 海岸線の手前 SAND_W(50m) 以内
rep("if(forestAt(x,z) > .2 || y < WATER+.7 || y > 20 || hillMask(x,z) > .7 || nearRuin(x,z,14)) continue;", "if(forestAt(x,z) > .2 || y < WATER+.7 || y > 20 || hillMask(x,z) > .7 || nearRuin(x,z,14) || seaD(x,z) > -SAND_W) continue;");
rep("function spawnFlowerNear(){\n  for(let i=0;i<30;i++){\n    const a = rndS(0,6.283), r = rndS(40,90), x = player.pos.x + Math.cos(a)*r, z = player.pos.z + Math.sin(a)*r, y = heightAt(x,z);\n    if(y < WATER+.7 || y > 20 || nearRuin(x,z,14) || Math.hypot(x-SPAWN.x, z-SPAWN.z) < 30 || inVillage(x,z,45)) continue;",
    "function spawnFlowerNear(){\n  for(let i=0;i<30;i++){\n    const a = rndS(0,6.283), r = rndS(40,90), x = player.pos.x + Math.cos(a)*r, z = player.pos.z + Math.sin(a)*r, y = heightAt(x,z);\n    if(y < WATER+.7 || y > 20 || nearRuin(x,z,14) || Math.hypot(x-SPAWN.x, z-SPAWN.z) < 30 || inVillage(x,z,45) || seaD(x,z) > -SAND_W) continue;");
// 蝶: 砂浜に入ったら姿を消し、内陸へ向きを変える
rep("  for(const b of butterflies){\n    b.tt -= dt;", "  for(const b of butterflies){\n    const inSand = seaD(b.x, b.z) > -SAND_W;\n    if(inSand){ b.th = Math.atan2(-SEA_DIR.x, -SEA_DIR.z) + rndB(-.4,.4); b.turn = 0; b.turnT = 0; }\n    b.tt -= dt;");
rep("b.g.visible = DAY > .35;", "b.g.visible = DAY > .35 && seaD(b.x, b.z) <= -SAND_W;");      // 昼夜の表示切り替えが砂浜の非表示を上書きしないように
fs.writeFileSync(f, h); console.log('patch13 OK');
