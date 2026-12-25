// patch95: 口角を上げる / 髪にハイライト (v6.5.6 -> v6.5.7)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '6.5.6';", "const GAME_VERSION = '6.5.7';");

// 口の線の両はしを、はっきり分かるくらいに持ち上げる（中央は少し下げて、ほほえんだ口に）
rep("const y = ly + .0019*u*u - .0004;", "const y = ly + .0042*u*u - .001;");

// 髪のハイライト（天使の輪）: 頭のてっぺんから少し下を、毛束にそってギザギザに明るくする
rep("    return new THREE.MeshLambertMaterial(o);\n  });\n  // ダメージ顔",
`    const mt = new THREE.MeshLambertMaterial(o);
    if(/HAIR|^PONYTAIL/.test(m.n)) _hairShine(mt, hairTop);
    return mt;
  });
  // ダメージ顔`);
rep("  const ld = new THREE.TextureLoader();\n  const mats = D.mats.map(m=>{",
`  let hairTop = -9; D.mats.forEach((m, mi)=>{ if(!/_Hair_00_HAIR/.test(m.n)) return; const g = D.groups[mi]; for(let q=g[0]; q<g[0]+g[1]; q++) hairTop = Math.max(hairTop, pos[idx[q]*3+1]); });
  const ld = new THREE.TextureLoader();
  const mats = D.mats.map(m=>{`);
rep("function buildPlayerRig(D){", `function _hairShine(mt, top){
  const c = (top - .062).toFixed(4);
  mt.onBeforeCompile = s=>{
    s.vertexShader = 'varying vec3 vShine;\\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\\n vShine = position;');
    s.fragmentShader = 'varying vec3 vShine;\\n' + s.fragmentShader.replace('#include <tonemapping_fragment>',
      '{ float a = atan(vShine.x, vShine.z); float yc = ' + c + ' + .007*sin(a*19.) + .004*sin(a*47.); float k = smoothstep(.017, .003, abs(vShine.y - yc)) * (.55 + .45*sin(a*63. + 1.7)) * (.7 + .3*sin(a*11.)); gl_FragColor.rgb += max(k, 0.) * vec3(.30, .27, .32); }\\n#include <tonemapping_fragment>');
  };
  mt.customProgramCacheKey = ()=> 'hairShine' + c;
}
function buildPlayerRig(D){`);
// 唇と口のまわりも同じ曲線で曲げる（平らな唇の線が残って二重にならないように）
rep("shut.set([x, ny, z + (surf(v) - z)*w], n*3);", "shut.set([x, ny + (.0042*Math.min(1, (x/(lw*.92))*(x/(lw*.92))) - .001)*Math.max(0, w), z + (surf(v) - z)*w], n*3);");
// 帽子用の処理がハイライトを上書きしないように、前の処理に重ねる
rep("mat.onBeforeCompile = sh=>{ Object.assign(sh.uniforms, U);\n        sh.vertexShader = 'uniform float uHatOn;", "const prev = mat.onBeforeCompile, key = mat.customProgramCacheKey(); mat.customProgramCacheKey = ()=> key + 'hat'; mat.onBeforeCompile = sh=>{ prev.call(mat, sh); Object.assign(sh.uniforms, U);\n        sh.vertexShader = 'uniform float uHatOn;");

