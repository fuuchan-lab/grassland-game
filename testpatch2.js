// テストワールドだけ: 中ボス「暁の鹿王ヤマブキ」、落とし物（鎧・神弓・マナの刀）、火の刀（yamabuki_life.js）。testpatch1 の後に当てる
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL testpatch2 anchor count ' + c + ' ' + a.slice(0,90)); t = t.split(a).join(b); }
rep("function makeBoar(x, z){", 'const _YB_AAC = "' + fs.readFileSync(path.join(__dirname, 'yamabuki_bgm.aac')).toString('base64') + '";\n' + fs.readFileSync(path.join(__dirname, 'yamabuki_life.js'), 'utf8') + "function makeBoar(x, z){");
// --- ボスは鹿の列に入れる（狙える・体力の帯・遠くは描かない が、そのまま働く）---
rep("function updateDeer(s, dt, t){\n  const A = s.A;", "function updateDeer(s, dt, t){\n  if(s.boss) return updateYamabuki(s, dt, t);\n  const A = s.A;");
rep("function deerHurt(s){", "function deerHurt(s){\n  if(s.boss){ s.seen = true; s.angry = 20; if(s.state === 'stand'){ s.state = 'hunt'; s.t = 0; } return; }");
rep("function killDeer(s){", "function killDeer(s){\n  if(s.boss) return killYamabuki(s);");
rep("if(!s.dead && Math.hypot(s.x - player.pos.x, s.z - player.pos.z) > 190)", "if(!s.dead && !s.boss && Math.hypot(s.x - player.pos.x, s.z - player.pos.z) > 190)");
rep("for(const s of deer) if(!s.dead && Math.hypot(s.x - player.pos.x, s.z - player.pos.z) < 140) herds.add(s.herd);", "for(const s of deer) if(!s.dead && !s.boss && Math.hypot(s.x - player.pos.x, s.z - player.pos.z) < 140) herds.add(s.herd);");
rep("function deerTick(dt, t, active){", "function deerTick(dt, t, active){\n  ybBossTick(dt, active); if(active){ ybWorldTick(dt); ybLootTick(dt, t); ybKatanaTick(dt, t); ybFlameTick(dt); }");
rep("c.kind === 'deer' ? new THREE.Vector3(c.x, c.y + .95*c.baseScale, c.z)", "c.kind === 'deer' ? new THREE.Vector3(c.x, c.y + (c.boss ? 2.9 : .95*c.baseScale), c.z)");
rep("c.kind === 'deer' ? SCORE_DEER :", "c.kind === 'deer' ? (c.boss ? SCORE_YAMABUKI : SCORE_DEER) :");
rep("'シカ':'Deer',", "'シカ':'Deer', '暁の鹿王ヤマブキ':'Yamabuki, Stag King of Dawn', 'マナの刀':'Mana Katana', '火の刀':'Fire Katana', '昇炎斬':'Rising Flame', '神弓':'Sacred Bow', '水の刀':'Water Katana', '渦潮斬':'Maelstrom Slash',");
// --- マナの刀: 刀の動きのまま、攻撃力7 ---
rep("const wpn = ()=> WEAPONS[inv.kind] || WEAPONS.sword;", "const wpn = ()=> inv.kind === 'katana' ? katW() : WEAPONS[inv.kind] || WEAPONS.sword;");
rep("${inv.kind === 'katana' ? '刀' : '剣'}（攻撃力${atkPower()}", "${inv.kind === 'katana' ? katW().name : '剣'}（攻撃力${atkPower()}");
rep("if(i === 12 && inv.katana){ const W = WEAPONS.katana; return `<h3>刀 ", "if(i === 12 && inv.katana){ const W = katW(); return `<h3>${inv.manaOn ? W.name : '刀'} ");
rep("<p class=\"desc\">鍛冶屋が打った日本刀。", "${inv.manaKatana && inv.katanaPlain ? '<button id=\"manaSwBtn\">' + (inv.manaOn ? 'ふつうの刀に持ちかえる' : (inv.fireKatana ? '火の刀' : inv.waterKatana ? '水の刀' : 'マナの刀') + 'に持ちかえる') + '</button>' : ''}${inv.manaKatana && inv.manaOn && !inv.fireKatana && !inv.waterKatana ? '<button id=\"fireForgeBtn\"' + (inv.mana >= FIRE_KATANA_MANA ? '' : ' disabled') + '>火のマナ' + FIRE_KATANA_MANA + 'を使って火の刀にする</button><button id=\"waterForgeBtn\"' + ((inv.wmana || 0) >= WATER_KATANA_MANA ? '' : ' disabled') + '>水のマナ' + WATER_KATANA_MANA + 'を使って水の刀にする</button>' : ''}<p class=\"desc\">鍛冶屋が打った日本刀。");
rep("const uk = document.getElementById('upK');", "const ff = document.getElementById('fireForgeBtn'); if(ff) ff.onclick = ()=> ybForge('fire'); const wf = document.getElementById('waterForgeBtn'); if(wf) wf.onclick = ()=> ybForge('water'); const ms = document.getElementById('manaSwBtn'); if(ms) ms.onclick = ()=>{ inv.manaOn = inv.manaOn ? 0 : 1; renderGear(); renderBag(); }; const uk = document.getElementById('upK');");
// --- 火の刀の必殺技: 斬り上げ。当たった相手は5秒燃える ---
rep("  iai:{                                                                   // 必殺技（刀）", `  rise:{                                                                  // 必殺技（火の刀）: 腰を落として刃を下げ、足元から頭上へ斬り上げる
    hand:[[0,-.17,.16,.34, -.41,.709,.574, .287,-.497,.819],[.2,-.22,-.08,.14, -.2,-.75,-.63, 0,-.64,.77],[.34,-.18,-.14,.2, -.1,-.92,-.38, 0,-.38,.92],[.45,-.06,.08,.46, 0,-.2,.98, 0,.98,.2],[.55,0,.46,.38, 0,.7,.71, 0,.71,-.7],[.66,0,.72,.12, 0,.98,-.2, 0,-.2,-.98],[1,0,.72,.12, 0,.98,-.2, 0,-.2,-.98]],
    body:[[0,0,0,.05,0,.03,.15,0,0,0],[.3,-.3,-.25,.35,0,.22,.9,0,0,0],[.5,.1,.05,.1,0,.1,1.1,0,.1,0],[.68,.2,.15,-.18,0,0,1.0,0,-.15,0],[1,0,0,.03,0,.04,.3,0,0,0]],
    left:[[0,.2,.08,.2],[1,.26,-.02,.06]]},
  iai:{                                                                   // 必殺技（刀）`);
