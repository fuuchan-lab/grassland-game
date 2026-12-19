// patch26: ブルマの裾をV型に (v2.9.1 -> v2.9.2)  ※gym_life.js は patch24 が読み込む
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
const a = "const GAME_VERSION = '2.9.1';"; if(h.split(a).length !== 2) throw new Error('anchor'); h = h.replace(a, () => "const GAME_VERSION = '2.9.2';"); fs.writeFileSync(f, h); console.log('OK');
