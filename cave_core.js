// 洞窟（作り直し版）: 山の裾に口を開けた大きな横穴。蛇行する道の途中に広間が2つ、奥に大広間。床は段を降りていく。
//  地面の高さは heightAt が道の床にそろえる。壁と天井は岩の殻（buildCaveMesh）が覆う。
const CAVE_HW = 3.3, _caveCache = new Map();
function cavePath(c, s){ const off = c.A*Math.sin(s*6.2832/c.lam + c.ph)*smooth(2,18,s); return {x:c.ex + c.ix*s - c.iz*off, z:c.ez + c.iz*s + c.ix*off}; }
function cavePt(c, s, lat){                                            // 道の中心線から横にずらした点
  const p = cavePath(c,s), q = cavePath(c,s+.3), p0 = cavePath(c,s-.3); let tx = q.x-p0.x, tz = q.z-p0.z; const l = Math.hypot(tx,tz)||1;
  return {x:p.x - tz/l*lat, z:p.z + tx/l*lat};
}
function caveHalls(c){ return [{s:Math.max(c.L*.4, (c.sm || 0) + 16), half:12, w:7.5}, {s:c.L*.67, half:10, w:6.5}, {s:c.L - 11, half:15, w:9.5}]; }
function caveHW(c, s){                                                 // 道の半幅（広間では広い）
  let w = CAVE_HW; const H = c._halls || (c._halls = caveHalls(c));
  for(let i=0;i<H.length;i++){ const h = H[i], d = i === 2 && s > h.s ? 0 : Math.abs(s - h.s); if(d < h.half) w = Math.max(w, CAVE_HW + (h.w - CAVE_HW)*(1 - smooth(h.half*.45, h.half, d))); }
  return w;
}
const caveCeil = (c, s)=> 4.2 + (caveHW(c, s) - CAVE_HW)*.75;          // 天井の高さ（通路 約4m、大広間 約9m）
function cellCave(cx, cz){
  const key = cx+','+cz; if(_caveCache.has(key)) return _caveCache.get(key);
  let c = null; const R = k => cellRand(cx, cz, 300+k), mt = cellBumps(cx,cz).find(b=>b.m);
  if(mt && R(0) < .95){
    for(let k=0; k<10 && !c; k++){                                     // 山のまわり10方向から、入口にできる裾野を探す
      const a = (R(1) + k*.1)*6.283, ca = Math.cos(a), sa = Math.sin(a);
      let ex = 0, ez = 0, fl = 0, found = false;
      for(let d=mt.r*.95; d>12; d-=2){ ex = mt.x+ca*d; ez = mt.z+sa*d; fl = heightBase(ex,ez); if(fl >= 9){ found = fl < 24; break; } }
      if(!found || Math.hypot(ex-SPAWN.x, ez-SPAWN.z) < 110 || Math.hypot(ex-RUIN.x, ez-RUIN.z) < 90) continue;
      const ang = Math.atan2(mt.z-ez, mt.x-ex) + (R(2)-.5)*.3;
      const o = {ex, ez, fl, ix:Math.cos(ang), iz:Math.sin(ang), A:2 + R(3)*2, lam:34 + R(4)*16, ph:R(5)*6.283, hw:CAVE_HW, id:'c'+key, seed:R(6)*100};
      for(let L=114 + Math.floor(R(7)*6)*4; L>=66 && !c; L-=6){        // 全体が山の中にもぐる長さを選ぶ
        o.L = L; o._halls = null; o.sm = 0; o.sm = caveMouthS(o); o._halls = null;
        let ok = true;
        for(let s=o.sm+8; ok && s<=L+3; s+=3){ const w = caveHW(o, s), need = caveFloorAt(o, s) + caveCeil(o, s) + .8; for(const lat of [-w-.8, 0, w+.8]){ const p = cavePt(o, s, lat); if(heightBase(p.x,p.z) < need || riverLat(p.x,p.z) < RIVER_W*1.3 + 8){ ok = false; break; } } }
        if(!ok) continue;
        o.X = []; o.Z = []; for(let s=-10; s<=L; s+=2){ const p = cavePath(o, s); o.X.push(p.x); o.Z.push(p.z); }
        const m = cavePath(o, L/2); o.bx = m.x; o.bz = m.z; o.BR = L/2 + 28; c = o;
      }
    }
  }
  _caveCache.set(key, c); return c;
}
function cavesNear(x, z){
  if(!RUINS_ON) return [];
  const out = [], ccx = Math.floor(x/CELL), ccz = Math.floor(z/CELL);
  for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){ const c = cellCave(ccx+i, ccz+j); if(c) out.push(c); }
  return out;
}
function caveFrame(c, x, z){                                           // 点 (x,z) から道の中心線までの距離 d と、入口からの道のり s
  const X = c.X, Z = c.Z, n = X.length; let best = 1e9, bs = 0, bx = 0, bz = 0, bt = 0, bi = 0;
  for(let i=0;i<n-1;i++){
    const ax = X[i], az = Z[i], ex = X[i+1]-ax, ez = Z[i+1]-az, tr = ((x-ax)*ex + (z-az)*ez)/(ex*ex+ez*ez), t = tr < 0 ? 0 : tr > 1 ? 1 : tr;
    const px = ax+ex*t, pz = az+ez*t, d2 = (x-px)*(x-px) + (z-pz)*(z-pz);
    if(d2 < best){ best = d2; bs = -10 + (i + t)*2; bx = px; bz = pz; bt = tr; bi = i; }
  }
  return {d:Math.sqrt(best), s:bs, px:bx, pz:bz, beyond: bi === n-2 && bt > 1};                  // beyond: 行き止まりの先
}
// プレイヤーが天井より上（洞窟の真上の山肌）にいるときは、洞窟の壁も床も効かせない
function caveAbove(c, s, feet){ return feet !== undefined && s > (c.sm || 0) + 8 && feet > caveFloorAt(c, s) + caveCeil(c, s) + .3; }
function resolveCaves(p){                                              // 洞窟の壁: 横から岩の殻には入れず、中の道は歩ける
  for(const c of cavesNear(p.x, p.z)){
    if(Math.hypot(p.x-c.bx, p.z-c.bz) > c.BR) continue;
    const f = caveFrame(c, p.x, p.z); if(f.s < -.3 || caveAbove(c, f.s, self._py)) continue;
    if(f.s > c.L - 4){                                                 // 行き止まりの壁: 奥へは抜けられない
      const e = cavePath(c, c.L), b = cavePath(c, c.L - 1), l = Math.hypot(e.x-b.x, e.z-b.z) || 1, tx = (e.x-b.x)/l, tz = (e.z-b.z)/l;
      const along = (p.x-e.x)*tx + (p.z-e.z)*tz, lat = (p.z-e.z)*tx - (p.x-e.x)*tz;
      if(along > -.45 && along < 3 && Math.abs(lat) < caveHW(c, c.L) + .5){ p.x -= tx*(along + .45); p.z -= tz*(along + .45); continue; }
    }
    if(f.beyond) continue;
    const hw = caveHW(c, f.s), inner = hw - .45, outer = hw + 4.8; if(f.d <= inner || f.d >= outer) continue;
    const dx = p.x-f.px, dz = p.z-f.pz, d = f.d || 1e-3, tg = f.d < (inner+outer)/2 ? inner : outer;
    p.x = f.px + dx/d*tg; p.z = f.pz + dz/d*tg;
  }
}
