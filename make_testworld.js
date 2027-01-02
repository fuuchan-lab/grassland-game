// make_testworld.js: 生成済みの index.html から、テストワールド testworld.html を作る（ゲーム本体は変えない。新要素はまず testpatch でここに入れる）
const fs = require('fs'), path = require('path');
let h = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 70)); h = h.replace(a, () => b); }
const mod = fs.readFileSync(path.join(__dirname, 'testworld.js'), 'utf8');
rep("function hbName(id){", mod + "\nfunction hbName(id){");
rep("<h1>⚔ レイメイ紡険譚</h1>", "<h1>🧪 テストワールド</h1>");
h = h.replace(/(const GAME_VERSION = ')([^']+)(';)/, (m, a, v, c) => a + v + ' テスト' + c);
h = h.replace(/<title>[^<]*<\/title>/, '<title>テストワールド</title>\n<meta name="robots" content="noindex">');      // 題名が変わっても動くように
// パスコードの鍵（testworld_lock.html）。ゲームより先に読ませて、開くまで操作を渡さない
if(!/<body[^>]*>/.test(h)) throw new Error('body がない');
h = h.replace(/<body[^>]*>/, m=> m + '\n' + fs.readFileSync(path.join(__dirname, 'testworld_lock.html'), 'utf8'));
fs.writeFileSync(path.join(__dirname, 'testworld.html'), h);
// テストワールドだけの新要素: testpatch<番号>.js（patch と同じ書き方）を番号順に当てる。ゴーサインが出たら patch<番号>.js に名前を変えると本編に入る
const tests = fs.readdirSync(__dirname).filter(n=> /^testpatch\d+\.js$/.test(n)).sort((a, b)=> parseInt(a.slice(9)) - parseInt(b.slice(9)));
for(const n of tests) require('child_process').execFileSync(process.execPath, [path.join(__dirname, n), path.join(__dirname, 'testworld.html')], {stdio:'pipe'});
console.log('testworld.html を作りました' + (tests.length ? '（テスト中: ' + tests.join(', ') + '）' : ''));
