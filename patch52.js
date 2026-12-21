// patch52: スカートのゆれ・ブルマの脚のペイント削除（gym_body_tex.js）・村人の立ち話・地図(Mキー) (v3.8 -> v3.9)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
const sk = fs.readFileSync(__dirname + '/skirt_sway.js', 'utf8'), mp = fs.readFileSync(__dirname + '/map_life.js', 'utf8');
rep("const GAME_VERSION = '3.8';", "const GAME_VERSION = '3.9';");
rep("function updateBustJiggle(dt){", sk + "\n" + mp + "\nfunction updateBustJiggle(dt){");
rep("updateBustJiggle(dt); updateVillagers(dt);", "updateBustJiggle(dt); updateSkirtSway(dt); updateVillagers(dt);");
rep("  if(e.code==='Escape' && bagOpen){ toggleBag(false); return; }", "  if(mapOpen){ if(e.code === 'KeyM' || e.code === 'Escape' || e.code === 'KeyB' || e.code === 'KeyI'){ toggleMap(false); } else if(e.code === 'Equal' || e.code === 'NumpadAdd' || e.code === 'Semicolon') _mapZoom(-1); else if(e.code === 'Minus' || e.code === 'NumpadSubtract') _mapZoom(1); return; }\n  if(e.code==='KeyM'){ toggleMap(); return; }\n  if(e.code==='Escape' && bagOpen){ toggleBag(false); return; }");
rep("if(e.code==='KeyM') hud.dataset.muted", "if(e.code==='KeyN') hud.dataset.muted");
rep("<span><kbd>M</kbd>音のON/OFF</span>", "<span><kbd>M</kbd>地図（まわりの地形と村）</span>\n    <span><kbd>N</kbd>音のON/OFF</span>");
rep("M: 音のON/OFF", "M: 地図　N: 音のON/OFF");
fs.writeFileSync(f, h);
