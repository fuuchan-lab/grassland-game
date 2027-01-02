// v2.5.1: なついたイルカがついてこない不具合の修正。45m離れると追うのをやめ、210mで消え、岸では向きが大きく跳ねて離れていた
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL patch203 anchor count ' + c + ' ' + a.slice(0,80)); t = t.split(a).join(b); }
rep("else if(c.tamed && d < 45){ face = Math.atan2(dx, dz); want = d > 6 ? Math.min(7, d*.5) : d > 3 ? 1 : 0; }", "else if(c.tamed){ face = Math.atan2(dx, dz); want = d > 6 ? Math.min(14, d*.6) : d > 3 ? 1.5 : 0; }");
rep("const mt = (c.fleeT > 0 ? 2.6 : 1.5)*dt;", "const mt = (c.fleeT > 0 ? 2.6 : c.tamed ? 3.5 : 1.5)*dt;");
rep("if(dolOK(nx, nz, .9)){ c.x = nx; c.z = nz; } else { c.h += 2.2; c.tt = 0; c.v *= .4; }", "if(dolOK(nx, nz, .9)){ c.x = nx; c.z = nz; } else if(c.tamed){ dolSlide(c, dt); } else { c.h += 2.2; c.tt = 0; c.v *= .4; }\n    if(c.tamed && c.fleeT <= 0) dolCatchUp(c, dt, d);");
rep("function updateDolphin(c, dt, t){", `// なついた子が岸にぶつかったら、行きたい向きに近い、通れる向きへ回りこむ
function dolSlide(c, dt){
  for(let k=1;k<=7;k++) for(const s of [1, -1]){ const h = c.h + s*k*.4, x = c.x + Math.sin(h)*c.v*dt, z = c.z + Math.cos(h)*c.v*dt; if(dolOK(x, z, .9)){ c.h = h; c.x = x; c.z = z; return; } }
  c.v *= .4;
}
// 引き離されたままなら、プレイヤーの後ろの水面へ追いつく（近くに海がないときは、そのまま待つ）
function dolCatchUp(c, dt, d){
  c.lag = d > 30 ? (c.lag || 0) + dt : 0;
  if(c.lag < 4 && !(d > 90)) return;
  for(let i=0;i<24;i++){ const a = player.yaw + rndS(-1.2, 1.2), r = rndS(12, 28), x = player.pos.x + Math.sin(a)*r, z = player.pos.z + Math.cos(a)*r;
    if(!dolOK(x, z, 1.2)) continue; c.x = x; c.z = z; c.y = WATER - .8; c.air = false; c.vy = 0; c.kb = null; c.h = Math.atan2(player.pos.x - x, player.pos.z - z); c.lag = 0; return; }
}
function updateDolphin(c, dt, t){`);
rep("if(!c.dead && c !== ride.horse && Math.hypot(c.x - player.pos.x, c.z - player.pos.z) > 210){", "if(!c.dead && !c.tamed && c !== ride.horse && Math.hypot(c.x - player.pos.x, c.z - player.pos.z) > 210){");
fs.writeFileSync(f, t); console.log('OK');
