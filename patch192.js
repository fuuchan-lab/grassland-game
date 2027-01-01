// v2.4.4: 木の当たり判定を、近くの木だけにして軽くする（near_life.js）。スマホの自動セーブと「戻る」ボタン（app_life.js）。使っていない変数を消す
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL patch192 anchor count ' + c + ' ' + a.slice(0,80)); t = t.split(a).join(b); }
const life = n=> fs.readFileSync(path.join(__dirname, n), 'utf8');
// --- 木 ---
rep("for(const c of chunks.values()) for(const t of c.trees) trees.push(t); treesDirty = false;", "for(const c of chunks.values()) for(const t of c.trees) trees.push(t); treesDirty = false; _treesReset();");
rep("const trees = [];", "const trees = [];\n" + life('near_life.js'));
{ let n = 0;                                                              // 生き物ごとの「木をよける」処理
  t = t.replace(/for\(const tr of trees\)\{ (const (?:dx|ax|ex) = (\w+)\.x ?- ?tr\.x; if\((?:dx|ax|ex) > [\d.]+ \|\| (?:dx|ax|ex) < -[\d.]+\) continue;)/g, (m, a, v)=>{ n++; return 'for(const tr of _treesNear(' + v + '.x, ' + v + '.z)){ ' + a; });
  if(n !== 11) throw new Error('FAIL patch192 木の判定の数 ' + n); }
rep("for(const tr of trees){ const dx = x - tr.x; if(dx > 4", "for(const tr of _treesNear(x, z)){ const dx = x - tr.x; if(dx > 4");
rep("for(const tr of trees){ if(!tr.peach) continue; ", "for(const tr of _treesPeach()){ ");
rep("    for(const t of trees){                                            // 木の幹との衝突", "    for(const t of _treesNear(player.pos.x, player.pos.z)){           // 木の幹との衝突");
rep("  for(const t of trees){\n    const dx = x - t.x; if(dx > 4", "  for(const t of _treesNear(x, z)){\n    const dx = x - t.x; if(dx > 4");
rep("for(const tr of trees){ if(Math.abs(tr.x - p1.x) > 2", "for(const tr of _treesNear(p1.x, p1.z)){ if(Math.abs(tr.x - p1.x) > 2");
rep("for(const tr of trees){ if(Math.abs(p.x - tr.x) < 1.5", "for(const tr of _treesNear(p.x, p.z)){ if(Math.abs(p.x - tr.x) < 1.5");
// --- 区画ごとの一覧: 直前の1つだけでなく、最近の256個を Map を引かずに返す ---
rep("let m = new Map(), lx = NaN, lz = NaN, ll = null;", "let m = new Map(); const X = new Float64Array(256).fill(NaN), Z = new Float64Array(256), L = new Array(256).fill(null);");
rep("if(cx === lx && cz === lz) return ll; const k = cx*4194304 + cz; let l = m.get(k); if(l === undefined){ l = build(cx, cz); m.set(k, l); } lx = cx; lz = cz; return ll = l; };",
  "const i = (cx & 15) << 4 | (cz & 15); if(X[i] === cx && Z[i] === cz) return L[i]; const k = cx*4194304 + cz; let l = m.get(k); if(l === undefined){ l = build(cx, cz); m.set(k, l); } X[i] = cx; Z[i] = cz; return L[i] = l; };");
rep("get.reset = ()=>{ m = new Map(); lx = lz = NaN; ll = null; };", "get.reset = ()=>{ m = new Map(); X.fill(NaN); L.fill(null); };");
// --- フライングレイの羽ばたき: 頂点ごとの べき乗 は変わらないので覚えておく。カメラの後ろでは形を変えず、遠くでは2コマに1回 ---
rep("  for(let k=0;k<n*2;k++){ const as = bs[k*4 + 3], w = Math.sin(ph - as*2.1)*A*Math.pow(as, 1.15) + dih*as*as",
  "  const E = camera.matrixWorldInverse.elements, seen = ridden || E[2]*h.x + E[6]*h.y + E[10]*h.z + E[14] < 8, pw = _rayPow || (_rayPow = Float64Array.from({length:n*2}, (_, k)=> Math.pow(bs[k*4 + 3], 1.15)));\n  if(seen && (dp < 45 || (P.fc = (P.fc || 0) + 1) & 1)){\n  for(let k=0;k<n*2;k++){ const as = bs[k*4 + 3], w = Math.sin(ph - as*2.1)*A*pw[k] + dih*as*as");
rep("P.nc = (P.nc || 0) + 1; if(P.nc % 3 === 1 || Math.hypot(h.x - player.pos.x, h.z - player.pos.z) < 25) P.geo.computeVertexNormals();", "P.nc = (P.nc || 0) + 1; if(P.nc % 3 === 1 || dp < 25) P.geo.computeVertexNormals(); }");
rep("function updateRay(h, dt, t){", "var _rayPow = null;\nfunction updateRay(h, dt, t){");
// --- 水の粒: 近くに水がないときは、場所さがしの回数を4分の1にする ---
rep("let wmInit = false, wmRR = 0;", "let wmInit = false, wmRR = 0, wmDry = false;");
rep("if(((wmRR + i) & 15) === 0) wmSpawn(i, false); continue; }", "if(((wmRR + i) & (wmDry ? 63 : 15)) === 0) wmDry = !wmSpawn(i, false); continue; }");
// --- 使っていない変数 ---
rep("const WA_DEFAULT = {furiColor:'#c3203c', obiColor:'#d6a436'};\n", "");
rep(" GOB_FIST_ATK = 0,", ""); rep(" TAKO_REACH = 1.5,", ""); rep(", fmFirst = true;", ";"); rep(", _bsHint = null;", ";"); rep(", _mapT = 0;", ";"); rep(", finished = false;", ";");
rep("let climbing = false, _clHint = false;", "let _clHint = false;"); rep("  climbing = false;\n", ""); rep("  climbing = true; player.vy", "  player.vy");
// --- 自動セーブと「戻る」 ---
rep("  if(!v) msg.textContent = t0 ? '再開する' : 'はじめる';\n}", "  if(!v) msg.textContent = t0 ? '再開する' : 'はじめる';\n  if(v) appBackArm(); else appSave();\n}\n" + life('app_life.js'));
rep("const GAME_VERSION = '2.4.3';", "const GAME_VERSION = '2.4.4';");
rep("['2.4.3','2027-01-01',", "['2.4.4','2027-01-01','スマホで、一時停止したときと別のアプリに移ったときに自動でセーブ。「戻る」ボタンは、画面を閉じる・一時停止に。森の中の動きを軽くした','Phones now save automatically when you pause or switch apps. The Back button closes screens or pauses. Smoother in forests'],\n    ['2.4.3','2027-01-01',");
fs.writeFileSync(f, t); console.log('OK');
