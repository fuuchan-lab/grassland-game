// patch21: 川辺の小石（拾える）・岩を壊す効果音を強める (v2.6 -> v2.7)  ※patch20適用済みに対して実行。stone_life.js が同じフォルダに必要
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 70)); h = h.replace(a, () => b); }
const stone = fs.readFileSync(path.join(__dirname, 'stone_life.js'), 'utf8');
rep("const GAME_VERSION = '2.6';", "const GAME_VERSION = '2.7';");
rep("\nconst targetsList = ()=> nearRockTargets()", "\n" + stone + "\nconst targetsList = ()=> nearRockTargets()");
rep("if(!c.sticks) c.sticks = buildChunkSticks(c);", "if(!c.sticks) c.sticks = buildChunkSticks(c); if(RUIN_READY) for(const c2 of chunks.values()) if(!c2.stones) c2.stones = buildChunkStones(c2);");
rep("function updateSticks(){", "function updateSticks(){\n  updateStones();");
fs.writeFileSync(f, h); console.log('OK');
