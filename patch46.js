// patch46: 高速化と、使っていないコードの整理 (v3.2 -> v3.3)
// 使い方: node patch46.js index.html   ※patch45適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
function cut(from, to){                                                // from の先頭から、to の直前まで（to は残す）を消す
  const i = t.indexOf(from); if(i < 0 || t.indexOf(from, i + 1) >= 0) throw new Error('cut start: ' + from.slice(0, 60));
  const j = t.indexOf(to, i); if(j < 0) throw new Error('cut end: ' + to.slice(0, 60));
  t = t.slice(0, i) + t.slice(j);
}
rep("const GAME_VERSION = '3.2';", "const GAME_VERSION = '3.3';");

// ---------- 高速化 ----------
// (1) 離れた区画の草は、株数を間引く（隣の区画は75%、その外は40%。霧でほとんど見えない距離）
rep("im.count = k; im.instanceMatrix.needsUpdate = true;", "im.count = k; im.userData.full = k; im.userData.mid = Math.ceil(k*.75); im.userData.far = Math.ceil(k*.4); im.instanceMatrix.needsUpdate = true;");
rep("    if(dd > VIEW_R+1){ disposeChunk(c); continue; }\n", "    if(dd > VIEW_R+1){ disposeChunk(c); continue; }\n    if(c.grass) c.grass.count = dd >= 2 ? c.grass.userData.far : dd === 1 ? c.grass.userData.mid : c.grass.userData.full;\n");
// (2) 影を落とすのは、影の範囲（プレイヤーの周囲60m）に届く近くの区画だけ。遠い木や岩は影の描画から外す
rep("for(const c of chunks.values()){ sph.center.copy(c.center); c.group.visible = Math.hypot(c.center.x-px, c.center.z-pz) < CHUNK*1.2 || _frus.intersectsSphere(sph); }",
    "for(const c of chunks.values()){\n    sph.center.copy(c.center); const dc = Math.hypot(c.center.x-px, c.center.z-pz); c.group.visible = dc < CHUNK*1.2 || (dc - CHUNK*.75 < scene.fog.far && _frus.intersectsSphere(sph));\n    const near = dc < CHUNK*1.9;\n    if(c.shNear !== near){ c.shNear = near; for(const o of c.group.children){ if(o.userData.cast === undefined) o.userData.cast = o.castShadow; o.castShadow = near && o.userData.cast; } }\n  }");
// (3) 霧で完全に隠れる遠さ（霧の終わりより外）の区画は描かない
// (4) 毎フレームの区画の洗い出し（配列を作って並べ替え）は、プレイヤーが別の区画に移ったときと、作りかけのときだけ行う
rep("const _frus = new THREE.Frustum(), _pm = new THREE.Matrix4();",
    "const _frus = new THREE.Frustum(), _pm = new THREE.Matrix4();\nlet _ucKey = '', _ucDone = false; const _ucOff = [];\nfor(let dz=-VIEW_R; dz<=VIEW_R; dz++) for(let dx=-VIEW_R; dx<=VIEW_R; dx++) _ucOff.push({dx, dz, d:dx*dx+dz*dz});\n_ucOff.sort((a,b)=> a.d - b.d);                                       // 近いチャンクから");
rep("  const need = [];\n  for(let dz=-VIEW_R; dz<=VIEW_R; dz++) for(let dx=-VIEW_R; dx<=VIEW_R; dx++) need.push({cx:pcx+dx, cz:pcz+dz, d:dx*dx+dz*dz});\n  need.sort((a,b)=> a.d - b.d);                                       // 近いチャンクから\n  for(const n of need){ if(made >= budget) break; if(!chunks.has(n.cx+','+n.cz)){ generateChunk(n.cx, n.cz); made++; } }\n",
    "  if(_ucKey !== pcx + ',' + pcz || !_ucDone){\n    _ucDone = true;\n    for(const o of _ucOff){ const cx = pcx + o.dx, cz = pcz + o.dz; if(chunks.has(cx + ',' + cz)) continue; if(made >= budget){ _ucDone = false; break; } generateChunk(cx, cz); made++; }\n    _ucKey = pcx + ',' + pcz;\n  }\n");

// ---------- 使っていないコードの整理（どこからも呼ばれていないものだけ） ----------
cut("function caveInside(x, z){", "function resolveCaves(p){");
cut("function headRing(rig, y){", "function limbEnd(rig, name){");
{ const i = t.indexOf("function renderGearOld(){"); if(i < 0) throw new Error('renderGearOld'); const j = t.indexOf("\n}\n", i); t = t.slice(0, i) + t.slice(j + 3); }
rep("var _gymBodyTex = null;\n", "");
rep("let gobT = 0;\n", "");
rep("const rustMat = new THREE.MeshStandardMaterial({color:0x7d6a58, metalness:.7, roughness:.62, envMap:swordEnv});\n", "");
rep("const ft = bonE(kn,.03,.018,.1,0,-.42,.05);", "bonE(kn,.03,.018,.1,0,-.42,.05);");
rep("const kband = mesh(new THREE.CylinderGeometry(.03*k", "mesh(new THREE.CylinderGeometry(.03*k");
rep("const rope2 = M(new THREE.CylinderGeometry(.012", "M(new THREE.CylinderGeometry(.012");
fs.writeFileSync(f, t);
