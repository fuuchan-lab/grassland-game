// v6.9: 新しいバイオーム「竹林」（切れる竹と中身）／干し肉・魚肉の見た目を作り直す
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
const read = n => fs.readFileSync(path.join(__dirname, n), 'utf8');

// ---- 干し肉・魚肉 ----
{ const a = h.indexOf('// ---------- 食べ物（干し肉・魚肉）----------'), b = h.indexOf('// ---------- 遺跡（参考イラスト', a);
  if(a < 0 || b < 0) throw new Error('food section not found');
  const old = h.slice(a, b), twine = old.match(/const twineMat = [^\n]*\n/);
  h = h.slice(0, a) + read('food_real.js') + (twine ? twine[0] : '') + '\n' + h.slice(b); }

// ---- 竹林 ----
rep("function buildChunkTrees(cx, cz){", read('bamboo.js') + "\nfunction buildChunkTrees(cx, cz){");
rep("if(caveWaterHide(p.x,p.z) || y > 40", "if(bambooAt(p.x,p.z) > 0 || caveWaterHide(p.x,p.z) || y > 40");
rep("for(const m of buildChunkReeds(cx, cz)) group.add(m);", "for(const m of buildChunkReeds(cx, cz)) group.add(m);\n  for(const m of buildChunkBamboo(cx, cz)) group.add(m);");
rep("removeRFish(c.key);", "removeRFish(c.key); removeBamboo(c.key);");
rep("resolveRuin(player.pos);                                          // 遺跡の壁", "bambooCollide(player.pos);\n    resolveRuin(player.pos);                                          // 遺跡の壁");
rep("try{ knockApples(); }catch(e){}", "try{ if(!bambooAttack()) knockApples(); }catch(e){ console.error(e); }");
rep("Snd.sfx('slash'); burst(new THREE.Vector3(player.pos.x+fx*5", "bambooSlash(W); Snd.sfx('slash'); burst(new THREE.Vector3(player.pos.x+fx*5");
rep("rockBlockAll(); vmFront();", "rockBlockAll(); bambooTick(); vmFront();");
rep("else if(kind === 'slash'){", "else if(kind === 'bambooHit'){ burst(.07, 1800, .35, 'bandpass', 0, 3); tone(520, 430, .12, .16, 'triangle'); }\n      else if(kind === 'bamboo'){ burst(.12, 2600, .4, 'bandpass', 0, 2); tone(620, 470, .22, .2, 'triangle'); tone(1240, 900, .1, .08, 'square'); burst(.5, 900, .14, 'lowpass', .5, 1); }\n      else if(kind === 'slash'){");

// ---- 地図と画面の地形名 ----
rep("const area = seaD(", "const area = bambooAt(player.pos.x, player.pos.z) > .15 ? '🎋 竹林' : seaD(");
rep("const f = Math.max(.62, Math.min(1.35, 1 + sh*.12)); const o = (j*N + i)*4;", "if(sd <= -SAND_W && gy > WATER + .3 && bambooAt(x, z) > .1){ r = 160; g = 190; b = 70; }\n    const f = Math.max(.62, Math.min(1.35, 1 + sh*.12)); const o = (j*N + i)*4;");
rep("// 自分（向きの矢印）", `// 竹林
  if(RUINS_ON && span <= 1600){
    const seen = new Set();
    for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){ const g = cellBamboo(i, j); if(g) seen.add(g); }
    const s = bambooStart(); if(s) seen.add(s);
    c.font = 'bold 12px sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#1e2a12'; c.fillStyle = '#e4ffb0';
    for(const g of seen){ const sx = X(g.x), sz = Z(g.z); if(sx < -20 || sx > W + 20 || sz < -20 || sz > W + 20) continue; c.strokeText('竹林', sx, sz + 4); c.fillText('竹林', sx, sz + 4); }
    c.textAlign = 'left';
  }
  // 自分（向きの矢印）`);
rep("const GAME_VERSION = '6.8.2';", "const GAME_VERSION = '6.9';");
fs.writeFileSync(f, h);
