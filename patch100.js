// 魔女の声（VOICEVOX:後鬼 の録音）を差し込み、開始画面にクレジットを出す
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep('function witchLaugh(kind, vol){', fs.readFileSync(__dirname + '/witch_voice.js', 'utf8') + 'function witchLaugh(kind, vol){');
rep("document.getElementById('gamever').textContent = 'v' + GAME_VERSION;", "document.getElementById('gamever').textContent = 'v' + GAME_VERSION + '　VOICEVOX:後鬼';");
fs.writeFileSync(f, h);
