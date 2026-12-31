// v2.4: 針葉樹の森と神社、イービルオウル（中身は cedar_life.js）
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b,n=1){ const c = t.split(a).length - 1; if(c !== n) throw new Error('FAIL patch181 anchor count ' + c + ' (want ' + n + ') ' + a.slice(0,80)); t = t.split(a).join(b); }
const mod = fs.readFileSync(path.join(__dirname, 'cedar_life.js'), 'utf8');
rep("const GAME_VERSION = '2.3.2';", "const GAME_VERSION = '2.4';");
rep("['2.3.2','2026-12-31',", "['2.4','2026-12-31','針葉樹の森と神社ができた。森にはイービルオウルがいる。竹林も葉が茂って薄暗くなった','A cedar forest with a shrine has appeared, watched over by the Evil Owl. Bamboo groves are now thick and dim'],\n    ['2.3.2','2026-12-31',");
rep("var START_AT = null;", mod + "\nvar START_AT = null;");

// ---- 地形・草木
rep("  return h;\n}\n// スタート地点: 平地の側で", "  return RUINS_ON ? shrineFlat(x, z, h) : h;\n}\n// スタート地点: 平地の側で");
rep("const nearRuin = (x, z, r)=>{                                          // 遺跡・家のまわり（草木や岩などを置かない）\n", "const nearRuin = (x, z, r)=>{                                          // 遺跡・家のまわり（草木や岩などを置かない）\n  if(RUINS_ON && shrineClear(x, z, .3)) return true;\n");
rep("if(bambooAt(p.x,p.z) > 0 || caveWaterHide(p.x,p.z)", "if(bambooAt(p.x,p.z) > 0 || cedarAt(p.x,p.z) > .05 || caveWaterHide(p.x,p.z)");      // 広葉樹は生やさない
rep("  for(const m of buildChunkBamboo(cx, cz)) group.add(m);\n", "  for(const m of buildChunkBamboo(cx, cz)) group.add(m);\n  const cd = buildChunkCedar(cx, cz), sn = buildChunkShrine(cx, cz); for(const m of cd.meshes.concat(sn.meshes)) group.add(m);\n  if(cd.list.length || sn.list.length) tr.list = tr.list.concat(cd.list, sn.list);      // 幹と社殿には、ぶつかる\n");
rep("const rndT = ()=> trees.length ? trees[Math.floor(Math.random()*trees.length)] : null;", "const rndT = ()=>{ for(let i=0;i<8;i++){ const t = trees.length ? trees[Math.floor(Math.random()*trees.length)] : null; if(!t || !t.cedar) return t; } return null; };");      // 鳥は広葉樹にとまる
rep("if(forestAt(x,z) > .5 && Math.random() < .55) continue;", "if((forestAt(x,z) > .5 && Math.random() < .55) || (cedarAt(x,z) > .3 && !shrineNear(x,z,PRECINCT) && Math.random() < .7)) continue;");

// ---- モンスターや野生動物は控えめ
rep("if(bambooAt(x,z) > 0) continue;", "if(bambooAt(x,z) > 0 || cedarQuiet(x,z)) continue;", t.split("if(bambooAt(x,z) > 0) continue;").length - 1);
rep("if(Math.hypot(x-player.pos.x, z-player.pos.z) < NO_SPAWN || inVillage(x,z,45) || bambooAt(x,z) > 0) continue;", "if(Math.hypot(x-player.pos.x, z-player.pos.z) < NO_SPAWN || inVillage(x,z,45) || bambooAt(x,z) > 0 || cedarQuiet(x,z)) continue;");
rep("if(forestAt(x,z) > .2 || y < WATER+.7 || y > 20 || hillMask(x,z) > .7", "if(forestAt(x,z) > .2 || cedarQuiet(x,z) || y < WATER+.7 || y > 20 || hillMask(x,z) > .7");
rep("if(seaD(x,z) > -SAND_W - 8 || forestAt(x,z) < .4 ||", "if(seaD(x,z) > -SAND_W - 8 || Math.max(forestAt(x,z), cedarAt(x,z)*.9) < .4 || cedarQuiet(x,z) ||");

