// patch16: イノシシ体力12・タランチュラ増量・巣を壊すと糸5・倒すと糸1〜3 (v2.1 -> v2.2)。巣の密度などは spider_life.js 側（patch15を再適用）
// 使い方: node patch16.js index.html   ※patch15適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 70)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '2.1';", "const GAME_VERSION = '2.2';");
rep("name:'イノシシ', kind:'boar', hp:15, maxHp:15,", "name:'イノシシ', kind:'boar', hp:12, maxHp:12,");
// 糸アイテム
rep("potion:0, stick:0, mana:0};", "potion:0, stick:0, mana:0, string:0};");
rep("FOODNAME = {meat:'干し肉', fish:'魚肉', potion:'回復薬'};", "FOODNAME = {meat:'干し肉', fish:'魚肉', potion:'回復薬', string:'糸'};");
rep("const mesh = type === 'meat' ? buildMeat() : buildFish();", "const mesh = type === 'meat' ? buildMeat() : type === 'string' ? buildStringMesh() : buildFish();");
rep("d.type === 'meat' ? '#ffb08a' : '#ffc6b8'); Snd.sfx('pick');", "d.type === 'meat' ? '#ffb08a' : d.type === 'string' ? '#f4f4ee' : '#ffc6b8'); Snd.sfx('pick');");
rep("<kbd>3</kbd></span></div>\n", "<kbd>3</kbd></span><span class=\"${inv.string ? '' : 'none'}\">🧵 糸 <b>${inv.string}</b></span></div>\n");
rep("    else if(i === 3 && inv.potion > 0) s.innerHTML", "    else if(i === 4 && inv.string > 0) s.innerHTML = `<span class=\"em\">🧵</span><span class=\"cnt\">${inv.string}</span>`;\n    else if(i === 3 && inv.potion > 0) s.innerHTML");
rep("  } else detailEl.innerHTML = `<p class=\"desc dim\">${inv.sword || inv.meat", "  } else if(selSlot === 4 && inv.string > 0){\n    detailEl.innerHTML = `<h3>糸 <small style=\"font-size:13px;opacity:.8\">×${inv.string}</small></h3><p class=\"desc\">タランチュラの巣から取れた、細くて丈夫な白い糸。</p>`;\n  } else detailEl.innerHTML = `<p class=\"desc dim\">${inv.sword || inv.string || inv.meat");
// 巣を攻撃対象に（剣・素手・必殺技で壊せる）
rep("const targetsList = ()=> spiders.filter(k=>!k.dead)", "const targetsList = ()=> webs.filter(k=>!k.broken).concat(spiders.filter(k=>!k.dead))");
rep("const radiusOf = c => c.kind === 'spider'", "const radiusOf = c => c.kind === 'web' ? c.R*.85 : c.kind === 'spider'");
rep("const centerOf = c => c.kind === 'spider'", "const centerOf = c => c.kind === 'web' ? new THREE.Vector3(c.x, c.cy, c.z) : c.kind === 'spider'");
rep("function damageCreature(c, dmg){\n", "function damageCreature(c, dmg){\n  if(c.kind === 'web'){ breakWeb(c); return; }\n");
fs.writeFileSync(f, h); console.log('patch16 OK');
