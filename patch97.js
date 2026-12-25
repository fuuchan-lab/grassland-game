// patch97: 被ダメ顔は右目だけ開ける / 召喚した魚が暴れる不具合 / 生物どうしの反撃 / ベッドヒツジを大きく (v6.5.8 -> v6.6)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '6.5.8';", "const GAME_VERSION = '6.6';");

// ---- 1. プレイヤーと魔女の被ダメ顔: 右目（キャラから見て右 = x<0）は開けたまま ----
rep("rig.setHurt = on=>{ rig.hurt = on; for(let k=0;k<hI.length;k++){ const i = hI[k]*3, f = on ? 1e-4 : 0;",
`rig.setHurt = on=>{ rig.hurt = on;
    if(on && rig.wink && !rig.winkKeep){                       // 右目のまわり（まゆは含めない）は変形させない
      let lo = 9, hi = -9; for(const v of rig.eyeV){ lo = Math.min(lo, base[v*3+1]); hi = Math.max(hi, base[v*3+1]); }
      const brow = new Set(); D.mats.forEach((m, mi)=>{ if(!/FaceBrow/.test(m.n)) return; const g = D.groups[mi]; for(let q=g[0]; q<g[0]+g[1]; q++) brow.add(idx[q]); });
      rig.winkKeep = new Set(); for(const v of hI) if(base[v*3] < 0 && !brow.has(v) && base[v*3+1] > lo - .012 && base[v*3+1] < hi + .012) rig.winkKeep.add(v);
    }
    for(let k=0;k<hI.length;k++){ const i = hI[k]*3, f = on && !(rig.wink && rig.winkKeep.has(hI[k])) ? 1e-4 : 0;`);
rep("if(sh) rig.setHurt = on=>{ sh(on); for(const m of hl) m.visible = !on; };",
    "if(sh) rig.setHurt = on=>{ sh(on); for(const m of hl) m.visible = !on || (!!rig.wink && m.position.x < 0); };          // 開けている目のハイライトは残す");
rep("const put = ()=>{ const down = rig.hurt ? 1 : (rig.blink || 0);\n    hairs.forEach((h, i)=>{",
    "const put = ()=>{\n    hairs.forEach((h, i)=>{ const down = rig.hurt ? (rig.wink && h.sg < 0 ? 0 : 1) : (rig.blink || 0);");
rep("_headRatio(playerRig, skinId);", "_headRatio(playerRig, skinId); playerRig.wink = true;");
rep("_headRatio(r, id);", "_headRatio(r, id); r.wink = true;");
rep("recolorIris(rig, '#f01018');", "recolorIris(rig, '#f01018'); rig.wink = true;");

// ---- 2. 召喚した魚が、その場で高速回転してしまう ----
// 海の魚: 本来いられない場所（浅瀬・川・池）に出たら、水がある所なら泳げるようにする
rep("const nx2 = c.x + Math.sin(c.h)*c.v*dt, nz2 = c.z + Math.cos(c.h)*c.v*dt;\n  if(seaOK(c.sp, nx2, nz2)",
    "if(!turtle && !c.free && !seaOK(c.sp, c.x, c.z)) c.free = true;\n  const nx2 = c.x + Math.sin(c.h)*c.v*dt, nz2 = c.z + Math.cos(c.h)*c.v*dt;\n  if(seaOK(c.sp, nx2, nz2)");
// 川の魚: 群れの先頭が本来の場所でなければ自由に泳がせる。岸にかかった魚は先頭の位置から始める
rep("const lead = {x, z, h:rndW(0,6.3), tx:x, tz:z, tt:0, v:.6};", "const lead = {x, z, h:rndW(0,6.3), tx:x, tz:z, tt:0, v:.6, free:!_rfWet(x, z)};");
rep("rfish.push({m, sp, name:rfSpec(sp).name,", "let fx = x + rndW(-1,1), fz = z + rndW(-1,1); if(WATER - heightAt(fx, fz) <= .5){ fx = x; fz = z; }\n    rfish.push({m, sp, name:rfSpec(sp).name,");
rep("chunkKey, lead, sc, x:x + rndW(-1,1), z:z + rndW(-1,1),", "chunkKey, lead, sc, x:fx, z:fz,");

// ---- 3. ほかの生物に攻撃されたら反撃する ----
// 侍に斬られた生物は、相手を覚える（クマはもとからある仕組みを使う）
rep("function _samHit(T, dmg, by){ _npcKill++;", "function _samHit(T, dmg, by){ if(by && T.kind !== 'bear'){ if(!T.rv) T.rvProv = !!T.provoked; T.rv = by; T.rvT = 20; } _npcKill++;");
// プレイヤーが攻撃したら、ねらいはプレイヤーにもどる
rep("function damageCreature(c, dmg, ranged){\n  if(c.kind === 'rock'){ hitRock(c); return; }",
    "function damageCreature(c, dmg, ranged){\n  if(c.kind === 'rock'){ hitRock(c); return; }\n  if(!_npcKill && c.rv){ c.rv = null; c.rvProv = true; }");
