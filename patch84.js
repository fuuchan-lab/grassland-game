// patch84: 他の生物が倒しても点が入らない / フライングレイに触角と白い紋 / 剣の薙ぎ払いは中腰 / 人魚の歌は男性スキンに+2m / 出現距離30m (v6.2 -> v6.4)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '6.2';", "const GAME_VERSION = '6.4';");

// ---- 出現距離 50m -> 30m ----
rep("const NO_SPAWN = 50;", "const NO_SPAWN = 30;");
rep("r = rndS(55,120), x = player.pos.x", "r = rndS(NO_SPAWN,120), x = player.pos.x");
rep("r = rndS(70,170), x = player.pos.x", "r = rndS(NO_SPAWN,170), x = player.pos.x");

// ---- 他の生物（侍・クモの巣）が倒した分は、点も「+N」も出さない ----
rep("function killCreature(c){", "let _npcKill = 0;\nfunction killCreature(c){");
rep(": c.kind === 'spider' ? SCORE_SPIDER : SCORE_KOI;", ": c.kind === 'spider' ? SCORE_SPIDER : SCORE_KOI;\n  if(_npcKill){ popText(centerOf(c), `${c.name}を倒した`, '#ffe27a'); return; }");
rep("function _samHit(T, dmg, by){ damageCreature(T, dmg); ", "function _samHit(T, dmg, by){ _npcKill++; try{ damageCreature(T, dmg); } finally { _npcKill--; } ");
rep("{ const keep = addScore; addScore = ()=>{}; try{ killCreature(victim); } finally { addScore = keep; } }", "{ _npcKill++; try{ killCreature(victim); } finally { _npcKill--; } }");

// ---- フライングレイ: 触角（先は白）と、背中の白い紋 ----
rep("const tx = new THREE.CanvasTexture(cv); tx.anisotropy = 4;\n  const cb",
  "{ const mx = 256, my = .69*512; cx.fillStyle = '#f4f8ff'; cx.beginPath(); cx.moveTo(mx, my - 58); cx.quadraticCurveTo(mx + 4, my - 8, mx + 24, my); cx.quadraticCurveTo(mx + 4, my + 8, mx, my + 58); cx.quadraticCurveTo(mx - 4, my + 8, mx - 24, my); cx.quadraticCurveTo(mx - 4, my - 8, mx, my - 58); cx.fill(); }   // 白い紋（ワンポイント）\n  const tx = new THREE.CanvasTexture(cv); tx.anisotropy = 4;\n  const cb");
rep("const tail = new THREE.Group(); tail.position.set(0, .0, -.48); body.add(tail);",
  "const tipMat = buildRay.tip || (buildRay.tip = new THREE.MeshLambertMaterial({color:0xffffff, emissive:0xffffff, emissiveIntensity:.45}));\n  for(const sg of [-1, 1]){                                                                             // 触角: 頭の先から前上へ反る。先は白い玉\n    const path = new THREE.CatmullRomCurve3([new THREE.Vector3(sg*.06, .07, .64), new THREE.Vector3(sg*.12, .22, .82), new THREE.Vector3(sg*.22, .29, 1.02)]);\n    E(new THREE.TubeGeometry(path, 10, .014, 6), rayHeadMat, 0, 0, 0, 1, 1, 1);\n    E(sph, tipMat, sg*.22, .29, 1.02, .032, .032, .032);\n  }\n  const tail = new THREE.Group(); tail.position.set(0, .0, -.48); body.add(tail);");

// ---- 剣の薙ぎ払い（必殺技）は中腰 ----
rep("function sweepAmt(p){", "// 中腰の深さ 0..1（剣の薙ぎ払いの間だけ。刀・騎乗中は腰を落とさない）\nfunction sweepCrouch(){ const p = swingPhase(); if(p < 0 || p > 1 || swingKind !== 1 || !inv.equipped || inv.kind === 'katana' || ride.horse) return 0; return Math.min(1, p/.2, (1 - p)/.25); }\nfunction sweepAmt(p){");
rep("torsoYaw = q*.95; hipsY = q*.35; lean += .08; lunge = Math.abs(q)*.7; uaL = -.5 - q*.3; faL = -.6;",
  "torsoYaw = q*.95; hipsY = q*.35; lean += .08; lunge = Math.abs(q)*.7; uaL = -.5 - q*.3; faL = -.6;\n      const cr = sweepCrouch(); lunge *= 1 - .6*cr; thR -= .75*cr; thL -= .45*cr; shR += 1.25*cr; shL += 1.15*cr; lean += .2*cr; bob -= .2*cr;      // 両ひざを曲げて腰を落とす");
rep("lerp(R.thighR,'x',thR); lerp(R.thighL,'x',thL); lerp(R.shinR,'x',shR); lerp(R.shinL,'x',shL);",
  "{ const lg = sweepCrouch() > 0 ? lf : lerp; lg(R.thighR,'x',thR); lg(R.thighL,'x',thL); lg(R.shinR,'x',shR); lg(R.shinL,'x',shL); }");
rep("else if(viewMode === 0){ camera.position.copy(player.pos); camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ'); }",
  "else if(viewMode === 0){ camera.position.copy(player.pos); camera.position.y -= .35*sweepCrouch(); camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ'); }");

// ---- 人魚の歌: 男性スキンは届く距離が2m長い ----
rep("let near = null, nd = 28;", "let near = null, nd = skinId === 'female' ? 28 : 30;                                  // 男性スキンは2m遠くから魅了される");
fs.writeFileSync(f, h);
