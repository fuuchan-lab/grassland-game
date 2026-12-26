// patch125: 地形の高さ計算を軽くする（v7.6 -> v7.7）。世界（地形・植生・地物）は、これまでと1ビットも変わらない。
//  - 区画の「まわり3x3」を引く関数（pondsNear など）が、呼ぶたびに 文字列キーの Map を9回引いて配列を作り直していたのを、
//    区画ごとに1回だけ作って使い回す（数値キー）。heightAt / relief / forestAt が毎回これを何度も呼んでいた。
//  - relief は、近くに山や丘がない場所では、ゆがみ・尾根の fbm を計算しない（山や丘の影響は d<1 のときだけ）。
//  - heightBase は、平地（relief=0）では高所の細かな起伏（fbm 3段）を計算しない（0 を掛けるだけだった）。
//  - buildTerrain: 頂点ごとに2回呼んでいた seaD を1回にし、水辺でない所では砂利・砂の判定（川・池・海の計算）を省く。
//    三角形ごとに作っていた配列（[[a,c,b],[b,c,d]] と map / Math.max(...)）をやめる。
// 使い方: node patch125.js index.html   ※patch124 適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 80)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '7.6';", "const GAME_VERSION = '7.7';");

// ---- 区画キャッシュを数値キーに ----
rep("const key = cx+','+cz; let c = _bumpCache.get(key); if(c) return c; c = [];", "const nk = cx*4194304 + cz; let c = _bumpCache.get(nk); if(c) return c; c = [];");
rep("  _bumpCache.set(key, c); return c;\n}", `  _bumpCache.set(nk, c); return c;
}
// 区画(cx,cz)のまわり 3x3 のものを、決まった順に並べたリスト。区画ごとに1回だけ作って使い回す（直前の区画は Map も引かない）
const _NONE = [];
function _nbMemo(build){
  let m = new Map(), lx = NaN, lz = NaN, ll = null;
  const get = (cx, cz)=>{ if(cx === lx && cz === lz) return ll; const k = cx*4194304 + cz; let l = m.get(k); if(l === undefined){ l = build(cx, cz); m.set(k, l); } lx = cx; lz = cz; return ll = l; };
  get.reset = ()=>{ m = new Map(); lx = lz = NaN; ll = null; };
  return get;
}
const bumpsNear = _nbMemo((cx, cz)=>{ const o = []; for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) for(const b of cellBumps(cx+i, cz+j)) o.push(b); return o; });`);

// ---- relief: ゆがみ(warp)・尾根(ridge)は、山や丘に近いときだけ計算 ----
rep("const warp = (fbm(x*.02+31, z*.02+17, 3) - .5)*.45;", "let warp = NaN;");
rep("const ridge = 1 - Math.abs(2*fbm(x*.03+7, z*.03+3, 2) - 1);", "let ridge = NaN;");
rep("for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) for(const b of cellBumps(ccx+i, ccz+j)){\n    const d = Math.hypot(x-b.x, z-b.z)/b.r*(1+warp); if(d >= 1) continue;",
    "for(const b of bumpsNear(ccx, ccz)){\n    const dd = Math.hypot(x-b.x, z-b.z)/b.r; if(dd*.77 >= 1) continue;                  // warp は -.225 以上なので、これより遠い山・丘は必ず d>=1\n    if(warp !== warp) warp = (fbm(x*.02+31, z*.02+17, 3) - .5)*.45;\n    const d = dd*(1+warp); if(d >= 1) continue;");
rep("(.88+.24*ridge)", "(.88+.24*(ridge !== ridge ? (ridge = 1 - Math.abs(2*fbm(x*.03+7, z*.03+3, 2) - 1)) : ridge))");
rep("for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) for(const b of cellBumps(ccx+i, ccz+j)){\n    if(!b.m ||", "for(const b of bumpsNear(ccx, ccz)){\n    if(!b.m ||");

