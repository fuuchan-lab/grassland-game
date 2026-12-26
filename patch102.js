// v6.8: 遺跡の新しい型（塔の寺院）と、元の型の蔦。出現地点のまわりは元の型だけ
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '6.7';", "const GAME_VERSION = '6.8';");
rep("function buildRuin(u){", fs.readFileSync(__dirname + '/ruin_variants.js', 'utf8').replace(/\r\n/g, '\n') + "function buildRuin(u){");
// 正面: 型で分ける
const i = h.indexOf('  for(const sg of [-1,1]) put(RK.nicheGeo'), endMark = 'put(RK.triGeo, RK.stoneMat, 0, 7.25, 0);', j = h.indexOf(endMark, i);
if(i < 0 || j < 0) throw new Error('facade anchor');
const nl = h.indexOf('\n', j);
h = h.slice(0, i) + "  if(u.temple){ put(RK.podGeo, _ruinArt().stoneL, 0, .125, 1.9); put(RK.stepGeo, _ruinArt().stoneL, 0, .09, 4.0); _ruinTemple(g); } else {\n" + h.slice(i, nl) + "\n    _ruinIvy(g); }" + h.slice(nl);
rep("new THREE.InstancedMesh(RK.blockGeo, RK.blockMat, blocks.length)", "new THREE.InstancedMesh(RK.blockGeo, u.temple ? _ruinArt().block : RK.blockMat, blocks.length)");
// どの遺跡が塔の寺院か: 世界に点在する遺跡の約半分。出現地点の近く（150m以内）は元の型だけ
rep("let RUINS_ON = false;", "var START_AT = null;                                                     // はじめて出現した場所（保存する）\nlet RUINS_ON = false;");
rep("if(ok && lo > WATER+.4 && hi-lo < 1.6) u = {id:'r'+key, x, z, y:(lo+hi)/2, yaw:R(3)*6.283};",
    "if(ok && lo > WATER+.4 && hi-lo < 1.6) u = {id:'r'+key, x, z, y:(lo+hi)/2, yaw:R(3)*6.283, temple:R(4) < .5 && Math.hypot(x-SPAWN.x, z-SPAWN.z) > 150 && !(START_AT && Math.hypot(x-START_AT.x, z-START_AT.z) <= 150)};");
rep("START_RUIN = SAVE ? (SAVE.sruin || null)", "START_AT = SAVE ? (SAVE.start0 || null) : {x:START.x, z:START.z};\nif(START_AT) for(const u of _ruinCache.values()) if(u && Math.hypot(u.x - START_AT.x, u.z - START_AT.z) <= 150) u.temple = false;\nSTART_RUIN = SAVE ? (SAVE.sruin || null)");
rep("sruin:START_RUIN, chests:", "sruin:START_RUIN, start0:START_AT, chests:");
// ---- 塔の寺院の宝箱: 金貨と干し肉は元の型の2倍。本は別の2冊 ----
rep("out.push({chest:inst.chest, id:inst.u.id,", "out.push({chest:inst.chest, id:inst.u.id, temple:!!inst.u.temple,");
rep("} else {\n          const first = !inv.book; inv.book = true;", `} else if(e.temple){
          const first = !inv.bookM; inv.bookM = 1; inv.bookW = 1; inv.gold += 50; inv.meat += 20; renderGear(); if(bagOpen) renderBag();
          if(first) popText(p.clone().add(new THREE.Vector3(0,.4,0)), '本を2冊手に入れた！（B キーのバッグで読める）', '#f0e0b0');
          else { up.pts += 100; renderScore(); popText(p.clone().add(new THREE.Vector3(0,.4,0)), '同じ本があった　強化ポイント +100', '#f0e0b0'); }
          setTimeout(()=> popText(p, '金貨 +100（バッグで確認）', '#ffd24a'), 450);
          setTimeout(()=> popText(p.clone().add(new THREE.Vector3(0,-.4,0)), '干し肉 ×20', '#ffb08a'), 900);
        } else {
          const first = !inv.book; inv.book = true;`);
rep("let _bookPage = 0;", "let _bookPage = 0;\n" + fs.readFileSync(__dirname + '/books_temple.js', 'utf8').replace(/\r\n/g, '\n'));
rep("if(i === 13 && inv.book) return `<img", "if(i === 13 && hasBook()) return `<img");
rep("if(i === 13 && inv.book) return _bookDetail();", "if(i === 13 && hasBook()) return _bookDetail();");
// 持っている本が2冊以上なら、上のボタンで切り替える
rep("function _bookDetail(){\n  const p = _BOOK[_bookPage];", `function _bookDetail(){
  const all = {book:{title:'古い本『三つの座』', pages:_BOOK}, ..._BOOKS2}, own = Object.keys(all).filter(k=> inv[k]);
  if(!own.includes(_bookSel)){ _bookSel = own[0] || 'book'; _bookPage = 0; }
  const B = all[_bookSel], p = B.pages[_bookPage];
  const tabs = own.length > 1 ? own.map(k=> \`<button class="bookTab" data-k="\${k}" \${k === _bookSel ? 'disabled' : ''}>\${all[k].title.replace(/^.*『|』$/g, '')}</button>\`).join(' ') + '<br>' : '';`);
rep("return `<h3>古い本『三つの座』 <small style=\"font-size:13px;opacity:.8\">${_bookPage + 1}/${_BOOK.length}</small></h3><div", "return `${tabs}<h3>${B.title} <small style=\"font-size:13px;opacity:.8\">${_bookPage + 1}/${B.pages.length}</small></h3><div");
rep("${_bookPage < _BOOK.length - 1 ? '' : 'disabled'}", "${_bookPage < B.pages.length - 1 ? '' : 'disabled'}");
rep("function _bookWire(){\n", "function _bookWire(){\n  for(const t of document.querySelectorAll('.bookTab')) t.onclick = ()=>{ _bookSel = t.dataset.k; _bookPage = 0; renderBag(); };\n");
fs.writeFileSync(f, h);
