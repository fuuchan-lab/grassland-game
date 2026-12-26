// v6.8.2 追加: 海水魚の数と範囲を増やす。川のカエル。花のモンスターを人食い花の姿に
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
// ---- 海水魚: 数を約1.4倍、現れる範囲を広げる ----
rep("if(n > 1 && nfNow + n > 136) return;", "if(n > 1 && nfNow + n > 200) return;");
rep("(nf < 128 || nt < 6)", "(nf < 190 || nt < 6)");
rep("r = rndS(NO_SPAWN,139), bx = px + Math.cos(a)*r", "r = rndS(NO_SPAWN,190), bx = px + Math.cos(a)*r");
rep("const push = deep && i < 50 ? rndS(70,190) - seaD(bx,bz) : 0", "const push = deep && i < 50 ? rndS(70,260) - seaD(bx,bz) : 0");
rep("if(pd < NO_SPAWN + 4 || pd > 175 ||", "if(pd < NO_SPAWN + 4 || pd > 235 ||");
rep("else if(!c.q && Math.hypot(c.x-player.pos.x, c.z-player.pos.z) > 185){", "else if(!c.q && Math.hypot(c.x-player.pos.x, c.z-player.pos.z) > 250){");
rep("seaMobs.filter(c=> c.sp !== 'turtle'), 60);", "seaMobs.filter(c=> c.sp !== 'turtle'), 80);");
// ---- 川のカエル（攻撃できない） ----
rep("function trySleep(){", fs.readFileSync(__dirname + '/frogs.js', 'utf8') + "\nfunction trySleep(){");
rep("takoRot(dt, playing && !bagOpen);", "takoRot(dt, playing && !bagOpen); updateFrogs(dt, t, playing && !bagOpen);");
// 鳴き声: トノサマガエルの「グルルル、グルルル」
rep("else if(kind === 'boarSnort'){", `else if(kind === 'frog'){ const f = rnd(430, 560); for(let c=0;c<3;c++) for(let i=0;i<9;i++){ const d = c*.4 + i*.03, k = 1 + .012*i; tone(f*k, f*k*.86, .024, .075, 'sawtooth', d); tone(f*2.3*k, f*2*k, .018, .03, 'square', d); burst(.016, f*3, .07, 'bandpass', d, 3); } }
      else if(kind === 'boarSnort'){`);
// ---- 花のモンスター: 人食い花の姿 ----
const a = h.indexOf('function buildFlowerMon(vi){'), b = h.indexOf('function makeFlower(x, z){');
if(a < 0 || b < a) throw new Error('flower block');
h = h.slice(0, a) + fs.readFileSync(__dirname + '/flower_maneater.js', 'utf8') + h.slice(b);
rep("P.mouth.scale.y = .7 + (s.atkT >= 0 ? .9 : 0);", "const open = s.atkT >= 0 ? (s.atkT < .36 ? .3 + .65*s.atkT/.36 : s.atkT < .6 ? .04 : .3) : s.aggro ? .48 + .16*Math.sin(t*5 + s.x) : .24 + .08*Math.sin(t*1.8 + s.x);\n  for(const j of P.jaws) j.j.rotation.x = -j.sg*open;");
fs.writeFileSync(f, h);
