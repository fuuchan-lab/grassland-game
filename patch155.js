// patch155: タイトル画面に「公式YouTube」「公式X」へのボタンを足す（v2.0.2 -> v2.0.3）
// 使い方: node patch155.js index.html   ※patch154適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '2.0.2';", "const GAME_VERSION = '2.0.3';");
rep("    ['2.0.2',", "    ['2.0.3','2026-12-29','タイトル画面に公式YouTubeと公式Xへのボタンを追加','Added buttons to the official YouTube and X on the title screen'],\n    ['2.0.2',");
// タイトル画面はどこをクリックしてもゲームが始まるので、リンクのクリックは外へ伝えない
const stop = ['onclick', 'onpointerdown', 'onmousedown', 'onkeydown'].map(e => `${e}="event.stopPropagation()"`).join(' ');
const link = (href, cls, label) => `<a class="${cls}" href="${href}" target="_blank" rel="noopener" ${stop}>${label}</a>`;
rep('利用規約</a></div>', '利用規約</a></div>\n  <div id="snslink">' + link('https://www.youtube.com/channel/UCWs3EykrWq42bUGGAAxAKlg', 'yt', '▶ 公式YouTube') + link('https://x.com/landdevelopper', 'tw', '𝕏 公式X') + '</div>');
rep('  #privlink{margin:4px 0 8px;font-size:12px}', `  #privlink{margin:4px 0 8px;font-size:12px}
  #snslink{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:2px 0 10px}
  #snslink a{color:#fff;text-decoration:none;font-size:13px;font-weight:bold;padding:6px 16px;border-radius:999px;border:1px solid #fff8}
  #snslink a.yt{background:#c4161c}#snslink a.tw{background:#111}`);
rep("'更新履歴':'Version history',", "'更新履歴':'Version history', '▶ 公式YouTube':'▶ Official YouTube', '𝕏 公式X':'𝕏 Official X',");
fs.writeFileSync(f, t); console.log('patch155 ok');
