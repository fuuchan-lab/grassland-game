// patch34: ブルマの色変更 / 落下ダメージ / フライングレイ (v3.0.1 -> v3.0.2)  ※ray_life.js を使う
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 90)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '3.0.1';", "const GAME_VERSION = '3.0.2';");
// --- ブルマの色 ---
rep("  acc:{hpBody:'#212126', hpAccent:'#cc1a24', frame:'#080809'}", "  bloomers:{color:'#101012'},\n  acc:{hpBody:'#212126', hpAccent:'#cc1a24', frame:'#080809'}");
rep('<button data-t="dress" data-fem="1">ワンピース</button><button data-t="acc">装飾</button>', '<button data-t="dress" data-fem="1">ワンピース</button><button data-t="bloomers" data-fem="1">ブルマ</button><button data-t="acc">装飾</button>');
rep('<div class="dsec" data-t="acc">', '<div class="dsec" data-t="bloomers" data-fem="1"><div class="crow"><span>ブルマの色</span><input type="color" data-k="bloomers.color"></div></div>\n  <div class="dsec" data-t="acc">');
rep("if(dtab === 'dress' && !fem) dtab = 'blazer';", "if((dtab === 'dress' || dtab === 'bloomers') && !fem) dtab = 'blazer';");
rep("if(dtab === 'blazer' || dtab === 'hoodie' || dtab === 'dress'){ outfitId = dtab; cvView = 'half'; }", "if(dtab === 'blazer' || dtab === 'hoodie' || dtab === 'dress' || dtab === 'bloomers'){ outfitId = dtab; cvView = dtab === 'bloomers' ? 'full' : 'half'; }");
rep("if(dtab === 'blazer' || dtab === 'hoodie' || dtab === 'dress' || dtab === 'acc'){ design[dtab]", "if(dtab === 'blazer' || dtab === 'hoodie' || dtab === 'dress' || dtab === 'bloomers' || dtab === 'acc'){ design[dtab]");
rep("dtab = (outfitId === 'blazer' || outfitId === 'hoodie' || outfitId === 'dress') ? outfitId : 'blazer';", "dtab = (outfitId === 'blazer' || outfitId === 'hoodie' || outfitId === 'dress' || (outfitId === 'bloomers' && skinId === 'female')) ? outfitId : 'blazer';");
rep("  if(typeof dressTops === 'function') dressTops(rig);", "  if(typeof dressTops === 'function') dressTops(rig);\n  if(typeof applyGym === 'function' && outfitId === 'bloomers') applyGym(rig);");
// --- 落下ダメージ・フライングレイ ---
const mod = fs.readFileSync(path.join(__dirname, 'ray_life.js'), 'utf8');
rep("\nconst targetsList = ()=> nearRockTargets()", "\n" + mod + "\nconst targetsList = ()=> nearRockTargets()");
rep("const speed = ride.horse ? (sprint ? 19 : 11) * (wading ? .6 : 1)", "const speed = ride.horse ? (ride.horse.ray ? (sprint ? 26 : 15) : (sprint ? 19 : 11)) * (wading ? .6 : 1)");
rep("const wading = !_cvDry && heightAt(player.pos.x, player.pos.z) < WATER - .05;", "const wading = !_cvDry && !(ride.horse && ride.horse.ray) && heightAt(player.pos.x, player.pos.z) < WATER - .05;");
rep("    const ddx=player.pos.x-t.x, ddz=player.pos.z-t.z, d=Math.hypot(ddx,ddz), min=t.r+.4;", "    if(ride.horse && ride.horse.ray) break;\n    const ddx=player.pos.x-t.x, ddz=player.pos.z-t.z, d=Math.hypot(ddx,ddz), min=t.r+.4;");
rep("  if(swimUp){ player.vy = 2.6; player.onGround = false; } else if(keys.Space && player.onGround){ player.vy = 8; player.onGround = false; }",
"  if(ride.horse && ride.horse.ray){                                                                  // フライングレイに乗っている間は飛ぶ: Space で上昇、C で下降\n    const pt = Math.abs(player.pitch) < .08 ? 0 : (player.pitch - Math.sign(player.pitch)*.08), up = (keys.Space ? 1 : 0) - (keys.KeyC ? 1 : 0) + Math.max(-1.3, Math.min(1.3, pt*3.2))*((keys.KeyW || keys.ArrowUp) ? 1 : .35); player.vy += (up*8 - player.vy)*Math.min(1, dt*3); player.pos.y = Math.min(260, player.pos.y + player.vy*dt);\n    if(player.pos.y < bedY + EYE + 1.3){ player.pos.y = bedY + EYE + 1.3; if(player.vy < 0) player.vy = 0; } player.onGround = false; fallPeak = null; return;\n  }\n" +
"  if(swimUp){ player.vy = 2.6; player.onGround = false; } else if(keys.Space && player.onGround){ player.vy = 8; player.onGround = false; }");
rep("  else player.onGround = false;", "  else player.onGround = false;\n  fallTick();");
rep("    if(horseT <= 0){ spawnHorseNear(); horseT = 1.5; }", "    if(horseT <= 0){ spawnHorseNear(); horseT = 1.5; }\n    rayTick(dt);");
rep("if(c.kind === 'horse'){ c.state = 'flee'; c.fleeT = 5; mobVoice(c.x, c.z, 'neigh'); }", "if(c.kind === 'horse'){ c.state = 'flee'; c.fleeT = 5; if(!c.ray) mobVoice(c.x, c.z, 'neigh'); }");
rep("  const P = h.P, ridden = ride.horse === h;", "  if(h.ray) return updateRay(h, dt, t);\n  const P = h.P, ridden = ride.horse === h;");
rep("for(const h of horses){ if(h.dead || h === ride.horse) continue; const d = Math.hypot(player.pos.x-h.x, player.pos.z-h.z);", "for(const h of horses){ if(h.dead || h === ride.horse) continue; if(h.ray && !rayReach(h)) continue; const d = Math.hypot(player.pos.x-h.x, player.pos.z-h.z);");
rep("ride.horse = null; EYE = 1.7; player.pos.x = h.x + rx*1.9*sg; player.pos.z = h.z + rz*1.9*sg; player.pos.y = heightAt(player.pos.x, player.pos.z) + EYE; player.vy = 0; player.onGround = true;",
    "const rayTop = h.ray ? h.fy + .22*h.baseScale : 0; ride.horse = null; EYE = 1.7; player.pos.x = h.x + rx*1.9*sg; player.pos.z = h.z + rz*1.9*sg; const gy = heightAt(player.pos.x, player.pos.z) + EYE; player.pos.y = h.ray ? Math.max(gy, rayTop + EYE) : gy; player.vy = 0; player.onGround = player.pos.y <= gy + .01; fallPeak = null;");
rep("ride.horse = h; EYE = 2.55; player.pos.y += .85;", "ride.horse = h; EYE = 2.55; if(h.ray){ player.pos.y = h.fy + .22*h.baseScale + .95; player.pos.x = h.x; player.pos.z = h.z; } else player.pos.y += .85; fallPeak = null;");
rep("toast('馬に乗った  W で走る・Shift で全速力  G で降りる'); mobVoice(h.x, h.z, 'neigh', 70);", "if(h.ray) toast('フライングレイに乗った  W で進む・Shift で加速・視線を上げ下げで上昇・下降（Space/C も可）  G で降りる'); else { toast('馬に乗った  W で走る・Shift で全速力  G で降りる'); mobVoice(h.x, h.z, 'neigh', 70); }");
rep("'G キーで馬から降りる'", "(ride.horse.ray ? 'G キーで降りる' : 'G キーで馬から降りる')");
rep("'G キーで馬に乗る'", "(horseNear().ray ? 'G キーでフライングレイに乗る' : 'G キーで馬に乗る')");
fs.writeFileSync(f, h); console.log('OK');
