// patch14: 海藻(ワカメ・昆布)・砂浜の飾り(ヤシ・貝・ヒトデ・流木)、砂の色を控えめに、砂浜バイオーム表示 (v1.9 -> v2.0)
// 深場の魚の層は sea_life.js 側（patch10を再適用）。env_life.js が同じフォルダに必要。
// 使い方: node patch14.js index.html   ※patch13適用済みに対して実行
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
const env = fs.readFileSync(path.join(__dirname, 'env_life.js'), 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 70)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '1.9';", "const GAME_VERSION = '2.0';");
rep("\nconst targetsList = ()=> seaMobs", "\n" + env + "\nconst targetsList = ()=> seaMobs");
rep("  updateSeaAll(dt, t, playing && !bagOpen);", "  updateSeaAll(dt, t, playing && !bagOpen); updateEnvLife(dt, t);");
// 砂の色: 明るすぎたので落ち着いた色に
rep("vec3(.86,.77,.57)*(.82 + .45*sn)", "vec3(.66,.58,.42)*(.8 + .36*sn)");
// 砂浜は独自のバイオーム
rep("const area = gy > 40 ? '🏔 山岳地帯' :", "const area = seaD(player.pos.x, player.pos.z) > -SAND_W + 6 && gy < 12 && gy > WATER - .8 ? '🏖 砂浜' : seaD(player.pos.x, player.pos.z) > 0 && gy <= WATER - .8 ? '🌊 海' : gy > 40 ? '🏔 山岳地帯' :");
fs.writeFileSync(f, h); console.log('patch14 OK');
