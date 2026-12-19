const fs = require('fs'), path = require('path'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
const oni = fs.readFileSync(path.join(__dirname, 'oni_life.js'), 'utf8');
rep("const GAME_VERSION = '3.1';", "const GAME_VERSION = '3.2';");
rep("addEventListener('keydown', e=>{ if(e.code === 'Digit1' || e.code === 'Numpad1') eat('meat');", oni + "\naddEventListener('keydown', e=>{ if(e.code === 'Digit1' || e.code === 'Numpad1') eat('meat');");
rep("const targetsList = ()=> nearRockTargets()", "const targetsList = ()=> onis.filter(k=>!k.dead).concat(nearRockTargets())");
rep("const radiusOf = c => c.kind === 'rock'", "const radiusOf = c => c.kind === 'oni' ? .6*c.baseScale : c.kind === 'rock'");
rep("const centerOf = c => c.kind === 'rock'", "const centerOf = c => c.kind === 'oni' ? new THREE.Vector3(c.x, c.y + 1.05*c.baseScale, c.z) : c.kind === 'rock'");
rep("  else if(c.kind === 'spider') killSpider(c);", "  else if(c.kind === 'spider') killSpider(c);\n  else if(c.kind === 'oni') killOni(c);");
rep("c.kind === 'spider' ? SCORE_SPIDER :", "c.kind === 'oni' ? SCORE_ONI : c.kind === 'spider' ? SCORE_SPIDER :");
rep("if(c.kind === 'spider') c.provoked = true;", "if(c.kind === 'spider') c.provoked = true; if(c.kind === 'oni') c.provoked = true;");
rep("updateSpiders(dt, t, playing && !bagOpen);", "updateSpiders(dt, t, playing && !bagOpen); updateOnis(dt, t, playing && !bagOpen);");
rep("spiders.filter(s=>s.dead))){", "spiders.filter(s=>s.dead), onis.filter(s=>s.dead))){");
rep("c.kind === 'spider' ? .45*c.baseScale + .1 : .5;", "c.kind === 'oni' ? 1.3*c.baseScale : c.kind === 'spider' ? .45*c.baseScale + .1 : .5;");
// 森を広く（半径24〜48 → 40〜80、森のできる確率も上げる）
rep("if(R(0) < .6){ const r = 24 + R(1)*24,", "if(R(0) < .7){ const r = 40 + R(1)*40,");
// 戦闘BGMのため、Snd から AudioContext を借りる
rep('    start, suspend(){ if(ctx) ctx.suspend(); },', '    start, suspend(){ if(ctx) ctx.suspend(); }, ctxGet(){ return ctx ? {ctx, master} : null; },')
// 視点を村人の目の高さにそろえる
rep('let EYE = 1.7;', 'const EYE_H = 1.55; let EYE = EYE_H;');
rep('ride.horse = null; EYE = 1.7; player.pos.x = h.x', 'ride.horse = null; EYE = EYE_H; player.pos.x = h.x');
rep('ride.horse = null; EYE = 1.7; }', 'ride.horse = null; EYE = EYE_H; }');
fs.writeFileSync(f, t);