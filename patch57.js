// patch57: 遺跡の干し肉10個 / リンゴは木を殴って落とす / 岩・遺跡の石材に当たり判定 (v4.1 -> v4.2)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '4.1';", "const GAME_VERSION = '4.2';");
// --- 遺跡の宝箱: 干し肉 10 ---
rep("for(let i=0;i<5;i++){ const mt = buildMeat(); mt.scale.setScalar(1.15); mt.position.set(-.5 + i*.25, .78 + (i%2)*.03, rndS(-.2,.2));",
    "for(let i=0;i<10;i++){ const mt = buildMeat(); mt.scale.setScalar(1.1); mt.position.set(-.55 + (i%5)*.27, .78 + (i%2)*.03 + (i >= 5 ? .05 : 0), (i >= 5 ? .17 : -.17) + rndS(-.06,.06));");
rep("inv.meat += 5; renderGear();", "inv.meat += 10; renderGear();");
rep("'干し肉 ×5', '#ffb08a'), 900);", "'干し肉 ×10', '#ffb08a'), 900);");
// --- リンゴ: 木を殴ると落ちる ---
rep("const mesh = type === 'meat' ? buildMeat() :", "const mesh = type === 'meat' ? buildMeat() : type === 'apple' ? buildAppleObj() :");
rep("d.mesh.scale.setScalar(1.7*life);", "d.mesh.scale.setScalar((d.type === 'apple' ? .13 : 1.7)*life);");
rep("if(!bestC){ Snd.sfx('swing'); return; }", "if(!bestC){ Snd.sfx('swing'); try{ knockApples(); }catch(e){} return; }");
rep("let _apHint = false;", `// 木を殴る（素手でも剣でも）と、リンゴの木から 2〜4 個のリンゴが落ちる。落ちたリンゴは近づくと拾える
function knockApples(){
  if(!playing || pstat.dead) return false;
  const o = player.pos, fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw); let bt = null, bd = 1e9;
  for(const t of trees){
    if(!t.ap) continue; const dx = t.x - o.x, dz = t.z - o.z, d = Math.hypot(dx, dz); if(d > Math.max(reachNow(), 2.6) + t.r + .5) continue;
    const ang = Math.acos(Math.max(-1, Math.min(1, (dx*fx + dz*fz)/Math.max(d, 1e-3)))); if(ang > Math.atan2(t.r + .35, Math.max(d, .3)) + .22) continue;
    if(d < bd){ bd = d; bt = t; }
  }
  if(!bt) return false;
  const alive = bt.ap.items.filter(it=> it.alive);
  Snd.sfx('hit'); burst(new THREE.Vector3(bt.x, heightAt(bt.x, bt.z) + 3.2, bt.z), 0x5f9a42, 10, 2.4);
  if(!alive.length) return true;
  const n = Math.min(alive.length, 2 + Math.floor(Math.random()*3));
  for(let k=0;k<n;k++){
    const it = alive.splice(Math.floor(Math.random()*alive.length), 1)[0]; it.alive = false; bt.ap.taken.add(it.i); bt.ap.am.setMatrixAt(it.i, bt.ap.zero); bt.ap.sm.setMatrixAt(it.i, bt.ap.zero);
    const mesh = buildAppleObj(); mesh.scale.setScalar(.13); scene.add(mesh); drops.push({type:'apple', mesh, x:it.p.x, z:it.p.z, y:it.p.y, vy:0, air:true, water:false, t:0, ph:Math.random()*6});
  }
  bt.ap.am.instanceMatrix.needsUpdate = bt.ap.sm.instanceMatrix.needsUpdate = true;
  return true;
}
let _apHint = false;`);
// --- 岩・遺跡の石材の当たり判定（上に立つこともできる） ---
rep("bm.castShadow = bm.receiveShadow = true; bm.frustumCulled = false; g.add(bm);",
    "_stoneBoxes.set(Math.round(u.x) + ',' + Math.round(u.z), blocks.map(b=>{ const cs = Math.abs(Math.cos(b.ry)), sn = Math.abs(Math.sin(b.ry)), hx = (cs*b.sx + sn*b.sz)/2, hz = (sn*b.sx + cs*b.sz)/2; return [b.x - hx, b.x + hx, b.z - hz, b.z + hz, b.y + b.sy/2]; }));\n    bm.castShadow = bm.receiveShadow = true; bm.frustumCulled = false; g.add(bm);");
