// v2.4.1（顔）: 人の顔つきをアニメ・VTuber調に。大きな目と虹彩のグラデーション、ひとつながりのまつげ、ほおの赤み、細いあご。巫女の髪を平たい毛束に
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL patch184 anchor count ' + c + ' ' + a.slice(0,80)); t = t.split(a).join(b); }
const lib = fs.readFileSync(path.join(__dirname, 'anime_face.js'), 'utf8').replace(/\r\n/g, '\n');
rep("function buildPlayerRig(D){", lib + "function buildPlayerRig(D){");
// 目を大きく（たてを少し多め）
rep("const EYE_BIG = .12;", "const EYE_BIG = .1;");
rep("return [e.cx + dx*k, e.cy + dy*k];", "return [e.cx + dx*k, e.cy + dy*(1 + (k - 1)*1.15)];");
// あごを細く（目より下を内側へ）。顔の前面だけで、奥へ行くほど弱める
rep("function faceTweak(D, idx, pos, base, nor){", `function _anJaw(e, x, y, z){ if(!e) return x; const t = Math.max(0, Math.min(1, (e.cy - .022 - y)/.055)), w = Math.max(0, Math.min(1, (z - e.z + .075)/.05)); return x*(1 - .045*t*w); }
function _anChin(e, y, z){ if(!e) return y; const lim = e.cy - .046; if(y >= lim) return y; const w = Math.max(0, Math.min(1, (z - e.z + .075)/.05)); return y + Math.min(.0085, (lim - y)*.24)*w; }
function _anSoft(e, x, y, z){ if(!e) return 0; const w = Math.max(0, Math.min(1, (z - e.z + .035)/.025)); return .85*w*Math.max(0, Math.min(1, (1.15 - Math.hypot(x/.075, (y - e.cy + .02)/.085))*2.2)); }
function faceTweak(D, idx, pos, base, nor){`);
rep("    for(const v of group(/Face_00_SKIN|EyeWhite|EyeIris|EyeHighlight|FaceBrow|FaceEyeline/)){ const c = _eyeWarp(eyes, pos[v*3], pos[v*3+1], pos[v*3+2], 1); if(c){ pos[v*3] = base[v*3] = c[0]; pos[v*3+1] = base[v*3+1] = c[1]; } } }",
  "    for(const v of group(/Face_00_SKIN|EyeWhite|EyeIris|EyeHighlight|FaceBrow|FaceEyeline/)){ const c = _eyeWarp(eyes, pos[v*3], pos[v*3+1], pos[v*3+2], 1); if(c){ pos[v*3] = base[v*3] = c[0]; pos[v*3+1] = base[v*3+1] = c[1]; } }\n    for(const v of group(/Face_00_SKIN|FaceMouth/)){ const x = pos[v*3], y = pos[v*3+1], z = pos[v*3+2]; pos[v*3] = base[v*3] = _anJaw(eyes[0], x, y, z); pos[v*3+1] = base[v*3+1] = _anChin(eyes[0], y, z); if(nor){ const a = _anSoft(eyes[0], x, y, z); if(a > 0){ const nx = nor[v*3]*(1 - a), ny = nor[v*3+1]*(1 - a), nz = nor[v*3+2]*(1 - a) + a, l = Math.hypot(nx, ny, nz) || 1; nor[v*3] = nx/l; nor[v*3+1] = ny/l; nor[v*3+2] = nz/l; } } } }");
rep("const nm = (Array.isArray(n.material) ? n.material[0] : n.material).name || ''; if(/Face_00_SKIN|EyeWhite|EyeIris|EyeHighlight|FaceBrow|FaceEyeline/.test(nm)) parts.push({n, nm}); });",
  "const nm = (Array.isArray(n.material) ? n.material[0] : n.material).name || ''; if(/Face_00_SKIN|FaceMouth|EyeWhite|EyeIris|EyeHighlight|FaceBrow|FaceEyeline/.test(nm)) parts.push({n, nm}); });");
rep("const c = _eyeWarp(eyes, p.getX(v), p.getY(v), p.getZ(v), dir); if(c){ p.setX(v, c[0]); p.setY(v, c[1]); } }",
  "const c = _eyeWarp(eyes, p.getX(v), p.getY(v), p.getZ(v), dir); if(c){ p.setX(v, c[0]); p.setY(v, c[1]); } if(/Face_00_SKIN|FaceMouth/.test(o.nm) && dir > 0){ const x = p.getX(v), y = p.getY(v), z = p.getZ(v), nr = o.n.geometry.attributes.normal; p.setX(v, _anJaw(eyes[0], x, y, z)); p.setY(v, _anChin(eyes[0], y, z)); if(nr){ const a = _anSoft(eyes[0], x, y, z); if(a > 0){ const nx = nr.getX(v)*(1 - a), ny = nr.getY(v)*(1 - a), nz = nr.getZ(v)*(1 - a) + a, l = Math.hypot(nx, ny, nz) || 1; nr.setXYZ(v, nx/l, ny/l, nz/l); nr.needsUpdate = true; } } } }");
