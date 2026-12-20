// patch48: 刀・鍛冶屋・村長・畑（ニンジン／トウモロコシ）・村人の足を少しおそく・鬼は水に入れる (v3.4 -> v3.5)
// 使い方: node patch48.js index.html   ※patch47適用済みに対して実行
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 80)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '3.4';", "const GAME_VERSION = '3.5';");

// ---- 持ち物・武器 ----
rep("bow:false, bowEq:false};", "bow:false, bowEq:false, katana:false, kind:'sword', carrot:0, corn:0};");
rep("sp:{name:'広範囲斬撃', cd:8, mult:2, range:8.5, arc:2.5}}};", "sp:{name:'広範囲斬撃', cd:8, mult:2, range:8.5, arc:2.5}},\n  katana:{name:'刀', atk:5, reach:.8, sp:{name:'居合斬り', cd:4.5, mult:2, range:8.5, arc:2.5}}};      // 刀: 剣と攻撃力は同じ。攻撃・必殺技の再使用が速い");
rep("const atkPower = ()=> ATK_BARE + (inv.equipped ? WEAPONS.sword.atk + inv.upg.sword : 0);\nconst reachNow = ()=> REACH_BARE + (inv.equipped ? WEAPONS.sword.reach : 0);",
    "const wpn = ()=> WEAPONS[inv.kind] || WEAPONS.sword;\nconst atkPower = ()=> ATK_BARE + (inv.equipped ? wpn().atk + inv.upg.sword : 0);\nconst reachNow = ()=> REACH_BARE + (inv.equipped ? wpn().reach : 0);");
rep("pstat.atkCd = .45; heldSwing = heldMax = (inv.equipped ? .42 : .34); swingKind = 0;", "const kt0 = inv.equipped && inv.kind === 'katana'; pstat.atkCd = kt0 ? .3 : .45; heldSwing = heldMax = (inv.equipped ? (kt0 ? .3 : .42) : .34); swingKind = 0;");
rep("const W = WEAPONS.sword.sp; pstat.spCd = W.cd; heldSwing = heldMax = .6; swingKind = 1; pstat.atkCd = .5;", "const W = wpn().sp, kt = inv.kind === 'katana'; pstat.spCd = W.cd; heldSwing = heldMax = kt ? .45 : .6; swingKind = 1; pstat.atkCd = kt ? .35 : .5;");
rep("const W = WEAPONS.sword.sp; spf.style.width", "const W = wpn().sp; spf.style.width");
rep("inv.equipped ? `${icoImg('sword',22)}剣（攻撃力${atkPower()}・リーチ長）`", "inv.equipped ? `${icoImg(inv.kind === 'katana' ? 'katana' : 'sword',22)}${inv.kind === 'katana' ? '刀' : '剣'}（攻撃力${atkPower()}・${inv.kind === 'katana' ? '攻撃と必殺技が速い' : 'リーチ長'}）`");
rep("必殺技「広範囲斬撃」 右クリック / R", "必殺技「' + wpn().sp.name + '」 右クリック / R");
rep("const first = !inv.sword; inv.sword = true; if(first) inv.equipped = true;", "const first = !inv.sword; inv.sword = true; if(first){ inv.equipped = true; inv.kind = 'sword'; }");
rep("if(e.code === 'KeyT' && playing && !bagOpen && inv.sword && inv.bow){ if(inv.bowEq){ inv.bowEq = false; inv.equipped = true; bowCancel(); }", "if(e.code === 'KeyT' && playing && !bagOpen && (inv.sword || inv.katana) && inv.bow){ if(inv.bowEq){ inv.bowEq = false; inv.equipped = true; if(inv.kind === 'sword' && !inv.sword) inv.kind = 'katana'; bowCancel(); }");

