// patch53: モデルの顔の調整（鼻を小さく・顎のとがりを削る・女性にまつげ） (v3.9 -> v4.0)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '3.9';", "const GAME_VERSION = '4.0';");
rep("function installBlink(rig, D, idx, pos, base, geo){", fs.readFileSync(__dirname + '/face_tweak.js', 'utf8') + "function installBlink(rig, D, idx, pos, base, geo){");
rep("installBlink(rig, D, idx, pos, base, geo);\n  const mesh", "faceTweak(D, idx, pos, base);\n  installBlink(rig, D, idx, pos, base, geo);\n  const mesh");
fs.writeFileSync(f, h);