// 村人（VRM）のまつげ・虹彩・ほお
{ const a = t.indexOf("  // まつげ（上まぶたの線に沿って。女性は多め）"), b = t.indexOf("function _vrmPrep(scene3, key){", a);
  if(a < 0 || b < 0 || b - a > 1800) throw new Error('FAIL patch184 vrm lashes');
  t = t.slice(0, a) + `  // まつげ・虹彩・ほおの赤み（アニメ調）
  const headPts = mesh=>{ const p = mesh.geometry.attributes.position; return verts(mesh).map(v=>{ V.fromBufferAttribute(p, v); mesh.localToWorld(V); head.worldToLocal(V); return [V.x, V.y, V.z]; }); };
  const whites = find(/EyeWhite/).flatMap(headPts), eyes = [1, -1].map(sg=>{ const L = whites.filter(v=> v[0]*sg > 0); if(!L.length) return null; let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for(const v of L){ x0 = Math.min(x0, v[0]); x1 = Math.max(x1, v[0]); y0 = Math.min(y0, v[1]); y1 = Math.max(y1, v[1]); } return {sg, cx:(x0 + x1)/2, cy:(y0 + y1)/2, hw:(x1 - x0)/2, hh:(y1 - y0)/2}; });
  const lines = find(/FaceEyeline/).flatMap(headPts), lpos = [];
  for(const e of eyes){ if(!e) continue; const L = lines.filter(v=> v[0]*e.sg > 0); if(!L.length) continue; const pts = [], N = 12;
    for(let k=0;k<=N;k++){ const x = e.cx + e.sg*e.hw*(-.92 + 1.96*k/N), bin = L.filter(v=> Math.abs(v[0] - x) < e.hw*.16 && v[1] > e.cy - e.hh*.2).sort((p, q)=> p[1] - q[1]); if(!bin.length) continue; let top = bin[0]; for(const v of bin){ if(v[1] - top[1] > .0035) break; top = v; } pts.push([x, top[1], top[2]]); }
    _anLash(lpos, pts, e.sg, fem, 0); }
  if(lpos.length){ const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(lpos, 3)); g.computeVertexNormals(); acc.push({bone:"J_Bip_C_Head", geo:g, mat:new THREE.MeshBasicMaterial({color:0x1c1012, side:THREE.DoubleSide})}); }
  if(face){ const b = _anBlush(headPts(face), eyes); acc.push({bone:"J_Bip_C_Head", geo:b.geo, mat:b.mat}); }
  for(const n of find(/EyeIris/)){ const p = n.geometry.attributes.position; let y0 = 9, y1 = -9; for(const v of verts(n)){ y0 = Math.min(y0, p.getY(v)); y1 = Math.max(y1, p.getY(v)); } for(const m of (Array.isArray(n.material) ? n.material : [n.material])) if(/EyeIris/.test(m.name || "")) _anIris(m, (y0 + y1)/2, (y1 - y0)/2); }
}
` + t.slice(b); }
// プレイヤー（と同じ形の人）のまつげ・虹彩・ほお
{ const a = t.indexOf("function _installLashes(rig, D, pos, geo){"), m2 = "f(a); put(); }; }\n}\n", e2 = t.indexOf(m2, a), b = e2 < 0 ? -1 : e2 + m2.length;
  if(a < 0 || b < 0 || b - a > 3000) throw new Error('FAIL patch184 player lashes ' + (b - a));
  t = t.slice(0, a) + `function _installLashes(rig, D, pos, geo){
  if(!rig.lashV || !rig.lashV.length) return;
  const fem = !!D.nb, eyes = [], sides = [];
  for(const sg of [1, -1]){
    const L = rig.lashV.filter(v=> Math.sign(pos[v*3]) === sg), E = rig.eyeV.filter(v=> Math.sign(pos[v*3]) === sg); if(!L.length || !E.length) continue;
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for(const v of E){ x0 = Math.min(x0, pos[v*3]); x1 = Math.max(x1, pos[v*3]); y0 = Math.min(y0, pos[v*3+1]); y1 = Math.max(y1, pos[v*3+1]); }
    const e = {sg, cx:(x0 + x1)/2, cy:(y0 + y1)/2, hw:(x1 - x0)/2, hh:(y1 - y0)/2}, ids = [], N = 12; eyes.push(e);
    for(let k=0;k<=N;k++){ const x = e.cx + sg*e.hw*(-.92 + 1.96*k/N), bin = L.filter(v=> Math.abs(pos[v*3] - x) < e.hw*.16 && pos[v*3+1] > e.cy - e.hh*.2).sort((p, q)=> pos[p*3+1] - pos[q*3+1]); if(!bin.length) continue; let top = bin[0]; for(const v of bin){ if(pos[v*3+1] - pos[top*3+1] > .0035) break; top = v; } ids.push([x, top]); }
    sides.push({sg, ids}); }
  rig.root.updateMatrixWorld(true); const hp = rig.by.head.getWorldPosition(new THREE.Vector3()).sub(rig.root.getWorldPosition(new THREE.Vector3()));
  const build = down=>{ const out = []; for(const s of sides) _anLash(out, s.ids.map(([x, v])=> [x - hp.x, pos[v*3+1] - hp.y, pos[v*3+2] - hp.z]), s.sg, fem, down); return out; };
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(build(0), 3));
  const put = ()=>{ const a = build(rig.hurt ? 1 : (rig.blink || 0)), A = g.attributes.position; if(a.length === A.array.length){ A.array.set(a); A.needsUpdate = true; } };
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({color:0x1c1012, side:THREE.DoubleSide})); m.name = 'lashes'; m.frustumCulled = false; rig.by.head.add(m); rig.lashMesh = m;
  const fi = D.mats.findIndex(x=> /Face_00_SKIN/.test(x.n));
  if(fi >= 0 && geo.groups[fi]){ const ix = geo.index.array, gr = geo.groups[fi], set = new Set(); for(let q=gr.start;q<gr.start+gr.count;q++) set.add(ix[q]);
    const b = _anBlush([...set].map(v=> [pos[v*3] - hp.x, pos[v*3+1] - hp.y, pos[v*3+2] - hp.z]), eyes.map(e=> ({cx:e.cx - hp.x, cy:e.cy - hp.y, hh:e.hh}))), bm = new THREE.Mesh(b.geo, b.mat); bm.frustumCulled = false; rig.by.head.add(bm); }
  if(rig.iris){ const ii = D.mats.findIndex(x=> /EyeIris/.test(x.n)), gr = geo.groups[ii], ix = geo.index.array; let y0 = 9, y1 = -9; for(let q=gr.start;q<gr.start+gr.count;q++){ y0 = Math.min(y0, pos[ix[q]*3+1]); y1 = Math.max(y1, pos[ix[q]*3+1]); } _anIris(rig.iris, (y0 + y1)/2, (y1 - y0)/2); }
  for(const name of ['setBlink', 'setHurt', 'setEyeShape']){ const f = rig[name]; if(f) rig[name] = a=>{ f(a); put(); }; }
}
` + t.slice(b); }
// ハイライトを大きく
rep("for(const [dx, dy, r] of [[-.3*rx, .36*ry, .34*ra], [.32*rx, -.4*ry, .16*ra]])", "for(const [dx, dy, r] of [[-.3*rx, .36*ry, .23*ra], [.32*rx, -.4*ry, .11*ra]])");
// 肌は影の少ない明るい塗り（アニメ調）
rep("l.color.setRGB(1, .94, .885); l.emissive.setHex(0x40342e); }", "l.color.setRGB(.72, .69, .67); l.emissive.setRGB(.38, .33, .31); l.emissiveMap = l.map; }");
rep("o.color = new THREE.Color(1, .935, .875); o.emissiveIntensity = .3;", "o.color = new THREE.Color(.76, .73, .71); o.emissiveIntensity = .4;");
// 襟元の素肌は、顔の肌と同じ色にする
rep("const skin = mk(0xdcbba6, '', 4); skin.emissive.setHex(0x2a1b14);", "const skin = mk(0xdcbba6, '', 4); skin.emissive.setHex(0x2a1b14); _anSkinLike(scene3, skin);");
rep("function _anBlush(face, eyes){", `function _anSkinLike(scene3, mat){
  let src = null; scene3.traverse(n=>{ if(n.isMesh && !src) for(const m of [].concat(n.material)) if(/Face_00_SKIN/.test(m.name || '') && m.map && m.map.image) src = m; }); if(!src) return;
  const cv = document.createElement('canvas'); cv.width = cv.height = 32; const c = cv.getContext('2d'); c.drawImage(src.map.image, 0, 0, 32, 32); const d = c.getImageData(0, 0, 32, 32).data;
  let r = 0, g = 0, b = 0, n = 0; for(let i=0;i<d.length;i+=4) if(d[i+3] > 200){ r += d[i]; g += d[i+1]; b += d[i+2]; n++; }
  if(!n) return; const avg = new THREE.Color(r/n/255, g/n/255, b/n/255); mat.color.copy(src.color).multiply(avg); mat.emissive.copy(src.emissive).multiply(avg);
}
function _anBlush(face, eyes){`);
// VTuber らしい髪と瞳の色（村人。巫女・侍・村長・鍛冶屋はこれまでどおり）
rep("  return {g, vrm:true, bones, rest:src.userData.rest, female, vrole:role};", `  if(!role || role === 'farmer'){ const pick = a=> a[Math.floor(Math.random()*a.length)], hc = pick(_AN_HAIR), ec = pick(_AN_EYES);
    root.traverse(n=>{ if(!n.isMesh) return; const ms = [].concat(n.material), out = ms.map(m=> /HAIR|FaceBrow/.test(m.name || '') ? _vrmVarMat(m, hc) : /EyeIris/.test(m.name || '') ? _vrmVarMat(m, ec) : m); n.material = Array.isArray(n.material) ? out : out[0]; }); }
  return {g, vrm:true, bones, rest:src.userData.rest, female, vrole:role};`);
