// patch68: カニのリーチを伸ばす、口をふだんは閉じた平らな形に、魔女の戦闘BGM (v5.0 -> v5.0.1)
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
const read = n => fs.readFileSync(path.join(__dirname, n), 'utf8');
rep("const GAME_VERSION = '5.0';", "const GAME_VERSION = '5.0.1';");
// --- カニ: はさみを少し長くして、攻撃の届く距離を 3.4 → 4.2 に ---
rep("fore.scale.setScalar(.88); elbow.add(fore);", "fore.scale.setScalar(1.02); elbow.add(fore);");
rep("if(d < 3.4){ hurtPlayer(CRAB_ATK, c); }", "if(d < 4.2){ hurtPlayer(CRAB_ATK, c); }");
rep("else if(d > 2.5) spd = 4.6;", "else if(d > 3.1) spd = 4.6;");
rep("C.jaw.rotation.x = -close*.6;", "C.jaw.rotation.x = -close*.6; C.fore.position.z = c.snap > 0 ? .14*Math.sin(Math.PI*Math.min(1, c.snap/.3)) : 0;");   // はさむ瞬間に前へ突き出す
// --- 口 ---
rep("function installBlink(", read('mouth_close.js') + "function installBlink(");
rep("installEyeShape(rig, D, idx, pos, base, geo);\n", "installEyeShape(rig, D, idx, pos, base, geo);\n  installMouth(rig, D, idx, pos, base, geo);\n");
// --- 魔女の戦闘BGM（鳴っている間は、鬼のBGMを止める）---
rep("try{ _oniBgm(dt, active); }", "try{ _witchBgm(dt, active); _oniBgm(dt, active && !_wb.on); }");
rep("function _oniBgm(dt, active){", read('witch_bgm.js') + "function _oniBgm(dt, active){");
fs.writeFileSync(f, h);
