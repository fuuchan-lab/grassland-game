// make_testworld.js: 生成済みの index.html から、テストワールド testworld.html を作る（ゲーム本体は変えない）
const fs = require('fs'), path = require('path');
let h = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 70)); h = h.replace(a, () => b); }
const mod = fs.readFileSync(path.join(__dirname, 'testworld.js'), 'utf8');
rep("function hbName(id){", mod + "\nfunction hbName(id){");
rep("<h1>⚔ レイメイ紡険譚</h1>", "<h1>🧪 テストワールド</h1>");
rep('<title>レイメイ紡険譚</title>', '<title>レイメイ紡険譚</title>\n<meta name="robots" content="noindex">');
h = h.replace(/(const GAME_VERSION = ')([^']+)(';)/, (m, a, v, c) => a + v + ' テスト' + c);
h = h.replace(/<title>[^<]*<\/title>/, '<title>テストワールド</title>');
fs.writeFileSync(path.join(__dirname, 'testworld.html'), h);
console.log('testworld.html を作りました');
