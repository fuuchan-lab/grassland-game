// patch24: 体操着(ハーフパンツ)・ブルマ、ダメージ時のノックバック、干し肉の回復量4 (v2.8 -> v2.9)
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 70)); h = h.replace(a, () => b); }
const gym = fs.readFileSync(path.join(__dirname, 'gym_body_tex.js'), 'utf8') + fs.readFileSync(path.join(__dirname, 'gym_life.js'), 'utf8');
rep("const GAME_VERSION = '2.8';", "const GAME_VERSION = '2.9';");
rep("\nconst targetsList = ()=> nearRockTargets()", "\n" + gym + "\nconst targetsList = ()=> nearRockTargets()");
rep("applyHat(rig);\n  const hide =", "applyHat(rig); applyGym(rig);\n  const hide =");
rep("<button data-o=\"dress\">ワンピース</button>", "<button data-o=\"dress\">ワンピース</button><button data-o=\"gym\">体操着</button><button data-o=\"bloomers\">ブルマ</button>");
rep("dress:'ワンピース'}, eo2 = (outfitId === 'dress' && !fem) ? 'default' : outfitId;", "dress:'ワンピース',gym:'体操着',bloomers:'ブルマ'}, eo2 = ((outfitId === 'dress' || outfitId === 'bloomers') && !fem) ? (outfitId === 'bloomers' ? 'gym' : 'default') : outfitId;");
rep("const eo = (outfitId === 'dress' && !fem) ? 'default' : outfitId;", "const eo = ((outfitId === 'dress' || outfitId === 'bloomers') && !fem) ? (outfitId === 'bloomers' ? 'gym' : 'default') : outfitId;");
rep("if(b.dataset.o === 'dress') b.style.display = fem ? '' : 'none';", "if(b.dataset.o === 'dress' || b.dataset.o === 'bloomers') b.style.display = fem ? '' : 'none';");
rep("dtab = outfitId === 'default' ? 'blazer' : outfitId;", "dtab = (outfitId === 'blazer' || outfitId === 'hoodie' || outfitId === 'dress') ? outfitId : 'blazer';");
// --- ノックバック: 攻撃を受けると、敵と反対方向へ約1.4m飛ばされ、すこし浮く ---
rep("player.pos.x += dx/d*.8; player.pos.z += dz/d*.8; }", "kbX = dx/d*9; kbZ = dz/d*9; kbT = .3; if(!ride.horse && player.onGround){ player.vy = 3.6; player.onGround = false; } }");
rep("let dz = (-cos*fx - sin*sx)/len*speed*dt;", "let dz = (-cos*fx - sin*sx)/len*speed*dt;\n  if(kbT > 0){ kbT -= dt; const kk = Math.max(0, kbT/.3); dx += kbX*kk*dt; dz += kbZ*kk*dt; }");
rep("function hurtPlayer(dmg, from){", "var kbX = 0, kbZ = 0, kbT = 0;\nfunction hurtPlayer(dmg, from){");
rep("HEAL = {meat:2, fish:1}", "HEAL = {meat:4, fish:1}");
fs.writeFileSync(f, h); console.log('OK');
