// patch160: 剣を持つ指が、重ねた握り手を突き抜けていたのを直す（v2.2.1 -> v2.2.2）。しくみは grip_life.js
// 使い方: node patch160.js index.html   ※patch159適用済みに対して実行
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '2.2.1';", "const GAME_VERSION = '2.2.2';");
rep("    ['2.2.1',", "    ['2.2.2','2026-12-30','ふだんは腕を下ろして剣先を下げ（歩くときは少し上向き）、切るときは左手を添えて振りかぶり、切り下ろすように。走るときは左手を握る。指が突き抜けていたのも直した','Carry the sword tip-down (slightly raised while moving); raise it with both hands and cut downward, then let go with the left hand. The left hand is closed while running. Fixed fingers poking through the grip'],\n    ['2.2.1',");
// 重ねていた握り手（輪と箱）をやめる
{ const a = t.indexOf("  { const sk = new THREE.MeshLambertMaterial({color:0xf2cdb0, emissive:0xf2cdb0, emissiveIntensity:.12}), nail"), b = t.indexOf("  by.foreArmR.add(hold); by.sword = hold;", a);
  if(a < 0 || b < 0 || b - a > 2500) throw new Error('old grip'); t = t.slice(0, a) + "  hold.position.x = -.065;\n" + t.slice(b); }
rep("function bladePose(rig, p, move, riding){", fs.readFileSync(path.join(__dirname, 'grip_life.js'), 'utf8') + "function bladePose(rig, p, move, riding){");
rep("  bladeWrists(rig); rideFeet(rig); if(!sw.userData.home)", "  bladeWrists(rig); gripBuild(rig); rideFeet(rig); if(!sw.userData.home)");
// 腕: 手首の位置は手の向きで決まり、手の向きは前腕の向きで決まるので、何度か合わせ直す
{ const a = t.indexOf("  const arm = (s, palm, pole)=>{"), b = t.indexOf("  const oR = arm('R'", a); if(a < 0 || b < 0 || b - a > 1200) throw new Error('arm');
  t = t.slice(0, a) + `  const arm = (s, palm, pole)=>{
    const S = R['upperArm' + s].position.clone().applyQuaternion(Q).add(O), G = rig.grip[s], hq = new THREE.Quaternion().setFromUnitVectors(G.t, _BLADE0), hw = qs.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -2.25)).multiply(hq);
    let o; for(let i=0;i<4;i++){ o = _blArm(R, s, S, palm.clone().sub(G.off.clone().applyQuaternion(hw)), pole, Q, _blO); gripHand(hq, G, new THREE.Vector3(0, 1, 0).applyQuaternion(o.F.clone().invert().multiply(qs))); hw.copy(o.F).multiply(hq); }
    put('upperArm' + s, o.u); put('foreArm' + s, o.f); put('hand' + s, hq); return o;
  };
` + t.slice(b); }
rep("T.swordP = R.handR.position.clone().add(hold.clone().sub(R.handR.position).applyQuaternion(T.handR));", "T.swordP = R.handR.position.clone().add(rig.grip.R.off.clone().applyQuaternion(T.handR));");
rep("  bladePose(playerRig, bladeP, Math.max(a, 0), riding);", "  bladePose(playerRig, bladeP, Math.max(a, 0), riding); gripApply(playerRig, armed); gripRun(playerRig);");
// ふだんは腕を下ろして、剣先を前下に下げて持つ
rep("    uaR = -1.0; faR = -.75; B = .5;\n", "    uaR = inv.takoOn ? -1.0 : riding ? -.45 : .02 - s*.16*a; faR = inv.takoOn ? -.75 : riding ? -.35 : -.06 - .14*a; B = inv.takoOn ? .5 : riding ? 1.85 : 2.15 - 1.02*a;\n");
{ const a = t.indexOf("  if(armed && inv.kind === 'katana'){ R.upperArmL.rotation.x"), b = t.indexOf("\n", a); if(a < 0) throw new Error('kat'); t = t.slice(0, a) + t.slice(b + 1); }      // ふだんは片手
// 振りかぶるときに左手を右手の下に添え、切り終えたら離す（必殺技は片手のまま）
{ const a = t.indexOf("  if(two) arm('L', hand.clone().addScaledVector(d, -.135)"), b = t.indexOf("  // --- 足: 右足を踏みこみ", a); if(a < 0 || b < 0 || b - a > 900) throw new Error('left');
  t = t.slice(0, a) + `  { const S = R.upperArmL.position.clone().applyQuaternion(Q).add(O), o = _blArm(R, 'L', S, new THREE.Vector3(LH[0], LH[1], LH[2]).multiplyScalar(k).add(O), new THREE.Vector3(.7, -.5, -.6), Q, _blO), fu = o.u.clone(), ff = o.f.clone(), fh = new THREE.Quaternion();
    const gw = _BL2H[_bl.name] ? ss((p - .04)/.16)*(1 - ss((p - .52)/.12)) : 0; rig.gripL = gw;
    put('upperArmL', fu); put('foreArmL', ff); put('handL', fh); }
` + t.slice(b); }
// 両手で握る時は脇を締める
rep("  const oR = arm('R', hand, v[3].set(-.75, -.65, -.1).clone());", "  const tuck = _BL2H[_bl.name] ? Math.max(0, Math.min(1, (p - .04)/.16))*(1 - Math.max(0, Math.min(1, (p - .52)/.12))) : 0, oR = arm('R', hand, v[3].set(-.75 + .5*tuck, -.65 - .3*tuck, -.1).clone());");
// 切る時は右足を前に、腰を前へ入れる（足の位置はそのままで、腰から上を前へ送る）
rep("z = (f ? .1 + .3*st : -.08 - .3*st)*hk,", "z = (f ? .1 + .3*st : -.08 - .3*st)*hk - push,");
rep("hk = R.hips.position.y/1.0127; drop = (B[4] + .015)*hk;", "hk = R.hips.position.y/1.0127; drop = (B[4] + .015)*hk; push = _BL2H[_bl.name] ? .13*hk*Math.max(0, Math.min(1, (B[5] - .5)/.6)) : 0;");
rep("  let drop = 0;\n", "  let drop = 0, push = 0;\n");
rep("rig.root.position.y -= last.drop; _bl.lastQ = last;", "rig.root.position.y -= last.drop; const ps = push*W*ground; last.push = sn0 ? sn0.push + (ps - sn0.push)*u : ps; rig.root.position.addScaledVector(new THREE.Vector3(0, 0, 1).applyQuaternion(rig.root.quaternion), last.push); _bl.lastQ = last;");
rep("function bladePose(rig, p, move, riding){", "const _BL2H = {kesa:1, gyaku:1, shomen:1, ride1:1};\nfunction bladePose(rig, p, move, riding){");
rep("  const two = inv.kind === 'katana' && _bl.pp >= 0 && _bl.name !== 'iai' && !ride.horse; gripSet(rig, 'L', two);", "  const gl = _bl.pp >= 0 ? rig.gripL || 0 : 0; if(gl > 0) gripLeft(rig, gl); gripSet(rig, 'L', gl > .5 || gripRunning());");
fs.writeFileSync(f, t); console.log('OK');
