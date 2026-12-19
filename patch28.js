// patch28: 女性ブルマはエディタ保存の編集(gym_edit_female.json)をそのまま使う (v2.9.3 -> v2.9.4)  ※gym_life.js / gym_body_tex.js は patch24 が読み込む
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
const a = "const GAME_VERSION = '2.9.3';"; if(h.split(a).length !== 2) throw new Error('anchor'); h = h.replace(a, () => "const GAME_VERSION = '2.9.4';"); fs.writeFileSync(f, h); console.log('OK');
