// patch88: 敵対相手との間に障害物があるときは最短ルートで回り込む / ウミガメの防御力50% / カニは体力25・攻撃が速い (v6.4.3 -> v6.5)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '6.4.3';", "const GAME_VERSION = '6.5';");

// ---- ウミガメ: ダメージを50%カット ----
rep("if(turtle) dmg = Math.round(dmg*.65*10)/10;", "if(turtle) dmg = Math.round(dmg*.5*10)/10;");
// ---- カニ: 体力25、振りかぶりと次の攻撃までを短く ----
rep("kind:'crab', hp:15, maxHp:15,", "kind:'crab', hp:25, maxHp:25,");
rep("if(d < 4.2){ hurtPlayer(CRAB_ATK, c); } c.cd = 1.5; }", "if(d < 4.2){ hurtPlayer(CRAB_ATK, c); } c.cd = 1.1; }");
rep("else if(c.cd <= 0){ c.wind = .5; }", "else if(c.cd <= 0){ c.wind = .35; }");

// ---- 最短ルート: 相手が見通せないときだけ、まわりを小さなマスに分けて道を探す（A*） ----
rep("function mobStep(o, nx, nz, rad, ok){", `const PATH_CELL = .6, PATH_NODES = 1600, PATH_FAR = 34;
let _pathAt = 0, _gcTime = 0;
const _gridCache = new Map();                                            // 木・壁・岩の判定はマスごとに覚えて使い回す（20秒で作り直す）
function _gridWall(gi, gj, pr){ const k = ((gi + 20000)*40000 + gj + 20000)*16 + Math.round(pr*20); let v = _gridCache.get(k); if(v === undefined) _gridCache.set(k, v = _obstAt(gi*PATH_CELL, gj*PATH_CELL, pr)); return v; }
function _lineClear(o, ax, az, bx, bz, pr, ok, stop){                    // 線分がまっすぐ通れるか（終点の手前 stop までを調べる）
  const dx = bx - ax, dz = bz - az, d = Math.hypot(dx, dz), n = Math.floor((d - stop)/.35);
  for(let i=1;i<=n;i++){ const x = ax + dx*i*.35/d, z = az + dz*i*.35/d; if(_obstAt(x, z, pr, o) || !ok(x, z)) return false; }
  return true;
}
function findPath(o, gx, gz, pr, ok){
  const C = PATH_CELL, i0 = Math.round(o.x/C), j0 = Math.round(o.z/C), x0 = i0*C, z0 = j0*C, seen = new Map(), heap = [];
  const hs = []; for(const v of villagesNear((o.x + gx)/2, (o.z + gz)/2)) for(const h of v.houses) if(Math.hypot(h.x - o.x, h.z - o.z) < 60 && !_inHouse(o.x, o.z, h) && !_inHouse(player.pos.x, player.pos.z, h)) hs.push({h, x:h.x, z:h.z});
  const indoor = (x, z)=>{ for(const q of hs){ if(x - q.x > 12 || q.x - x > 12 || z - q.z > 12 || q.z - z > 12) continue; if(_inHouse(x, z, q.h)) return true; } return false; };
  const push = n => { let i = heap.push(n) - 1; while(i > 0){ const p = (i - 1) >> 1; if(heap[p].f <= n.f) break; heap[i] = heap[p]; i = p; } heap[i] = n; };
  const pop = () => { const top = heap[0], n = heap.pop(); if(heap.length){ let i = 0; for(;;){ let c = i*2 + 1; if(c >= heap.length) break; if(c + 1 < heap.length && heap[c+1].f < heap[c].f) c++; if(heap[c].f >= n.f) break; heap[i] = heap[c]; i = c; } heap[i] = n; } return top; };
  const node = (i, j) => { const k = (i + 128)*256 + j + 128; let n = seen.get(k); if(!n){ const x = x0 + i*C, z = z0 + j*C; seen.set(k, n = {i, j, x, z, g:1e9, f:0, h:0, up:null, done:false, wall:(i || j) ? _gridWall(i0 + i, j0 + j, pr) || indoor(x, z) || !ok(x, z) : false}); } return n; };
  const s = node(0, 0); s.g = 0; s.h = s.f = Math.hypot(gx - x0, gz - z0); push(s); let best = s, used = 0;
  while(heap.length && used < PATH_NODES){
    const a = pop(); if(a.done) continue; a.done = true; used++;
    if(a.h < best.h) best = a;
    if(a.h < 1.1) break;
    for(let di=-1;di<=1;di++) for(let dj=-1;dj<=1;dj++){
      if(!di && !dj) continue;
      const i = a.i + di, j = a.j + dj; if(i < -90 || i > 90 || j < -90 || j > 90) continue;
      const b = node(i, j); if(b.wall || b.done) continue;
      if(di && dj && (node(a.i + di, a.j).wall || node(a.i, a.j + dj).wall)) continue;
      const g = a.g + (di && dj ? 1.414 : 1)*C;
      if(g < b.g){ b.g = g; b.up = a; b.h = Math.hypot(gx - b.x, gz - b.z); b.f = g + b.h; push(b); }
    }
  }
  findPath.reached = best.h < 1.6;
  if(best === s) return null;
  const raw = []; for(let n=best; n && n !== s; n=n.up) raw.unshift(n);
  const path = []; let ax = o.x, az = o.z;                                  // まっすぐ行ける所は、角だけを残す
  for(let k=0;k<raw.length-1;k++) if(!_lineClear(o, ax, az, raw[k+1].x, raw[k+1].z, pr, ok, 0)){ path.push({x:raw[k].x, z:raw[k].z}); ax = raw[k].x; az = raw[k].z; }
  path.push({x:best.x, z:best.z});
  return path;
}
function pathAim(o, goal, rad, ok){                                       // 回り込む必要があるときの向き（まっすぐ行けるなら null）
  const gx = goal.x, gz = goal.z, gd = Math.hypot(gx - o.x, gz - o.z), pr = Math.min(rad, .5), now = performance.now();
  if(gd < .7 || gd > PATH_FAR){ o._pt = null; return null; }
  let P = o._pt || (o._pt = {check:0, made:0, path:null, i:0, gx, gz, blocked:false});
  if(now >= P.check){ P.check = now + 250 + Math.random()*100; P.blocked = !_lineClear(o, o.x, o.z, gx, gz, pr, ok, .7); }
  if(now - _gcTime > 20000 || _gridCache.size > 40000){ _gridCache.clear(); _gcTime = now; }
  if(!P.blocked){ P.path = null; return null; }
  if((!P.path || now - P.made > 900 || Math.hypot(gx - P.gx, gz - P.gz) > 1.8) && now - _pathAt > 12){      // 道を引くのは1コマに1体まで
    _pathAt = now; P.path = findPath(o, gx, gz, pr, ok); P.made = findPath.reached ? now : now + 1500; P.i = 0;                  // 道がつながらないときは、引き直しを間引く
    P.gx = gx; P.gz = gz; }
  if(!P.path) return null;
  while(P.i < P.path.length - 1 && Math.hypot(P.path[P.i].x - o.x, P.path[P.i].z - o.z) < .45) P.i++;
  const w = P.path[P.i]; if(Math.hypot(w.x - o.x, w.z - o.z) < .3){ P.path = null; return null; }
  return Math.atan2(w.x - o.x, w.z - o.z);
}
function _walled(o, p){                                                   // 相手との間に壁や岩があるか（すぐそばでも攻撃が届かない）
  const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz); if(d > 7) return false;
  for(let s=.25; s<d-.25; s+=.2){ const x = o.x + dx*s/d, z = o.z + dz*s/d, q = {x, z}; resolveRuin(q); if(Math.abs(q.x - x) + Math.abs(q.z - z) > .2) return true; }
  return false;
}
function mobStep(o, nx, nz, rad, ok, goal){`);
rep("const a0 = Math.atan2(dx, dz), a = detourDir(o, a0, rad, ok, st); if(a === null) return false;\n  if(a !== a0) o._avA = a;",
  "const a0 = Math.atan2(dx, dz); let a = goal ? pathAim(o, goal, rad, ok) : null;\n  if(a !== null && !ok(o.x + Math.sin(a)*st, o.z + Math.cos(a)*st)) a = null;\n  if(a === null){ a = detourDir(o, a0, rad, ok, st); if(a === null) return false; }\n  if(a !== a0) o._avA = a;");