// 反撃中は、その生物の動きの間だけ「ねらう相手の場所」を相手にして、当たった分は相手に与える
rep("const _SK = [", `function _revengeWrap(f){
  return function(m, dt, ...rest){
    const E = m && m.rv;
    if(!E || m.dead) return f.call(this, m, dt, ...rest);
    m.rvT -= dt;
    if(E.dead || E.gone || E.mode === 'inside' || m.rvT <= 0 || Math.hypot(E.x - m.x, E.z - m.z) > 30){ m.rv = null; m.provoked = m.rvProv; if(m.kind === 'flower') m.aggro = m.rvProv; return f.call(this, m, dt, ...rest); }
    const p = player.pos, x = p.x, y = p.y, z = p.z, hp0 = hurtPlayer, dead = pstat.dead, inv0 = pstat.inv;
    p.set(E.x, heightAt(E.x, E.z) + EYE, E.z); pstat.dead = false; pstat.inv = 0; m.provoked = true; if(m.kind === 'flower') m.aggro = true;
    hurtPlayer = dmg=>{ if(m.kind === 'oni' || pstat.inv > 0) return; pstat.inv = .9; _vilHurt(E, dmg, m); };      // 鬼はもとから村人にも当たるので重ねない
    try{ return f.call(this, m, dt, ...rest); }
    finally { p.set(x, y, z); hurtPlayer = hp0; pstat.dead = dead; pstat.inv = inv0; }
  };
}
updateSlime = _revengeWrap(updateSlime); updateSkeleton = _revengeWrap(updateSkeleton); updateCrab = _revengeWrap(updateCrab); updateOni = _revengeWrap(updateOni);
updateGoblin = _revengeWrap(updateGoblin); updateSpider = _revengeWrap(updateSpider); updateFlower = _revengeWrap(updateFlower); updateMatango = _revengeWrap(updateMatango);
const _SK = [`);

// ---- 4. ベッドヒツジ: 体力19、大きさ1.5倍 ----
rep("const BS_HP = 10,", "const BS_HP = 19,");
rep("const o = buildBedSheep(), sc = rndS(.95, 1.15);", "const o = buildBedSheep(), sc = rndS(.95, 1.15)*1.5;");
rep("if(d > 2.6){ tx = player.pos.x;", "if(d > 3.2){ tx = player.pos.x;");
rep("mobStep(c, c.x + (tx - c.x)/(Math.hypot(tx - c.x, tz - c.z) || 1)*st, c.z + (tz - c.z)/(Math.hypot(tx - c.x, tz - c.z) || 1)*st, .42, bsOK, goal)",
    "mobStep(c, c.x + (tx - c.x)/(Math.hypot(tx - c.x, tz - c.z) || 1)*st, c.z + (tz - c.z)/(Math.hypot(tx - c.x, tz - c.z) || 1)*st, .62, bsOK, goal)");
rep("let c = null, best = 2.6;\n  for(const m of bedSheep)", "let c = null, best = 3.2;\n  for(const m of bedSheep)");                 // 大きくなった分、少し離れていても話しかけられる
// ---- 5. タコフグ: 少し多く出て、触手を大きく ----
rep("TAKO_REACH = 1.5, TAKO_MAX = 3;", "TAKO_REACH = 1.5, TAKO_MAX = 5;");
rep("takoSpawnT -= dt; if(takoSpawnT <= 0){ takoSpawnT = 3;", "takoSpawnT -= dt; if(takoSpawnT <= 0){ takoSpawnT = 2;");
rep("arms:[tentacleGeo([[0,0,0],[0,0.064,-0.288],[0,0.224,-0.544],[0,0.48,-0.64],[0,0.64,-0.512],[0,0.544,-0.384],[0,0.464,-0.464]], .064, 56, true), ", "arms:[tentacleGeo([[0,0,0],[0,0.096,-0.432],[0,0.336,-0.816],[0,0.72,-0.96],[0,0.96,-0.768],[0,0.816,-0.576],[0,0.696,-0.696]], .1, 64, true), ");
rep("tentacleGeo([[0,0,0],[0,0.032,-0.32],[0,0,-0.672],[0,0.08,-0.96],[0,0.24,-1.024],[0,0.288,-0.88],[0,0.192,-0.848]], .058, 60, true)]};", "tentacleGeo([[0,0,0],[0,0.048,-0.48],[0,0,-1.008],[0,0.12,-1.44],[0,0.36,-1.536],[0,0.432,-1.32],[0,0.288,-1.272]], .092, 68, true)]};");

