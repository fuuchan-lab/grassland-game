// patch73: 洞窟の入り口まわりの見えない壁を取り除く (v5.4 -> v5.4.1)
// 当たり判定は「見えている岩」だけにする: 洞窟の中にいるときの内壁・行き止まりと、口の岩の面。
// 掘割（口の手前の溝）と山肌では、壁を作らない。
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
function cut(from, to, body){ const i = h.indexOf(from), j = h.indexOf(to, i + 1); if(i < 0 || j < 0 || h.indexOf(from, i + 1) >= 0) throw new Error('cut: ' + from.slice(0, 60)); h = h.slice(0, i) + body + h.slice(j); }
rep("const GAME_VERSION = '5.4';", "const GAME_VERSION = '5.4.1';");
cut("// プレイヤーが天井より上（洞窟の真上の山肌）にいるときは", "function heightAt(x, z){",
`// 足の高さが床の近くなら洞窟の中。それより高ければ、山肌や岩の上にいる
const caveInside = (c, s, feet)=> feet !== undefined && feet < caveFloorAt(c, s) + 2.8;
function resolveCaves(p){
  for(const c of cavesNear(p.x, p.z)){
    if(Math.hypot(p.x-c.bx, p.z-c.bz) > c.BR) continue;
    const f = caveFrame(c, p.x, p.z), S0 = Math.floor(c.sm || 0);
    if(f.s < S0) continue;                                             // 口の手前（掘割）には壁がない
    if(p.y !== undefined && !caveInside(c, f.s, self._py)) continue;   // 山の上にいるときは素通り（y のないものはゴブリン）
    if(f.s > c.L - 4){                                                 // 行き止まりの壁
      const e = cavePath(c, c.L), b = cavePath(c, c.L - 1), l = Math.hypot(e.x-b.x, e.z-b.z) || 1, tx = (e.x-b.x)/l, tz = (e.z-b.z)/l;
      const along = (p.x-e.x)*tx + (p.z-e.z)*tz, lat = (p.z-e.z)*tx - (p.x-e.x)*tz;
      if(along > -.45 && along < 2 && Math.abs(lat) < caveHW(c, c.L) + .5){ p.x -= tx*(along + .45); p.z -= tz*(along + .45); continue; }
    }
    if(f.beyond) continue;
    const hw = caveHW(c, f.s), inner = hw - .45; if(f.d <= inner) continue;
    if(f.s < S0 + 1.2 && f.d > hw + .5){                                // 口の横の岩の面: 手前に押し戻す
      if(f.d < hw + 4.8 && p.y !== undefined){ const a = cavePath(c, S0 + 1), b = cavePath(c, S0), l = Math.hypot(a.x-b.x, a.z-b.z) || 1, k = f.s - (S0 - .2); p.x -= (a.x-b.x)/l*k; p.z -= (a.z-b.z)/l*k; }
      continue;
    }
    if(f.d > hw + 1.5) continue;                                        // 離れた場所（山の中腹）には当たらない
    const d = f.d || 1e-3; p.x = f.px + (p.x-f.px)/d*inner; p.z = f.pz + (p.z-f.pz)/d*inner;
  }
}
`);
// 地面の高さ: 口より奥は、洞窟の中にいるときだけ床の高さにする
rep("if(Math.hypot(x-c.bx, z-c.bz) > c.BR) continue; const f = caveFrame(c,x,z); if(f.beyond || (!self._ctd && caveAbove(c, f.s, self._py))) continue;\n      const hwS = caveHW(c, f.s), w",
    "if(Math.hypot(x-c.bx, z-c.bz) > c.BR) continue; const f = caveFrame(c,x,z); if(f.beyond) continue;\n      const hwS = caveHW(c, f.s); if(!self._ctd && f.s >= Math.floor(c.sm || 0) && !(f.d < hwS + .6 && caveInside(c, f.s, self._py))) continue;\n      const w");
