// v2.3: 釣りに赤のしるし。メーターの端に出て、針が一往復する間に赤の上で押せないと逃げられる（小さい魚ほど出にくく、最大40%）
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('FAIL patch166 anchor count ' + n + ' ' + a.slice(0,80)); t = t.replace(a, ()=> b); }
rep("const GAME_VERSION = '2.2.7';", "const GAME_VERSION = '2.3';");
rep("['2.2.7','2026-12-30',", "['2.3','2026-12-30','釣りのメーターの端に、赤いしるしが出ることがある。一往復の間に赤で押せないと逃げられる','A red mark can appear at the end of the fishing meter. Miss it within one round trip and the fish escapes'],\n    ['2.2.7','2026-12-30',");
rep("s.zc = .2 + Math.random()*.6;\n  Snd.sfx('splash', .8);",
  "s.zc = .2 + Math.random()*.6;\n  s.red = Math.random() < fsRedRate(len) ? {at: Math.floor(Math.random()*s.need), on:false} : null; fsRedArm(s);\n  Snd.sfx('splash', .8);");
rep('width:4px;margin-left:-2px;background:#fff"></div></div>\';',
  'width:4px;margin-left:-2px;background:#fff"></div></div>\';\n    const rd = document.createElement(\'div\'); rd.style.cssText = \'display:none;position:absolute;top:0;bottom:0;width:10%;background:#e8372c\'; e.children[1].insertBefore(rd, e.children[1].lastChild);');
rep("function fsDraw(){\n  const S = fsState(), s = S.st, bar = S.el.children[1];\n",
  "function fsRedRate(len){ return Math.max(.05, Math.min(.4, (len - .15)*.6)); }\nfunction fsRedArm(s){                                                           // 針から遠いほうの端に出す。一往復（針の進み 2）が期限\n  const r = s.red; if(!r || r.on || s.hits !== r.at) return;\n  r.on = true; r.x = s.u < .5 ? .95 : .05; r.left = 2; Snd.sfx('swing');\n}\nfunction fsDraw(){\n  const S = fsState(), s = S.st, bar = S.el.children[1], red = s.red && s.red.on;\n  bar.children[0].style.display = red ? 'none' : 'block'; bar.children[1].style.display = red ? 'block' : 'none';\n  if(red) bar.children[1].style.left = ((s.red.x - .05)*100) + '%';\n");
rep("bar.children[1].style.left = (s.u*100) + '%';\n}", "bar.children[2].style.left = (s.u*100) + '%';\n}");
rep("    if(Math.abs(s.u - s.zc) <= s.zw/2 + .008){ s.hits++; heldSwing = heldMax = .34; if(s.hits >= s.need) fsCatch(); else { Snd.sfx('splash', .6); s.zc = .15 + Math.random()*.7; fsDraw(); } }\n    else fsFail();",
  "    if(s.red && s.red.on){                                                      // 赤が出ている間は、赤だけが当たり\n      if(Math.abs(s.u - s.red.x) <= .058){ s.red = null; heldSwing = heldMax = .34; Snd.sfx('splash', .6); fsDraw(); } else fsFail();\n    } else if(Math.abs(s.u - s.zc) <= s.zw/2 + .008){ s.hits++; heldSwing = heldMax = .34; if(s.hits >= s.need) fsCatch(); else { Snd.sfx('splash', .6); s.zc = .15 + Math.random()*.7; fsRedArm(s); fsDraw(); } }\n    else fsFail();");
rep("      if(!F || F.o.dead || F.o.gone || s.t > 6 + s.need*2){ fsFail(); return; }",
  "      if(s.red && s.red.on){ s.t -= dt; s.red.left -= s.speed*dt; if(s.red.left < 0){ fsFail(); return; } }\n      if(!F || F.o.dead || F.o.gone || s.t > 6 + s.need*2){ fsFail(); return; }");
fs.writeFileSync(f, t); console.log('OK');