rep("function buildRuin(u){", "const _stoneBoxes = new Map();\nfunction buildRuin(u){");
rep("function resolveRuin(p){", `function _rocksNear(x, z, out){
  const cx = Math.floor(x/CHUNK), cz = Math.floor(z/CHUNK);
  for(const c of chunks.values()){ if(!c.rocks || Math.abs(c.cx - cx) > 1 || Math.abs(c.cz - cz) > 1) continue; for(const r of c.rocks) if(!r.dead && Math.abs(r.x - x) < 3.5 && Math.abs(r.z - z) < 3.5) out.push(r); }
  return out;
}
function resolveStones(p){
  for(const r of _rocksNear(p.x, p.z, [])){ const R = r.sc*.85 + .4, dx = p.x - r.x, dz = p.z - r.z, d = Math.hypot(dx, dz); if(d < R){ if(d > 1e-4){ p.x = r.x + dx/d*R; p.z = r.z + dz/d*R; } else p.x = r.x + R; } }
  for(const u of ruinsNear(p.x, p.z)){
    const bx = _stoneBoxes.get(Math.round(u.x) + ',' + Math.round(u.z)); if(!bx) continue;
    const dx = p.x - u.x, dz = p.z - u.z; if(dx > 24 || dx < -24 || dz > 24 || dz < -24) continue;
    const c = Math.cos(u.yaw), s = Math.sin(u.yaw); let lx = dx*c - dz*s, lz = dx*s + dz*c; const R = .4;
    for(const r of bx){
      const x0 = r[0] - R, x1 = r[1] + R, z0 = r[2] - R, z1 = r[3] + R;
      if(lx > x0 && lx < x1 && lz > z0 && lz < z1){ const a = lx - x0, b = x1 - lx, d = lz - z0, e = z1 - lz, m = Math.min(a, b, d, e); if(m === a) lx = x0; else if(m === b) lx = x1; else if(m === d) lz = z0; else lz = z1; }
    }
    p.x = u.x + lx*c + lz*s; p.z = u.z - lx*s + lz*c;
  }
}
function _stoneTop(x, z, pad){
  let top = null; const up = v=>{ if(top === null || v > top) top = v; };
  for(const r of _rocksNear(x, z, [])){ const R = pad > 0 ? r.sc*.85 + pad : r.sc*.7; const dx = x - r.x, dz = z - r.z; if(dx*dx + dz*dz < R*R) up(r.y + r.sc*.1 + r.sc*.7*.8); }
  for(const u of ruinsNear(x, z)){
    const bx = _stoneBoxes.get(Math.round(u.x) + ',' + Math.round(u.z)); if(!bx) continue;
    const dx = x - u.x, dz = z - u.z; if(dx > 24 || dx < -24 || dz > 24 || dz < -24) continue;
    const c = Math.cos(u.yaw), s = Math.sin(u.yaw), lx = dx*c - dz*s, lz = dx*s + dz*c, P = pad > 0 ? pad : -.05;
    for(const r of bx) if(lx > r[0] - P && lx < r[1] + P && lz > r[2] - P && lz < r[3] + P) up(u.y + r[4]);
  }
  return top;
}
function resolveRuin(p){
  resolveStones(p);`);
rep("function climbTopAt(x, z, pad){", "function climbTopAt(x, z, pad){ const _a = _climbTopBase(x, z, pad), _b = _stoneTop(x, z, pad); return _a === null ? _b : (_b === null ? _a : Math.max(_a, _b)); }\nfunction _climbTopBase(x, z, pad){");
// --- 一人称の目の高さ: 村人（男1.58 / 女1.47 の目の高さ）に合わせる ---
rep("const EYE_H = 1.55; let EYE = EYE_H;", "let EYE_H = 1.55; let EYE = EYE_H; function syncEye(){ EYE_H = (typeof skinId !== 'undefined' && skinId === 'female') ? 1.47 : 1.58; if(!ride.horse) EYE = EYE_H; }");
rep("  // 急斜面は登れない", "  syncEye();\n  // 急斜面は登れない");
fs.writeFileSync(f, h);
