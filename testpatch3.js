// テストワールドだけ: 範囲攻撃（ヤマブキの大地の怒り、鬼の叩きつけと薙ぎ払い、マタンゴの胞子）がプレイヤー以外にも当たる。巫女はヤマブキもモンスターとみなし、仲間の巫女はプレイヤーを攻撃した相手も敵とみなす
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL testpatch3 anchor count ' + c + ' ' + a.slice(0,90)); t = t.split(a).join(b); }
rep("function makeBoar(x, z){", `// ---------- 生物の範囲攻撃の巻き込み ----------
// 生き物1体に当てる。プレイヤーの手柄にはせず（スコアなし）、当てられた側がプレイヤーを敵と思わないようにする
function areaDamage(c, dmg, from){
  const keep = {provoked:c.provoked, foe:c.foe, retal:c.retal, rv:c.rv, rvProv:c.rvProv, seen:c.seen, angry:c.angry, state:c.state};
  _npcKill++; try{ damageCreature(c, dmg); } finally { _npcKill--; }
  if(c.dead) return;
  for(const k of ['provoked', 'foe', 'retal', 'rv', 'rvProv']) if(k in c || keep[k] !== undefined) c[k] = keep[k];
  if(c.boss){ c.seen = keep.seen; c.angry = keep.angry; c.state = keep.state; }                       // ヤマブキは、巻き込まれてもプレイヤーを狙い始めない
  if(c.kb){ const dx = c.x - from.x, dz = c.z - from.z, d = Math.hypot(dx, dz) || 1; c.kb.x = dx/d*3; c.kb.z = dz/d*3; }      // 攻撃した側から離れる向きに押される
}
// hit(c) が当たる範囲。src 自身と、岩・蜘蛛の巣は除く
function areaHurt(src, hit, dmg){
  for(const c of targetsList().slice()){
    if(c === src || c.dead || c.gone || c === ride.horse || c.kind === 'rock' || c.kind === 'web' || c.x === undefined) continue;
    if(hit(c)) areaDamage(c, dmg, src);
  }
}
// 村人と巫女（鬼はもともと当てている）
function areaHurtPeople(hit, dmg, by){
  for(const v of villagers.concat(mikos)) if(!v.dead && !v.gone && v.mode !== 'inside' && hit(v.x, v.z, heightAt(v.x, v.z))) _vilHurt(v, dmg, by);
}
// マタンゴの胞子: 雲の中にいるものは、1.3秒ごとに吸いこむ。マタンゴ自身の仲間には効かない
function areaSpore(s, gy, dt){
  const seen = s.seenT || (s.seenT = new Map()), inside = (x, z, y)=> Math.hypot(x - s.x, z - s.z) < SPORE_R + .3 && Math.abs(y - gy) < 2.2;
  const ready = o=>{ if((seen.get(o) || 0) > s.t) return false; seen.set(o, s.t + 1.3); return true; };
  for(const c of targetsList().slice()) if(!c.dead && !c.gone && c.kind !== 'matango' && c.kind !== 'rock' && c.kind !== 'web' && c !== ride.horse && c.x !== undefined && inside(c.x, c.z, c.y) && ready(c)) areaDamage(c, MATANGO_ATK, s);
  for(const v of villagers.concat(mikos)) if(!v.dead && !v.gone && v.mode !== 'inside' && inside(v.x, v.z, heightAt(v.x, v.z)) && ready(v)) _vilHurt(v, MATANGO_ATK, {x:s.x, z:s.z});
}
// ---------- 仲間の巫女は、プレイヤーを攻撃した相手を敵とみなす ----------
// 攻撃の出どころ（生き物そのもの、または弾を撃った場所）から相手を割り出して、しるしを付ける
function _mkAvenge(from){
  if(!from) return;
  let c = from.src || (from.kind ? from : null);
  if(!c){ let bd = 6; for(const k of targetsList()){ if(k.kind !== 'witch' && k.kind !== 'matango') continue; const d = Math.hypot(k.x - from.x, k.z - from.z); if(d < bd){ bd = d; c = k; } } }
  if(!c || !c.kind || c === ride.horse || c.kind === 'rock' || c.kind === 'web') return;
  c.hitPlayer = true;
}
function makeBoar(x, z){`);
// ヤマブキ: 大地の怒り
rep("if(dp <= YB_RAGE_R && player.pos.y - EYE - s.y < 4) hurtPlayer(YB_RAGE, s);", "if(dp <= YB_RAGE_R && player.pos.y - EYE - s.y < 4) hurtPlayer(YB_RAGE, s);\n        areaHurt(s, c=> Math.hypot(c.x - s.x, c.z - s.z) <= YB_RAGE_R && centerOf(c).y - s.y < 5, YB_RAGE);\n        areaHurtPeople((x, z, y)=> Math.hypot(x - s.x, z - s.z) <= YB_RAGE_R && y - s.y < 4, YB_RAGE, s);");
// 鬼: 叩きつけ（円）と薙ぎ払い（扇）
rep("for(const e of list){ if(Math.hypot(e.x - cx, e.z - cz) < R && e.y < o.y + 1.2){", "areaHurt(o, c=> Math.hypot(c.x - cx, c.z - cz) < R && centerOf(c).y - radiusOf(c) < o.y + 1.2, o.atk);\n    for(const e of list){ if(Math.hypot(e.x - cx, e.z - cz) < R && e.y < o.y + 1.2){");
rep("for(const e of list){ const dx = e.x - o.x, dz = e.z - o.z, d = Math.hypot(dx, dz); if(d > R) continue;", "areaHurt(o, c=>{ const d = Math.hypot(c.x - o.x, c.z - o.z); let da = Math.atan2(c.x - o.x, c.z - o.z) - o.h; da = Math.atan2(Math.sin(da), Math.cos(da)); return d <= R && Math.abs(da) <= 1.45 && centerOf(c).y - radiusOf(c) <= o.y + 1.5*bs; }, o.atk);\n    for(const e of list){ const dx = e.x - o.x, dz = e.z - o.z, d = Math.hypot(dx, dz); if(d > R) continue;");
// マタンゴ: 胞子
rep("if(s.foe){ s.fcd -= dt;", "if(u > .6 && left > .5) areaSpore(s, gy, dt);\n    if(false){ s.fcd -= dt;");
// 巫女: ヤマブキもモンスター
rep("const _mkHostile = c=> !!c && !c.dead && (", "const _mkHostile = c=> !!c && !c.dead && ((c.kind === 'deer' && c.boss) || ");
rep("const _mkHostile = c=> !!c && !c.dead && (", "const _mkHostile = c=> !!c && !c.dead && (!!c.hitPlayer || c.kind === 'slime' || c.kind === 'flower' || c.kind === 'matango' || ");
rep("function hurtPlayer(dmg, from, raw){\n  if(ybInvul > 0) return;\n  if(pstat.dead || pstat.inv > 0) return;", "function hurtPlayer(dmg, from, raw){\n  if(!pstat.dead) _mkAvenge(from);\n  if(ybInvul > 0) return;\n  if(pstat.dead || pstat.inv > 0) return;");
rep("from:{x:o.x, z:o.z}});", "from:{x:o.x, z:o.z, src:o}});");
rep("hurtPlayer(MATANGO_ATK);", "hurtPlayer(MATANGO_ATK); _mkAvenge(s.from);");
fs.writeFileSync(f, t); console.log('OK');
