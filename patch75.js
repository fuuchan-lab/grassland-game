// patch75: 森を広く・山は標高40mまで木・ツキノワグマ・獣皮と防具・カニ50%軽減 (v5.5 -> v5.6)
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '5.5';", "const GAME_VERSION = '5.6';");

// ---- 森を広く、山も標高40mまで森に ----
rep("if(R(0) < .7){ const r = 40 + R(1)*40,", "if(R(0) < .85){ const r = 55 + R(1)*55,");
rep("if(d < 1) m = Math.max(m, 1-smooth(.5,1,d)); }\n  return m;",
`if(d < 1) m = Math.max(m, 1-smooth(.5,1,d)); }
  if(m < .85) m = Math.max(m, mountainWood(x, z, ccx, ccz));
  return m;`);
rep("function forestAt(x, z){",
`function mountainWood(x, z, ccx, ccz){                                 // 森が接している山は、斜面も森になる（標高40mまで）
  let h = null, out = 0;
  for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) for(const b of cellBumps(ccx+i, ccz+j)){
    if(!b.m || Math.hypot(x-b.x, z-b.z) > b.r*1.15) continue;
    if(b.wood === undefined){ b.wood = false; const bx = Math.floor(b.x/CELL), bz = Math.floor(b.z/CELL); for(let p=-1;p<=1;p++) for(let q=-1;q<=1;q++){ const f = cellForest(bx+p, bz+q); if(f && Math.hypot(f.x-b.x, f.z-b.z) < f.r*.85 + b.r*.8) b.wood = true; } }
    if(!b.wood) continue;
    if(h === null) h = relief(x, z, true);
    if(h > 2 && h < 43) out = .85*smooth(.3,1.5,h)*(1 - smooth(39,43,h));
  }
  return out;
}
function forestAt(x, z){`);
rep("y > 26 || y < WATER+.9 || nearRuin(p.x,p.z,20)", "y > 40 || y < WATER+.9 || nearRuin(p.x,p.z,20)");

// 森にぽっかり空いた場所ができないように、ランダム打ちをやめて、ますめに1本ずつ少しずらして生やす
rep(`for(let tries=0; tries<420 && fp.length<130; tries++){
        const x = x0 + rndS(0,CHUNK), z = z0 + rndS(0,CHUNK); if(Math.random() > forestAt(x,z)*1.3) continue;
        let close = false; for(const q of fp){ if((q.x-x)*(q.x-x) + (q.z-z)*(q.z-z) < 6.5){ close = true; break; } }
        if(close) continue; fp.push({x,z}); pts.push({x,z});
      }`, `for(let i=0, N=12, c=CHUNK/N; i<N*N; i++){
        const x = x0 + (i % N + .5)*c + rndS(-.33,.33)*c, z = z0 + (Math.floor(i/N) + .5)*c + rndS(-.33,.33)*c, w = forestAt(x,z); if(w < .08 || Math.random() > w*2.6) continue;
        fp.push({x,z}); pts.push({x,z});
      }`);

// ---- クマ ----
rep("const boars = [];", "const boars = [], bears = [];\nconst BEAR_HP = 40, BEAR_ATK = 4, BEAR_SCORE = 200, HELM_NEED = 5, COAT_NEED = 10, ARMOR_CUT = .2;");
rep("boarT = nearBo < 2 ? 1 : 4.5; }", "boarT = nearBo < 2 ? 1 : 4.5; }\n    bearTick(dt, t);");
rep("else if(kind === 'boarSnort'){", "else if(kind === 'bear'){ tone(120, 62, .75, .26, 'sawtooth'); tone(88, 50, .8, .2, 'square'); burst(.55, 420, .26, 'lowpass', 0, 1); }                              // グオォ\n      else if(kind === 'boarSnort'){");
rep("boars.filter(s=>!s.dead), rabbits.filter", "boars.filter(s=>!s.dead), bears.filter(s=>!s.dead), rabbits.filter");
rep("boars.filter(s=>s.dead), rabbits.filter(s=>s.dead)", "boars.filter(s=>s.dead), bears.filter(s=>s.dead), rabbits.filter(s=>s.dead)");
rep("const centerOf = c => c.kind === 'witch'", "const centerOf = c => c.kind === 'bear' ? new THREE.Vector3(c.x, c.y + .8*c.baseScale, c.z) : c.kind === 'witch'");
rep("const radiusOf = c => c.kind === 'witch'", "const radiusOf = c => c.kind === 'bear' ? .72*c.baseScale : c.kind === 'witch'");
rep("p.y += c.kind === 'witch' ? 1.0", "p.y += c.kind === 'bear' ? .95*c.baseScale : c.kind === 'witch' ? 1.0");
rep("for(const arr of [slimes, boars, rabbits,", "for(const arr of [slimes, boars, bears, rabbits,");
rep("const pts = c.kind === 'witch' ? WITCH_SCORE", "const pts = c.kind === 'bear' ? BEAR_SCORE : c.kind === 'witch' ? WITCH_SCORE");
rep("  else if(c.kind === 'spider') killSpider(c);",
`  else if(c.kind === 'bear'){                                          // クマ: 干し肉5〜8、獣皮4〜7
    burst(centerOf(c), 0x2a242a, 26, 4); Snd.sfx('hit'); mobVoice(c.x, c.z, 'bear', 70);
    for(let i=0, n=5+Math.floor(Math.random()*4); i<n; i++) dropItem('meat', c.x, c.y + .9, c.z, false);
    for(let i=0, n=4+Math.floor(Math.random()*4); i<n; i++) dropItem('hide', c.x, c.y + .9, c.z, false);
  }
  else if(c.kind === 'spider') killSpider(c);`);
