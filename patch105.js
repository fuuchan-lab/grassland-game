// v6.8: 本の3Dモデル（遺跡の宝箱の中と、バッグのアイコン）
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
const i = h.indexOf("function _bookIcon(){"), j = h.indexOf('\n', i); if(i < 0) throw new Error('icon anchor');
h = h.slice(0, i) + fs.readFileSync(__dirname + '/book_model.js', 'utf8').replace(/\r\n/g, '\n').trimEnd() + h.slice(j);
rep("const chest = buildChest(); chest.g.position.set(0, 0, -3.9);", "const chest = buildChest({temple:u.temple}); chest.g.position.set(0, 0, -3.9);");
rep("  chest.g.add(chest.items);\n", `  if(!opt.cave && !opt.house) (opt.temple ? ['bookM','bookW'] : ['book']).forEach((k, i, a)=>{ const b = buildBook(k); b.scale.setScalar(.8); b.position.set((i - (a.length - 1)/2)*.42 + .04, .85, 0); b.rotation.set(.08, i ? -.2 : .2, 0); chest.items.add(b); });   // 本
  chest.g.add(chest.items);
`);
rep("return `${tabs}<h3>${B.title}", "return `${tabs}<h3><img src=\"${_bookIcon(_bookSel)}\" alt=\"\" style=\"width:58px;height:58px;vertical-align:middle;margin-right:6px\">${B.title}");
fs.writeFileSync(f, h);
