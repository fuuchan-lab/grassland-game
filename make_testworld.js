// make_testworld.js: 生成済みの index.html から、テストワールド testworld.html を作る（ゲーム本体は変えない）
const fs = require('fs'), path = require('path');
let h = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 70)); h = h.replace(a, () => b); }
const mod = fs.readFileSync(path.join(__dirname, 'testworld.js'), 'utf8');
rep("addEventListener('keydown', e=>{ if(e.code === 'Digit1' || e.code === 'Numpad1') eat('meat');", mod + "\naddEventListener('keydown', e=>{ if(e.code === 'Digit1' || e.code === 'Numpad1') eat('meat');");
rep("⚔ 異世界冒険譚", "🧪 テストワールド");
h = h.replace(/(const GAME_VERSION = ')([^']+)(';)/, (m, a, v, c) => a + v + ' テスト' + c);
h = h.replace(/<title>[^<]*<\/title>/, '<title>テストワールド</title>');
fs.writeFileSync(path.join(__dirname, 'testworld.html'), h);
console.log('testworld.html を作りました');
