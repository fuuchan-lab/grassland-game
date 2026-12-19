// patch20: 洞窟の浸水対策・岩を砕く音・弓を構えたときの旋回・弓の右腕 (v2.5 -> v2.6)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 70)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '2.5';", "const GAME_VERSION = '2.6';");
rep("look.mx += (mouse.x - look.mx)*k; look.my += (mouse.y - look.my)*k;", "_cvDry = caveWaterHide(player.pos.x, player.pos.z);\n  look.mx += (mouse.x - look.mx)*k; look.my += (mouse.y - look.my)*k;");
rep("WATER - bed2 > 1.2 &&", "!_cvDry && WATER - bed2 > 1.2 &&");
rep("const wading = heightAt(player.pos.x, player.pos.z) < WATER - .05;", "const wading = !_cvDry && heightAt(player.pos.x, player.pos.z) < WATER - .05;");
rep("deepW = WATER - bedY > 1.8 && sprint, swimUp = keys.Space", "deepW = !_cvDry && WATER - bedY > 1.8 && sprint, swimUp = !_cvDry && keys.Space");
rep("if((player.pos.y - EYE) < WATER && player.vy < -2.5)", "if(!_cvDry && (player.pos.y - EYE) < WATER && player.vy < -2.5)");
rep("const inW = (player.pos.y - EYE) < WATER - .05;", "const inW = !_cvDry && (player.pos.y - EYE) < WATER - .05;");
rep("setUnderwater(player.pos.y < WATER);", "setUnderwater(!_cvDry && player.pos.y < WATER);");
// 弓を持っているときは旋回を速く・出だしも軽く
rep("dz0 = .22;", "dz0 = inv.bowEq ? .08 : .22;");
rep("Math.pow((ax-dz0)/(1-dz0), 1.7)*Math.sign(look.mx)*2.1;", "Math.pow((ax-dz0)/(1-dz0), inv.bowEq ? 1.25 : 1.7)*Math.sign(look.mx)*(inv.bowEq ? 3.1 : 2.1);");
rep("look.yawV += (target - look.yawV)*Math.min(1, dt*5);", "look.yawV += (target - look.yawV)*Math.min(1, dt*(inv.bowEq ? 10 : 5));");
// 岩を砕く音（資料: 衝撃の「ゴッ」＋割れる「バキッ」＋破片が転がる「カラカラ」＋砂ぼこりの余韻、の重ね合わせ。低い音ほど大きく重く、高い音ほど小さく硬く聞こえる）
rep("if(kind === 'swing') burst(.18, 1500, .1, 'bandpass');",
 "if(kind === 'rockHit'){ burst(.04, 3600, .32, 'bandpass', 0, 2.5); tone(950*rnd(.9,1.15), 420, .07, .12, 'triangle'); tone(150, 70, .12, .28); burst(.14, 1100, .14, 'bandpass', .02, 1.4); }\n      else if(kind === 'rockBreak'){ burst(.03, 5200, .4, 'highpass'); tone(95, 38, .45, .42); tone(210, 60, .25, .2, 'triangle'); burst(.4, 1000, .3, 'bandpass', .03, .8); burst(.35, 380, .32, 'lowpass', .02);\n        for(let i=0;i<11;i++) burst(.035, 1400 + Math.random()*2800, .08 + Math.random()*.1, 'bandpass', .14 + i*.05 + Math.random()*.03, 3.5);\n        for(let i=0;i<5;i++) tone(rnd(700,1700), rnd(300,600), .03, .05, 'triangle', .2 + i*.08 + Math.random()*.05); burst(.7, 2600, .06, 'highpass', .35); }\n      else if(kind === 'swing') burst(.18, 1500, .1, 'bandpass');");
rep("if(y > 26 || y < WATER+.15 || nearRuin(x,z,17) || seaD(x,z) > -SAND_W) continue;", "if(y > 26 || y < WATER+.15 || nearRuin(x,z,17) || seaD(x,z) > -SAND_W || caveWaterHide(x,z)) continue;");
rep("if(y < WATER+.35 || y > 24 || nearRuin(x,z,17) || seaD(x,z) > -SAND_W) continue;", "if(y < WATER+.35 || y > 24 || nearRuin(x,z,17) || seaD(x,z) > -SAND_W || caveWaterHide(x,z)) continue;");
rep("if(y > 26 || y < WATER+.9 || nearRuin(p.x,p.z,20)", "if(caveWaterHide(p.x,p.z) || y > 26 || y < WATER+.9 || nearRuin(p.x,p.z,20)");
rep("if(y < WATER+.5 || nearRuin(x,z,18) || Math.hypot(x-SPAWN.x, z-SPAWN.z) < 10) continue;", "if(y < WATER+.5 || nearRuin(x,z,18) || caveWaterHide(x,z) || Math.hypot(x-SPAWN.x, z-SPAWN.z) < 10) continue;");
rep("if(depth < .25 || depth > 3.3) continue;", "if(depth < .25 || depth > 3.3 || caveWaterHide(x,z)) continue;");
rep("function seaOK(sp, x, z){\n", "function seaOK(sp, x, z){\n  if(caveWaterHide(x,z)) return false;\n");
fs.writeFileSync(f, h); console.log('OK');