// ---- 刀のモデル（一人称・三人称・アイコン） ----
{
  const kat = fs.readFileSync(path.join(__dirname, 'katana.js'), 'utf8');
  rep("// バッグ用アイコン: 剣を一度だけ別のレンダラーで描いて画像にする", kat + "\n// バッグ用アイコン: 剣を一度だけ別のレンダラーで描いて画像にする");
}
rep("let heldSwing = 0, heldMax = .42, swingKind = 0, viewMode = 0;", "const heldKatana = buildKatana(); heldKatana.visible = false; heldKatana.scale.setScalar(.7); for(const fy of [-.1, -.26]){ const fist = new THREE.Mesh(new THREE.SphereGeometry(.036, 12, 10), new THREE.MeshLambertMaterial({color:0xe2b896})); fist.scale.set(1.1, .9, 1.1); fist.position.set(0, fy, 0); heldKatana.add(fist); }      // 両手でにぎる\ncamera.add(heldKatana);\nheldKatana.traverse(o=>{ if(o.material){ o.material.depthTest = false; o.renderOrder = 999; } });\nlet heldSwing = 0, heldMax = .42, swingKind = 0, viewMode = 0;");
rep("heldSword.visible = inv.equipped && !bagOpen && viewMode === 0;", "heldSword.visible = inv.equipped && inv.kind !== 'katana' && !bagOpen && viewMode === 0; heldKatana.visible = inv.equipped && inv.kind === 'katana' && !bagOpen && viewMode === 0;");
rep("heldSword.rotateY(Math.PI/2);", "heldSword.rotateY(Math.PI/2); heldKatana.position.copy(heldSword.position); heldKatana.quaternion.copy(heldSword.quaternion); heldKatana.scale.copy(heldSword.scale); heldKatana.translateY(.035); if(inv.kind === 'katana') heldKatana.rotateY(window._katRoll === undefined ? .9 : window._katRoll);");
rep("swd.position.set(0, .08, 0); hold.add(swd); hold.visible = false;", "swd.position.set(0, .08, 0); hold.add(swd); const kat = buildKatana(); kat.scale.setScalar(.8); kat.position.set(0, .13, 0); kat.visible = false; hold.add(kat); hold.visible = false;");
rep("by.sword = hold; by.swordMesh = swd;", "by.sword = hold; by.swordMesh = swd; by.katMesh = kat;");
rep("R.sword.visible = armed;", "R.sword.visible = armed; R.swordMesh.visible = inv.kind !== 'katana'; R.katMesh.visible = inv.kind === 'katana';");
rep("R.swordMesh.rotation.y = swordRoll; }", "R.swordMesh.rotation.y = swordRoll; R.katMesh.rotation.y = swordRoll; }");
rep("else if(type === 'apple'){ o = buildAppleObj(); rot = [.25,.5,0]; }", "else if(type === 'apple'){ o = buildAppleObj(); rot = [.25,.5,0]; }\n    else if(type === 'katana'){ o = buildKatana(); rot = [0,0,-Math.PI/4]; }\n    else if(type === 'carrot'){ o = _sfCarrotItem(); rot = [.3,.5,-.9]; }\n    else if(type === 'corn'){ o = _sfCornItem(); rot = [.3,.4,-.8]; }");

// ---- バッグ ----
rep("const SLOT_COUNT = 12;", "const SLOT_COUNT = 18;");
rep("alt=\"剣\">${inv.equipped ? '<span class=\"eq\">装備中</span>' : ''}", "alt=\"剣\">${inv.equipped && inv.kind !== 'katana' ? '<span class=\"eq\">装備中</span>' : ''}");
rep("<button id=\"equipBtn\">${inv.equipped ? 'はずす' : '装備する'}</button>", "<button id=\"equipBtn\">${inv.equipped && inv.kind !== 'katana' ? 'はずす' : '装備する'}</button>");
rep("document.getElementById('equipBtn').onclick = ()=>{ inv.equipped = !inv.equipped; if(inv.equipped){ inv.bowEq = false; bowCancel(); } renderGear(); renderBag(); };", "document.getElementById('equipBtn').onclick = ()=> toggleMelee('sword');");
rep("  return '';\n}\nfunction bagExtraDetail(i){", "  if(i === 10 && inv.carrot > 0) return `${icoImg('carrot')}<span class=\"cnt\">${inv.carrot}</span>`;\n  if(i === 11 && inv.corn > 0) return `${icoImg('corn')}<span class=\"cnt\">${inv.corn}</span>`;\n  if(i === 12 && inv.katana) return `${icoImg('katana')}${inv.equipped && inv.kind === 'katana' ? '<span class=\"eq\">装備中</span>' : ''}`;\n  return '';\n}\nfunction bagExtraDetail(i){");
rep("  return '';\n}\nfunction bagExtraWire(i){",
    "  if(i === 10 && inv.carrot > 0) return `<h3>ニンジン <small style=\"font-size:13px;opacity:.8\">×${inv.carrot}</small></h3><p class=\"desc\">村の畑で育ったニンジン。あまくて、かじるとぽりぽり音がする。</p><ul><li>食べると体力 <b>+2</b></li><li>ショートカット <b>5</b> キー</li></ul><button id=\"carEatBtn\">食べる</button>`;\n" +
    "  if(i === 11 && inv.corn > 0) return `<h3>トウモロコシ <small style=\"font-size:13px;opacity:.8\">×${inv.corn}</small></h3><p class=\"desc\">村の畑でもいだトウモロコシ。粒がぎっしり詰まっていて、ほんのり甘い。</p><ul><li>食べると体力 <b>+2</b></li><li>ショートカット <b>6</b> キー</li></ul><button id=\"cornEatBtn\">食べる</button>`;\n" +
    "  if(i === 12 && inv.katana){ const W = WEAPONS.katana; return `<h3>刀 <small style=\"font-size:13px;opacity:.8\">+${inv.upg.sword}</small></h3><p class=\"desc\">鍛冶屋が打った日本刀。ゆるやかに反った刃は、剣よりも軽く、すばやく振れる。</p><ul><li>攻撃力 <b>+${W.atk + inv.upg.sword}</b>（剣と同じ）</li><li>リーチ <b>+${W.reach}m</b></li><li>攻撃の速さ <b>剣より速い</b></li><li>必殺技 <b>${W.sp.name}</b>（右クリック / R・攻撃力×${W.sp.mult}・再使用 ${W.sp.cd}秒。剣は ${WEAPONS.sword.sp.cd}秒）</li></ul><button id=\"katEqBtn\">${inv.equipped && inv.kind === 'katana' ? 'はずす' : '装備する'}</button>`; }\n" +
    "  return '';\n}\nfunction bagExtraWire(i){");
