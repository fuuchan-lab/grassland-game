// patch33: 体の胸まわり・肩の穴をふさぐ (v3.0 -> v3.0.1)  ※fill_body_lib.js を使う
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
const {fillBody} = require('./fill_body_lib.js');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '3.0';", "const GAME_VERSION = '3.0.1';");
const m = h.match(/^const PLAYER_SKINS = (.*);\s*$/m); if(!m) throw new Error('PLAYER_SKINS');
const S = JSON.parse(m[1]); const SH = {}; for(const k of Object.keys(S)){ S[k] = fillBody(S[k]); SH[k] = S[k]._shift; delete S[k]._shift; }
// 足した三角形で後ろの三角形の番号がずれるので、ブルマの削除リスト(女性)も同じだけずらす
{ const sh = SH.female; if(!sh) throw new Error('shift'); const mm = h.match(/var GYM_DEL = \[([\d,]*)\];/); if(!mm) throw new Error('GYM_DEL'); const arr = mm[1].split(',').map(Number).map(t => t >= sh[0] ? t + sh[1] : t); h = h.replace(mm[0], () => 'var GYM_DEL = [' + arr.join(',') + '];'); }
h = h.replace(m[0], () => 'const PLAYER_SKINS = ' + JSON.stringify(S) + ';');
fs.writeFileSync(f, h); console.log('OK');
