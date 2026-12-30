// v2.2.5: 歩くと剣が手から離れるのを直し、刀はふだんも両手で持つ
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('FAIL patch163 anchor count ' + n + ' ' + a.slice(0,80)); t = t.replace(a, ()=> b); }
rep("const GAME_VERSION = '2.2.4';", "const GAME_VERSION = '2.2.5';");
rep("['2.2.4','2026-12-30',", "['2.2.5','2026-12-30','歩くと剣や刀が手から離れていたのを直した。刀は、ふだんも両手で構える','Fixed the sword and katana drifting out of your hand while walking. The katana is now held in both hands at all times'],\n    ['2.2.4','2026-12-30',");
// 原因: タコの足の処理が、剣を振っていない間、毎コマ剣を固定の位置へ戻していた
rep("else if(!_bl.save) S.position.copy(S.userData.home);", "else if(!_bl.save && !playerRig.gripOn) S.position.copy(S.userData.home);");
// 刀の両手の構え
rep("function bladePose(rig, p, move, riding){", fs.readFileSync(path.join(__dirname, 'katready_life.js'), 'utf8') + "function bladePose(rig, p, move, riding){");
rep("const bladeP = bladePick(); bladeRestore(playerRig);", "const bladeP = bladePick(); bladeRestore(playerRig); katRestore(playerRig);");
rep("  bladePose(playerRig, bladeP, Math.max(a, 0), riding); gripApply(playerRig, armed);", "  katReady(playerRig); bladePose(playerRig, bladeP, Math.max(a, 0), riding); gripApply(playerRig, armed);");
rep("  bladeWrists(rig); if(!sw.userData.home) sw.userData.home = sw.position.clone(); rig.gripOn = true;", "  if(rig.katOn && _bl.pp < 0 && rig.gripOn === 'kat') return;                              // 刀の構えは katReady で済んでいる\n  bladeWrists(rig); if(!sw.userData.home) sw.userData.home = sw.position.clone(); rig.gripOn = true;");
rep("  if(_bl.pp >= 0){\n    if(rig.gripL > 0) q.premultiply", "  const two = _bl.pp >= 0 || rig.katOn;\n  if(two){\n    if(rig.gripL > 0) q.premultiply");
rep("  const gl = _bl.pp >= 0 ? rig.gripL || 0 : 0; if(gl > 0) gripLeft(rig, gl); gripSet(rig, 'L', gl > .5 || gripRunning());", "  const gl = two ? rig.gripL || 0 : 0; if(gl > 0) gripLeft(rig, gl); gripSet(rig, 'L', gl > .5 || gripRunning()); if(rig.katOn && _bl.pp < 0) rig.gripOn = 'kat';");
// 刀を両手で構えているときは、切り始めから左手を離さない
rep("const gw = rig.gripL = _BL2H[_bl.name] ?", "const gw = rig.gripL = _BL2H[_bl.name] && rig.katOn ? 1 : _BL2H[_bl.name] ?");
// 走るときの左手の握りが、構えの左手を開かないように
rep("else if(rig.fistL && !(rig.gripL > .5 && _bl.pp >= 0)) gripSet(rig, 'L', false);", "else if(rig.fistL && !(rig.gripL > .5 && (_bl.pp >= 0 || rig.katOn))) gripSet(rig, 'L', false);");
fs.writeFileSync(f, t); console.log('OK');
