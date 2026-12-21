// patch59: ジャイアントクラブ、魚のくねり泳ぎ、ウミガメの上陸、スライムは遠距離半減 (v4.3 -> v4.4)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '4.3';", "const GAME_VERSION = '4.4';");
// クラブ本体
rep("const targetsList = ()=>", fs.readFileSync(__dirname + '/crab_life.js', 'utf8') + "\nconst targetsList = ()=>");
rep("crayfish.filter(s=>!s.dead), goblins.filter(s=>!s.dead));", "crayfish.filter(s=>!s.dead), goblins.filter(s=>!s.dead), crabs.filter(s=>!s.dead));");
rep("const centerOf = c => c.kind === 'oni' ?", "const centerOf = c => c.kind === 'crab' ? new THREE.Vector3(c.x, c.y + .5*c.baseScale, c.z) : c.kind === 'oni' ?");
rep("const radiusOf = c => c.kind === 'oni' ?", "const radiusOf = c => c.kind === 'crab' ? .62*c.baseScale : c.kind === 'oni' ?");
rep("  else if(c.kind === 'crayfish'){ burst(centerOf(c), 0xc83a22, 14, 3);", "  else if(c.kind === 'crab'){ burst(centerOf(c), 0xc83a22, 26, 4); burst(centerOf(c), 0xeadfc8, 10, 3); Snd.sfx('hit'); const n = 2 + Math.floor(Math.random()*2); for(let i=0;i<n;i++) dropItem('meat', c.x, c.y + .8, c.z, false); }      // ジャイアントクラブ: 干し肉を2〜3つ落とす\n  else if(c.kind === 'crayfish'){ burst(centerOf(c), 0xc83a22, 14, 3);");
rep("c.kind === 'crayfish' ? SCORE_CRAY : c.kind === 'goblin'", "c.kind === 'crayfish' ? SCORE_CRAY : c.kind === 'crab' ? CRAB_SCORE : c.kind === 'goblin'");
// ダメージ: クラブは20%カット、スライムは遠距離（弓）半減
rep("function damageCreature(c, dmg){\n  if(c.kind === 'rock'){ hitRock(c); return; }", "function damageCreature(c, dmg, ranged){\n  if(c.kind === 'rock'){ hitRock(c); return; }\n  if(c.kind === 'crab') dmg = Math.round(dmg*.8*10)/10;                                  // 硬い甲羅: ダメージを20%カット\n  if(c.kind === 'slime' && ranged) dmg = Math.round(dmg*.5*10)/10;                      // スライム: 遠距離攻撃は半減");
rep("if(hit){ damageCreature(hit, a.dmg);", "if(hit){ damageCreature(hit, a.dmg, true);");
rep("if(c.kind === 'crayfish'){ c.fleeT = 3.5;", "if(c.kind === 'crab'){ c.aggro = 10; c.rest = 0; } if(c.kind === 'crayfish'){ c.fleeT = 3.5;");
// 更新・体力バー
rep("    for(const c of crayfish) if(!c.dead) updateCray(c, dt, t);\n    crayT -= dt;", "    crabAll(dt, t);\n    for(const c of crayfish) if(!c.dead) updateCray(c, dt, t);\n    crayT -= dt;");
rep("  for(const c of crayfish) if(c.dead) updateCray(c, dt, t);\n", "  for(const c of crayfish) if(c.dead) updateCray(c, dt, t);\n  for(const c of crabs) if(c.dead) updateCrab(c, dt, t);\n  for(let i=crabs.length-1;i>=0;i--) if(crabs[i].gone) crabs.splice(i,1);\n");
rep("goblins.filter(s=>s.dead), seaMobs.filter(s=>s.dead),", "goblins.filter(s=>s.dead), crabs.filter(s=>s.dead), seaMobs.filter(s=>s.dead),");
rep("c.kind === 'crayfish' ? .3*c.baseScale + .1 : c.kind === 'goblin' ? .85*c.baseScale", "c.kind === 'crab' ? .75*c.baseScale : c.kind === 'crayfish' ? .3*c.baseScale + .1 : c.kind === 'goblin' ? .85*c.baseScale");
rep("function _samHostiles(){ return [].concat(onis, slimes,", "function _samHostiles(){ return [].concat(crabs, onis, slimes,");
fs.writeFileSync(f, h);
