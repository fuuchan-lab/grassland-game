// patch19: 洞窟の作り直し（自然な口・段差・深く）・ゴブリンは奥へ・最深部の宝箱・バッグのリアルなアイコン・F7強制終了 (v2.4 -> v2.5)
// 使い方: node patch19.js index.html   ※patch18適用済みに対して実行。cave_life.js が同じフォルダに必要
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
const cave = fs.readFileSync(path.join(__dirname, 'cave_life.js'), 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 70)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '2.4';", "const GAME_VERSION = '2.5';");
rep("\nconst targetsList = ()=> nearRockTargets()", "\n" + cave + "\nconst targetsList = ()=> nearRockTargets()");
// 洞窟: 床の高さは段々に深くなる／奥まで長く
rep("h += (c.fl - h) * w * (f.s < 0 ? smooth(-10,-2,f.s) : 1);", "h += (caveFloorAt(c, f.s) - (f.s < (c.sm || 0) ? 0 : (self._ctd || 0)) - h) * w * (f.s < 0 ? smooth(-10,-2,f.s) : 1);");
rep("const w = 1 - smooth(c.hw + 1.5, c.hw + 2.3, f.d);", "const w = 1 - smooth(c.hw + 3.4, c.hw + 5.0, f.d);");                       // 掘り下げる範囲を広げ、地面の斜面を岩の殻の外側へ出す
rep("const inner = c.hw - .45, outer = c.hw + 2.4;", "const inner = c.hw - .45, outer = c.hw + 4.8;");
// 地面メッシュを作るときだけ、洞窟の中の地面を50cm低くして、床のメッシュの下に隠す（歩く高さの heightAt は変えない）
rep("H[j*M+i] = heightAt(x0 + (i-1)*st, z0 + (j-1)*st);", "{ self._ctd = 3; H[j*M+i] = heightAt(x0 + (i-1)*st, z0 + (j-1)*st); self._ctd = 0; }");
rep("for(let s=30 + Math.floor(R(7)*7)*2; s >= 20; s -= 2){", "for(let s=64 + Math.floor(R(7)*8)*2; s >= 34; s -= 2){");
rep("if(L >= 20){", "if(L >= 34){");
rep("waterMesh.position.x = player.pos.x; waterMesh.position.z = player.pos.z;", "waterMesh.position.x = player.pos.x; waterMesh.position.z = player.pos.z; waterMesh.visible = !_cvDry;");
rep("o.L = L; o.X = [];", "o.L = L; o.sm = caveMouthS(o); o.X = [];");
// ゴブリンは洞窟の奥で出現・ふだんも奥にいる
rep("const s = rndS(8, c.L - 3), p = cavePt(c, s, 0);", "const s = rndS(c.L*.55, c.L - 3), p = cavePt(c, s, 0);");
rep("s.ps = rndS(10, c.L - 3);", "s.ps = rndS(c.L*.5, c.L - 3);");
rep("else if(fG.s < 6){ follow(fG.s + 4, s.lat); speed = 2.0; }", "else if(fG.s < c.L*.45){ follow(fG.s + 4, s.lat); speed = 2.0; }");
// 最深部の宝箱
rep("  if(opt.house){", "  if(opt.cave) caveChestItems(chest); else if(opt.house){");
rep("y:hd.h.y + .2, house:true});", "y:hd.h.y + .2, house:true});\n  for(const o of caveObjs.values()) if(o.chestEntry) out.push(o.chestEntry);");
rep("burst(p, 0xffd24a, 28, 4); inv.gold += 50; Snd.sfx('coin');\n        if(e.house){", "burst(p, 0xffd24a, 28, 4); inv.gold += 50; Snd.sfx('coin');\n        if(e.cave){ caveChestReward(e, p); } else if(e.house){");
// バッグの持ち物は、絵文字でなくリアルな3Dアイコンに
rep("<span class=\"em\">🍖</span>", "${icoImg('meat')}");
rep("<span class=\"em\">🐟</span>", "${icoImg('fish')}");
rep("<span class=\"em\">🧵</span>", "${icoImg('string')}");
rep("<span class=\"em\">🧪</span>", "${icoImg('potion')}");
// 操作説明
rep("<span><kbd>T</kbd>武器の持ちかえ（剣/弓）</span>", "<span><kbd>T</kbd>武器の持ちかえ（剣/弓）</span><span><kbd>F7</kbd>強制終了（タイトルへ）</span>");
fs.writeFileSync(f, h); console.log('patch19 OK');
