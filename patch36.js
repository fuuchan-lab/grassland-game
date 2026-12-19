// patch36: フライングレイの顔を控えめに／乗る場所を背中に (v3.0.3 -> v3.0.4)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 90)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '3.0.3';", "const GAME_VERSION = '3.0.4';");
fs.writeFileSync(f, h); console.log('OK');
