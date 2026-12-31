// patch180: 検索エンジン向けに、ゲーム本体の題名と構造化データ（schema.org VideoGame）を足す。版は上げない（head だけ）
// 使い方: node patch180.js index.html   ※patch179適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
const ld = {'@context':'https://schema.org', '@type':'VideoGame', name:'レイメイ紡険譚', alternateName:['レイメイ冒険譚', 'Reimei Chronicle', '異世界冒険譚'],
  sameAs:['https://www.youtube.com/channel/UCWs3EykrWq42bUGGAAxAKlg','https://x.com/landdevelopper'],
  url:'https://reimei.doitmyself.net/', image:'https://reimei.doitmyself.net/info/img/hero.jpg', description:'異世界を旅する、ブラウザで遊べる無料の3D冒険ゲーム。インストール不要。',
  genre:['異世界', '冒険', '3Dアクション'], gamePlatform:'Web browser', applicationCategory:'Game', operatingSystem:'Any', inLanguage:['ja', 'en'],
  offers:{'@type':'Offer', price:'0', priceCurrency:'JPY'}};
rep('<title>レイメイ紡険譚</title>', '<title>レイメイ紡険譚｜無料の3Dブラウザゲーム・異世界冒険</title>\n<script type="application/ld+json">' + JSON.stringify(ld) + '</script>');
fs.writeFileSync(f, t);
