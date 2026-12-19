// patch15: タランチュラと森のクモの巣 (v2.0 -> v2.1)。魚の増量・昆布の群生・ヤシは sea_life.js / env_life.js 側（patch10・14を再適用）
// 使い方: node patch15.js index.html   ※patch14適用済みに対して実行。spider_life.js が同じフォルダに必要
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
const sp = fs.readFileSync(path.join(__dirname, 'spider_life.js'), 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 70)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '2.0';", "const GAME_VERSION = '2.1';");
rep("\nconst targetsList = ()=> seaMobs.filter(k=>!k.dead)", "\n" + sp + "\nconst targetsList = ()=> spiders.filter(k=>!k.dead).concat(seaMobs.filter(k=>!k.dead))");
rep("const radiusOf = c => c.kind === 'sea'", "const radiusOf = c => c.kind === 'spider' ? .5*c.baseScale + .15 : c.kind === 'sea'");
rep("const centerOf = c => c.kind === 'sea'", "const centerOf = c => c.kind === 'spider' ? new THREE.Vector3(c.x, c.y + .32*c.baseScale, c.z) : c.kind === 'sea'");
rep("  else if(c.kind === 'flower'){ burst(centerOf(c), c.variant.burst, 30, 4);", "  else if(c.kind === 'spider') killSpider(c);\n  else if(c.kind === 'flower'){ burst(centerOf(c), c.variant.burst, 30, 4);");
rep("c.kind === 'goblin' ? SCORE_GOB : SCORE_KOI;", "c.kind === 'goblin' ? SCORE_GOB : c.kind === 'spider' ? SCORE_SPIDER : SCORE_KOI;");
rep("if(c.kind === 'rabbit') c.provoked = true;", "if(c.kind === 'rabbit') c.provoked = true; if(c.kind === 'spider') c.provoked = true;");
rep("  updateSeaAll(dt, t, playing && !bagOpen); updateEnvLife(dt, t);", "  updateSeaAll(dt, t, playing && !bagOpen); updateEnvLife(dt, t); updateSpiders(dt, t, playing && !bagOpen);");
rep("goblins.filter(s=>s.dead), seaMobs.filter(s=>s.dead))){", "goblins.filter(s=>s.dead), seaMobs.filter(s=>s.dead), spiders.filter(s=>s.dead))){");
rep("c.kind === 'goblin' ? .85*c.baseScale : .5;", "c.kind === 'goblin' ? .85*c.baseScale : c.kind === 'spider' ? .45*c.baseScale + .1 : .5;");
fs.writeFileSync(f, h); console.log('patch15 OK');
