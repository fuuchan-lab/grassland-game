// patch64: どの生物もプレイヤーの半径50m以内には出現しない。出現数はそのまま、出現する輪を外へ広げる (v4.7 -> v4.8)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
// 名前つきの関数の中だけを置き換える
function repIn(fn, a, b){ const s = h.indexOf('function ' + fn + '('), e = h.indexOf('\n}', s), body = h.slice(s, e); if(s < 0 || body.split(a).length !== 2) throw new Error(fn + ': ' + a); h = h.slice(0, s) + body.replace(a, () => b) + h.slice(e); }
rep("const GAME_VERSION = '4.7';", "const GAME_VERSION = '4.8';");
repIn('spawnSlimeNear', 'r = rndS(45,95)', 'r = rndS(NO_SPAWN,97)');
repIn('spawnBoarNear', 'r = rndS(32,95)', 'r = rndS(NO_SPAWN,102)');
repIn('spawnRabbitNear', 'd = rndS(22,80)', 'd = rndS(NO_SPAWN,92)');
repIn('spawnFlowerNear', 'r = rndS(40,90)', 'r = rndS(NO_SPAWN,95)');
repIn('spawnCrayNear', 'r = rndS(6,60)', 'r = rndS(NO_SPAWN,78)');
repIn('spawnCrabNear', 'r = rndS(22, 85)', 'r = rndS(NO_SPAWN, 96)');
repIn('rayTick', 'r = rndS(25, 120)', 'r = rndS(NO_SPAWN, 128)');
repIn('spawnHorseNear', 'Math.hypot(x-player.pos.x, z-player.pos.z) < 30', 'Math.hypot(x-player.pos.x, z-player.pos.z) < NO_SPAWN');
repIn('spawnGoblins', 'Math.hypot(p.x-player.pos.x, p.z-player.pos.z) < 30) continue;', 'Math.hypot(p.x-player.pos.x, p.z-player.pos.z) < NO_SPAWN) continue;');
repIn('spawnSkeleton', 'Math.hypot(x-player.pos.x, z-player.pos.z) < 6 ||', 'Math.hypot(x-player.pos.x, z-player.pos.z) < NO_SPAWN ||');
repIn('spawnSeaNear', 'r = rndS(8,130)', 'r = rndS(NO_SPAWN,139)');
repIn('spawnSeaNear', 'if(Math.hypot(x-px, z-pz) > 175 ||', 'const pd = Math.hypot(x-px, z-pz); if(pd < NO_SPAWN + 4 || pd > 175 ||');      // 群れの仲間は±2.2mずれるので余裕を持たせる
repIn('spawnDolphinNear', 'r = rndS(18, 100)', 'r = rndS(NO_SPAWN, 112)');
repIn('spawnDolphinNear', 'Math.hypot(x - px, z - pz) < 14) continue;', 'Math.hypot(x - px, z - pz) < NO_SPAWN + 6) continue;');
// クモの巣: 決まった位置にあるので、近くでは新しく作らない（届く範囲を少し広げる）
rep("const C = 13, R = 95,", "const C = 13, R = 107,");
rep("Math.hypot(x - px, z - pz) < 10) continue;\n    const y = heightAt(x,z); if(forestAt(x,z) < .22", "Math.hypot(x - px, z - pz) < NO_SPAWN) continue;\n    const y = heightAt(x,z); if(forestAt(x,z) < .22");
repIn('spawnChunkKoi', 'const pts = [], x0', 'const pp = (()=>{ try{ return player.pos; }catch(e){ return SPAWN; } })(), pts = [], x0');      // 世界を作る時点ではプレイヤー未定義なので開始地点を使う
repIn('spawnChunkKoi', 'seaD(x,z) < -30) pts.push', 'seaD(x,z) < -30 && Math.hypot(x-pp.x, z-pp.z) >= NO_SPAWN + 4) pts.push');
// 倒れた村人の代わり: プレイヤーが村の中や近くにいる間は現れず、離れてから来る
rep("if(v._rs[k].t <= 0 && _vrm.done){", "if(v._rs[k].t <= 0 && _vrm.done && Math.hypot(player.pos.x - v.x, player.pos.z - v.z) > v.r + NO_SPAWN){");
rep("const SAND_W = 50;", "const NO_SPAWN = 50;      // この距離（m）より近くには生物を出現させない\nconst SAND_W = 50;");
fs.writeFileSync(f, h);
