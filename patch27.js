// patch27: ブルマをエディタで保存した形・肌テクスチャに合わせる (v2.9.2 -> v2.9.3)  ※gym_life.js / gym_body_tex.js は patch24 が読み込む
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
const a = "const GAME_VERSION = '2.9.2';"; if(h.split(a).length !== 2) throw new Error('anchor'); h = h.replace(a, () => "const GAME_VERSION = '2.9.3';"); fs.writeFileSync(f, h); console.log('OK');
