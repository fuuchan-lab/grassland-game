// patch72: スタート地点は標高30m以下・F5でセーブして終了・洞窟を大きく作り直し・ゴブリンの作り直しと弓持ち (v5.3 -> v5.4)
const fs = require('fs'); const path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
const mod = n => fs.readFileSync(path.join(__dirname, n), 'utf8').replace(/\r\n/g, '\n');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
function cut(from, to, body){ const i = h.indexOf(from), j = h.indexOf(to, i + 1); if(i < 0 || j < 0 || h.indexOf(from, i + 1) >= 0) throw new Error('cut: ' + from.slice(0, 60) + ' / ' + to.slice(0, 60)); h = h.slice(0, i) + body + h.slice(j); }
rep("const GAME_VERSION = '5.3';", "const GAME_VERSION = '5.4';");

// --- セーブ ---
rep("const SEED = (()=>{ const m = location.hash.match(/seed=(\\d+)/); return m ? +m[1] : Math.floor(Math.random()*1e9); })();",
`const SAVE_KEY = document.title.includes('テスト') ? 'grass_save_test' : 'grass_save';
let SAVE = null; try{ SAVE = JSON.parse(localStorage.getItem(SAVE_KEY)); }catch(e){}
const SEED = (()=>{ const m = location.hash.match(/seed=(\\d+)/); return m ? +m[1] : SAVE ? SAVE.seed : Math.floor(Math.random()*1e9); })();
if(SAVE && SAVE.seed !== SEED) SAVE = null;`);
rep("const ruinState = new Map();                                           // 宝箱を開けたかどうか（遺跡ごとに覚えておく）",
    "const ruinState = new Map();                                           // 宝箱を開けたかどうか（遺跡ごとに覚えておく）\nif(SAVE) for(const id of SAVE.chests) ruinState.set(id, {opened:true});");
rep("if(pstat.dead){ location.hash = ''; location.reload(); return; }       // やられたら新しい世界で再挑戦",
    "if(pstat.dead){ try{ localStorage.removeItem(SAVE_KEY); }catch(e){} location.hash = ''; location.reload(); return; }       // やられたら新しい世界で再挑戦");
// --- スタート地点: 標高30m以下 ---
rep("const START = (()=>{\n", "const START = (()=>{\n  if(SAVE) return {x:SAVE.x, z:SAVE.z, biome:'save'};\n");
rep("return y > WATER + .5 && riverLat", "return y > WATER + .5 && y <= 30 && riverLat");
rep("['mountain', (x, z)=>{ const r = relief(x, z); return r > 28 && r < 75; }],", "['mountain', (x, z)=>{ const r = relief(x, z); return r > 16 && r < 29; }],");

// --- 洞窟: 古いものを取り除いて、作り直したものに入れ替える ---
cut("// 洞窟: 山の裾に口を開けた横穴。", "function heightAt(x, z){", mod('cave_core.js'));
cut("function buildCaveMesh(c){\n  const hw = c.hw, W = hw + 2.7", "const caveObjs = new Map();", "");
cut("// ---------- 洞窟の床の高さ: 入口から奥へ、段を何段も降りる ----------", "// 最深部の宝箱: 回復薬", mod('cave_mesh.js'));
rep("if(Math.hypot(x-c.bx, z-c.bz) > c.BR) continue; const f = caveFrame(c,x,z); if(f.beyond) continue;\n      const w = 1 - smooth(c.hw + 3.4, c.hw + 5.0, f.d);",
    "if(Math.hypot(x-c.bx, z-c.bz) > c.BR) continue; const f = caveFrame(c,x,z); if(f.beyond || (!self._ctd && caveAbove(c, f.s, self._py))) continue;\n      const hwS = caveHW(c, f.s), w = 1 - smooth(hwS + 3.4, hwS + 5.0, f.d);");
rep("if(caveFrame(c,x,z).d < c.hw + 14) return true;", "const f = caveFrame(c,x,z); if(f.d < caveHW(c, f.s) + 14) return true;");
rep("f.s < c.L + 4 && f.d < c.hw + 6) return true;", "f.s < c.L + 4 && f.d < caveHW(c, f.s) + 6) return true;");
rep("if(f.s > -2 && f.d < c.hw + .6 && !f.beyond) near = o;", "if(f.s > -2 && f.d < caveHW(c, f.s) + .6 && !f.beyond && !caveAbove(c, f.s, self._py)) near = o;");
rep("const caveLight = new THREE.PointLight(0xffa860, 0, 24, 1.5);", "const caveLight = new THREE.PointLight(0xffa860, 0, 36, 1.3);");
rep("function updateCaves(dt, t){\n  if(!RUINS_ON) return;", "function updateCaves(dt, t){\n  self._py = player.pos.y - EYE;\n  if(!RUINS_ON) return;");

// 地面のメッシュ: 洞窟の口の奥は、掘り下げたまま殻の下まで続け、つなぎ目の壁は作らない
rep("cw = self._ctd ? 1 - smooth(S0c + 1.5, S0c + 3.5, f.s) : 1;", "cw = self._ctd ? (f.s < S0c + 6 ? 1 : 0) : 1;");
rep("const a = j*(N+1)+i, b = a+1, c = a+N+1, d = c+1; idx.push(a,c,b, b,c,d); }", "const a = j*(N+1)+i, b = a+1, c = a+N+1, d = c+1; for(const t of [[a,c,b],[b,c,d]]){ const ys = t.map(v=> pos[v*3+1]); if(Math.max(...ys) - Math.min(...ys) > 2.5 && caveTerrainHole((pos[t[0]*3]+pos[t[1]*3]+pos[t[2]*3])/3, (pos[t[0]*3+2]+pos[t[1]*3+2]+pos[t[2]*3+2])/3)) continue; idx.push(t[0], t[1], t[2]); } }");

