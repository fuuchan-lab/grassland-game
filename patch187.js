// v2.4: 着せ替えに振袖（女性）と羽織袴（男性）。版の番号は 2.4
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL patch187 anchor count ' + c + ' ' + a.slice(0,80)); t = t.split(a).join(b); }
const wa = fs.readFileSync(path.join(__dirname, 'wa_life.js'), 'utf8').replace(/\r\n/g, '\n');
rep("function applyOutfit(rig){", wa + "function applyOutfit(rig){");
// ボタンと色
rep('<button data-o="gi">道着</button></div></div>', '<button data-o="gi">道着</button><button data-o="furisode">振袖</button><button data-o="hakama">羽織袴</button></div></div>\n    <div class="row" id="furirow" style="display:none"><span>振袖の色</span><input type="color" id="furicol" value="#c3203c"><span>帯の色</span><input type="color" id="obicol" value="#d6a436"></div>');
rep("function outfitFor(fem){ return fem ? (outfitId === 'gi' ? 'default' : outfitId) : (outfitId === 'dress' ? 'default' :", "function outfitFor(fem){ return fem ? (outfitId === 'gi' || outfitId === 'hakama' ? 'default' : outfitId) : (outfitId === 'dress' || outfitId === 'furisode' ? 'default' :");
rep("jackSkirt:true, skirtLen:100}", "jackSkirt:true, skirtLen:100, furiColor:'#c3203c', obiColor:'#d6a436'}");
// 着る
rep("  const o = (outfitId !== 'default' && rig.pieces[outfitId]) ? outfitId : 'default';\n", "  const fo = outfitFor(!!rig.D.nb), o = isWa(fo) ? fo : (outfitId !== 'default' && rig.pieces[outfitId]) ? outfitId : 'default';\n  if(!isWa(o)) waRemove(rig);\n");
rep("  const hide = o === 'default' ? [] : rig.pieces[o].hide;", "  const hide = isWa(o) ? ['Tops','Bottoms','Shoes'] : o === 'default' ? [] : rig.pieces[o].hide;");
rep("dressTops(rig); applyGi(rig); applyPhones(rig); fillSkin(rig); xApply(rig);", "dressTops(rig); applyGi(rig); applyPhones(rig); fillSkin(rig); xApply(rig); if(isWa(o)) waWear(rig, o);");
rep("  else if(o === 'dress'){ v = .02;", "  else if(o === 'furisode'){ v = .03; U.fTop.value.set(xLook().furiColor); U.fBot.value.copy(U.fTop.value); low = .1; leg = .1; }\n  else if(o === 'hakama'){ v = .03; U.fTop.value.set('#151518'); U.fBot.value.set('#2a2a30'); low = .1; leg = .1; }\n  else if(o === 'dress'){ v = .02;");
rep("paintTick(); updatePlayerRig(dt, t);", "paintTick(); waRestore(playerRig); updatePlayerRig(dt, t); waTick(playerRig);");
// 画面の表示
rep("const OL = {default:'標準',", "const OL = {furisode:'振袖',hakama:'羽織袴',default:'標準',");
rep("({default:'標準',blazer:'ブレザー',", "({furisode:'振袖',hakama:'羽織袴',default:'標準',blazer:'ブレザー',");
rep("if(b.dataset.o === 'gi') b.style.display = fem ? 'none' : ''; });", "if(b.dataset.o === 'gi' || b.dataset.o === 'hakama') b.style.display = fem ? 'none' : ''; if(b.dataset.o === 'furisode') b.style.display = fem ? '' : 'none'; });\n  { const fr = document.getElementById('furirow'); if(fr){ fr.style.display = eo === 'furisode' ? '' : 'none'; document.getElementById('furicol').value = xLook().furiColor; document.getElementById('obicol').value = xLook().obiColor; } }");
rep("  document.querySelectorAll('#accsel button').forEach(b=> b.addEventListener('click',", "  for(const [id, k] of [['furicol','furiColor'], ['obicol','obiColor']]){ const el = document.getElementById(id); if(el) el.addEventListener('change', e=>{ e.stopPropagation(); xSet(k, el.value); }); }\n  document.querySelectorAll('#accsel button').forEach(b=> b.addEventListener('click',");
rep("'服装':'Outfit',", "'服装':'Outfit', '振袖':'Furisode', '羽織袴':'Haori hakama', '振袖の色':'Furisode color', '帯の色':'Sash color',");
// 不具合の修正: 口を描き直したあと、戦いの顔つきの準備でエラーになり、三人称や着せ替えで画面が止まっていた
rep("mp = ml && ml.geometry.attributes.position", "mp = ml && ml.geometry && ml.geometry.attributes.position");
// 版の番号
rep("const GAME_VERSION = '2.4.1';", "const GAME_VERSION = '2.4';");
rep("['2.4.1','2026-12-31','神社に巫女があらわれた。", "['2.4','2027-01-01','着せ替えに、振袖（女性）と羽織袴（男性）が加わった。神社に巫女があらわれた。");
fs.writeFileSync(f, t); console.log('OK');
