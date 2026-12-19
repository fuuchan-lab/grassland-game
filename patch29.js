const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
const a = "const GAME_VERSION = '2.9.4';"; if(h.split(a).length !== 2) throw new Error('anchor'); h = h.replace(a, () => "const GAME_VERSION = '2.9.5';"); fs.writeFileSync(f, h); console.log('OK');
