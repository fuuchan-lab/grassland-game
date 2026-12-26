// v6.8.2: 村人は水から出ようとする。タコフグのリーチを伸ばす。プレイヤーの移動速度を0.85倍
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '6.8.1'", "const GAME_VERSION = '6.8.2'");
// ---- 村人: 水に入ったら、いちばん近い岸へ歩いて上がる ----
rep("function updateVillagers(dt){", `function _vilShore(x, z){
  for(let r=1;r<=60;r+=1.5) for(let a=0;a<24;a++){ const t = a/24*6.283, sx = x + Math.cos(t)*r, sz = z + Math.sin(t)*r; if(heightAt(sx, sz) >= WATER + .15) return {x:sx, z:sz}; }
  return null;
}
function _vilOutOfWater(o, dt){
  if(!o.shore && heightAt(o.x, o.z) < WATER - .25) o.shore = _vilShore(o.x, o.z);      // 足首ほどの浅瀬は気にしない
  if(!o.shore) return false;
  const dx = o.shore.x - o.x, dz = o.shore.z - o.z, dd = Math.hypot(dx, dz);
  if(dd < .3){ o.shore = null; o.moving = false; o.wait = .5; return false; }
  if(o.chat){ o.chat.g.end = true; o.chat = null; }
  o.talking = false; o.work = false;
  const ty = Math.atan2(dx, dz); let dy = ty - o.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); o.yaw += dy*Math.min(1, dt*6);
  const st = Math.min(dd, 2.2*dt); o.x += dx/dd*st; o.z += dz/dd*st; o.ph += dt*2.2*5.2;
  const sw = Math.sin(o.ph)*.55, pd = Math.hypot(player.pos.x - o.x, player.pos.z - o.z);
  o.g.position.set(o.x, heightAt(o.x, o.z), o.z); o.g.rotation.y = o.yaw; o.g.visible = pd < 120;
  if(o.vrm){ if(o.g.visible){ o.g.updateMatrixWorld(true); _vrmPose(o, sw, false, 1); } }
  else { o.legs[0].hp.rotation.x = sw; o.legs[1].hp.rotation.x = -sw; }
  return true;
}
function updateVillagers(dt){`);
rep("    if(o.samurai){ _samUpdate(o, dt); continue; }", "    if(o.mode !== 'inside' && _vilOutOfWater(o, dt)) continue;\n    if(o.samurai){ _samUpdate(o, dt); continue; }");
// ---- タコフグ: 足の打ちつけを 3.1 → 4.6（体の大きさ倍）に。足も長く伸びる ----
rep("else if(d < 2.8*c.baseScale) c.att = {type:'whip', t:0, done:false};", "else if(d < 4.3*c.baseScale) c.att = {type:'whip', t:0, done:false};");
rep("const reach = (A.type === 'bite' ? 1.3 : 3.1)*c.baseScale;", "const reach = (A.type === 'bite' ? 1.3 : 4.6)*c.baseScale;");
rep("A.m.scale.set(1, 1 - use*.75, 1 + use*1.9);", "A.m.scale.set(1, 1 - use*.75, 1 + use*3.3);");
// ---- プレイヤー（徒歩）の移動速度 0.85倍 ----
rep(": (sprint ? 11 : 6) * (wading ? .55 : 1);", ": (sprint ? 11 : 6) * .85 * (wading ? .55 : 1);");
// 感知距離も長く
rep("const chase = inW && (d < 14 || (c.provoked && d < 30));", "const chase = inW && (d < 20 || (c.provoked && d < 36));");
fs.writeFileSync(f, h);
