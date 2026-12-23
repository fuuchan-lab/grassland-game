// patch79: スポーンは平原か砂浜・弓のフルチャージ3秒・浅瀬の大岩・人魚 (v5.9 -> v6.0)
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
function cut(from, to, body){ const i = h.indexOf(from), j = h.indexOf(to, i + 1); if(i < 0 || j < 0 || h.indexOf(from, i + 1) >= 0) throw new Error('cut: ' + from.slice(0, 60)); h = h.slice(0, i) + body + h.slice(j); }
rep("const GAME_VERSION = '5.9';", "const GAME_VERSION = '6.0';");

// ---- はじまりの地は平原か砂浜 ----
cut("    ['forest', (x, z)=> forestAt(x, z) > .75],", "  const order = B.map(b=>", "    ['beach', (x, z)=>{ const d = seaD(x, z); return d > -34 && d < -4; }]];\n");

// ---- 弓 ----
rep("const bowPow = ()=> Math.min(1, BW.t/5);                                                                 // 5秒で最大", "const bowPow = ()=> Math.min(1, BW.t/3);                                                                 // 3秒で最大");

// ---- 浅瀬の大きな岩（水の上に頭を出す。20回たたくと壊れる） ----
rep("  });\n  if(!list.length) return null;\n  const im = new THREE.InstancedMesh(ROCK.geo", `    for(let i=0;i<8;i++){
      const x = (cx + Math.random())*CHUNK, z = (cz + Math.random())*CHUNK, y = heightAt(x,z), depth = WATER - y, sd = seaD(x,z), keep = Math.random() < .6, e = [Math.random()*3, Math.random()*3, Math.random()*3];
      if(!keep || depth < .7 || depth > 2.6 || sd < 0 || sd > 60 || nearRuin(x,z,18) || caveWaterHide(x,z) || Math.hypot(x-SPAWN.x, z-SPAWN.z) < 10) continue;
      list.push({x, y, z, sc:(depth + .9 + Math.random()*.4)/.8, e, big:true}); break;
    }
  });
  if(!list.length) return null;
  const im = new THREE.InstancedMesh(ROCK.geo`);
rep("hp:5, maxHp:5, dead:false, im, idx:i,", "hp:r.big ? 20 : 5, maxHp:r.big ? 20 : 5, dead:false, im, idx:i,");
rep("if(r.y < WATER - .8) return", "if(r.y < WATER - .8 && !r.big) return");

// ---- 人魚 ----
rep("const hurt0 = rig.setHurt; rig.setHurt = on=>{ put(!on); hurt0(on); };", "rig.setMouth = open=>{ if(!rig.hurt) put(!open); };\n  const hurt0 = rig.setHurt; rig.setHurt = on=>{ put(!on); hurt0(on); };");
rep("const targetsList = ()=> witches.filter(k=>!k.dead)", "const targetsList = ()=> mmAll().filter(k=>!k.dead).concat(witches.filter(k=>!k.dead))");
rep("const centerOf = c => ", "const centerOf = c => c.kind === 'mermaid' ? new THREE.Vector3(c.x, c.y + .35, c.z) : ");
rep("const radiusOf = c => ", "const radiusOf = c => c.kind === 'mermaid' ? .45 : ");
rep("  else if(c.kind === 'witch') killWitch(c);", "  else if(c.kind === 'witch') killWitch(c);\n  else if(c.kind === 'mermaid') mmKill(c);");
rep("const pts = c.kind === 'matango' ? MATANGO_SCORE", "const pts = c.kind === 'mermaid' ? 0 : c.kind === 'matango' ? MATANGO_SCORE");
rep("  updateDrops(dt, t);\n", "  updateMermaids(dt, t); updateDrops(dt, t);\n");
// 魅了されている間は操作できない
rep("if(kbT > 0){ kbT -= dt; const kk = Math.max(0, kbT/.3); dx += kbX*kk*dt; dz += kbZ*kk*dt; }", "if(kbT > 0){ kbT -= dt; const kk = Math.max(0, kbT/.3); dx += kbX*kk*dt; dz += kbZ*kk*dt; }\n  if(mmLured()){ const q = mmPull(dt, speed); dx = q.dx; dz = q.dz; }");
rep("swimUp = !_cvDry && keys.Space && !ride.horse", "swimUp = !_cvDry && keys.Space && !mmLured() && !ride.horse");
rep("} else if(keys.Space && player.onGround){ player.vy = 8;", "} else if(keys.Space && !mmLured() && player.onGround){ player.vy = 8;");
rep("if(!playing || bagOpen || pstat.dead || pstat.atkCd > 0) return;", "if(!playing || bagOpen || pstat.dead || pstat.atkCd > 0 || mmLured()) return;");
rep("function special(){\n  if(!playing || bagOpen || pstat.dead) return;", "function special(){\n  if(!playing || bagOpen || pstat.dead || mmLured()) return;");
rep("if(!inv.bowEq || BW.cd > 0) return;", "if(!inv.bowEq || BW.cd > 0 || mmLured()) return;");

const mods = fs.readFileSync(path.join(__dirname, 'mermaid.js'), 'utf8');
const k = h.lastIndexOf('</script>'); h = h.slice(0, k) + mods + '\n' + h.slice(k);
fs.writeFileSync(f, h);