// ---- それぞれの生物の「敵対相手」を渡す。壁ごしには攻撃せず、回り込む ----
// 骸骨
rep("wadeOK(s.x, s.z, a, b, s.aggro)); if(s._avA !== null) face = s._avA;\n  }\n  const q", "wadeOK(s.x, s.z, a, b, s.aggro), s.aggro ? player.pos : null); if(s._avA !== null) face = s._avA;\n  }\n  const q");
rep("if(dp > 1.9) speed = 2.5;", "if(dp > 1.9 || _walled(s, player.pos)) speed = 2.5;");
// イノシシ
rep("wadeOK(b.x, b.z, a, b, b.state === 'charge' || b.state === 'gore'))){", "wadeOK(b.x, b.z, a, b, b.state === 'charge' || b.state === 'gore'), b.state === 'charge' ? player.pos : null)){");
rep("if(dp < 2.1){ b.state = 'gore'; b.t = 0; b.atkHit = false; }\n      else if(dp > 28 || b.t > 5)", "if(dp < 2.1 && !_walled(b, player.pos)){ b.state = 'gore'; b.t = 0; b.atkHit = false; }\n      else if(dp > 28 || b.t > (b._pt && b._pt.path ? 12 : 5))");
// 花の魔物・ゴブリン
{ const a = "wadeOK(s.x, s.z, a, b, s.aggro))) s.tt = 0;", p = h.split(a); if(p.length !== 3) throw new Error('flower/goblin anchor');
  h = p[0] + "wadeOK(s.x, s.z, a, b, s.aggro), s.aggro ? player.pos : null)) s.tt = 0;" + p[1] + "wadeOK(s.x, s.z, a, b, s.aggro), s.aggro && wx !== null ? (dp < 6 && speed > 3 ? player.pos : {x:wx, z:wz}) : null)) s.tt = 0;" + p[2]; }
