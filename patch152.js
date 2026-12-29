// patch152: 鶏小屋の柵を一周させる。森にシダと笹とキイチゴ。竹を切ったときのアイテム出現率を15%→5%（v1.9 -> v2.0）
// 使い方: node patch152.js index.html   ※patch151適用済みに対して実行
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
const FOREST = fs.readFileSync(path.join(__dirname, 'forest_life.js'), 'utf8');
const after = (a, b)=> rep(a, a + b), before = (a, b)=> rep(a, b + a);

rep("const GAME_VERSION = '1.9';", "const GAME_VERSION = '2.0';");
before("    ['1.9','2026-12-29',", "    ['2.0','2026-12-29','鶏小屋の柵を閉じた。森にシダと笹、食べられるキイチゴを追加。竹からアイテムが出る割合を5%に','Closed coop fences, ferns, sasa and edible raspberries in forests, bamboo item chance now 5%'],\n");

// 鶏小屋の柵: 正面の開いていたところもふさぐ
rep("// 低い柵（正面は開けておく）", "// 低い柵（一周ふさぐ）");
rep("if(k >= 4 && k <= 6) continue; var px", "var px");
rep("if(k !== 3){ var qx = Math.cos(b)*R, qz = Math.sin(b)*R; [.24, .47].forEach(function(h){ box(Math.hypot(qx - px, qz - pz), .05, .04, HK.woodL, (px + qx)/2, h, (pz + qz)/2).rotation.y = -Math.atan2(qz - pz, qx - px); }); } }",
    "var qx = Math.cos(b)*R, qz = Math.sin(b)*R; [.24, .47].forEach(function(h){ box(Math.hypot(qx - px, qz - pz), .05, .04, HK.woodL, (px + qx)/2, h, (pz + qz)/2).rotation.y = -Math.atan2(qz - pz, qx - px); }); }");

// 竹のアイテム出現率
rep("BAMBOO_ITEM_P = .15,", "BAMBOO_ITEM_P = .05,");

// 森の下草。遠くのチャンクでは描かない
before("function buildChunkTrees(cx, cz){", FOREST);
after("for(const m of buildChunkBamboo(cx, cz)) group.add(m);", "\n  for(const m of buildChunkUndergrowth(cx, cz)) group.add(m);");
after("const near = dc < CHUNK*1.9;", "\n    for(const o of c.group.children) if(o.userData.under) o.visible = dc < CHUNK*1.9;");

// キイチゴ: その場で食べる
rep("  _updateEggShots(dt);\n}", "  _updateEggShots(dt);\n  berryTick(active);\n}");
after("'ニンジン':'Carrot',", " 'キイチゴを食べた  体力 +1':'Ate raspberries  HP +1',");

fs.writeFileSync(f, t); console.log('patch152 ok');