rep("dropItem('meat', c.x, c.y + .7, c.z, false);\n", "dropItem('meat', c.x, c.y + .7, c.z, false);\n    for(let i=0, m=1+Math.floor(Math.random()*3); i<m; i++) dropItem('hide', c.x, c.y + .7, c.z, false);      // 獣皮を1〜3枚\n");
rep("if(c.kind === 'boar'){ c.provoked = true;", "if(c.kind === 'bear'){ c.foe = 'player'; c.retal = true; c.calm = 0; mobVoice(c.x, c.z, 'bear'); } if(c.kind === 'boar'){ c.provoked = true;");

// ---- 侍: クマは狙わない。自分が襲われたときだけ反撃する ----
rep("function _samHit(T,dmg,by){ damageCreature(T, dmg);".replace("T,dmg,by", "T, dmg, by"), "function _samHit(T, dmg, by){ damageCreature(T, dmg); if(T.kind === 'bear' && by){ T.foe = by; T.retal = true; }");
rep("if(d < bd){ bd = d; best = c; } } S.tgt = best; }\n", "if(d < bd){ bd = d; best = c; } } S.tgt = best; }\n  if(S.foe){ if(S.foe.dead || S.foe.gone || Math.hypot(S.foe.x - o.x, S.foe.z - o.z) > 30) S.foe = null; else S.tgt = S.foe; }      // 襲ってきたクマに反撃\n");
rep("for(const c of _samHostiles()){ if(c.dead || c.gone) continue; const dx = c.x - o.x,", "for(const c of (S.foe ? _samHostiles().concat(S.foe) : _samHostiles())){ if(c.dead || c.gone) continue; const dx = c.x - o.x,");
rep("rad = T.kind === 'oni' ? 1.5 : .8;", "rad = T.kind === 'oni' ? 1.5 : T.kind === 'bear' ? 1.2 : .8;");

// ---- カニ: 軽減50% ----
rep("if(c.kind === 'crab') dmg = Math.round(dmg*.65*10)/10;                                 // 硬い甲羅: ダメージを35%カット",
    "if(c.kind === 'crab') dmg = Math.round(dmg*.5*10)/10;                                  // 硬い甲羅: ダメージを50%カット");

// ---- 獣皮と防具 ----
rep("camp:0, slots:['sword',", "hide:0, helm:0, coat:0, helmOn:0, coatOn:0, camp:0, slots:['sword',");
rep("potion:'回復薬', string:'糸', stone:'石'};", "potion:'回復薬', string:'糸', stone:'石', hide:'獣皮'};");
rep("type === 'stone' ? buildStoneMesh() : buildFish();", "type === 'stone' ? buildStoneMesh() : type === 'hide' ? buildHideMesh() : buildFish();");
rep("function hurtPlayer(dmg, from){", "function hurtPlayer(dmg, from, raw){");
rep("pstat.hp = Math.max(0, pstat.hp - dmg); pstat.inv = .9;", "if(!raw) dmg = armorCut(dmg); pstat.hp = Math.max(0, +(pstat.hp - dmg).toFixed(1)); pstat.inv = .9;");
rep("pstat.inv = 0; hurtPlayer(1); toast('息が続かない！", "pstat.inv = 0; hurtPlayer(1, null, true); toast('息が続かない！");
rep("document.getElementById('hpnum').textContent = `${pstat.hp} / ${pstat.maxHp}`;", "document.getElementById('hpnum').textContent = `${+pstat.hp.toFixed(1)} / ${pstat.maxHp}`;");
rep("`回復薬を飲んだ  体力 +${pstat.hp - before}` : `${FOODNAME[type]}を食べた  体力 +${pstat.hp - before}`", "`回復薬を飲んだ  体力 +${+(pstat.hp - before).toFixed(1)}` : `${FOODNAME[type]}を食べた  体力 +${+(pstat.hp - before).toFixed(1)}`");
rep("  hbCraftRow();\n", "  hbCraftRow(); armorCraftRow();\n");
rep("else if(type === 'camp'){ o = hbCampModel(); rot = [.5,.4,0]; }",
    "else if(type === 'camp'){ o = hbCampModel(); rot = [.5,.4,0]; }\n    else if(type === 'hide'){ o = buildHideMesh(); rot = [.3,.2,0]; }\n    else if(type === 'helmet'){ o = buildHelmet(.2, .21, .2); rot = [.25,-.6,0]; }\n    else if(type === 'coat'){ o = buildVest(playerRig) || new THREE.Group(); rot = [0,-.4,0]; }");