rep("const _BL2H = {kesa:1, ride1:1, sweep:1};", "const _BL2H = {kesa:1, ride1:1, sweep:1, rise:1};");
rep("inv.kind === 'katana' ? 'iai' : 'sweep'", "inv.kind === 'katana' ? (ybFireOn() ? 'rise' : ybWaterOn() ? 'sweep' : 'iai') : 'sweep'");
rep("    damageCreature(c, dmg);\n  }\n  const a0 = Math.PI/2 - W.arc/2", "    damageCreature(c, dmg); if(kt && ybFireOn()){ ignite(c); const b = burning.get(c); if(b) b.left = 5; }\n  }\n  if(kt && ybFireOn()){ ybRiseFx(); bambooSlash(W); Snd.sfx('slash'); Snd.sfx('rise'); return; }\n  if(kt && ybWaterOn()){ ybSpinStart(); bambooSlash(W); Snd.sfx('slash'); Snd.sfx('splash'); return; }\n  const a0 = Math.PI/2 - W.arc/2");
// --- 周りのマナを引き寄せる ---
rep("b.m.position.set(b.x, b.y, b.z);\n    const got = b.t > .6", "{ const p = b.t > .6 && ybPull(b.x, b.y, b.z, dt); if(p){ b.x = p[0]; b.y = p[1]; b.z = p[2]; } }\n    b.m.position.set(b.x, b.y, b.z);\n    const got = b.t > .6");
rep("fmPos[i*3+1] = fmGy[i] + fmOff[i] + Math.sin(t*1.1 + s*2)*.5;\n", "fmPos[i*3+1] = fmGy[i] + fmOff[i] + Math.sin(t*1.1 + s*2)*.5;\n    { const p = can && ybPull(fmPos[i*3], fmPos[i*3+1], fmPos[i*3+2], dt); if(p){ fmPos[i*3] = p[0]; fmPos[i*3+2] = p[2]; fmOff[i] += p[1] - fmPos[i*3+1]; fmPos[i*3+1] = p[1]; } }\n");
rep("wmPos[i*3+1] = WATER + wmOff[i] + Math.sin(t*1.0 + s*2)*.22;\n", "wmPos[i*3+1] = WATER + wmOff[i] + Math.sin(t*1.0 + s*2)*.22;\n    { const p = can && ybPull(wmPos[i*3], wmPos[i*3+1], wmPos[i*3+2], dt); if(p){ wmPos[i*3] = p[0]; wmPos[i*3+2] = p[2]; wmOff[i] += p[1] - wmPos[i*3+1]; wmPos[i*3+1] = p[1]; } }\n");
// --- 神弓: 通常の弓の1.05倍、骸骨（アンデッド）には1.5倍 ---
rep("life:range/v, dmg:bowDmg(p), stuck:0, p, fire});", "life:range/v, dmg:inv.holyBow ? +(bowDmg(p)*1.05).toFixed(2) : bowDmg(p), stuck:0, p, fire, sacred:!!inv.holyBow});");
rep("else damageCreature(hit, a.dmg, true);", "else damageCreature(hit, a.sacred && hit.kind === 'skel' ? +(a.dmg*1.5).toFixed(2) : a.dmg, true);");
rep("${icoImg('bow',22)}弓（攻撃力", "${icoImg('bow',22)}${inv.holyBow ? '神弓' : '弓'}（攻撃力");
rep("_witchBgm(dt, active); _oniBgm(dt, active && !_wb.on);", "_witchBgm(dt, active && !_ybm.on); _oniBgm(dt, active && !_wb.on && !_ybm.on);");
// --- 水の守り: 5秒間はどのダメージも受けない ---
rep("function hurtPlayer(dmg, from, raw){\n", "function hurtPlayer(dmg, from, raw){\n  if(ybInvul > 0) return;\n");
// --- テストワールドの道具（本編には入れない） ---
rep("  {name:'ウサギ', c:'#f2e8e0',", "  {name:'ヤマブキ（中ボス）', c:'#f6f2e6', mk:(x, z)=>{ const dx = x - player.pos.x, dz = z - player.pos.z, d = Math.hypot(dx, dz) || 1; return makeYamabuki(player.pos.x + dx/d*18, player.pos.z + dz/d*18); }},\n  {name:'ウサギ', c:'#f2e8e0',");
rep("  _twFields.length = 0;", "  for(const d of ybLoot) scene.remove(d.g); ybLoot.length = 0; for(const m of deer) _ybFxEnd(m); _twFields.length = 0;");
rep("<button id=\"twSee\">生物が気づく: OFF</button>", "<button id=\"twYbMorn\">ヤマブキの朝（森で4時）</button><button id=\"twMana\">火のマナ200</button><button id=\"twWMana\">水のマナ200</button><button id=\"twMana0\">マナを0</button><button id=\"twSee\">生物が気づく: OFF</button>");
rep("  p.querySelector('#twClr').onclick = twClear;", "  p.querySelector('#twYbMorn').onclick = ()=>{ twGo('cedar'); tod = YB_FROM + .002; _ybDone = false; _ybSpT = 0; }; p.querySelector('#twMana').onclick = ()=>{ inv.mana = 200; renderGear(); renderBag(); }; p.querySelector('#twWMana').onclick = ()=>{ inv.wmana = 200; renderGear(); renderBag(); }; p.querySelector('#twMana0').onclick = ()=>{ inv.mana = 0; inv.wmana = 0; renderGear(); renderBag(); };\n  p.querySelector('#twClr').onclick = twClear;");
rep("else { inv.kind = k; inv.equipped = true;", "else { if(k === 'katana') inv.manaOn = 0; inv.kind = k; inv.equipped = true;");
rep("  else if(k === 'bow'){ inv.bow = true; inv.bowEq = true; inv.equipped = false; }", "  else if(k === 'bow'){ inv.bow = true; inv.bowEq = true; inv.equipped = false; }");
// 新しい武器と鎧を、持ち物画面のボタンで直接持つ
rep('<button data-w="bow">弓</button></div>', '<button data-w="bow">弓</button><button data-w="holybow">神弓</button><button data-w="mana">マナの刀</button><button data-w="fire">火の刀</button><button data-w="water">水の刀</button></div><h4>防具</h4><div class="row"><button id="twYoroi">鎧を着る</button><button id="twYoroiOff">鎧を脱ぐ</button></div>');
rep("function twWeapon(k){\n", "function twWeapon(k){\n  if(k === 'holybow'){ inv.holyBow = 1; inv.arrow = Math.max(inv.arrow, 30); k = 'bow'; } else if(k === 'bow') inv.holyBow = 0;\n  if(k === 'mana' || k === 'fire' || k === 'water'){ Object.assign(inv, {manaKatana:1, katanaPlain:1, katana:true, manaOn:1, fireKatana:k === 'fire' ? 1 : 0, waterKatana:k === 'water' ? 1 : 0, kind:'katana', equipped:true, bowEq:false}); bowCancel(); pstat.spCd = 0; renderGear(); return; }\n");
rep("p.querySelector('#twClr').onclick = twClear;", "p.querySelector('#twClr').onclick = twClear;\n  p.querySelector('#twYoroi').onclick = ()=>{ Object.assign(inv, {yoroi:1, yoroiOn:1, yoroiDur:YOROI_DUR}); armorTick(); renderGear(); renderBag(); }; p.querySelector('#twYoroiOff').onclick = ()=>{ inv.yoroiOn = 0; armorTick(); renderBag(); };");
// ダメージは受けないが、「生物が気づく」のときは受けるはずの数を出す
rep("hurtPlayer = function(){};", "hurtPlayer = function(d){ if(!TW.see || !playing || ybInvul > 0) return; popText(new THREE.Vector3(player.pos.x - Math.sin(player.yaw)*3, player.pos.y - .3, player.pos.z - Math.cos(player.yaw)*3), '受けるダメージ ' + d, '#ff8a70'); Snd.sfx('hurt'); };");
rep("burst(p, 0xff7a22, 12, 2.6); Snd.sfx('pick');", "if(inv.manaOn && inv.kind === 'katana') ybSparks(p); else burst(p, 0xff7a22, 12, 2.6); Snd.sfx('pick');");
fs.writeFileSync(f, t); console.log('OK');