// ---- 池 ----
rep("const key = cx+','+cz; if(_pondCache.has(key)) return _pondCache.get(key);", "const nk = cx*4194304 + cz, _hit = _pondCache.get(nk); if(_hit !== undefined) return _hit;");
rep("  _pondCache.set(key, pond); return pond;", "  _pondCache.set(nk, pond); return pond;");
rep("function pondsNear(x, z){\n  const out = [], ccx = Math.floor(x/CELL), ccz = Math.floor(z/CELL);\n  for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){ const p = cellPond(ccx+i, ccz+j); if(p) out.push(p); }\n  for(const p of extraPonds) out.push(p);\n  return out;\n}",
`const _pondNb = _nbMemo((cx, cz)=>{ const out = []; for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){ const p = cellPond(cx+i, cz+j); if(p) out.push(p); } for(const p of extraPonds) out.push(p); return out; });
let _pondNbN = -1;
function pondsNear(x, z){
  if(_pondNbN !== extraPonds.length){ _pondNbN = extraPonds.length; _pondNb.reset(); }              // 池が増えたら作り直す（起動時だけ）
  return _pondNb(Math.floor(x/CELL), Math.floor(z/CELL));
}`);

// ---- 森 ----
rep("const key = cx+','+cz; if(_forestCache.has(key)) return _forestCache.get(key);", "const nk = cx*4194304 + cz, _hit = _forestCache.get(nk); if(_hit !== undefined) return _hit;");
rep("  _forestCache.set(key, f); return f;\n}", "  _forestCache.set(nk, f); return f;\n}\nconst forestsNear = _nbMemo((cx, cz)=>{ const o = []; for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){ const f = cellForest(cx+i, cz+j); if(f) o.push(f); } return o; });");
rep("for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){ const f = cellForest(ccx+i, ccz+j); if(!f) continue;", "for(const f of forestsNear(ccx, ccz)){");

// ---- 遺跡（スタート付近の遺跡も同じリストに入る） ----
rep("const key = cx+','+cz; if(_ruinCache.has(key)) return _ruinCache.get(key);", "const nk = cx*4194304 + cz, _hit = _ruinCache.get(nk); if(_hit !== undefined) return _hit; const key = cx+','+cz;");
rep("  _ruinCache.set(key, u); return u;", "  _ruinCache.set(nk, u); return u;");
rep("function ruinsNear(x, z){\n  if(!RUINS_ON) return [];\n  const out = START_RUIN ? [RUIN, START_RUIN] : [RUIN], ccx = Math.floor(x/CELL), ccz = Math.floor(z/CELL);\n  for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){ const u = cellRuin(ccx+i, ccz+j); if(u) out.push(u); }\n  return out;\n}",
`const _ruinNb = _nbMemo((cx, cz)=>{ const out = START_RUIN ? [RUIN, START_RUIN] : [RUIN]; for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){ const u = cellRuin(cx+i, cz+j); if(u) out.push(u); } return out; });
let _ruinNbR = null, _ruinNbS = null;
function ruinsNear(x, z){
  if(!RUINS_ON) return _NONE;
  if(_ruinNbR !== RUIN || _ruinNbS !== START_RUIN){ _ruinNbR = RUIN; _ruinNbS = START_RUIN; _ruinNb.reset(); }      // スタート付近の遺跡が決まったら作り直す
  return _ruinNb(Math.floor(x/CELL), Math.floor(z/CELL));
}`);

// ---- 集落 ----
rep("const key = cx+','+cz; if(_vilCache.has(key)) return _vilCache.get(key);", "const nk = cx*4194304 + cz, _hit = _vilCache.get(nk); if(_hit !== undefined) return _hit; const key = cx+','+cz;");
rep("  _vilCache.set(key, vil); return vil;", "  _vilCache.set(nk, vil); return vil;");
rep("function villagesNear(x, z){\n  if(!RUINS_ON) return [];\n  const out = [], ccx = Math.floor(x/CELL), ccz = Math.floor(z/CELL);\n  for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){ const v = cellVillage(ccx+i, ccz+j); if(v) out.push(v); }\n  return out;\n}",
`const _vilNb = _nbMemo((cx, cz)=>{ const out = []; for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){ const v = cellVillage(cx+i, cz+j); if(v) out.push(v); } return out; });
function villagesNear(x, z){
  if(!RUINS_ON) return _NONE;
  return _vilNb(Math.floor(x/CELL), Math.floor(z/CELL));
}`);

