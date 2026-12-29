// patch150: 農民の取引を変更し、きゅうりとサツマイモを追加（v1.7.1 -> v1.8）
// 使い方: node patch150.js index.html   ※patch149適用済みに対して実行
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
const VEG = fs.readFileSync(path.join(__dirname, 'veg_life.js'), 'utf8');
const after = (a, b)=> rep(a, a + b), before = (a, b)=> rep(a, b + a);

rep("const GAME_VERSION = '1.7.1';", "const GAME_VERSION = '1.8';");
before("    ['1.7.1','2026-12-28',", "    ['1.8','2026-12-29','農民の取引を変更。きゅうりとサツマイモを追加','New farmer trades, cucumbers and sweet potatoes'],\n");

// アイテム
after("carrot:0, corn:0,", " cucumber:0, satsuma:0,");
after("HEAL.carrot = 2; HEAL.corn = 2; FOODNAME.carrot = 'ニンジン'; FOODNAME.corn = 'トウモロコシ';", "\n" + VEG);
after("corn:'トウモロコシ', camp:'焚き火', tako:'タコ足', egg:'卵', yaki:'焼き魚'", ", cucumber:'きゅうり', satsuma:'サツマイモ'");
rep("'apple','carrot','corn','camp','tako','egg','yaki']", "'apple','carrot','corn','cucumber','satsuma','camp','tako','egg','yaki']");
rep("['meat','fish','potion','apple','carrot','corn','tako','yaki']", "['meat','fish','potion','apple','carrot','corn','cucumber','satsuma','tako','yaki']");
after("carrot:()=>_sfCarrotItem(), corn:()=>_sfCornItem(),", " cucumber:()=>_sfCucumberItem(), satsuma:()=>_sfSatsumaItem(),");
after("else if(type === 'corn'){ o = _sfCornItem(); rot = [.3,.4,-.8]; }", "\n    else if(type === 'cucumber'){ o = _sfCucumberItem(); rot = [.2,.4,-.85]; }\n    else if(type === 'satsuma'){ o = _sfSatsumaItem(); rot = [.2,.4,-1.0]; }");

// バッグ
rep("const SLOT_COUNT = 30;", "const SLOT_COUNT = 32;");
before("  if(i >= 18) return fsBagSlot(i);", "  if(i >= 30) return vgBagSlot(i);\n");
before("  if(i >= 18) return fsBagDetail(i);", "  if(i >= 30) return vgBagDetail(i);\n");
after("function bagExtraWire(i){ _bookWire();", " const vg = document.getElementById('vgEatBtn'); if(vg) vg.onclick = ()=> eat(vgSlotId(i));");
rep("selSlot >= 18 ? fsSlotId(selSlot) : map[selSlot]", "selSlot >= 30 ? vgSlotId(selSlot) : selSlot >= 18 ? fsSlotId(selSlot) : map[selSlot]");

// 農民の取引。ニンジン・きゅうりの本数は農民ごとに決まる。値下げは、金貨で払う品すべてに効く
rep("{id:'faApple', label:()=> 'リンゴ10個 → 金貨50枚', ok:()=> (inv.apple || 0) >= 10, run:()=>{ inv.apple -= 10; inv.gold += 50; }},",
    "{id:'faApple', label:()=> 'リンゴ10個 → 金貨100枚', ok:()=> (inv.apple || 0) >= 10, run:()=>{ inv.apple -= 10; inv.gold += 100; }},");
rep("  {id:'faCarrot', label:o=> `金貨${_price(o)}枚 → ニンジン15本`, ok:o=> inv.gold >= _price(o), run:o=>{ inv.gold -= _price(o); inv.carrot += 15; }},",
    "  {id:'faCarrot', label:o=> `金貨${_faVeg(o)}枚 → ニンジン${_faQty(o, 'car', 40, 45)}本`, ok:o=> inv.gold >= _faVeg(o), run:o=>{ inv.gold -= _faVeg(o); inv.carrot += _faQty(o, 'car', 40, 45); }},\n" +
    "  {id:'faCucumber', label:o=> `金貨${_faVeg(o)}枚 → きゅうり${_faQty(o, 'cuc', 30, 33)}本`, ok:o=> inv.gold >= _faVeg(o), run:o=>{ inv.gold -= _faVeg(o); inv.cucumber += _faQty(o, 'cuc', 30, 33); }},\n" +
    "  {id:'faSatsuma', label:o=> `金貨${_faVeg(o)}枚 → サツマイモ15本`, ok:o=> inv.gold >= _faVeg(o), run:o=>{ inv.gold -= _faVeg(o); inv.satsuma += 15; }},");
before("const _FA_TRADES = [", "const FA_VEG_PRICE = 150;\nfunction _faVeg(o){ return FA_VEG_PRICE - (o._off || 0); }\nfunction _faQty(o, k, lo, hi){ const q = o._qty || (o._qty = {}); return q[k] || (q[k] = lo + Math.floor(Math.random()*(hi - lo + 1))); }\n");
rep("ニンジン <b>${inv.carrot}</b>　干し肉", "ニンジン <b>${inv.carrot}</b>　きゅうり <b>${inv.cucumber || 0}</b>　サツマイモ <b>${inv.satsuma || 0}</b>　干し肉");
rep("_sfShow(o, cut ? `「しょうがないな。金貨${_price(o)}枚でいいよ」`", "_sfShow(o, cut ? (o.role === 'farmer' ? `「しょうがないな。金貨${cut}枚まけるよ」` : `「しょうがないな。金貨${_price(o)}枚でいいよ」`)");

// 英語表示
after("'ニンジン':'Carrot',", " 'きゅうり':'Cucumber', 'サツマイモ':'Sweet potato',");
rep("[/^金貨(\\d+)枚 → ニンジン15本$/, '$1 gold → 15 carrots'],",
    "[/^金貨(\\d+)枚 → ニンジン(\\d+)本$/, '$1 gold → $2 carrots'],\n    [/^金貨(\\d+)枚 → きゅうり(\\d+)本$/, '$1 gold → $2 cucumbers'],\n    [/^金貨(\\d+)枚 → サツマイモ(\\d+)本$/, '$1 gold → $2 sweet potatoes'],\n    [/^「しょうがないな。金貨(\\d+)枚まけるよ」$/, '\"Oh, all right. $1 gold off\"'],");
fs.writeFileSync(f, t); console.log('OK');