rep("const _vvCache = {};", "const _vvCache = {};\nconst _AN_HAIR = ['#25252a', '#5a3a28', '#8a5a34', '#c9a468', '#38466e', '#6a3346', '#7d7f8a', '#3f5a4e', '#b5663c'], _AN_EYES = ['#8a5a30', '#3d6fb4', '#3f8a62', '#a8454c', '#7453a8', '#b8862c'];");
rep("イービルオウルはフクロウらしい姿になった'", "イービルオウルはフクロウらしい姿になった。人の顔つきはアニメ調になり、村人の髪と瞳の色が増えた'");
// 巫女は切れ長の目
rep("_mkMerge(g);", "_mkKireme(g, bones); _mkMerge(g);");
rep("const mat = new THREE.MeshBasicMaterial({color:0xffffff}); mat.polygonOffset = true;", "const mat = new THREE.MeshBasicMaterial({color:0xffffff}); mat.name = 'anHi'; mat.polygonOffset = true;");
rep("acc.push({bone:\"J_Bip_C_Head\", geo:g, mat:new THREE.MeshBasicMaterial({color:0x1c1012, side:THREE.DoubleSide})});", "acc.push({bone:\"J_Bip_C_Head\", geo:g, mat:Object.assign(new THREE.MeshBasicMaterial({color:0x1c1012, side:THREE.DoubleSide}), {name:'anLash'})});");
// 顔の奥行き（プレイヤー）
rep("    for(const v of group(/Face_00_SKIN|FaceMouth/)){ const x = pos[v*3]", "    for(const v of group(/Face_00_SKIN|FaceMouth|EyeWhite|EyeIris|EyeHighlight|FaceBrow|FaceEyeline/)) pos[v*3+2] = base[v*3+2] = _anDepth(eyes[0], pos[v*3], pos[v*3+1], pos[v*3+2]);\n    for(const v of group(/Face_00_SKIN|FaceMouth/)){ const x = pos[v*3]");
// 顔の奥行き（村人）
rep("if(/Face_00_SKIN|FaceMouth/.test(o.nm) && dir > 0){", "if(dir > 0) p.setZ(v, _anDepth(eyes[0], p.getX(v), p.getY(v), p.getZ(v)));\n      if(/Face_00_SKIN|FaceMouth/.test(o.nm) && dir > 0){");
// 口（村人）
{ const a = t.indexOf("      const N = 12, lp = [], li = [];\n      for(let k=0;k<=N;k++){ const u = k/N*2 - 1, x = u*lw*.92"), m = "polygonOffsetFactor:-3, polygonOffsetUnits:-3}));\n", b = t.indexOf(m, a);
  if(a < 0 || b < 0 || b - a > 900) throw new Error('FAIL patch184 vrm mouth');
  t = t.slice(0, a) + "      const skin = verts(face).map(v=> [p.getX(v), p.getY(v), p.getZ(v)]), zf = _anMouthZ(skin, ly); for(const open of [false, true]) for(const q of _anMouth(ly + bend(0), zf, open)) push(face, q.pos, q.idx, Object.assign(_anMouthMat(q.color), {name:open ? 'anOpen' : 'anShut'}));\n" + t.slice(b + m.length); }
