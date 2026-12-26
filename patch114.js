// v6.8.2 修正: 大きな岩を生き物がすり抜ける／浜辺のイノシシを控えめに／イルカに乗ったまま人魚の歌に引き寄せられる
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }

// ---- 大きな岩: どの生き物も、体の太さのぶんだけ外へ押し出す（岩より高く飛んでいるものは除く） ----
rep("function trySleep(){", `function rockBlockAll(){
  const push = (list, rad)=>{ for(const m of list){
    if(!m || m.dead || m.gone || m === ride.horse) continue;
    const o = m.g || m.m || m.mesh; if(!o || !o.position) continue;
    for(const r of _rocksNear(m.x, m.z, [])){
      if(!r.big && r.sc < 1.2) continue;
      if(o.position.y > r.y + r.sc*(r.big ? .1 + .7*_mmTop() : .6)) continue;
      const R = (r.big ? _bigRockR(r, m.x, m.z) : r.sc*.85) + rad, dx = m.x - r.x, dz = m.z - r.z, d = Math.hypot(dx, dz);
      if(d >= R) continue;
      const nx = d > 1e-4 ? r.x + dx/d*R : r.x + R, nz = d > 1e-4 ? r.z + dz/d*R : r.z;
      o.position.x += nx - m.x; o.position.z += nz - m.z; m.x = nx; m.z = nz;
      if(m.tt > .6) m.tt = .6;                                              // 行き先を早めに選び直す
    }
  } };
  push(boars, .7); push(bears, .9); push(skeletons, .45); push(goblins, .45); push(rabbits, .25); push(flowers, .5); push(matangos, .45); push(slimes, .5);
  push(horses, .8); push(crabs, .7); push(crayfish, .25); push(onis, .8); push(witches, .45); push(villagers, .4); push(bedSheep, .8); push(takos, .9); push(dolphins, .8);
  push(seaMobs, .35); push(koi, .25); push(rfish, .15); push(mmState().list.filter(m=> !m.rock && m.state !== 'torock'), .5);
}
function trySleep(){`);
rep("vmFront(); renderer.render(scene, camera);", "rockBlockAll(); vmFront(); renderer.render(scene, camera);");

// ---- 浜辺のイノシシを控えめに: 浜には湧かせない。浜に来たものは、60m以内に1頭まで残す ----
rep("if(forestAt(x,z) < .4 || y < WATER+.7", "if(seaD(x,z) > -SAND_W - 8 || forestAt(x,z) < .4 || y < WATER+.7");
rep("if(active) for(const arr of [rabbits, flowers])", `if(active){ let keep = 0; for(const b of boars){
    if(b.dead || b.gone || seaD(b.x, b.z) <= -SAND_W + 4 || QUESTS.some(q=> q.raiders.some(r=> r.c === b))) continue;
    const d = Math.hypot(b.x-player.pos.x, b.z-player.pos.z);
    if(d < 60 && keep < 1){ keep++; continue; }
    if(d > 35){ scene.remove(b.g); b.gone = true; } } }
  if(active) for(const arr of [rabbits, flowers])`);
rep("const n = q.nest, boar = Math.random() < .5;", "const n = q.nest, boar = Math.random() < .25;");          // クエストで卵を襲うのも、カニを多めに

// ---- 人魚の歌: イルカは降ろさず、乗ったまま引き寄せる ----
rep("Q.on = true; Q.m = near; if(ride.horse){", "Q.on = true; Q.m = near; if(ride.horse && !ride.horse.dolphin){");
rep("if(P.y - EYE < WATER - .1) player.vy", "if(!(ride.horse && ride.horse.dolphin) && P.y - EYE < WATER - .1) player.vy");
rep("player.vy += (up*5.5 - player.vy)", "player.vy += ((mmLured() ? 0 : up)*5.5 - player.vy)");
rep("if(keys.Space && sprint && go){ dolJump = true;", "if(!mmLured() && keys.Space && sprint && go){ dolJump = true;");
fs.writeFileSync(f, h);