// ---- 洞窟 ----
rep("const key = cx+','+cz; if(_caveCache.has(key)) return _caveCache.get(key);", "const nk = cx*4194304 + cz, _hit = _caveCache.get(nk); if(_hit !== undefined) return _hit; const key = cx+','+cz;");
rep("  _caveCache.set(key, c); return c;", "  _caveCache.set(nk, c); return c;");
rep("function cavesNear(x, z){\n  if(!RUINS_ON) return [];\n  const out = [], ccx = Math.floor(x/CELL), ccz = Math.floor(z/CELL);\n  for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){ const c = cellCave(ccx+i, ccz+j); if(c) out.push(c); }\n  return out;\n}",
`const _caveNb = _nbMemo((cx, cz)=>{ const out = []; for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){ const c = cellCave(cx+i, cz+j); if(c) out.push(c); } return out; });
function cavesNear(x, z){
  if(!RUINS_ON) return _NONE;
  return _caveNb(Math.floor(x/CELL), Math.floor(z/CELL));
}`);

// ---- heightAt / heightBase ----
rep("if(RUINS_ON && !self._ctd && !cavesNear(x, z).some(", "if(RUINS_ON && !self._ctd && cavesNear(x, z).length && !cavesNear(x, z).some(");
rep("const rough = (fbm(x*.05, z*.05, 3) - .4) * Math.min(3, rel*.15);", "const rm = Math.min(3, rel*.15), rough = rm === 0 ? 0 : (fbm(x*.05, z*.05, 3) - .4) * rm;");

// ---- buildTerrain ----
rep("const gv = smooth(WATER+.9, WATER-.15, y) * Math.max(1 - smooth(RIVER_W*.55, RIVER_W*1.0, riverLat(x,z)), smooth(-30, 12, seaD(x,z)), pondsNear(x,z).some(p=> pondD(p, x, z) < p.r*1.15) ? 1 : 0);",
    "const yw = y - WATER, sd = yw < 16 ? seaD(x,z) : 0;                  // 水面より16m以上高い所は、海・川・池の判定がいらない（砂利も砂も0）\n    const gv = y < WATER+.9 ? smooth(WATER+.9, WATER-.15, y) * Math.max(1 - smooth(RIVER_W*.55, RIVER_W*1.0, riverLat(x,z)), smooth(-30, 12, sd), pondsNear(x,z).some(p=> pondD(p, x, z) < p.r*1.15) ? 1 : 0) : 0;");
rep("sandA[v] = smooth(-SAND_W-8, -SAND_W+4, seaD(x,z)) * (1 - smooth(8, 16, y - WATER));", "sandA[v] = yw < 16 ? smooth(-SAND_W-8, -SAND_W+4, sd) * (1 - smooth(8, 16, yw)) : 0;");
rep("for(const t of [[a,c,b],[b,c,d]]){ const ys = t.map(v=> pos[v*3+1]); if(Math.max(...ys) - Math.min(...ys) > 2.5 && caveTerrainHole((pos[t[0]*3]+pos[t[1]*3]+pos[t[2]*3])/3, (pos[t[0]*3+2]+pos[t[1]*3+2]+pos[t[2]*3+2])/3)) continue; idx.push(t[0], t[1], t[2]); }",
    "for(let q=0;q<2;q++){ const t0 = q ? b : a, t1 = c, t2 = q ? d : b, y0 = pos[t0*3+1], y1 = pos[t1*3+1], y2 = pos[t2*3+1]; if(Math.max(y0, y1, y2) - Math.min(y0, y1, y2) > 2.5 && caveTerrainHole((pos[t0*3]+pos[t1*3]+pos[t2*3])/3, (pos[t0*3+2]+pos[t1*3+2]+pos[t2*3+2])/3)) continue; idx.push(t0, t1, t2); }");
fs.writeFileSync(f, t);