// 口（プレイヤー）
{ const a = t.indexOf("  // 閉じた口の線（両はしが細くなる、平らな一本線）"), m = "line.name = 'mouthLine'; rig.by.head.add(line); rig.mouthLine = line;", b = t.indexOf(m, a);
  if(a < 0 || b < 0 || b - a > 1400) throw new Error('FAIL patch184 player mouth');
  t = t.slice(0, a) + `  // 閉じた口のかわりに、アニメ調の口を描く（プレイヤーはいつも閉じている）
  const at = new Map(); all.forEach((v, n)=> at.set(v, n));
  const zf = _anMouthZ(face.map(v=>{ const n = at.get(v); return n === undefined ? [base[v*3], base[v*3+1], base[v*3+2]] : [shut[n*3], shut[n*3+1], shut[n*3+2]]; }), ly);
  rig.root.updateMatrixWorld(true); const hp = rig.by.head.getWorldPosition(new THREE.Vector3()), rp = rig.root.getWorldPosition(new THREE.Vector3()); hp.sub(rp);
  const line = new THREE.Group(), shutG = new THREE.Group(), openG = new THREE.Group(); line.add(shutG, openG); openG.visible = false;
  for(const open of [false, true]) for(const q of _anMouth(ly, zf, open)){ const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(q.pos, 3)); lg.setIndex(q.idx); lg.translate(-hp.x, -hp.y, -hp.z); lg.computeVertexNormals(); (open ? openG : shutG).add(new THREE.Mesh(lg, _anMouthMat(q.color))); }
  ` + t.slice(b); }
