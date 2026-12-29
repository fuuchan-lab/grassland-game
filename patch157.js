// patch157: 剣と刀の振りを、腰・首・手首を使う本格的な動きに。戦闘中は真剣な顔つきに（v2.1.1 -> v2.2）
//  動きと顔は blade_life.js
// 使い方: node patch157.js index.html   ※patch156適用済みに対して実行
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '2.1.1';", "const GAME_VERSION = '2.2';");
rep("    ['2.1.1','2026-12-30',", "    ['2.2','2026-12-30','剣と刀の振りを、腰・首・手首を使う動きに。続けて切ると3つの切り方がつながる。戦闘中は真剣な顔つきに。動きも軽くなった','Sword and katana cuts now drive from the hips, neck and wrists, and chain through three different strikes. Your face turns serious in battle. The game also runs smoother'],\n    ['2.1.1','2026-12-30',");
rep("function updatePlayerRig(dt, t){", fs.readFileSync(path.join(__dirname, 'blade_life.js'), 'utf8') + "function updatePlayerRig(dt, t){\n  const bladeP = bladePick(); bladeRestore(playerRig);");
rep("if(swinging && swingKind === 0){\n", "if(swinging && swingKind === 0 && inv.takoOn){\n");
rep("} else if(swinging && swingKind === 1){\n", "} else if(swinging && swingKind === 1 && inv.takoOn){\n");
rep("  blinkUpdate(playerRig, dt);\n", "  moodUpdate(playerRig, dt); blinkUpdate(playerRig, dt);\n");
rep("  rideSeat(playerRig, armed || !!inv.bowEq || swinging);\n", "  rideSeat(playerRig, armed || !!inv.bowEq || swinging);\n  bladePose(playerRig, bladeP, Math.max(a, 0), riding);\n");
rep("else S.position.copy(S.userData.home);", "else if(!_bl.save) S.position.copy(S.userData.home);");
// 一人称
rep("if(sp0 >= 0 && sp0 <= 1 && swingKind === 0){ ", "if(sp0 >= 0 && sp0 <= 1 && swingKind === 0 && inv.takoOn){ ");
rep("} else if(sp0 >= 0 && sp0 <= 1 && swingKind === 1){ ", "} else if(sp0 >= 0 && sp0 <= 1 && swingKind === 1 && inv.takoOn){ ");
rep("    }    heldSword.rotateY(Math.PI/2); heldKatana.position", "    }    heldSword.rotateY(Math.PI/2); if(viewMode === 0) bladeFP(heldSword, bladePick()); heldKatana.position");
rep("if(inv.kind === 'katana') heldKatana.rotateY(window._katRoll === undefined ? .9 : window._katRoll);", "if(inv.kind === 'katana') heldKatana.rotateY((window._katRoll === undefined ? .9 : window._katRoll)*(sp0 >= 0 && !inv.takoOn ? Math.max(0, 1 - Math.min(sp0/.14, (1 - sp0)/.28)) : 1));");
rep("camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ'); }\n  else{", "camera.rotation.set(player.pitch, player.yaw, bladeCam(), 'YXZ'); }\n  else{");
// 振り切ったあとの構えなおしまで見せる（攻撃の間かく・ダメージは変えない）
rep("(inv.equipped ? (kt0 ? .3 : .42) : .34); swingKind = 0;", "(inv.equipped && !inv.takoOn ? (kt0 ? .44 : .58) : inv.equipped ? (kt0 ? .3 : .42) : .34); swingKind = 0; moodFight(3);");
rep("heldSwing = heldMax = kt ? .45 : .6; swingKind = 1;", "heldSwing = heldMax = inv.takoOn ? (kt ? .45 : .6) : (kt ? .6 : .78); swingKind = 1; moodFight(4);");
rep("renderHp(); hurtFace = 1.1;", "renderHp(); hurtFace = 1.1; if(from) moodFight(5);");
fs.writeFileSync(f, t); console.log('OK');
