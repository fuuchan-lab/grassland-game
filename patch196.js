// 版の表示に著作権表示を足す（版は変えない）
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL patch196 anchor count ' + c + ' ' + a.slice(0,80)); t = t.split(a).join(b); }
rep("'v' + GAME_VERSION + '　VOICEVOX:後鬼'", "'v' + GAME_VERSION + '　VOICEVOX:後鬼\\n© 2026 DoItMyself.net'");
// 横に長いと、横向きのスマホで持ち物の欄や設定のボタンに重なるので、右寄せの2行で小さく出す
rep('#gamever{position:fixed;right:12px;bottom:8px;font-size:12px;', '#gamever{position:fixed;right:12px;bottom:6px;font-size:10px;line-height:1.4;white-space:pre;text-align:right;');
fs.writeFileSync(f, t); console.log('OK');