// まつげ: 上まぶたの線に沿って毛を一本ずつ生やす（女性は本数も長さも多め）。まばたきや痛い顔では一緒に下りる
rep("installMouth(rig, D, idx, pos, base, geo);", "installMouth(rig, D, idx, pos, base, geo);\n  _installLashes(rig, D, pos, geo);");
rep("function buildPlayerRig(D){", `function _installLashes(rig, D, pos, geo){
  if(!rig.lashV || !rig.lashV.length) return;
  const fem = !!D.nb, N = fem ? 13 : 8, len = fem ? .0085 : .0048, wid = fem ? .0013 : .001;
  const hairs = [];
  for(const sg of [1, -1]){
    const L = rig.lashV.filter(v=> Math.sign(pos[v*3]) === sg); if(!L.length) continue;
    let x0 = 9, x1 = -9; for(const v of L){ const ax = Math.abs(pos[v*3]); x0 = Math.min(x0, ax); x1 = Math.max(x1, ax); }
    for(let k=0;k<N;k++){ const t = (k + .5)/N, ax = x0 + (x1 - x0)*(.12 + .84*t); const bin = L.filter(v=> Math.abs(Math.abs(pos[v*3]) - ax) <= (x1 - x0)*.08).sort((a, b)=> pos[a*3+1] - pos[b*3+1]); let top = bin.length ? bin[0] : -1; for(const v of bin){ if(pos[v*3+1] - pos[top*3+1] > .0035) break; top = v; }
      if(top >= 0) hairs.push({v:top, sg, out:-.25 + 1.15*t, l:len*(.6 + .55*Math.sin(t*2.4))}); }
  }
  rig.root.updateMatrixWorld(true); const hp = rig.by.head.getWorldPosition(new THREE.Vector3()).sub(rig.root.getWorldPosition(new THREE.Vector3()));
  const arr = new Float32Array(hairs.length*9), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const put = ()=>{ const down = rig.hurt ? 1 : (rig.blink || 0);
    hairs.forEach((h, i)=>{ const x = pos[h.v*3] - hp.x, y = pos[h.v*3+1] - hp.y - .0004, z = pos[h.v*3+2] - hp.z + .0012, dx = h.sg*h.out*h.l*.8, dy = h.l*(.8 - 1.35*down);
      arr.set([x - wid, y, z, x + wid, y, z, x + dx, y + dy, z + h.l*.55], i*9); });
    g.attributes.position.needsUpdate = true; };
  put();
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({color:0x120a08, side:THREE.DoubleSide})); m.name = 'lashes'; m.frustumCulled = false; rig.by.head.add(m); rig.lashMesh = m;
  for(const name of ['setBlink', 'setHurt', 'setEyeShape']){ const f = rig[name]; if(f) rig[name] = a=>{ f(a); put(); }; }
}
function buildPlayerRig(D){`);
// ---- 村人（VRM）にも同じ口角・まつげ・髪のハイライト（読み込んだ元のモデルに一度だけ） ----
rep("l.needsUpdate = true; return _vvCache[key] = l;", "l.onBeforeCompile = m.onBeforeCompile; l.customProgramCacheKey = m.customProgramCacheKey; l.needsUpdate = true; return _vvCache[key] = l;");
rep("function _vrmPrep(scene3, key){", `function _vrmFaceExtra(scene3, key){
  scene3.updateMatrixWorld(true);
  const all = []; scene3.traverse(n=>{ if(n.isMesh) all.push(n); });
  const name = n=> (Array.isArray(n.material) ? n.material[0] : n.material).name || "";
  const find = re=> all.filter(n=> re.test(name(n)));
  const verts = m=>{ const g = m.geometry, i = g.index; return i ? [...new Set(i.array)] : [...Array(g.attributes.position.count).keys()]; };
  const bones = {}; scene3.traverse(n=>{ if(n.isBone) bones[n.name] = n; }); const head = bones["J_Bip_C_Head"]; if(!head) return;
  const acc = scene3.userData.acc || (scene3.userData.acc = []), fem = key !== "man", V = new THREE.Vector3();
  const toHead = (mesh, list)=>{ const out = []; for(let i=0;i<list.length;i+=3){ V.set(list[i], list[i+1], list[i+2]); mesh.localToWorld(V); head.worldToLocal(V); out.push(V.x, V.y, V.z); } return out; };
  const push = (mesh, list, index, mat)=>{ const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(toHead(mesh, list), 3)); if(index) g.setIndex(index); g.computeVertexNormals(); acc.push({bone:"J_Bip_C_Head", geo:g, mat}); };
  // 髪のハイライト
  let top = -9; for(const n of find(/Hair_00_HAIR/)){ const p = n.geometry.attributes.position; for(const v of verts(n)) top = Math.max(top, p.getY(v)); }
  for(const n of all) for(const m of (Array.isArray(n.material) ? n.material : [n.material])) if(/_HAIR/.test(m.name || "")){ _hairShine(m, top); m.needsUpdate = true; }
  // 口角
  const face = find(/Face_00_SKIN/)[0], mouth = find(/FaceMouth/)[0];
  if(face && mouth){
    const p = face.geometry.attributes.position, ix = face.geometry.index.array, mp = mouth.geometry.attributes.position, mv = verts(mouth);
    let my = 0; for(const v of mv) my += mp.getY(v); my /= mv.length;
    const kv = v=> Math.round(p.getX(v)*1e5) + "," + Math.round(p.getY(v)*1e5) + "," + Math.round(p.getZ(v)*1e5), edge = new Map();
    for(let q=0;q<ix.length;q+=3) for(let e=0;e<3;e++){ const a = ix[q+e], b = ix[q+(e+1)%3], ka = kv(a), kb = kv(b); if(ka === kb) continue; const k = ka < kb ? ka + "|" + kb : kb + "|" + ka, o = edge.get(k); if(o) o.n++; else edge.set(k, {n:1, a, b}); }
    const lip = []; for(const e of edge.values()) if(e.n === 1) for(const v of [e.a, e.b]) if(Math.abs(p.getX(v)) < .03 && Math.abs(p.getY(v) - my) < .012 && p.getZ(v) > .03) lip.push(v);
    let ly = 0, lw = 0; for(const v of lip){ ly += p.getY(v); lw = Math.max(lw, Math.abs(p.getX(v))); }
    if(lip.length && lw > .004){
      ly /= lip.length;
      const bend = x=> .0042*Math.min(1, (x/(lw*.92))*(x/(lw*.92))) - .001;
      const zAt = x=>{ let z = 0, d = 9; for(const v of lip){ const dd = Math.abs(p.getX(v) - x); if(dd < d - 1e-5){ d = dd; z = p.getZ(v); } else if(dd < d + 1e-5) z = Math.max(z, p.getZ(v)); } return z; };
      const N = 12, lp = [], li = [];
      for(let k=0;k<=N;k++){ const u = k/N*2 - 1, x = u*lw*.92, th = .00085*(1 - u*u*.8), y = ly + bend(x); lp.push(x, y + th, zAt(x) + .0012, x, y - th, zAt(x) + .0012); }
      for(let k=0;k<N;k++){ const a = k*2; li.push(a, a+1, a+2, a+2, a+1, a+3); }
      for(const m of [face, mouth]){ const P = m.geometry.attributes.position; for(const v of verts(m)){ const d = Math.hypot(P.getX(v)/(lw*1.75), (P.getY(v) - ly)/.0135); if(d >= 1 || P.getZ(v) < .03) continue; P.setY(v, P.getY(v) + bend(P.getX(v))*(d < .7 ? 1 : (1 - d)/.3)); } P.needsUpdate = true; }
      push(face, lp, li, new THREE.MeshLambertMaterial({color:0x8c4038, emissive:0x2a100e, side:THREE.DoubleSide, polygonOffset:true, polygonOffsetFactor:-3, polygonOffsetUnits:-3}));
    }
  }
  // まつげ（上まぶたの線に沿って。女性は多め）
  const line = find(/FaceEyeline/)[0];
  if(line){
    const p = line.geometry.attributes.position, lv = verts(line), N = fem ? 13 : 8, len = fem ? .0085 : .0048, wid = fem ? .0013 : .001, pos = [];
    for(const sg of [1, -1]){
      const L = lv.filter(v=> Math.sign(p.getX(v)) === sg); if(!L.length) continue;
      let x0 = 9, x1 = -9; for(const v of L){ const ax = Math.abs(p.getX(v)); x0 = Math.min(x0, ax); x1 = Math.max(x1, ax); }
      for(let k=0;k<N;k++){ const t = (k + .5)/N, ax = x0 + (x1 - x0)*(.12 + .84*t);
        const bin = L.filter(v=> Math.abs(Math.abs(p.getX(v)) - ax) <= (x1 - x0)*.08).sort((a, b)=> p.getY(a) - p.getY(b)); if(!bin.length) continue;
        let top = bin[0]; for(const v of bin){ if(p.getY(v) - p.getY(top) > .0035) break; top = v; }
        const x = p.getX(top), y = p.getY(top) - .0004, z = p.getZ(top) + .0012, l = len*(.6 + .55*Math.sin(t*2.4)), dx = sg*(-.25 + 1.15*t)*l*.8;
        pos.push(x - wid, y, z, x + wid, y, z, x + dx, y + l*.8, z + l*.55); }
    }
    if(pos.length) push(line, pos, null, new THREE.MeshBasicMaterial({color:0x120a08, side:THREE.DoubleSide}));
  }
}
function _vrmPrep(scene3, key){`);
rep("try{ _vrmAcc(scene3, key); _vrmEyes(scene3); if(key === 'man') _vrmAcc2(scene3); }catch(e){ console.warn('VRM acc', e); }", "try{ _vrmAcc(scene3, key); _vrmEyes(scene3); if(key === 'man') _vrmAcc2(scene3); }catch(e){ console.warn('VRM acc', e); }\n  try{ _vrmFaceExtra(scene3, key); }catch(e){ console.warn('VRM face', e); }");
fs.writeFileSync(f, h);
