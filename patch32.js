// patch32: 男性の道着(リュウ風)・新ヘッドホン・素手パンチ・歩き走りの作り直し (v2.9.7 -> v3.0)
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
const mod = fs.readFileSync(path.join(__dirname, 'gi_life.js'), 'utf8');
rep("const GAME_VERSION = '2.9.7';", "const GAME_VERSION = '3.0';");
rep("\nconst targetsList = ()=> nearRockTargets()", "\n" + mod + "\nconst targetsList = ()=> nearRockTargets()");
rep("  dressTops(rig);\n}\nfunction dressTops(rig){", "  dressTops(rig); applyGi(rig); applyPhones(rig);\n}\nfunction dressTops(rig){");
rep("if(typeof dressTops === 'function') dressTops(rig);", "if(typeof dressTops === 'function') dressTops(rig);\n  if(typeof applyPhones === 'function') applyPhones(rig);");
// --- 道着のボタンと表示切りかえ ---
rep("<button data-o=\"bloomers\">ブルマ</button>", "<button data-o=\"bloomers\">ブルマ</button><button data-o=\"gi\">道着</button>");
rep("gym:'体操着',bloomers:'ブルマ'}, eo2 = ((outfitId === 'dress' || outfitId === 'bloomers') && !fem) ? (outfitId === 'bloomers' ? 'gym' : 'default') : outfitId;", "gym:'体操着',bloomers:'ブルマ',gi:'道着'}, eo2 = outfitFor(fem);");
rep("const eo = ((outfitId === 'dress' || outfitId === 'bloomers') && !fem) ? (outfitId === 'bloomers' ? 'gym' : 'default') : outfitId;", "const eo = outfitFor(fem);");
rep("if(b.dataset.o === 'dress' || b.dataset.o === 'bloomers') b.style.display = fem ? '' : 'none';", "if(b.dataset.o === 'dress' || b.dataset.o === 'bloomers') b.style.display = fem ? '' : 'none'; if(b.dataset.o === 'gi') b.style.display = fem ? 'none' : '';");
// --- パンチ ---
rep("pstat.atkCd = .45; heldSwing = heldMax = .42; swingKind = 0;", "pstat.atkCd = .45; heldSwing = heldMax = (inv.equipped ? .42 : .34); swingKind = 0; punchSide ^= 1;");
rep("  heldSword.visible = inv.equipped && !bagOpen && viewMode === 0;", "  fistUpdate(dt, t);\n  heldSword.visible = inv.equipped && !bagOpen && viewMode === 0;");
rep("  bowRigUpdate(R, dt, t, k);\n  R.sword.visible = armed;", "  giTick(playerRig, t, a, r);\n  bowRigUpdate(R, dt, t, k);\n  R.sword.visible = armed;");
// --- 歩き・走り: 実際の人の歩行・走行（股関節は前に大きく後ろに小さく／ひざは遊脚で大きく曲がる／走ると腕は90度に曲げる／体の上下は歩きと走りで逆）---
rep("gaitPh += dt * spdS * (2.5 - .35*gaitRun);", "gaitPh += dt * spdS * (2.0 - .75*gaitRun);");
rep("let thR = s*stride*a, thL = -s*stride*a;", "const FW = .5 + .47*r, BK = .2 + .2*r, gmid = (FW - BK)/2, gamp = (FW + BK)/2;\n  let thR = -(gmid - gamp*s)*a, thL = -(gmid + gamp*s)*a;");
rep("let shR = (Math.max(0, -Math.cos(gaitPh + .5))*(.7 + .9*r) + .06)*a, shL = (Math.max(0, Math.cos(gaitPh + .5))*(.7 + .9*r) + .06)*a;", "const knee = ph=>{ const cp = Math.cos(ph); return (Math.pow(Math.max(0, -cp), 1.4)*(1.05 + 1.05*r) + Math.max(0, cp)*(.12 + .26*r) + .04)*a; };\n  let shR = knee(gaitPh), shL = knee(gaitPh + Math.PI);");
rep("const swA = .3 + .5*r,", "const swA = .38 + .42*r,");
rep("twist = s*(.12 + .1*r)*a, hipsY = -s*(.1 + .06*r)*a, bob = Math.abs(Math.cos(gaitPh))*(.018 + .03*r)*a;", "twist = s*(.13 + .09*r)*a, hipsY = -s*(.07 + .05*r)*a, bob = ((1 - r)*Math.abs(Math.cos(gaitPh))*.022 + r*(Math.abs(Math.sin(gaitPh))*.06 - .02))*a;");
rep("  if(riding){ thR = thL = -1.25;", `  let pUnarmed = 0;                                                                                   // 素手のパンチ（空手の逆づき: ひき手→ひねりながらまっすぐ突く→戻す。左右ごうごう）
  if(!armed && !riding && !inv.bowEq && p >= 0 && p <= 1){ pUnarmed = 1;
    const x = p < .25 ? 0 : p < .47 ? eo((p - .25)/.22) : p < .6 ? 1 : 1 - eio((p - .6)/.4), c = p < .25 ? eo(p/.25) : p < .47 ? 1 - x : 0, sg = punchSide ? -1 : 1;
    const GU = -.85, GF = -1.75, CU = .15, CF = -2.3, XU = -1.5, XF = -.08;
    const pu = GU + c*(CU - GU) + x*(XU - GU), pf = GF + c*(CF - GF) + x*(XF - GF), ou = -.8 + .85*x, of = -1.8 - .45*x;
    if(sg > 0){ uaR = pu; faR = pf; uaL = ou; faL = of; } else { uaL = pu; faL = pf; uaR = ou; faR = of; }
    torsoYaw = sg*(.52*x - .34*c); hipsY = sg*(.3*x - .22*c); lean = .1 + .14*x; bob -= .03 + .02*x;
    const fr = sg > 0 ? 1 : 0;                                                                         // 突く手と反対の足を前に出して踏みこむ
    const fl = -.5*x - .08, bk = .3*x + .12;
    if(fr){ thL = fl; thR = bk; shR = .25*x + .12; shL = .1; } else { thR = fl; thL = bk; shL = .25*x + .12; shR = .1; }
  }
  if(riding){ thR = thL = -1.25;`);
rep("const fast = swinging ? 1 : k, lf =", "const fast = (swinging || pUnarmed) ? 1 : k, lf =");
rep("lerp(R.upperArmL,'x',uaL); lerp(R.foreArmL,'x',faL);", "(pUnarmed ? lf : lerp)(R.upperArmL,'x',uaL); (pUnarmed ? lf : lerp)(R.foreArmL,'x',faL);");
fs.writeFileSync(f, h); console.log('OK');