rep("function bagExtraWire(i){ const b = document.getElementById('bowEqBtn');", "function bagExtraWire(i){ const kq = document.getElementById('katEqBtn'); if(kq) kq.onclick = ()=> toggleMelee('katana'); const cq = document.getElementById('carEatBtn'); if(cq) cq.onclick = ()=> eat('carrot'); const nq = document.getElementById('cornEatBtn'); if(nq) nq.onclick = ()=> eat('corn'); const b = document.getElementById('bowEqBtn');");

// ---- 話す・収穫・ヒント ----
rep("(campHint() || rideHint() || sleepHint())", "(campHint() || rideHint() || sleepHint() || vilHint())");
rep("if(e.code==='KeyF'){ if(!trySleep()) tryOpenChest(); }", "if(e.code==='KeyF'){ if(!trySleep()){ if(!tryTalk() && !tryHarvest()) tryOpenChest(); } }");
rep("function toggleBag(open){\n  if(pstat.dead) return;", "function toggleBag(open){\n  if(talkOpen){ closeTalk(); return; }\n  if(pstat.dead) return;");

{
  const mod = fs.readFileSync(path.join(__dirname, 'smith_farm.js'), 'utf8');

// モンスターは家の壁を通り抜けない（毎フレーム、壁の外へ押し出す）
rep("  for(const b of boars) if(b.dead) updateBoar(b, dt, t);", "  for(const b of boars) if(b.dead) updateBoar(b, dt, t);\n  for(const L of [slimes, rabbits, boars, goblins, skeletons, flowers, spiders]) for(const m of L){ if(m.dead || !m.g || typeof m.x !== 'number' || typeof m.z !== 'number') continue; const ox = m.x, oz = m.z; resolveHouses(m); if(m.x !== ox || m.z !== oz){ m.g.position.x = m.x; m.g.position.z = m.z; if(m.hopS >= 0){ m.fromX += m.x-ox; m.fromZ += m.z-oz; } } }");
  const anchor = "addEventListener('keydown', e=>{ if(e.code === 'Digit1' || e.code === 'Numpad1') eat('meat');";
  const n = t.split(anchor).length - 1; if(n !== 1) throw new Error('module anchor x' + n);
  t = t.replace(anchor, () => mod + '\n' + anchor);
}
rep("      heldSword.position.set(.42, -.46 + bob, -.8);\n      heldSword.rotation.set(-.15, -.35, -.38);", "      if(inv.kind === 'katana'){ heldSword.position.set(.2, -.36 + bob, -.75); heldSword.rotation.set(-.3, -.12, -.1); } else {\n      heldSword.position.set(.42, -.46 + bob, -.8);\n      heldSword.rotation.set(-.15, -.35, -.38); }");
rep("  if(armed){ const phi = R.upperArmR.rotation.x + R.foreArmR.rotation.x;", "  if(armed && inv.kind === 'katana'){ R.upperArmL.rotation.x = R.upperArmR.rotation.x; R.foreArmL.rotation.x = R.foreArmR.rotation.x; R.upperArmL.rotation.z = window._katZL === undefined ? KAT_ZL : window._katZL; R.upperArmR.rotation.z = window._katZR === undefined ? -KAT_ZL*.55 : window._katZR; }      // 刀は両手で握る\n  if(armed){ const phi = R.upperArmR.rotation.x + R.foreArmR.rotation.x;");
rep("let swimBlend = 0, swimPh = 0;", "let swimBlend = 0, swimPh = 0; const KAT_ZL = -.9;");
fs.writeFileSync(f, t);
