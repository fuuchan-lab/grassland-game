// patch62: イルカを増やして浅瀬にも、カニの移動を速く、カニとカメの軽減率35%、カニのスコア150 (v4.6 -> v4.7)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '4.6';", "const GAME_VERSION = '4.7';");
rep("if(c.kind === 'crab') dmg = Math.round(dmg*.8*10)/10;                                  // 硬い甲羅: ダメージを20%カット", "if(c.kind === 'crab') dmg = Math.round(dmg*.65*10)/10;                                 // 硬い甲羅: ダメージを35%カット");
rep("if(WATER - heightAt(player.pos.x, player.pos.z) < 1.1){ player.pos.x = nx - dx;", "if(WATER - heightAt(player.pos.x, player.pos.z) < .8){ player.pos.x = nx - dx;");
// --- コイの泳ぎ: ひとかき→滑る、急発進のC字、曲がる向きへ体をしならせる ---
rep("const s = Math.max(0, .5 - z), env = .05 + .95*s*s;", "const s = Math.max(0, .5 - z), env = .1 + .15*s + .75*s*s;");
rep("const bend = -f.turn*.9;                                           // 旋回方向へ体をC字に曲げる",
    "if(fleeing && !f.wasFlee){ f.cs = .22; f.csSide = diff >= 0 ? 1 : -1; } f.wasFlee = fleeing; if(f.cs > 0){ f.cs -= dt; if(f.cs <= 0) f.v = Math.max(f.v, f.cruise*3); }\n    f.bend = (f.bend || 0) + ((f.cs > 0 ? f.csSide*1.3 : f.turn*.6) - (f.bend || 0))*Math.min(1, dt*(f.cs > 0 ? 28 : 7)); const bend = f.bend;      // 旋回方向へ体をC字に曲げる（急発進は一瞬で大きく）");
rep("const amp = f.rest ? .03 : .05 + .07*Math.min(1, sBL/1.2);",
    "const fleeing = f.fleeT > 0; f.bt = (f.bt || 0) - dt; if(f.bt <= 0){ f.burst = !f.burst; f.bt = f.burst ? rndW(.6,1.4) : rndW(.6,1.6); } f.beat = (f.beat === undefined ? 1 : f.beat) + ((f.burst || fleeing || f.rest ? 1 : .1) - (f.beat === undefined ? 1 : f.beat))*Math.min(1, dt*7);\n    const amp = (f.rest ? .02 : .05 + .06*Math.min(1, sBL/1.2))*f.beat;");
rep("f.tailPh += dt*6.2832*freq;", "f.tailPh += dt*6.2832*freq*(.3 + .7*f.beat);");
rep("f.v += (vt - f.v)*Math.min(1, dt*1.1);", "f.v += (vt*(fleeing0(f) ? 1 : f.burst ? 1.25 : .65) - f.v)*Math.min(1, dt*(f.burst ? 1.6 : .7));");
rep("function updateWater(dt, t){", "const fleeing0 = f=> f.fleeT > 0 || f.rest;\nfunction updateWater(dt, t){");
fs.writeFileSync(f, h);
