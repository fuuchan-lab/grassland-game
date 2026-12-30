// v2.3.1: 赤のしるしが出ている間も緑を出す。緑は数に入り、赤も一往復のうちに押すまで釣り上がらない
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('FAIL patch167 anchor count ' + n + ' ' + a.slice(0,80)); t = t.replace(a, ()=> b); }
rep("const GAME_VERSION = '2.3';", "const GAME_VERSION = '2.3.1';");
rep("['2.3','2026-12-30',", "['2.3.1','2026-12-30','釣りで赤いしるしが出ている間も、緑が出るようにした','The green zone now stays visible while the red mark is showing'],\n    ['2.3','2026-12-30',");
rep("r.on = true; r.x = s.u < .5 ? .95 : .05; r.left = 2; Snd.sfx('swing');",
  "r.on = true; r.x = s.u < .5 ? .95 : .05; r.left = 2; Snd.sfx('swing');\n  s.zc = fsClearOfRed(s, s.zc);");
rep("function fsDraw(){", "function fsClearOfRed(s, z){ return Math.max(.1 + s.zw/2, Math.min(.9 - s.zw/2, z)); }      // 緑は赤に重ねない\nfunction fsDraw(){");
rep("bar.children[0].style.display = red ? 'none' : 'block';", "bar.children[0].style.display = s.hits < s.need ? 'block' : 'none';");
rep("    if(s.red && s.red.on){                                                      // 赤が出ている間は、赤だけが当たり\n      if(Math.abs(s.u - s.red.x) <= .058){ s.red = null; heldSwing = heldMax = .34; Snd.sfx('splash', .6); fsDraw(); } else fsFail();\n    } else if(Math.abs(s.u - s.zc) <= s.zw/2 + .008){ s.hits++; heldSwing = heldMax = .34; if(s.hits >= s.need) fsCatch(); else { Snd.sfx('splash', .6); s.zc = .15 + Math.random()*.7; fsRedArm(s); fsDraw(); } }\n    else fsFail();",
  "    const red = s.red && s.red.on;\n    if(red && Math.abs(s.u - s.red.x) <= .058) s.red = null;\n    else if(s.hits < s.need && Math.abs(s.u - s.zc) <= s.zw/2 + .008){ s.hits++; s.zc = .15 + Math.random()*.7; if(red) s.zc = fsClearOfRed(s, s.zc); else fsRedArm(s); }\n    else { fsFail(); return true; }\n    heldSwing = heldMax = .34;\n    if(s.hits >= s.need && !(s.red && s.red.on)) fsCatch(); else { Snd.sfx('splash', .6); fsDraw(); }      // 赤が残っていると釣り上がらない");
fs.writeFileSync(f, t); console.log('OK');
