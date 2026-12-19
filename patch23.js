// patch23: 瞬き・剣の全身攻撃・帽子3種・岩の音を大きく (v2.7.1 -> v2.8)  ※patch22適用済みに対して実行。hat_life.js が同じフォルダに必要
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 70)); h = h.replace(a, () => b); }
const hat = fs.readFileSync(path.join(__dirname, 'hat_life.js'), 'utf8');
rep("const GAME_VERSION = '2.7.1';", "const GAME_VERSION = '2.8';");
rep("\nconst targetsList = ()=> nearRockTargets()", "\n" + hat + "\nconst targetsList = ()=> nearRockTargets()");
// --- 瞬き ---
rep("const mesh = new THREE.SkinnedMesh(geo, mats); mesh.frustumCulled = false; root.add(mesh); root.updateMatrixWorld(true);", "installBlink(rig, D, idx, pos, base, geo);\n  const mesh = new THREE.SkinnedMesh(geo, mats); mesh.frustumCulled = false; root.add(mesh); root.updateMatrixWorld(true);");
rep("if(playerRig.hurt !== hf) playerRig.setHurt(hf);", "if(playerRig.hurt !== hf) playerRig.setHurt(hf);\n  blinkUpdate(playerRig, dt);");
// --- 剣の全身攻撃（資料: 下半身→腰→胴→腕→剣の順に力を伝える。振りかぶりで体重を後ろ足へ、斬り下ろしで腰を先に回して前足を踏み込み、反対の腕は引いてバランスをとる）---
rep("lean += Math.max(0, -q)*.45 - Math.max(0, q)*.06; torsoYaw = -.35*q; lunge = Math.max(0, -q);",
 "const up = Math.max(0, q), dn = Math.max(0, -q);\n      lean += dn*.6 - up*.2; torsoYaw = -.45*q; hipsY = q >= 0 ? -.4*q : -1.0*q; lunge = dn*1.8 + up*.0;\n      uaL = -.95*up + .55*dn; faL = -.5; thL += .25*up; shL += .55*up; thR += .12*up;");
rep("R.head.rotation.y = -torsoYaw*.55 - hipsY*.3;", "R.head.rotation.y = swinging ? -(torsoYaw + hipsY)*.8 : -torsoYaw*.55 - hipsY*.3;");
// --- 帽子 ---
rep("<button data-acc=\"gl\">👓 眼鏡</button></div></div>", "<button data-acc=\"gl\">👓 眼鏡</button><button data-acc=\"hat\">🎩 ハット</button><button data-acc=\"cap\">🧢 キャップ</button><button data-acc=\"santa\">🎅 サンタ帽</button></div></div>");
rep("bustS = +a.bust; outfitId = a.outfit || 'default'; accHP = !!a.hp;", "bustS = +a.bust; outfitId = a.outfit || 'default'; accHat = a.hat || ''; accHP = !!a.hp;");
rep("? +a.bust : 1; outfitId = a.outfit || 'default'; accHP = !!a.hp;", "? +a.bust : 1; outfitId = a.outfit || 'default'; accHat = a.hat || ''; accHP = !!a.hp;");
rep("hp:accHP, gl:accGL, design:design}", "hp:accHP, gl:accGL, hat:accHat, design:design}");
rep("p.mesh.visible = p.outfit ? k === o : (k === 'headphones' ? accHP : accGL); }", "p.mesh.visible = p.outfit ? k === o : (k === 'headphones' ? accHP : accGL); }\n  applyHat(rig);");
rep("b.classList.toggle('on', b.dataset.acc === 'hp' ? accHP : accGL));", "b.classList.toggle('on', b.dataset.acc === 'hp' ? accHP : b.dataset.acc === 'gl' ? accGL : accHat === b.dataset.acc));");
rep("if(b.dataset.acc === 'hp') accHP = !accHP; else accGL = !accGL;", "const ac = b.dataset.acc; if(ac === 'hp') accHP = !accHP; else if(ac === 'gl') accGL = !accGL; else accHat = accHat === ac ? '' : ac;");
// --- 岩の音を大きく（壊しているあいだも、叩くたびに低く重い音と砕ける音が鳴る）---
rep("if(kind === 'rockHit'){", "if(kind === 'rockHit'){ burst(.3, 450, .5, 'lowpass', .01); tone(70, 38, .3, .5); burst(.2, 2400, .3, 'bandpass', .04, 1.2); ");
fs.writeFileSync(f, h); console.log('OK');
