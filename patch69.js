// patch69: 剣は初期装備・遺跡の本・農民・鉄鉱石と鍛冶屋の取引 (v5.0.1 -> v5.1)
//  （魔女のオーケストラBGMと笑い声は witch_bgm.js / witch_life.js を直接直してある）
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
const read = n => fs.readFileSync(path.join(__dirname, n), 'utf8');
rep("const GAME_VERSION = '5.0.1';", "const GAME_VERSION = '5.1';");
// --- 剣は最初から持っている ---
rep("const inv = {sword:false, equipped:false, gold:0,", "const inv = {sword:true, equipped:true, book:false, iron:0, gold:0,");
rep("遺跡の宝箱で見つけた、ごく普通の鋼の剣。", "旅立ちのときから持っている、ごく普通の鋼の剣。");
// --- 遺跡の宝箱: 剣のかわりに本 ---
{ const a = h.indexOf("const first = !inv.sword; inv.sword = true;"), b = h.indexOf("setTimeout(()=> popText(p, '金貨 +50（バッグで確認）', '#ffd24a'), 450);", a);
  if(a < 0 || b < 0) throw new Error('ruin chest');
  h = h.slice(0, a) + `const first = !inv.book; inv.book = true; inv.meat += 10; renderGear(); if(bagOpen) renderBag();
          if(first) popText(p.clone().add(new THREE.Vector3(0,.4,0)), '古い本を手に入れた！（B キーのバッグで読める）', '#f0e0b0');
          else { up.pts += 100; renderScore(); popText(p.clone().add(new THREE.Vector3(0,.4,0)), '同じ本があった　強化ポイント +100', '#f0e0b0'); }
          ` + h.slice(b); }
rep("「遺跡の宝箱には、昔の剣が眠っておるという。拾ったら、大切に使うんじゃぞ」", "「遺跡の宝箱には、古い本が眠っておるという。……読んだ者は、みな口をつぐむそうじゃ」");
// --- バッグ: 13番=本、14番=鉄鉱石 ---
rep("function bagExtraSlot(i){\n", "function bagExtraSlot(i){\n  if(i === 13 && inv.book) return `<img src=\"${_bookIcon()}\" alt=\"本\">`;\n  if(i === 14 && inv.iron > 0) return `<img src=\"${_ironIcon()}\" alt=\"鉄鉱石\"><span class=\"cnt\">${inv.iron}</span>`;\n");
rep("function bagExtraDetail(i){\n", "function bagExtraDetail(i){\n  if(i === 13 && inv.book) return _bookDetail();\n  if(i === 14 && inv.iron > 0) return `<h3>鉄鉱石 <small style=\"font-size:13px;opacity:.8\">×${inv.iron}</small></h3><p class=\"desc\">岩を砕くと、ときどき出てくる赤茶けた筋の入った石。鍛冶屋が5個を金貨100枚で買い取ってくれる。</p>`;\n");
rep("function bagExtraWire(i){ ", "function bagExtraWire(i){ _bookWire(); ");
// --- 岩を壊すと 20% で鉄鉱石 ---
rep("popText(pos, '岩を壊した', '#ffe27a');", "popText(pos, '岩を壊した', '#ffe27a');\n    if(Math.random() < .2){ inv.iron++; if(bagOpen) renderBag(); popText(pos.clone().add(new THREE.Vector3(0, .5, 0)), `鉄鉱石を手に入れた！（${inv.iron}個）`, '#ffb070'); Snd.sfx('pick'); }");
// --- 農民: 村人の約2割 ---
rep("return v._roles = {sm, ch, n};", `const fm = [], want = Math.max(1, Math.round((n + _vlResidents(v).length)*.2)), free = []; for(let k=0;k<n;k++) if(k !== ch && !sm.includes(k)) free.push(k);
  while(fm.length < want && free.length) fm.push(free.splice(Math.floor(r()*free.length), 1)[0]);
  return v._roles = {sm, ch, n, fm};`);
rep("R.ch === i ? 'chief' : null; }", "R.ch === i ? 'chief' : R.fm.includes(i) ? 'farmer' : null; }");
rep("female = spec ? spec.female : role ? false : Math.random() < .5", "female = spec ? spec.female : role && role !== 'farmer' ? false : Math.random() < .5");
rep("  if(role === 'chief') vr = {'_01':'#1c1c22'", "  if(role === 'farmer') vr = {'_01':'#6d7a3a', '_02':'#6d7a3a', '_03':'#5a4a2c'};          // 農民: 草色の野良着\n  if(role === 'chief') vr = {'_01':'#1c1c22'");
rep("  if(role === 'samurai') try{ _vrmHakama(g, bones);", "  if(role === 'farmer') try{ _faHat(g, bones); }catch(e){ console.warn('straw hat', e); }\n  if(role === 'samurai') try{ _vrmHakama(g, bones);");
rep("p = o.role === 'smith' && o.forge ? _smithSpot(o) :", "p = o.role === 'smith' && o.forge ? _smithSpot(o) : o.role === 'farmer' ? _farmSpot(o) :");
rep("if(o) return `F キーで話す（${o.role === 'smith' ? '鍛冶屋' : '村長'}）`;", "if(o) return `F キーで話す（${o.role === 'smith' ? '鍛冶屋' : o.role === 'farmer' ? '農民' : '村長'}）`;");
rep("  const smith = o.role === 'smith', btn = ", "  if(o.role === 'farmer'){ _faShow(o, text); return; }\n  const smith = o.role === 'smith', btn = ");
rep(": _sfChief());\n", ": o.role === 'farmer' ? '「やあ、旅の人。畑のことなら任せとくれ。品物の取り替えもやってるよ」' : _sfChief());\n");
// --- 鍛冶屋: 鉄鉱石5個 → 金貨100枚 ---
rep("html += `<button id=\"sfClose\" style=\"${btn}\">", "if(smith) html += `<button id=\"sfIron\" style=\"${btn}\" ${inv.iron >= 5 ? '' : 'disabled'}>鉄鉱石5個を売る → 金貨100枚（所持 ${inv.iron}個）</button>`;\n  html += `<button id=\"sfClose\" style=\"${btn}\">");
rep("  document.getElementById('sfClose').onclick = closeTalk;\n}\nfunction _sfChief", "  document.getElementById('sfClose').onclick = closeTalk;\n  const ir = document.getElementById('sfIron'); if(ir) ir.onclick = ()=>{ if(inv.iron < 5) return; inv.iron -= 5; inv.gold += 100; renderGear(); Snd.sfx('coin'); _sfShow(o, '「いい鉄だ。約束の金貨百枚だ。また持ってきてくれ」'); };\n}\nfunction _sfChief");
rep("function _sfShow(o, text){", read('trade_life.js') + "function _sfShow(o, text){");
fs.writeFileSync(f, h);
