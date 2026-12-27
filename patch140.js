// patch140: 題名を「レイメイ紡験譚」に変え、キャッチコピー「紡げ、あなたの物語、紡げ、この世界の謎」を出す（v9.0 -> v9.1）
// セーブの保存キーと、Google ドライブのフォルダー名（異世界冒険譚）は、引き継ぎのため変えない。
// 使い方: node patch140.js index.html   ※patch139適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '9.0';", "const GAME_VERSION = '9.1';");
rep('<title>異世界冒険譚</title>', '<title>レイメイ紡験譚</title>');
t = t.replace(/(<meta property="og:title" content=")異世界冒険譚[^"]*(")/, '$1レイメイ紡験譚 — 紡げ、あなたの物語、紡げ、この世界の謎$2');
t = t.replace(/(<meta (?:name="description"|property="og:description") content=")(剣を一本持って)/g, '$1紡げ、あなたの物語、紡げ、この世界の謎。異世界を旅する3Dブラウザゲーム。$2');
rep('<p class="sub">ISEKAI ADVENTURE</p>', '<p class="sub">REIMEI CHRONICLE</p>');
rep('<h1>⚔ 異世界冒険譚</h1>', '<h1>⚔ レイメイ紡験譚</h1>\n  <p class="catch">紡げ、あなたの物語、紡げ、この世界の謎</p>');
rep('  #overlay .lead:empty{display:none}', '  #overlay .lead:empty{display:none}\n  #overlay .catch{margin:-18px 0 24px;font-size:18px;letter-spacing:.2em;text-shadow:0 1px 6px #0008}');
rep("'異世界冒険譚':'Isekai Adventure', '⚔ 異世界冒険譚':'⚔ Isekai Adventure',", "'レイメイ紡験譚':'Reimei Chronicle', '⚔ レイメイ紡験譚':'⚔ Reimei Chronicle', '紡げ、あなたの物語、紡げ、この世界の謎':'Spin your story. Unravel the mystery of this world.',");
fs.writeFileSync(f, t);
