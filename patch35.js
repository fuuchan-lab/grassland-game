// patch35: 「赤パーカー」を「パーカー」へ改名 (v3.0.2 -> v3.0.3)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 90)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '3.0.2';", "const GAME_VERSION = '3.0.3';");
if(!h.includes('赤パーカー')) throw new Error('hoodie name');
h = h.split('赤パーカー').join('パーカー');
fs.writeFileSync(f, h); console.log('OK');
