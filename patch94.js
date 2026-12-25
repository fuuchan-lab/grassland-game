// patch94: 人間キャラの目を少し大きく / 村人の肌を少しだけ濃く (v6.5.5 -> v6.5.6)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '6.5.5';", "const GAME_VERSION = '6.5.6';");

// 村人（VRM）の肌: 前の版より少し濃く
rep("l.color.setRGB(1, .86, .72); l.emissive.setHex(0x3a2418);", "l.color.setRGB(1, .81, .65); l.emissive.setHex(0x2b190f);");

// 目のまわりを丸ごと少し拡大する（まぶた・白目・黒目・まつげが一緒に広がるので、目の穴からはみ出さない）
//  eyes = [右, 左] の {cx, cy, hw, z}。中心から hw*1.2 までは一様に拡大し、hw*2.4 でもとの形につながる
rep("function faceTweak(D, idx, pos, base, nor){", `const EYE_BIG = .12;
function _eyeInfo(pts){ return [1, -1].map(sg=>{ let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z = 0, n = 0; for(const p of pts){ if(Math.sign(p[0]) !== sg) continue; x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); z += p[2]; n++; } return n ? {cx:(x0 + x1)/2, cy:(y0 + y1)/2, hw:(x1 - x0)/2, z:z/n} : null; }); }
function _eyeWarp(eyes, x, y, z, dir){
  const e = eyes[x >= 0 ? 0 : 1]; if(!e || (z - e.z)*dir < -.03) return null;
  const dx = x - e.cx, dy = y - e.cy, r = Math.hypot(dx, dy), r1 = Math.min(e.hw*2.4, Math.abs(e.cx)*.98), r0 = Math.min(e.hw*1.2, r1*.6); if(r >= r1) return null;
  const t = r <= r0 ? 1 : (r1 - r)/(r1 - r0), k = 1 + EYE_BIG*t*t*(3 - 2*t); return [e.cx + dx*k, e.cy + dy*k];
}
function faceTweak(D, idx, pos, base, nor){
  { const group = re=>{ const s = new Set(); D.mats.forEach((m, mi)=>{ if(!re.test(m.n)) return; const g = D.groups[mi]; for(let q=g[0]; q<g[0]+g[1]; q++) s.add(idx[q]); }); return [...s]; };
    const eyes = _eyeInfo(group(/EyeWhite/).map(v=> [pos[v*3], pos[v*3+1], pos[v*3+2]]));
    for(const v of group(/Face_00_SKIN|EyeWhite|EyeIris|EyeHighlight|FaceBrow|FaceEyeline/)){ const c = _eyeWarp(eyes, pos[v*3], pos[v*3+1], pos[v*3+2], 1); if(c){ pos[v*3] = base[v*3] = c[0]; pos[v*3+1] = base[v*3+1] = c[1]; } } }`);

// 村人（VRM）の目
rep("function _vrmPrep(scene3, key){", `function _vrmBigEyes(scene3){
  const parts = []; scene3.traverse(n=>{ if(!n.isMesh) return; const nm = (Array.isArray(n.material) ? n.material[0] : n.material).name || ''; if(/Face_00_SKIN|EyeWhite|EyeIris|EyeHighlight|FaceBrow|FaceEyeline/.test(nm)) parts.push({n, nm}); });
  const verts = m=>{ const g = m.geometry, i = g.index; return i ? [...new Set(i.array)] : [...Array(g.attributes.position.count).keys()]; };
  const read = list=>{ const out = []; for(const o of list){ const p = o.n.geometry.attributes.position; for(const v of verts(o.n)) out.push([p.getX(v), p.getY(v), p.getZ(v)]); } return out; };
  const white = read(parts.filter(o=> /EyeWhite/.test(o.nm))), face = read(parts.filter(o=> /Face_00_SKIN/.test(o.nm))); if(!white.length || !face.length) return;
  const mz = l=> l.reduce((a, p)=> a + p[2], 0)/l.length, dir = mz(white) >= mz(face) ? 1 : -1, eyes = _eyeInfo(white), done = new Map();
  for(const o of parts){ const p = o.n.geometry.attributes.position; let set = done.get(p); if(!set) done.set(p, set = new Set());
    for(const v of verts(o.n)){ if(set.has(v)) continue; set.add(v); const c = _eyeWarp(eyes, p.getX(v), p.getY(v), p.getZ(v), dir); if(c){ p.setX(v, c[0]); p.setY(v, c[1]); } }
    p.needsUpdate = true; }
}
function _vrmPrep(scene3, key){`);
rep("try{ _vrmNose(scene3); }", "try{ _vrmBigEyes(scene3); } catch(e){ console.warn('VRM eyes', e); }\n  try{ _vrmNose(scene3); }");
fs.writeFileSync(f, h);