rep("function bagExtraSlot(i){", "function bagExtraSlot(i){\n  if(i === 16 && inv.hide > 0) return `${icoImg('hide')}<span class=\"cnt\">${inv.hide}</span>`;\n  if(i === 17 && (inv.helm || inv.coat)) return `${icoImg(inv.helm ? 'helmet' : 'coat')}${(inv.helm && inv.helmOn) || (inv.coat && inv.coatOn) ? '<span class=\"eq\">装備中</span>' : ''}`;");
rep("function bagExtraDetail(i){", "function bagExtraDetail(i){\n  if(i === 16 && inv.hide > 0) return `<h3>獣皮 <small style=\"font-size:13px;opacity:.8\">×${inv.hide}</small></h3><p class=\"desc\">イノシシやクマの毛皮。${HELM_NEED}枚でヘルメット、${COAT_NEED}枚で毛皮の服が作れる。</p>`;\n  if(i === 17 && (inv.helm || inv.coat)) return armorDetail();");
rep("function renderBag(){ _renderBag0(); hbBagExtra(); }", "function renderBag(){ _renderBag0(); hbBagExtra(); armorBagExtra(); }");
rep("hbHandUpdate(playerRig.by);\n", "hbHandUpdate(playerRig.by); armorTick();\n");

// ---- マタンゴ（森のキノコの魔物）----
rep("const boars = [], bears = [];", "const boars = [], bears = [], matangos = [], spores = [];\nconst MATANGO_HP = 15, MATANGO_ATK = 2, MATANGO_SCORE = 80, SPORE_RANGE = 10, SPORE_R = 1.7, SPORE_FLY = .8, SPORE_STAY = 4.5;");
rep("bearTick(dt, t);", "bearTick(dt, t); matangoTick(dt, t);");
rep("else if(kind === 'boarSnort'){", "else if(kind === 'spore'){ burst(.5, 1600, .2, 'bandpass', 0, 1.2); tone(520, 190, .3, .1, 'sine'); }                                             // ボフッ\n      else if(kind === 'boarSnort'){");
rep("bears.filter(s=>!s.dead), rabbits.filter", "bears.filter(s=>!s.dead), matangos.filter(s=>!s.dead), rabbits.filter");
rep("bears.filter(s=>s.dead), rabbits.filter(s=>s.dead)", "bears.filter(s=>s.dead), matangos.filter(s=>s.dead), rabbits.filter(s=>s.dead)");
rep("const centerOf = c => ", "const centerOf = c => c.kind === 'matango' ? new THREE.Vector3(c.x, c.y + .75*c.baseScale, c.z) : ");
rep("const radiusOf = c => ", "const radiusOf = c => c.kind === 'matango' ? .5*c.baseScale : ");
rep("p.y += c.kind === 'bear'", "p.y += c.kind === 'matango' ? .85*c.baseScale : c.kind === 'bear'");
rep("boars, bears, rabbits,", "boars, bears, matangos, rabbits,");
rep("const pts = c.kind === 'bear'", "const pts = c.kind === 'matango' ? MATANGO_SCORE : c.kind === 'bear'");
rep("  else if(c.kind === 'spider') killSpider(c);", "  else if(c.kind === 'matango'){ burst(centerOf(c), 0xd6e06e, 34, 3); burst(centerOf(c), 0x6b3a5c, 14, 3); Snd.sfx('squish'); }\n  else if(c.kind === 'spider') killSpider(c);");
rep("if(c.kind === 'bear'){ c.foe = 'player';", "if(c.kind === 'matango') c.provoked = true; if(c.kind === 'bear'){ c.foe = 'player';");
rep("goblins, spiders, flowers); }", "goblins, spiders, flowers, matangos); }");

const mods = ['bear.js', 'armor.js', 'matango.js'].map(n=> fs.readFileSync(path.join(__dirname, n), 'utf8')).join('\n');
const k = h.lastIndexOf('</script>'); h = h.slice(0, k) + mods + '\n' + h.slice(k);
fs.writeFileSync(f, h);
