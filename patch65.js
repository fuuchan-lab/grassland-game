// patch65: 魚は上下に揺れずに水平に泳ぐ。夜に生まれた鬼は夜が明けても消えない (v4.8 -> v4.9)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '4.8';", "const GAME_VERSION = '4.9';");
// --- 魚: それぞれ決まった深さを保って水平に泳ぐ。海底が盛り上がるときだけ、ゆっくり持ち上がる ---
rep("const py = c.y; c.y += (wy - c.y)*Math.min(1, dt*(turtle && c.onLand ? 8 : 1.5));", `const py = c.y;
  if(turtle || hira) c.y += (wy - c.y)*Math.min(1, dt*(turtle && c.onLand ? 8 : 1.5));
  else { if(c.hold === undefined) c.hold = c.y; if(L && !L.dead && L.hold !== undefined) c.hold = L.hold + c.oy;
    const want = Math.min(WATER - .35, Math.max(hb + .45, c.hold)); c.y += Math.max(-.35*dt, Math.min(.5*dt, want - c.y)); }      // 水平に泳ぐ`);
rep("const pit = -Math.atan2(c.y-py, Math.max(.02, c.v*dt))*.4;", "const pit = turtle ? -Math.atan2(c.y-py, Math.max(.02, c.v*dt))*.4 : 0;      // 魚は体を水平に保つ");
rep("c.lift += ((c.rest > 0 || c.v < .12 ? 0 : .45) - c.lift)*Math.min(1, dt*.8); wy = hb + .03 + c.lift + (c.lift > .05 ? .05*Math.sin(t*2 + c.ph) : 0); }", "c.lift += ((c.rest > 0 || c.v < .12 ? 0 : .06) - c.lift)*Math.min(1, dt*.8); wy = hb + .03 + c.lift; }");
rep("const amp = (still ? (hira ? .004 : .012) : gait.amp[0] + gait.amp[1]*Math.min(1, sBL/2.2) + (flee ? .025 : 0))*c.beat;", "const amp = hira ? (still ? 0 : .006)*c.beat : (still ? .012 : gait.amp[0] + gait.amp[1]*Math.min(1, sBL/2.2) + (flee ? .025 : 0))*c.beat;      // ヒラメの体の上下の波はごく小さく");
rep("c.fin.userData.uRip.value = hira ? (still ? .05 : .22) : still || !c.burst ? .16 : .05;", "c.fin.userData.uRip.value = hira ? (still ? .01 : .04) : still || !c.burst ? .05 : .02;");
// --- コイ: 同じく深さを保って水平に ---
rep("const bed = heightAt(f.x,f.z), want = Math.max(bed + .3, WATER - .3 - f.lvl*(.5+.5*Math.sin(t*.2+f.ph)));", "const bed = heightAt(f.x,f.z), want = Math.max(bed + .3, WATER - .3 - f.lvl*.5);");
rep("f.mesh.rotation.set(-Math.atan2(f.y-py, Math.max(.01, f.v*dt))*.5, f.h, -f.turn*.12, 'YXZ');", "f.mesh.rotation.set(0, f.h, -f.turn*.12, 'YXZ');");
// --- 鬼: 夜はどこにでも現れ、夜が明けても消えない ---
rep("const oo = makeOni(x, z, vv); oo.nightOnly = true; return; }", "makeOni(x, z, vv); return; }");
// --- 川: 幅を広く深く ---
rep("const RIVER_W = 18;", "const RIVER_W = 28;");
rep("const bed = WATER - 1.9*(1 - smooth(0, RIVER_W*.5, dr));", "const bed = WATER - 3.4*(1 - smooth(0, RIVER_W*.56, dr));");
// --- 池: 大きく、円ではない不定形に。pondD = 方向ごとの岸までの長さに合わせて伸び縮みさせた距離（p.r と比べて使う） ---
rep("function pondsNear(x, z){", `function pondD(p, x, z){
  const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if(d > p.r*4) return d;
  if(p.s1 === undefined){ const q = Math.abs(Math.sin(p.x*12.9898 + p.z*78.233))*43758.5453; p.s1 = (q % 1)*6.283; p.s2 = ((q*7.13) % 1)*6.283; p.s3 = ((q*3.71) % 1)*6.283; p.s4 = ((q*5.29) % 1)*6.283; }
  const a = Math.atan2(dz, dx), k = 1 + .2*Math.sin(2*a + p.s1) + .14*Math.sin(3*a + p.s2) + .08*Math.sin(5*a + p.s3) + .05*Math.sin(8*a + p.s4);
  return d/Math.max(.55, k);
}
function pondsNear(x, z){`);
rep("s *= smooth(p.r, p.r*1.9, Math.hypot(x-p.x, z-p.z));", "s *= smooth(p.r, p.r*1.9, pondD(p, x, z));");
rep("const r = 22 + R(1)*16,", "const r = 32 + R(1)*18,");
rep("riverLat(x,z) > r + RIVER_W + 4){", "riverLat(x,z) > r*1.45 + RIVER_W*.6){");
rep("Math.cos(a*.785)*r*1.3, z+Math.sin(a*.785)*r*1.3, true) > 4", "Math.cos(a*.785)*r*1.4, z+Math.sin(a*.785)*r*1.4, true) > 4");
rep("pond = {x, z, r, depth:2.2 + R(4)};", "pond = {x, z, r, depth:3.2 + R(4)*1.6};");
rep("for(const [c0, c1, rmin, rmax] of [[.06,.3,26,38],[.15,.55,22,30],[.3,.9,16,24]]){", "for(const [c0, c1, rmin, rmax] of [[.06,.3,36,50],[.15,.55,30,42],[.3,.9,24,34]]){");
rep("const r = rndS(rmin,rmax), lim = 105 - r,", "const r = rndS(rmin,rmax), lim = 175 - r,");
rep("riverLat(x,z) < r + RIVER_W + 4) continue;", "riverLat(x,z) < r*1.45 + RIVER_W*.6) continue;");
rep("depth:rndS(2.2,3.2)}; extraPonds.push(p); return p; }", "depth:rndS(3.2,4.6)}; extraPonds.push(p); return p; }");
rep("const p = {x:0, z:0, r:20, depth:2.4};", "const p = {x:0, z:0, r:28, depth:3.4};");
rep("const d = Math.hypot(x-p.x, z-p.z); if(d < p.r) h -= p.depth", "const d = pondD(p, x, z); if(d < p.r) h -= p.depth");
rep("if(Math.hypot(x-p.x, z-p.z) < p.r+30) ok = false;", "if(pondD(p, x, z) < p.r+30) ok = false;");
rep("if(Math.hypot(x-p.x, z-p.z) < p.r+12) bad = true;", "if(pondD(p, x, z) < p.r+12) bad = true;");
rep("Math.hypot(x-POND.x, z-POND.z) > POND.r+16) return {x, z};", "pondD(POND, x, z) > POND.r+16) return {x, z};");
rep("Math.hypot(x-POND.x, z-POND.z) < POND.r+26) continue;", "pondD(POND, x, z) < POND.r+26) continue;");
rep("Math.hypot(x-POND.x, z-POND.z) < POND.r+14 ||", "pondD(POND, x, z) < POND.r+14 ||");
fs.writeFileSync(f, h);
