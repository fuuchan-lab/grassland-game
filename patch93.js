// patch93: 人間キャラの鼻の突出を抑える / アゴの先を少し丸く / 人魚も1頭身減らす (v6.5.4 -> v6.5.5)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '6.5.4';", "const GAME_VERSION = '6.5.5';");

// プレイヤー・魔女・人魚: 鼻の出っぱりをさらに抑え、陰影（法線）も平らに寄せる
rep("z = z - Math.max(0, z - zr)*.42*k;", "z = z - Math.max(0, z - zr)*.8*k; if(nor){ const i = v*3, a = k*.7, nx = nor[i]*(1 - a), ny = nor[i+1]*(1 - a), nz = nor[i+2]*(1 - a) + a, l = Math.hypot(nx, ny, nz) || 1; nor[i] = nx/l; nor[i+1] = ny/l; nor[i+2] = nz/l; }");
rep("function faceTweak(D, idx, pos, base){", "function faceTweak(D, idx, pos, base, nor){");
rep("faceTweak(D, idx, pos, base); hairSideTweak", "faceTweak(D, idx, pos, base, nor); hairSideTweak");

// 村人（VRM）: 読み込んだ元のモデルの顔を一度だけ直す（複製した村人すべてに効く）
rep("function _vrmPrep(scene3, key){", `function _vrmNose(scene3){
  const face = [], eyes = []; scene3.traverse(n=>{ if(!n.isMesh) return; const nm = (Array.isArray(n.material) ? n.material[0] : n.material).name || ''; if(/Face_00_SKIN/.test(nm)) face.push(n); else if(/EyeIris/.test(nm)) eyes.push(n); });
  const verts = m=>{ const g = m.geometry, i = g.index; return i ? [...new Set(i.array)] : [...Array(g.attributes.position.count).keys()]; };
  if(!face.length || !eyes.length) return;
  const meanZ = list=>{ let a = 0, c = 0; for(const m of list){ const p = m.geometry.attributes.position; for(const v of verts(m)){ a += p.getZ(v); c++; } } return a/c; };
  const dir = meanZ(eyes) >= meanZ(face) ? 1 : -1, done = new Set();                         // 顔の前向き
  for(const m of face){
    const p = m.geometry.attributes.position, nr = m.geometry.attributes.normal, vs = verts(m);
    let y0 = 1e9, y1 = -1e9; for(const v of vs){ y0 = Math.min(y0, p.getY(v)); y1 = Math.max(y1, p.getY(v)); }
    const H = y1 - y0, s = H/.2464, mid = v=> Math.abs(p.getX(v)) < .02*s;
    let tz = -1e9, ty = 0; for(const v of vs){ const y = p.getY(v); if(mid(v) && y > y0 + .15*H && y < y0 + .45*H && p.getZ(v)*dir > tz){ tz = p.getZ(v)*dir; ty = y; } }
    let zs = 0, zn = 0; for(const v of vs){ const y = p.getY(v); if(mid(v) && y > ty + .03*s && y < ty + .055*s){ zs += p.getZ(v)*dir; zn++; } }
    const zr = zn ? zs/zn : tz - .018*s;
    for(const v of vs){
      if(done.has(v)) continue; done.add(v);
      const x = p.getX(v), y = p.getY(v), z = p.getZ(v)*dir, dn = Math.hypot(x/(.03*s), (y - ty)/(.032*s)); if(dn >= 1 || z < zr - .03*s) continue;
      const w = 1 - dn, k = w*w*(3 - 2*w);
      p.setXYZ(v, x*(1 - .2*k), y + (ty - y)*.12*k, (z - Math.max(0, z - zr)*.8*k)*dir);
      if(nr){ const a = k*.7, nx = nr.getX(v)*(1 - a), ny = nr.getY(v)*(1 - a), nz = nr.getZ(v)*(1 - a) + a*dir, l = Math.hypot(nx, ny, nz) || 1; nr.setXYZ(v, nx/l, ny/l, nz/l); }
    }
    p.needsUpdate = true; if(nr) nr.needsUpdate = true;
  }
}
function _vrmPrep(scene3, key){`);
rep("try{ _vrmAcc(scene3, key); _vrmEyes(scene3);", "try{ _vrmNose(scene3); } catch(e){ console.warn('VRM nose', e); }\n  try{ _vrmAcc(scene3, key); _vrmEyes(scene3);");

// 人魚も同じ頭身に（全身を少し縮めるので、腰の位置もその分あわせる）
rep("const hipY = _wiBoneY(rig, 'hips'), g = new THREE.Group(); rig.root.visible = true; rig.root.position.set(0, -hipY, 0); g.add(rig.root);\n  const tail = _mmTail(col);",
    "_headRatio(rig, 'female'); const hipY = _wiBoneY(rig, 'hips'), g = new THREE.Group(); rig.root.visible = true; rig.root.position.set(0, -hipY*rig.root.scale.y, 0); g.add(rig.root);\n  const tail = _mmTail(col);");
// アゴの先を少し丸く: とがった先（中央の下端）を少し持ち上げて、ほんの少し引っこめる
rep("function faceTweak(D, idx, pos, base, nor){", "function _chinRound(x, y, z, y0, s, zc){ const u = x/(.036*s), t = 1 - u*u, up = 1 - (y - y0)/(.03*s); if(t <= 0 || up <= 0 || z < zc - .035*s) return null; const k = t*t*Math.min(1, up); return [y + .006*s*k, z - .0018*s*k]; }\nfunction faceTweak(D, idx, pos, base, nor){");
rep("    setP(v, x, y, z);\n  }\n  if(D.nb){", "    const c = _chinRound(x, y, z, y0, s, zChin); if(c){ y = c[0]; z = c[1]; }\n    setP(v, x, y, z);\n  }\n  if(D.nb){");
rep("const setP = (v, x, y, z)=>{ pos[v*3] = base[v*3] = x;", "let zChin = -9; for(const v of vs) if(Math.abs(pos[v*3]) < .006*s && pos[v*3+1] < y0 + .012*s) zChin = Math.max(zChin, pos[v*3+2]);\n  const setP = (v, x, y, z)=>{ pos[v*3] = base[v*3] = x;");
rep("    p.needsUpdate = true; if(nr) nr.needsUpdate = true;", "    let zc = -1e9; for(const v of vs) if(Math.abs(p.getX(v)) < .006*s && p.getY(v) < y0 + .012*s) zc = Math.max(zc, p.getZ(v)*dir);\n    for(const v of vs){ if(chin.has(v)) continue; chin.add(v); const c = _chinRound(p.getX(v), p.getY(v), p.getZ(v)*dir, y0, s, zc); if(c){ p.setY(v, c[0]); p.setZ(v, c[1]*dir); } }\n    p.needsUpdate = true; if(nr) nr.needsUpdate = true;");
rep("done = new Set();                         // 顔の前向き", "done = new Set(), chin = new Set();       // 顔の前向き");
fs.writeFileSync(f, h);