rep("if(f.s > -2 && f.d < caveHW(c, f.s) + .6 && !f.beyond && !caveAbove(c, f.s, self._py)) near = o;", "if(f.s > -2 && f.d < caveHW(c, f.s) + .6 && !f.beyond && caveInside(c, f.s, self._py)) near = o;");
// 掘割の側面は、歩いて上り下りできるゆるい坂にする（口の手前ほど広く、口の所で岩の殻の幅に合わせる）
rep("const w = 1 - smooth(hwS + 3.4, hwS + 5.0, f.d);", "const wide = 1 - smooth(Math.floor(c.sm || 0) - 7, Math.floor(c.sm || 0) - 1, f.s), w = 1 - smooth(hwS + 3.4 - 2.2*wide, hwS + 5.0 + 6*wide, f.d);");
// 掘割では、当たり判定の地面を「見えている地面のメッシュ」とぴったり同じ高さにする（見えない壁をなくす）
rep("function heightAt(x, z){\n  let h = heightBase(x, z);",
`function caveMeshH(x, z){                                                // 地面のメッシュと同じ三角形で高さを求める
  const st = CHUNK/TSEG, x0 = Math.floor(x/st)*st, z0 = Math.floor(z/st)*st, fx = (x - x0)/st, fz = (z - z0)/st, keep = self._ctd;
  self._ctd = 1e-9;
  const a = heightAt(x0, z0), b = heightAt(x0 + st, z0), c = heightAt(x0, z0 + st), d = heightAt(x0 + st, z0 + st);
  self._ctd = keep;
  return fx + fz <= 1 ? a + (b - a)*fx + (c - a)*fz : d + (c - d)*(1 - fx) + (b - d)*(1 - fz);
}
function heightAt(x, z){
  if(RUINS_ON && !self._ctd && !cavesNear(x, z).some(c=>{ if(Math.hypot(x-c.bx, z-c.bz) > c.BR) return false; const f = caveFrame(c, x, z); return f.s >= Math.floor(c.sm || 0) && !f.beyond && f.d < caveHW(c, f.s) + .6 && caveInside(c, f.s, self._py); })) for(const c of cavesNear(x, z)){ if(Math.hypot(x-c.bx, z-c.bz) > c.BR + 6) continue; const f = caveFrame(c, x, z); if(f.s > -12 && f.s < Math.floor(c.sm || 0) && f.d < caveHW(c, f.s) + 13) return caveMeshH(x, z); }
  let h = heightBase(x, z);`);
// 口の前の道: 口の高さまで長くゆるやかに上り下りする（手前の急な段で止まらないように、18m かけてならす）
rep("for(let s=-10; s<=L; s+=2){", "for(let s=-20; s<=L; s+=2){");
rep("bs = -10 + (i + t)*2;", "bs = -20 + (i + t)*2;");
rep("(f.s < 0 ? smooth(-10,-2,f.s) : 1)", "(f.s < 0 ? smooth(-19,-2,f.s) : 1)");
rep("f.s > -12 && f.s < Math.floor(c.sm || 0)", "f.s > -22 && f.s < Math.floor(c.sm || 0)");
// 洞窟の中の床の段は、曲がり角でも引っかからずに上れる
rep("if(!(player.onGround && climb > 1.1)){ player.pos.x = nx; player.pos.z = nz; }", "if(!(player.onGround && climb > 1.1 && !(self._inCave && groundNext - groundNow < .5))){ player.pos.x = nx; player.pos.z = nz; }");
rep("for(const o of caveObjs.values()) for(const T of o.torches){", "self._inCave = !!near;\n  for(const o of caveObjs.values()) for(const T of o.torches){");
// ゴブリンの矢: 洞窟の中では床の高さで止める
rep("let wall = p.y < heightAt(p.x, p.z) + .03;\n      for(const c of cavesNear(p.x, p.z)){ const f = caveFrame(c, p.x, p.z); if(f.s > (c.sm || 0) && f.s < c.L + 2 && f.d < c.hw + 14){ const hw = caveHW(c, f.s); if(f.d > hw && f.d < hw + 3 && p.y < caveFloorAt(c, f.s) + caveCeil(c, f.s)) wall = true; } }",
`let wall = false, inCave = false;
      for(const c of cavesNear(p.x, p.z)){ const f = caveFrame(c, p.x, p.z); if(f.s > (c.sm || 0) && f.s < c.L + 2 && f.d < c.hw + 14){ const hw = caveHW(c, f.s), fy = caveFloorAt(c, f.s); if(p.y < fy + caveCeil(c, f.s) && f.d < hw + 3){ inCave = true; if(f.d > hw || f.s > c.L || p.y < fy + .03) wall = true; } } }
      if(!inCave) wall = p.y < heightAt(p.x, p.z) + .03;`);
fs.writeFileSync(f, h);
