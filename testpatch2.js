// テストワールドだけ: ヤマブキのエッグ、武器と防具のボタンなどの道具
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL testpatch2 anchor count ' + c + ' ' + a.slice(0,90)); t = t.split(a).join(b); }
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
fs.writeFileSync(f, t); console.log('OK');
