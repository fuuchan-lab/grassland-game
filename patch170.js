// v2.3.4: 赤のしるしの抽選を、掛かったとき1回から、針の一往復ごとに
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('FAIL patch170 anchor count ' + n + ' ' + a.slice(0,80)); t = t.replace(a, ()=> b); }
rep("const GAME_VERSION = '2.3.3';", "const GAME_VERSION = '2.3.4';");
rep("['2.3.3','2026-12-30',", "['2.3.4','2026-12-30','釣りの赤いしるしは、針が一往復するたびに出るかが決まる','The red fishing mark can now appear on every round trip of the needle'],\n    ['2.3.3','2026-12-30',");
rep("s.red = Math.random() < fsRedRate(len) ? {at: Math.floor(Math.random()*s.need), on:false} : null; fsRedArm(s);", "s.red = null; s.trip = 0; s.len = len; fsRollRed(s);");
const a = t.indexOf('function fsRedArm(s){'), b = t.indexOf('\n}\n', a); if(a < 0 || b < 0) throw new Error('FAIL patch170 fsRedArm');
t = t.slice(0, a) + "function fsRollRed(s){                                                          // 針の一往復ごとに抽選。針から遠いほうの端に出し、一往復（針の進み 2）が期限\n  if(s.red || Math.random() >= fsRedRate(s.len)) return;\n  s.red = {x: s.u < .5 ? .95 : .05, left: 2}; Snd.sfx('swing');\n  s.zc = fsClearOfRed(s, s.zc);\n}\n" + t.slice(b + 3);
rep("red = s.red && s.red.on;\n  bar", "red = !!s.red;\n  bar");
rep("const red = s.red && s.red.on;\n    if", "const red = !!s.red;\n    if");
rep("if(red) s.zc = fsClearOfRed(s, s.zc); else fsRedArm(s); }", "if(red) s.zc = fsClearOfRed(s, s.zc); }");
rep("!(s.red && s.red.on)) fsCatch()", "!s.red) fsCatch()");
rep("if(s.red && s.red.on){ s.t -= dt; s.red.left -= s.speed*dt; if(s.red.left < 0){ fsFail(); return; } }", "if(s.red){ s.t -= dt; s.red.left -= s.speed*dt; if(s.red.left < 0){ fsFail(); return; } }\n      s.trip += s.speed*dt; if(s.trip >= 2){ s.trip -= 2; fsRollRed(s); }");
fs.writeFileSync(f, t); console.log('OK');
