// patch17: 弓・矢・石・岩の破壊・クラフト・持ち物表示の整理 (v2.2 -> v2.3)
// 使い方: node patch17.js index.html   ※patch16適用済みに対して実行。bow_life.js が同じフォルダに必要
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
const bow = fs.readFileSync(path.join(__dirname, 'bow_life.js'), 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 70)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '2.2';", "const GAME_VERSION = '2.3';");
// 持ち物
rep("mana:0, string:0};", "mana:0, string:0, stone:0, arrow:0, bow:false, bowEq:false};");
rep("FOODNAME = {meat:'干し肉', fish:'魚肉', potion:'回復薬', string:'糸'};", "FOODNAME = {meat:'干し肉', fish:'魚肉', potion:'回復薬', string:'糸', stone:'石'};");
rep("type === 'string' ? buildStringMesh() : buildFish();", "type === 'string' ? buildStringMesh() : type === 'stone' ? buildStoneMesh() : buildFish();");
// 左上の表示: 古い renderGear は使わない
rep("function renderGear(){", "function renderGearOld(){");
// 岩を壊せるように
rep("  im.castShadow = true; im.frustumCulled = false; return im;\n}\nfunction buildChunkPlants",
    "  im.castShadow = true; im.frustumCulled = false;\n  im.userData.rocks = list.map((r,i)=>Object.assign(r, {kind:'rock', name:'岩', baseScale:r.sc, hp:5, maxHp:5, dead:false, im, idx:i, key:Math.round(r.x) + ',' + Math.round(r.z)}));\n  for(const r of im.userData.rocks) if(typeof rockBroken !== 'undefined' && rockBroken.has(r.key)) hideRock(r);\n  return im;\n}\nfunction buildChunkPlants");
rep("const c = {cx, cz, key, group, terrain:T.mesh,", "const c = {cx, cz, key, group, rocks:(rk ? rk.userData.rocks : []), terrain:T.mesh,");
rep("\nconst targetsList = ()=> webs.filter(k=>!k.broken)", "\n" + bow + "\nconst targetsList = ()=> nearRockTargets().concat(webs.filter(k=>!k.broken))");
rep("const radiusOf = c => c.kind === 'web'", "const radiusOf = c => c.kind === 'rock' ? c.sc*.9 : c.kind === 'web'");
rep("const centerOf = c => c.kind === 'web'", "const centerOf = c => c.kind === 'rock' ? new THREE.Vector3(c.x, c.y + c.sc*.35, c.z) : c.kind === 'web'");
rep("function damageCreature(c, dmg){\n", "function damageCreature(c, dmg){\n  if(c.kind === 'rock'){ hitRock(c); return; }\n");
// 武器の持ちかえ・攻撃
rep("function attack(){\n", "function attack(){\n  if(inv.bowEq) return;\n");
rep("inv.equipped = !inv.equipped; renderGear(); renderBag();", "inv.equipped = !inv.equipped; if(inv.equipped){ inv.bowEq = false; bowCancel(); } renderGear(); renderBag();");
// バッグ: スロットと詳細とクラフト
rep("    else if(i === 4 && inv.string > 0) s.innerHTML", "    else if(i >= 5 && bagExtraSlot(i)) s.innerHTML = bagExtraSlot(i);\n    else if(i === 4 && inv.string > 0) s.innerHTML");
rep("  } else if(selSlot === 4 && inv.string > 0){", "  } else if(bagExtraDetail(selSlot)){\n    detailEl.innerHTML = bagExtraDetail(selSlot); bagExtraWire(selSlot);\n  } else if(selSlot === 4 && inv.string > 0){");
rep("  document.getElementById('upHp').onclick = upgradeHp;\n", "  document.getElementById('upHp').onclick = upgradeHp; renderCraft();\n");
// 毎フレーム
rep("updateSpiders(dt, t, playing && !bagOpen);", "updateSpiders(dt, t, playing && !bagOpen); updateBow(dt, t);");
rep("  R.sword.visible = armed;", "  bowRigUpdate(R, dt, t, k);\n  R.sword.visible = armed;");
fs.writeFileSync(f, h); console.log('patch17 OK');