// 口のまわりに影の輪ができないように、法線は整えたもののままにする
rep("    nShut.set([m.x, m.y, m.z], n*3);\n", "");
// 口の開け閉め
rep("const m = new THREE.Mesh(a.geo, a.mat); m.frustumCulled = false; b.add(m);", "const m = new THREE.Mesh(a.geo, a.mat); m.frustumCulled = false; if(a.mat.name === 'anOpen') m.visible = false; b.add(m);");
rep("function _vrmPose(o, sw, wave, want){", "function _vrmPose(o, sw, wave, want){\n  _anMouthSet(o, wave);");
rep("function updateMikos(dt){", "function updateMikos(dt){\n  for(const m of mikos) m.talking = !!(_mk.el && _mk.el.style.display !== 'none') && Math.hypot(m.x - player.pos.x, m.z - player.pos.z) < 4;");
// 魔女・人魚も同じ口: 歌う・笑う・唱えるときだけ開く
rep("rig.setMouth = open=>{ if(!rig.hurt) put(!open); };", "rig.setMouth = open=>{ if(rig.hurt) return; openG.visible = !!open; shutG.visible = !open; };");
// 魔女は切れ長の目
rep("ookii:'大きめ'};", "ookii:'大きめ', kire:'切れ長'};");
rep("else if(id === 'hoso'){ dy *= .74; }", "else if(id === 'hoso'){ dy *= .74; }\n      else if(id === 'kire'){ dy = dy*.7 + e.hw*.2*out; if(out > 0) dx *= 1 + .14*out; }");
rep("rig.setHair('long'); if(rig.setEyeShape) rig.setEyeShape('tsuri');", "rig.setHair('long'); if(rig.setEyeShape) rig.setEyeShape('kire');");
rep("o.laughAt = now + 3500; witchLaugh(", "o.laughAt = now + 3500; o.mouthT = 1.5; witchLaugh(");
rep("o.cape.rotation.x = .06 + ", "o.mouthT = Math.max(0, (o.mouthT || 0) - dt); if(o.rig.setMouth) o.rig.setMouth((o.mouthT > 0 || o.chant > 0) && Math.sin(t*17) > -.35);\n  o.cape.rotation.x = .06 + ");
// 魔女: 細めた目に合わせて、ハイライトも目の中へ寄せる
rep("_wiGear(o);", "const hl = rig.hlMeshes || []; for(let i=0;i+1<hl.length;i+=2){ const a = hl[i], b = hl[i+1], cx = (a.position.x + b.position.x)/2, cy = (a.position.y + b.position.y)/2, sg = Math.sign(cx); for(const m of [a, b]){ const dx = m.position.x - cx; m.position.y = cy + (m.position.y - cy)*.45 + .2*dx*sg; m.scale.multiplyScalar(.8); } }\n  _wiGear(o);");
// 巫女: 祈るあいだに使う閉じ目
rep("_mkKireme(g, bones); _mkMerge(g);", "_mkKireme(g, bones); _mkShutEyes(g, bones); _mkMerge(g);");
fs.writeFileSync(f, t); console.log('OK');
