// patch40: 胸の最大サイズ拡大とゆれ / リンゴの木と実 / 木や壁を登る (v3.0.6 -> v3.0.7)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b, cnt){ const n = h.split(a).length - 1; if(n !== (cnt || 1)) throw new Error('anchor x' + n + ': ' + a.slice(0, 90)); h = h.split(a).join(b); }
rep("const GAME_VERSION = '3.0.6';", "const GAME_VERSION = '3.0.7';");

// 1. 胸: スライダー最大 260%、保存値の上限も 2.6 に
rep('id="bustrange" min="0" max="160"', 'id="bustrange" min="0" max="260"');
rep("Math.min(1.6, +localStorage.getItem('grass_bust'))", "Math.min(2.6, +localStorage.getItem('grass_bust'))");
rep("a.bust <= 1.6", "a.bust <= 2.6", 2);
// 胸のゆれ: 本体と服のパーツに「胸まわりの頂点だけ上下前後にずらす」関数を足す
rep("    rig.setBust = s=>{ const k = s - 1;", "    const bW = bustWeights(bD, bI.length); rig.bustJ = (oy, oz)=>{ for(let n=0;n<bI.length;n++){ const i = bI[n]*3, w = bW[n]; pos[i+1] = base[i+1] + oy*w; pos[i+2] = base[i+2] + oz*w; } geo.attributes.position.needsUpdate = true; };\n    rig.setBust = s=>{ const k = s - 1;");
rep("      piece.setBust = s=>{ const k = s - 1;", "      const bW = bustWeights(bD, bI.length); piece._k = 0; piece.bustJ = (oy, oz)=>{ for(let n=0;n<bI.length;n++){ const i = bI[n]*3, d = n*6, w = bW[n]; pos[i+1] = p0[i+1] + piece._k*bD[d+1]*1e-4 + oy*w; pos[i+2] = p0[i+2] + piece._k*bD[d+2]*1e-4 + oz*w; } geo.attributes.position.needsUpdate = true; };\n      piece.setBust = s=>{ piece._k = s - 1; const k = s - 1;");
rep("updateFireMana(dt, t); updateWaterMana(dt, t); updateSticks();", "updateFireMana(dt, t); updateWaterMana(dt, t); updateSticks(); updateApple(dt); updateBustJiggle(dt);");

// 2. 木の葉のかたまりの位置を記録（リンゴの実をつける場所）
rep("  function cluster(c, rad, n){", "  window.TREE_CL = window.TREE_CL || [];\n  function cluster(c, rad, n){ window.TREE_CL.push({c:c.clone(), rad});");
// 3. 木のチャンクに、リンゴの木の実のメッシュを足す
rep("return {meshes:[tr,lf], list};", "return {meshes:[tr,lf].concat(appleMeshesFor(list)), list};");

// 4. 右クリック: 実があれば取る（なければ必殺技）
rep("if(e.button === 0) attack(); else if(e.button === 2) special();", "if(e.button === 0) attack(); else if(e.button === 2){ if(!tryPickApple()) special(); }");

// 5. バッグ: リンゴ（スロット9）、左上の表示、アイコン
rep("  if(i === 8 && inv.arrow > 0) return `${icoImg('arrow')}<span class=\"cnt\">${inv.arrow}</span>`;", "  if(i === 8 && inv.arrow > 0) return `${icoImg('arrow')}<span class=\"cnt\">${inv.arrow}</span>`;\n  if(i === 9 && inv.apple > 0) return `${icoImg('apple')}<span class=\"cnt\">${inv.apple}</span>`;");
rep("  if(i === 8 && inv.arrow > 0) return `<h3>矢 <small style=\"font-size:13px;opacity:.8\">×${inv.arrow}</small></h3><p class=\"desc\">弓につがえて射る。当たると消える。</p>`;", "  if(i === 8 && inv.arrow > 0) return `<h3>矢 <small style=\"font-size:13px;opacity:.8\">×${inv.arrow}</small></h3><p class=\"desc\">弓につがえて射る。当たると消える。</p>`;\n  if(i === 9 && inv.apple > 0) return `<h3>リンゴ <small style=\"font-size:13px;opacity:.8\">×${inv.apple}</small></h3><p class=\"desc\">リンゴの木からもいだ実。ふっくらと丸く、赤く色づいた皮はつやがある。かじるとみずみずしい。</p><ul><li>食べると体力 <b>+2</b></li><li>ショートカット <b>4</b> キー</li></ul><button id=\"appleEatBtn\">食べる</button>`;");
rep("function bagExtraWire(i){ const b = document.getElementById('bowEqBtn'); if(b) b.onclick = toggleBow; }", "function bagExtraWire(i){ const b = document.getElementById('bowEqBtn'); if(b) b.onclick = toggleBow; const a = document.getElementById('appleEatBtn'); if(a) a.onclick = ()=> eat('apple'); }");
rep("    else if(type === 'arrow'){ o = buildArrowObj(); rot = [0,Math.PI/2 + .25,.65]; }", "    else if(type === 'arrow'){ o = buildArrowObj(); rot = [0,Math.PI/2 + .25,.65]; }\n    else if(type === 'apple'){ o = buildAppleObj(); rot = [.25,.5,0]; }");

// 6. 登る: 障害物の天面の上にいるときは押し出さない。登れる障害物に正面から押しつけると上へ。天面には立てる
{
  const a = h.indexOf("  for(const t of trees){                                            // 木の幹との衝突");
  const m = "resolveRuin(player.pos);                                          // 遺跡の壁・柱・石積みにはぶつかる";
  const b = h.indexOf(m, a);
  if(a < 0 || b < 0 || b - a > 900) throw new Error('collision block not found');
  const e = b + m.length;
  const block = "  const _ct = climbTopAt(player.pos.x, player.pos.z, .45), _above = _ct !== null && player.pos.y - EYE >= _ct - .35, _cx0 = player.pos.x, _cz0 = player.pos.z;    // 足が天面より上なら、その障害物には押し出されない（上に立てる）\n" +
    "  if(!_above){\n" + h.slice(a, e).split('\n').map(l=> '  ' + l).join('\n') + "\n  }\n" +
    "  climbStep(dx, dz, player.pos.x - _cx0, player.pos.z - _cz0);                                   // 登る（前進キーで正面から押しつける）";
  h = h.slice(0, a) + block + h.slice(e);
}
rep("const ground = (deepW ? WATER + .15 : bedY) + EYE;", "const _st = climbTopAt(player.pos.x, player.pos.z, 0), ground = (deepW ? WATER + .15 : (_st !== null && player.pos.y - EYE >= _st - .45 ? Math.max(bedY, _st) : bedY)) + EYE;     // 障害物の天面に立てる");

// 7. モジュールを、eat() の定義（HEAL・FOODNAME のあと）の直後に差し込む
{
  const mod = fs.readFileSync(__dirname + '/apple_life.js', 'utf8');
  const anchor = "addEventListener('keydown', e=>{ if(e.code === 'Digit1' || e.code === 'Numpad1') eat('meat');";
  const n = h.split(anchor).length - 1; if(n !== 1) throw new Error('module anchor x' + n);
  h = h.replace(anchor, () => mod + '\n' + anchor);
}
fs.writeFileSync(f, h);