rep("if(dp > 2.2) speed = 4.2; else if(s.atkCd <= 0){ s.atkT = 0; s.atkHit = false; }       // 走って追いかける", "if(dp > 2.2 || _walled(s, player.pos)) speed = 4.2; else if(s.atkCd <= 0){ s.atkT = 0; s.atkHit = false; }       // 走って追いかける");
rep("if(dp < 2.2 && s.atkCd <= 0 && t - gobAtkLast > .5){", "if(dp < 2.2 && s.atkCd <= 0 && t - gobAtkLast > .5 && !_walled(s, player.pos)){");
rep("else if(dp > 1.7){ face = Math.atan2(wx - s.x, wz - s.z); speed = 4.2; } else face = toP;", "else if(dp > 1.7 || _walled(s, player.pos)){ if(wx === null || dp < 4){ wx = player.pos.x; wz = player.pos.z; } face = Math.atan2(wx - s.x, wz - s.z); speed = 4.2; } else face = toP;");
// クモ
rep("wadeOK(s.x, s.z, a, b, !!s.target)); if(s._avA !== null) face = s._avA; }", "wadeOK(s.x, s.z, a, b, !!s.target), s.target ? (s.target === player ? player.pos : s.target) : null); if(s._avA !== null) face = s._avA; }");
rep("face = toT; if(dp > 1.7) speed = 5.2;", "face = toT; if(dp > 1.7 || _walled(s, s.target === player ? player.pos : s.target)) speed = 5.2;");
// クマ
rep("wadeOK(b.x, b.z, a, b, b.state !== 'wander'))){", "wadeOK(b.x, b.z, a, b, b.state !== 'wander'), b.state === 'chase' && p ? p : null)){");
rep("speed = d > 2.0*b.baseScale ? 5.8 : 0;", "speed = d > 2.0*b.baseScale || _walled(b, p) ? 5.8 : 0;");
rep("if(d <= 2.0*b.baseScale + .2 && b.atkCd <= 0){", "if(d <= 2.0*b.baseScale + .2 && b.atkCd <= 0 && !_walled(b, p)){");
// 赤鬼
rep("if(!mobStep(o, nx, nz, .7*bs, ok)) o.wwait = 0;", "if(!mobStep(o, nx, nz, .7*bs, ok, o.state === 'chase' ? {x:tx, z:tz} : null)) o.wwait = 0;");
rep("*(Math.abs(da) < 1.2 ? 1 : .3)*", "*(Math.abs(da) < 1.2 || o._avA != null ? 1 : .3)*");
// カニ
rep("seaD(a, b) > -SAND_W - 16)) spd = 0; }", "seaD(a, b) > -SAND_W - 16, player.pos)) spd = 0; else if(c._avA !== null) c.yaw = c._avA; }");
rep("else if(d > 3.1) spd = 4.6;", "else if(d > 3.1 || _walled(c, player.pos)) spd = 4.6;");
// 魔女（近づくときだけ）
rep("if(!mobStep(o, nx, nz, .35, ok)){", "if(!mobStep(o, nx, nz, .35, ok, see && (mx*(player.pos.x - o.x) + mz*(player.pos.z - o.z)) > .7*l*Math.hypot(player.pos.x - o.x, player.pos.z - o.z) ? player.pos : null)){");
// スライム（次に跳ぶ向き）
rep("{ const da = detourDir(s, ang, .45, (a, b)=> heightAt(a, b) > WATER - 1.1, dist); if(da !== null) ang = da; }",
  "{ const ok = (a, b)=> heightAt(a, b) > WATER - 1.1, pa = s.aggro ? pathAim(s, player.pos, .45, ok) : null, da = pa !== null ? pa : detourDir(s, ang, .45, ok, dist); if(da !== null) ang = da; }");
// 戸口の判定を分けて、経路探索からも使う
rep("if(o) for(const v of villagesNear(x, z)) for(const h of v.houses){ if(Math.abs(x - h.x) > 12 || Math.abs(z - h.z) > 12) continue; if(_inHouse(x, z, h) && !_inHouse(o.x, o.z, h) && !_inHouse(player.pos.x, player.pos.z, h)) return true; }", "if(o && _houseBlock(x, z, o)) return true;");
rep("function _obstAt(x, z, rad, o){", "function _houseBlock(x, z, o){\n  for(const v of villagesNear(x, z)) for(const h of v.houses){ if(Math.abs(x - h.x) > 12 || Math.abs(z - h.z) > 12) continue; if(_inHouse(x, z, h) && !_inHouse(o.x, o.z, h) && !_inHouse(player.pos.x, player.pos.z, h)) return true; }\n  return false;\n}\nfunction _obstAt(x, z, rad, o){");
fs.writeFileSync(f, h);
