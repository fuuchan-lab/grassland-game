// patch147: サブタイトルを「紡げ、あなたの物語　紡げ、この世界の謎」に。狭い画面ではまん中の空きで改行する（v1.5 -> v1.6）
// 使い方: node patch147.js index.html   ※patch146適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '1.5';", "const GAME_VERSION = '1.6';");
rep("    ['1.5','2026-12-27',", "    ['1.6','2026-12-27','サブタイトルの区切りを空きに。狭い画面ではそこで改行','Subtitle now breaks neatly on narrow screens'],\n    ['1.5','2026-12-27',");
t = t.split('紡げ、あなたの物語、紡げ').join('紡げ、あなたの物語　紡げ');
// 2つの句はそれぞれ折れないようにし、間のふつうの空白だけで改行する（行末の空白は消えるので中央がずれない）
rep('<p class="catch">紡げ、あなたの物語　紡げ、この世界の謎</p>', '<p class="catch"><span>紡げ、あなたの物語</span> <span>紡げ、この世界の謎</span></p>');
rep("'はじめる':'Start',", "'はじめる':'Start', '紡げ、あなたの物語':'Spin your story.', '紡げ、この世界の謎':'Unravel the mystery of this world.',");
rep('</head>', '<style>#overlay .catch{word-spacing:.6em;text-wrap:balance}#overlay .catch span{display:inline-block;word-spacing:normal}</style>\n</head>');
fs.writeFileSync(f, t); console.log('OK');
