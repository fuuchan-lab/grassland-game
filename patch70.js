// patch70: 人型は崩れ落ちるように倒れる。カニとクモは、その場でへたりこんで動かなくなる (v5.1 -> v5.2)
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
function cut(from, to, body){ const a = h.indexOf(from), b = h.indexOf(to, a + from.length); if(a < 0 || b < 0 || h.indexOf(from, a + 1) >= 0) throw new Error('block: ' + from.slice(0, 80)); h = h.slice(0, a) + body + h.slice(b); }
rep("const GAME_VERSION = '5.1';", "const GAME_VERSION = '5.2';");
rep("let _vlT = 0;\nfunction updateVillagers(dt){", fs.readFileSync(path.join(__dirname, 'fall_life.js'), 'utf8') + "let _vlT = 0;\nfunction updateVillagers(dt){");
// --- 村人・侍 ---
rep("o.held = false; o.g.scale.setScalar(o.sc0 || 1); o.g.rotation.order = 'XYZ'; }", "o.held = false; o.g.scale.setScalar(o.sc0 || 1); o.g.rotation.order = 'XYZ'; if(o._fall) o._fall.done = false; }");
rep("if(o.dead){ o.deadT += dt; const k = Math.min(1, o.deadT/.7); o.g.rotation.set(-Math.PI/2*k, o.yaw, 0); o.g.position.set(o.x, heightAt(o.x, o.z) + .12*k, o.z); o.g.visible",
    "if(o.dead){ o.deadT += dt; if(o.vrm) _fallVil(o); else { const k = Math.min(1, o.deadT/.7); o.g.rotation.set(-Math.PI/2*k, o.yaw, 0); o.g.position.set(o.x, heightAt(o.x, o.z) + .12*k, o.z); } o.g.visible");
// --- 魔女 ---
rep("o.deadT += dt; const k = Math.min(1, o.deadT/.9); o.g.rotation.set(-Math.PI/2*k*.95, o.h, 0); o.g.position.set(o.x, o.y + .15*k, o.z); o.circle.visible = false; o.staff.visible = o.deadT < 2; _wiHurt(o, true);",
    "o.deadT += dt; o.circle.visible = false; _wiHurt(o, true); _fallWitch(o);");
// --- ゴブリン ---
rep("s.deadT += dt; const u = Math.min(1, s.deadT/.4); s.g.rotation.set(-u*1.45, s.g.rotation.y, 0);", "s.deadT += dt; _fallGoblin(s);");
rep("const k = Math.max(0, 1 - (s.deadT-2.5)/1); s.g.position.set(s.x, s.y + (1-u)*0, s.z); if(s.deadT > 2.5)", "const k = Math.max(0, 1 - (s.deadT-2.5)/1); if(s.deadT > 2.5)");
// --- 鬼 ---
rep("o.deadT += dt; const k = Math.min(1, o.deadT/.9); o.g.rotation.set(-Math.PI/2*k, o.h, 0); o.g.position.set(o.x, o.y + .35*k*o.baseScale, o.z);\n    o.legs[0].hp.rotation.x = o.legs[1].hp.rotation.x = 0; o.club.visible",
    "o.deadT += dt; _fallOni(o);\n    o.club.visible");
// --- 骸骨: 倒れてから、骨が地面に沈む（夜明けで崩れるときは、これまでどおり） ---
rep("    s.deadT += dt; const k = Math.max(0, 1 - s.deadT/1.3);                // 骨が崩れて地面に沈む\n    s.g.scale.set(1, Math.max(.05,k), 1); s.g.position.y = s.y - (1-k)*.9; s.g.rotation.z = (1-k)*.5;\n    if(k <= 0 && !s.gone)",
    "    s.deadT += dt; let k;\n    if(s.dust){ k = Math.max(0, 1 - s.deadT/1.3); s.g.scale.set(1, Math.max(.05,k), 1); s.g.position.y = s.y - (1-k)*.9; s.g.rotation.z = (1-k)*.5; }\n    else { _fallSkel(s); k = Math.max(0, 1 - Math.max(0, s.deadT - 2.6)/1); if(s.deadT > 2.6){ if(s._sy === undefined) s._sy = s.g.position.y; s.g.position.y = s._sy - (1-k)*.5; } }      // 倒れて動かなくなり、そのあと地面に沈む\n    if(k <= 0 && !s.gone)");
// --- ジャイアントクラブ: ひっくり返らず、その場で腹を地面につけて、脚とはさみを投げ出す ---
cut("    c.deadT += dt; c.g.rotation.z += (Math.PI - c.g.rotation.z)*Math.min(1, dt*4); c.g.position.set(c.x, c.y + .3*sc*Math.min(1, c.deadT*2), c.z);",
    "    return;\n  }\n  const dx = player.pos.x - c.x, dz = player.pos.z - c.z, d = Math.hypot(dx, dz);\n  c.cd -= dt;",
`    c.deadT += dt; c.kb = null; const q = Math.min(1, dt*7);
    c.g.position.set(c.x, c.y, c.z); c.g.rotation.z = 0;
    P.body.position.y += (-.26 - P.body.position.y)*q; P.body.rotation.z += (.07 - P.body.rotation.z)*q; P.body.rotation.x += (.05 - P.body.rotation.x)*q;
    for(const L of P.legs){ L.up.rotation.z += (.05 - L.up.rotation.z)*q; L.knee.rotation.z += (-.32 - L.knee.rotation.z)*q; }
    for(const C of P.claws){ C.arm.rotation.x += (.22 - C.arm.rotation.x)*q; }
    if(c.deadT > 6){ const k = Math.max(0, 1 - (c.deadT - 6)/1.2); c.g.scale.setScalar(sc*k); if(k <= 0){ scene.remove(c.g); c.gone = true; } }
`);
// --- タランチュラ: ひっくり返らず、その場で脚を広げてへたりこむ ---
cut("  if(s.dead){                                                                                              // 脚を内側に丸めて、ひっくり返って動かなくなる",
    "    return;\n  }",
`  if(s.dead){                                                                                              // その場でへたりこんで、動かなくなる
    s.deadT += dt; s.kb = null; const q = Math.min(1, dt*8);
    P.B.rotation.z += (.05 - P.B.rotation.z)*q; P.B.rotation.x += (0 - P.B.rotation.x)*q; P.B.position.y += (.15 - P.B.position.y)*q;
    for(const L of P.legs){ L.up.rotation.z += (.18 - L.up.rotation.z)*q; L.kg.rotation.z += (-.48 - L.kg.rotation.z)*q; L.fg.rotation.z += (-.2 - L.fg.rotation.z)*q; }
    const fade = s.deadT > 6 ? Math.max(0, 1 - (s.deadT - 6)/1.2) : 1; s.g.scale.setScalar(s.baseScale*fade); s.g.position.set(s.x, s.y, s.z);
    if(s.deadT > 7.2 && !s.gone){ scene.remove(s.g); s.gone = true; }
`);
fs.writeFileSync(f, h);