// ---- 戦い
rep("const targetsList = ()=> chickens.filter(k=>!k.dead)", "const targetsList = ()=> owls.filter(k=>!k.dead).concat(chickens.filter(k=>!k.dead))");
rep("const centerOf = c => c.kind === 'chicken' ?", "const centerOf = c => c.kind === 'owl' ? new THREE.Vector3(c.x, c.y, c.z) : c.kind === 'chicken' ?");
rep("const radiusOf = c => c.kind === 'chicken' ?", "const radiusOf = c => c.kind === 'owl' ? .8 : c.kind === 'chicken' ?");
rep("  else if(c.kind === 'witch') killWitch(c);\n", "  else if(c.kind === 'witch') killWitch(c);\n  else if(c.kind === 'owl') killOwl(c);\n");
rep("const pts = c.kind === 'bedsheep' || c.kind === 'chicken' ? 0 :", "const pts = c.kind === 'owl' ? OWL_SCORE : c.kind === 'bedsheep' || c.kind === 'chicken' ? 0 :");
rep("  if(c.hp <= 0) killCreature(c);\n  else for(const k of koi)", "  if(c.kind === 'owl' && c.hp > 0) owlDamaged(c, dmg);\n  if(c.hp <= 0) killCreature(c);\n  else for(const k of koi)");
// つかまれている間は、どこを向いていても攻撃が当たる
rep("  const fw = new THREE.Vector3(-Math.sin(player.yaw)*Math.cos(player.pitch), Math.sin(player.pitch), -Math.cos(player.yaw)*Math.cos(player.pitch)), cp = player.pos;\n  let bestC = null, bestD = 1e9;",
  "  const fw = new THREE.Vector3(-Math.sin(player.yaw)*Math.cos(player.pitch), Math.sin(player.pitch), -Math.cos(player.yaw)*Math.cos(player.pitch)), cp = player.pos;\n  { const held = owlHolding(); if(held){ damageCreature(held, atkPower()); return; } }\n  let bestC = null, bestD = 1e9;");
rep("  for(const c of targetsList()){\n    const p = centerOf(c), dx = p.x-player.pos.x, dz = p.z-player.pos.z, d = Math.hypot(dx,dz);\n    if(d > W.range",
  "  const held = owlHolding(); if(held) damageCreature(held, dmg);\n  for(const c of targetsList()){\n    if(c === held) continue;\n    const p = centerOf(c), dx = p.x-player.pos.x, dz = p.z-player.pos.z, d = Math.hypot(dx,dz);\n    if(d > W.range");
rep("    bearTick(dt, t); matangoTick(dt, t);\n", "    bearTick(dt, t); matangoTick(dt, t); owlTick(dt, t);\n");
rep("add(()=> villagers, 120); add(()=> mmAll(), 160); return out;", "add(()=> villagers, 120); add(()=> mmAll(), 160); add(()=> owls, 120); return out;");

// ---- 地名・地図
rep("const area = bambooAt(player.pos.x, player.pos.z) > .15 ? '🎋 竹林' :", "const area = shrineNear(player.pos.x, player.pos.z, PRECINCT) ? '⛩ 神社' : cedarAt(player.pos.x, player.pos.z) > .15 ? '🌲 針葉樹の森' : bambooAt(player.pos.x, player.pos.z) > .15 ? '🎋 竹林' :");
rep("if(sd <= -SAND_W && gy > WATER + .3 && bambooAt(x, z) > .1){ r = 160; g = 190; b = 70; }", "if(sd <= -SAND_W && gy > WATER + .3 && bambooAt(x, z) > .1){ r = 160; g = 190; b = 70; }\n    if(sd <= -SAND_W && gy > WATER + .3 && cedarAt(x, z) > .1){ r = 34; g = 82; b = 52; }\n    if(shrineNear(x, z, 9)){ r = 196; g = 62; b = 40; }");
// ---- 英語表示
rep("'竹林':'Bamboo grove',", "'竹林':'Bamboo grove', '針葉樹の森':'Cedar forest', '神社':'Shrine', 'イービルオウル':'Evil Owl',");
rep("['竹林','Bamboo grove'], ", "['竹林','Bamboo grove'], ['針葉樹の森','Cedar forest'], ['神社','Shrine'], ['イービルオウル','Evil Owl'], ");
// ---- 竹の葉を多く、林の中は暗く
rep("for(let i=0;i<80;i++){\n    const k = i/80, y = 4.3 + 5.7*k + rnd(-.2, .2), yaw = i*2.4 + rnd(-.4, .4), L = (1.6 - .8*k)*rnd(.8, 1.15);", "for(let i=0;i<104;i++){\n    const k = i/104, y = 3.9 + 6.1*k + rnd(-.2, .2), yaw = i*2.4 + rnd(-.4, .4), L = (2.05 - 1.0*k)*rnd(.8, 1.15);");
rep("  skyShade(elev, dir);\n", "  skyShade(elev, dir);\n  if(RUINS_ON) canopyShade();      // 明るさを決めた後で、林の中は暗くする\n");
fs.writeFileSync(f, t); console.log('OK');
