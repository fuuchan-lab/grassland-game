// patch178: 紹介サイトの URL の変更。www.doitmyself.net/reimei/ -> reimei.doitmyself.net/info/
// 使い方: node patch178.js index.html   ※patch177適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function all(a, b, want){ const n = t.split(a).length - 1; if(n !== want) throw new Error('anchor count ' + n + ' (want ' + want + '): ' + a); t = t.split(a).join(b); }
all('https://www.doitmyself.net/reimei/', 'https://reimei.doitmyself.net/info/', 4);
fs.writeFileSync(f, t); console.log('OK');