// はめる口の太さを保てるように、先細りの具合を指定できるようにする
rep("function tentacleGeo(pts, r0, suckN, flip){", "function tentacleGeo(pts, r0, suckN, flip, taper){");
rep("r:r0*(1 - .9*Math.pow(u, .85))};", "r:r0*(1 - .9*Math.pow(u, taper || .85))};");
// ---- 6. タコ足は右手にはめる。リーチは素手より4m長い ----
rep("REACH_BARE + (inv.equipped ? wpn().reach : 0) + (inv.takoOn ? 1.5 : 0);", "REACH_BARE + (inv.takoOn ? 4 : inv.equipped ? wpn().reach : 0);");
{ const a = h.indexOf("function takoWear(t){"), b = h.indexOf("function takoToggle(){"); if(a < 0 || b < a) throw new Error("takoWear");
  h = h.slice(0, a) + `// 手がすっぽり入る口（切り口のふち）を付けたタコ足。origin が口の中心
function _tkMake(pts, r0, suck, taper){
  const g = new THREE.Group(), m = new THREE.Mesh(tentacleGeo(pts, r0, suck, false, taper), takoArmMat); m.frustumCulled = false; g.add(m);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(r0*.97, r0*.17, 8, 20), new THREE.MeshPhongMaterial({color:0xc4705a, shininess:38})), d = new THREE.Vector3(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1], pts[1][2] - pts[0][2]).normalize();
  lip.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d); lip.frustumCulled = false; g.add(lip); return g;
}
function takoWear(t){
  const on = !!inv.takoOn, rig = playerRig;
  if(_tkObj && (!on || rig !== _tkRig)){ _tkObj.parent.remove(_tkObj); _tkObj = null; }
  if(on && !_tkObj && rig && rig.by && rig.by.foreArmR){ const L = limbEnd(rig, "foreArmR");
    if(L){ const w = L.wrist.ctr, ax = w.clone().normalize(), l = w.length(), H = L.hand.ctr.length(), k = -.6*l;   // 口はひじ。前腕から手まで包んで、その先へ伸びる（全体の長さは同じ）
      _tkObj = _tkMake([[0,0,0],[0, l, 0],[0, H, 0],[0, H + .22 + k, 0],[.03, H + .46 + k, .02],[.1, H + .6 + k, .05],[.15, H + .53 + k, .08],[.11, H + .48 + k, .08]], .082, 46, 1.7);
      _tkObj.position.set(0, 0, 0); _tkObj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ax); rig.by.foreArmR.add(_tkObj); _tkRig = rig; } }
  if(on && !_tkFP){ const o = [.34, -.42, -.36]; _tkFP = _tkMake([[.34,-.42,-.36],[.28,-.31,-.5],[.22,-.23,-.66],[.15,-.19,-.84],[.1,-.13,-.96],[.14,-.07,-.94],[.17,-.12,-.89]].map(p=> [p[0]-o[0], p[1]-o[1], p[2]-o[2]]), .075, 40); _tkFP.userData.o = o; camera.add(_tkFP); }
  const s = heldSwing > 0 && heldMax > 0 ? Math.sin((1 - heldSwing/heldMax)*Math.PI) : 0;                          // 攻撃するとびよーんと伸びる
  if(_tkObj) _tkObj.scale.y = 1 + s*1.8;
  if(_tkFP){ _tkFP.visible = on && viewMode === 0 && !bagOpen && !pstat.dead && !inv.bowEq;
    const o = _tkFP.userData.o; _tkFP.position.set(o[0] - s*.14, o[1] + s*.1 + Math.sin(t*2.2)*.006, o[2] - s*.05); _tkFP.scale.set(1, 1, 1 + s*3.2); }
}
` + h.slice(b); }
// タコ足を着けているあいだは右手で打つ（右のこぶしはタコ足が代わり）
rep("swingKind = 0; punchSide ^= 1;", "swingKind = 0; punchSide ^= 1; if(inv.takoOn) punchSide = 0;");
rep("const gx = .24*sd, gy = -.3, gz = -.62;", "const gx = .24*sd, gy = -.3, gz = -.62; f.visible = !(inv.takoOn && i === 0);");
// マタンゴの胞子も、反撃の相手に当たるようにする
rep("makeSpore({x:m.x, y, z:m.z}, {x:player.pos.x, y:player.pos.y - EYE + .9, z:player.pos.z}); mobVoice", "const sk = makeSpore({x:m.x, y, z:m.z}, {x:player.pos.x, y:player.pos.y - EYE + .9, z:player.pos.z}); if(m.rv){ sk.foe = m.rv; sk.fcd = 0; } mobVoice");
rep("{ s.cd = 1.3; hurtPlayer(MATANGO_ATK); }", "{ s.cd = 1.3; hurtPlayer(MATANGO_ATK); }\n    if(s.foe){ s.fcd -= dt; if(u > .6 && left > .5 && s.fcd <= 0 && !s.foe.dead && !s.foe.gone && Math.hypot(s.foe.x - s.x, s.foe.z - s.z) < SPORE_R + .3){ s.fcd = 1.3; _vilHurt(s.foe, MATANGO_ATK, {x:s.x, z:s.z}); } }");
fs.writeFileSync(f, h);