// --- ゴブリン ---
cut("function buildGoblin(vi){", "let gobOut = false, gobAtkLast = -9;", mod('goblin_new.js'));
rep("GOB_CLUB_ATK = 3, GOB_FIST_ATK = 0;", "GOB_CLUB_ATK = 3, GOB_FIST_ATK = 0, GOB_ARROW_ATK = 2, GOB_BOW_RATE = .3;");
rep("const {g, P} = buildGoblin(Math.floor(Math.random()*3)), sc", "const bow = Math.random() < GOB_BOW_RATE, {g, P} = buildGoblin(Math.floor(Math.random()*3), bow), sc");
rep("name:'ゴブリン', kind:'goblin', hp:10, maxHp:10, club:true,", "name:bow ? 'ゴブリン（弓）' : 'ゴブリン', kind:'goblin', bow, hp:10, maxHp:10, club:!bow,");
rep("if(n < 3){ const s = rndS(c.L*.55, c.L - 3),", "if(n < 8){ const s = rndS((c.sm || 0) + 8, c.L - 3),");
rep("makeGoblin(c, s); ob.respT = n < 2 ? 1.5 : 18; }", "makeGoblin(c, s); ob.respT = n < 6 ? .4 : 18; }");
rep("inTun = fG.s > -6 && fG.d < c.hw + 1.2 && !fG.beyond;", "inTun = fG.s > -6 && fG.d < caveHW(c, fG.s) + 1.2 && !fG.beyond;");
rep("inTP = fP.s > -6 && fP.d < c.hw + 1.2 && !fP.beyond;", "inTP = fP.s > -6 && fP.d < caveHW(c, fP.s) + 1.2 && !fP.beyond;");
rep("return f.s > -8 && f.d < c.hw + 6; };", "return f.s > -8 && f.d < caveHW(c, f.s) + 6; };");
// 弓持ちは、引き絞って射る。近づかれると下がる
rep("  if(s.atkT >= 0){                                                     // 棍棒を振りかぶって叩きつける",
`  if(s.bow && s.atkT >= 0){                                            // 弓を引き絞って射る
    s.atkT += dt; face = toP;
    if(s.atkT > .95 && !s.atkHit){ s.atkHit = true; s.h = toP; gobShoot(s); }
    if(s.atkT > 1.25){ s.atkT = -1; s.atkHit = false; s.atkCd = rndS(1.4,2.4); }
  } else if(s.bow && s.aggro && dp < 17 && (!inTun || Math.abs(caveFrame(c, player.pos.x, player.pos.z).s - fG.s) < 12)){
    face = toP;
    if(s.atkCd <= 0){ s.atkT = 0; s.atkHit = false; }
    else if(dp < 5){ const bx = s.x - Math.sin(toP)*2, bz = s.z - Math.cos(toP)*2, fb = caveFrame(c, bx, bz); if(!inTun || fb.d < caveHW(c, fb.s) - .6){ wx = bx; wz = bz; speed = 2.6; face = toP + Math.PI; } }
  } else if(s.atkT >= 0){                                                     // 棍棒を振りかぶって叩きつける`);
rep("s.y = heightAt(s.x, s.z); s.h = face;", "{ const fy = caveFrame(c, s.x, s.z); s.y = fy.s > (c.sm || 0) && !fy.beyond && fy.d < caveHW(c, fy.s) + 1.2 ? caveFloorAt(c, fy.s) : heightAt(s.x, s.z); } s.h = face;");
rep("  else { Rr.sh.rotation.x = -.9 + sw*.25*amp; Rr.elb.rotation.x = -.9; }                                  // 棍棒を肩のあたりに構える",
`  else { Rr.sh.rotation.x = -.9 + sw*.25*amp; Rr.elb.rotation.x = -.9; }                                  // 棍棒を肩のあたりに構える
  if(s.bow){
    if(s.atkT >= 0){ const k = smooth(0,.4,s.atkT), pull = s.atkHit ? 0 : smooth(.3,.9,s.atkT);
      L.sh.rotation.x = -1.55*k - .3; L.elb.rotation.x = -.05; Rr.sh.rotation.x = -1.45*k; Rr.elb.rotation.x = -.2 - 1.9*pull;      // 左腕で弓を突き出し、右手で弦を引く
      if(P.bowB) P.bowB.set(.07 + .3*pull, pull, false); P.torso.rotation.x = .2;
    } else { L.sh.rotation.x = -.35 - sw*.4*amp; L.elb.rotation.x = -.5; Rr.sh.rotation.x = sw*.6*amp; Rr.elb.rotation.x = -.3; if(P.bowB) P.bowB.set(.07, 0, false); }
  }`);
rep("    for(const g of goblins) if(!g.dead) updateGoblin(g, dt, t);\n", "    for(const g of goblins) if(!g.dead) updateGoblin(g, dt, t);\n    updateGobArrows(dt);\n");

// --- F5 セーブ（すべての準備が終わったあと）---
{ const i = h.lastIndexOf('</script>'); h = h.slice(0, i) + mod('save.js') + h.slice(i); }
fs.writeFileSync(f, h);
