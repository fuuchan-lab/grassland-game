// patch121: タイトル画面に「遊び方」「プライバシーポリシー」（www.doitmyself.net/grassland/、元ファイルは site/）へのリンクを足す (v7.2 -> v7.3)
// 使い方: node patch121.js index.html   ※patch120適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '7.2';", "const GAME_VERSION = '7.3';");
// タイトル画面はどこをクリックしてもゲームが始まるので、リンクのクリックは外へ伝えない
const link = (href, label) => `<a href="https://www.doitmyself.net/grassland/${href}" target="_blank" rel="noopener" onclick="event.stopPropagation()" onpointerdown="event.stopPropagation()" onmousedown="event.stopPropagation()" onkeydown="event.stopPropagation()">${label}</a>`;
rep('<div class="seed" id="seed"></div>', '<div class="seed" id="seed"></div>\n  <div id="privlink">' + link('guide.html', '遊び方') + '　' + link('privacy.html', 'プライバシーポリシー') + '</div>');
rep('  #setbtn{margin:4px 0 8px}', '  #setbtn{margin:4px 0 8px}\n  #privlink{margin:4px 0 8px;font-size:12px}\n  #privlink a{color:#fff;opacity:.85;text-shadow:0 1px 4px #0008}');
rep("'はじめる':'Start',", "'はじめる':'Start', '遊び方':'How to play', 'プライバシーポリシー':'Privacy Policy',");
fs.writeFileSync(f, t);
