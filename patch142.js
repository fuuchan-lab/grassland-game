// patch142: URL の変更（v1.0 -> v1.1）。ゲーム grassland.doitmyself.net -> reimei.doitmyself.net、説明ページ www.doitmyself.net/grassland/ -> /reimei/
//  canonical・og:url・og:image・「遊び方」「プライバシーポリシー」「利用規約」のリンク（patch121・134 で入れたもの）を置き換える。
//  Google ドライブのフォルダー名の引き継ぎは cloud_life.js（patch119 が取り込む）。
// 使い方: node patch142.js index.html   ※patch141適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function all(a, b, want){ const n = t.split(a).length - 1; if(n !== want) throw new Error('anchor count ' + n + ' (want ' + want + '): ' + a); t = t.split(a).join(b); }
all("const GAME_VERSION = '1.0';", "const GAME_VERSION = '1.1';", 1);
all('https://grassland.doitmyself.net', 'https://reimei.doitmyself.net', 3);
all('https://www.doitmyself.net/grassland/', 'https://www.doitmyself.net/reimei/', 4);
fs.writeFileSync(f, t); console.log('OK');
