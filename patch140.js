// patch140: 題名を「ストレンジ・バース」に変え、キャッチコピー「見せてくれ、あなたの自由」を出す（v9.0 -> v9.1）
// セーブの保存キーと、Google ドライブのフォルダー名（異世界冒険譚）は、引き継ぎのため変えない。
// 使い方: node patch140.js index.html   ※patch139適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '9.0';", "const GAME_VERSION = '9.1';");
rep('<title>異世界冒険譚</title>', '<title>ストレンジ・バース</title>');
t = t.replace(/(<meta property="og:title" content=")異世界冒険譚[^"]*(")/, '$1ストレンジ・バース — 見せてくれ、あなたの自由$2');
t = t.replace(/(<meta (?:name="description"|property="og:description") content=")(剣を一本持って)/g, '$1見せてくれ、あなたの自由。異世界を旅する3Dブラウザゲーム。$2');
rep('<p class="sub">ISEKAI ADVENTURE</p>', '<p class="sub">STRANGE VERSE</p>');
rep('<h1>⚔ 異世界冒険譚</h1>', '<h1>⚔ ストレンジ・バース</h1>\n  <p class="catch">見せてくれ、あなたの自由</p>');
rep('  #overlay .lead:empty{display:none}', '  #overlay .lead:empty{display:none}\n  #overlay .catch{margin:-18px 0 24px;font-size:18px;letter-spacing:.2em;text-shadow:0 1px 6px #0008}');
rep("'異世界冒険譚':'Isekai Adventure', '⚔ 異世界冒険譚':'⚔ Isekai Adventure',", "'ストレンジ・バース':'Strange Verse', '⚔ ストレンジ・バース':'⚔ Strange Verse', '見せてくれ、あなたの自由':'Show me your freedom',");
fs.writeFileSync(f, t);
