// patch132: 海の生き物と岩の当たり判定の無駄を省く（v8.3 -> v8.4）。動きは1ビットも変わらない。
//  ・updateSea: 魚1匹ごとに同じ地点の heightAt / seaOK を重ねて呼んでいたのを、1回にする
//      - 進行先 (nx2,nz2) の高さを1回だけ求め、seaOK と「そこへ移動した後の海底の高さ hb」に使い回す（移動できたとき c.x,c.z = nx2,nz2）
//      - 前のフレームで移動を決めたときの seaOK の結果を覚えておき、いまの位置の seaOK（c.free の判定）に使う。ノックバックで動いたときだけ計算し直す
//      - 群れの仲間との間隔のチェックで、毎匹ごとに全部の海の生き物 (最大200) を回していたのを、同じ群れの仲間だけの一覧（フレームごとに作る。並びは seaMobs と同じ）にする
//  ・_rocksNear: 毎回 chunks 全体（約49個）を回していたのを、チャンクの出入りがない間は覚えておいた周辺チャンクの一覧（同じ並び）から取る
// 使い方: node patch132.js index.html   ※patch131適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 80)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '8.3';", "const GAME_VERSION = '8.4';");
// --- seaOK: 高さを受け取れる版 ---
rep(`function seaOK(sp, x, z){
  if(caveWaterHide(x,z)) return false;
  const hb = heightAt(x,z), dep = WATER - hb, sd = seaD(x,z);`,
`function seaOK(sp, x, z){ return seaOKh(sp, x, z, undefined); }
function seaOKh(sp, x, z, hb0){
  if(caveWaterHide(x,z)) return false;
  const hb = hb0 === undefined ? heightAt(x,z) : hb0, dep = WATER - hb, sd = seaD(x,z);`);
// --- 群れの仲間の一覧 ---
rep("let seaSchoolId = 0;", "let seaSchoolId = 0, seaSchools = null;                                                                       // seaSchools: 群れの番号 → 仲間の一覧（updateSeaAll がフレームごとに作る）");
rep("    for(const m of seaMobs){ if(m === c || m.school !== c.school || m.dead) continue; const ax = c.x-m.x,",
    "    for(const m of (seaSchools && seaSchools.get(c.school) || seaMobs)){ if(m === c || m.school !== c.school || m.dead) continue; const ax = c.x-m.x,");
rep("function updateSeaAll(dt, t, active){\n  for(const c of seaMobs){",
    "function updateSeaAll(dt, t, active){\n  seaSchools = new Map(); for(const m of seaMobs) if(m.school){ let a = seaSchools.get(m.school); if(!a) seaSchools.set(m.school, a = []); a.push(m); }\n  for(const c of seaMobs){");
// --- updateSea の位置チェック ---
rep(`  if(!turtle && !c.free && !seaOK(c.sp, c.x, c.z)) c.free = true;
  const nx2 = c.x + Math.sin(c.h)*c.v*dt, nz2 = c.z + Math.cos(c.h)*c.v*dt;
  if(seaOK(c.sp, nx2, nz2) || c.free && WATER - heightAt(nx2, nz2) > .4){ c.x = nx2; c.z = nz2; } else { c.h += 2.3; c.tt = 0; c.v *= .4; }
  const hb = heightAt(c.x, c.z); let wy;`,
`  if(!turtle && !c.free && !(c._okX === c.x && c._okZ === c.z ? c._ok : seaOK(c.sp, c.x, c.z))) c.free = true;
  const nx2 = c.x + Math.sin(c.h)*c.v*dt, nz2 = c.z + Math.cos(c.h)*c.v*dt, hbN = heightAt(nx2, nz2), okN = seaOKh(c.sp, nx2, nz2, hbN);
  let hb;
  if(okN || c.free && WATER - hbN > .4){ c.x = nx2; c.z = nz2; hb = hbN; c._okX = nx2; c._okZ = nz2; c._ok = okN; } else { c.h += 2.3; c.tt = 0; c.v *= .4; hb = heightAt(c.x, c.z); }
  let wy;`);
// --- _rocksNear ---
rep(`function _rocksNear(x, z, out){
  const cx = Math.floor(x/CHUNK), cz = Math.floor(z/CHUNK);
  for(const c of chunks.values()){ if(!c.rocks || Math.abs(c.cx - cx) > 1 || Math.abs(c.cz - cz) > 1) continue; for(const r of c.rocks)`,
`let _rnVer = 0, _rnCache = new Map(), _rnPatched = false;
function _rocksNear(x, z, out){
  if(!_rnPatched){ _rnPatched = true; const s0 = chunks.set, d0 = chunks.delete; chunks.set = function(k, v){ _rnVer++; return s0.call(this, k, v); }; chunks.delete = function(k){ _rnVer++; return d0.call(this, k); }; }
  const cx = Math.floor(x/CHUNK), cz = Math.floor(z/CHUNK), ck = cx*4194304 + cz;
  let list = _rnCache.get(ck);
  if(list === undefined || list.ver !== _rnVer){ list = []; list.ver = _rnVer; for(const c of chunks.values()){ if(!c.rocks || Math.abs(c.cx - cx) > 1 || Math.abs(c.cz - cz) > 1) continue; list.push(c); } if(_rnCache.size > 64) _rnCache.clear(); _rnCache.set(ck, list); }
  for(const c of list){ for(const r of c.rocks)`);
fs.writeFileSync(f, t);
