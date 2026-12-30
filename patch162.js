// v2.2.4: 服の突き抜けを直し、描画を軽くする
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
const src = n=> fs.readFileSync(path.join(__dirname, n), 'utf8');
function rep(a,b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('FAIL patch162 anchor count ' + n + ' ' + a.slice(0,80)); t = t.replace(a, ()=> b); }
function cut(a,b,s){ const i = t.indexOf(a), j = t.indexOf(b, i); if(i < 0 || j < 0 || t.indexOf(a, i + 1) >= 0) throw new Error('FAIL patch162 cut ' + a.slice(0,80)); t = t.slice(0, i) + s + t.slice(j); }
rep("const GAME_VERSION = '2.2.3';", "const GAME_VERSION = '2.2.4';");
rep("['2.2.3','2026-12-30',", "['2.2.4','2026-12-30','服が体をすき間なく包むようにした。足を大きく動かしても、スカートから足が突き抜けない。袖から腕がはみ出たり、上着がぎざぎざになったりするのを直した。遠くの草花や木を軽い形で描き、画面の外の魚や鯉の計算をはぶいて、全体を軽くした。遊んでいる途中で Google にログインしても、大きなデータの予備を Google ドライブに置くようにした','Clothes now wrap the body properly: legs no longer poke through skirts, arms no longer show through sleeves, and jackets no longer look jagged. The game runs lighter: distant plants and trees use simpler shapes, and fish and koi outside the view are skipped. Backup copies of large data are now saved to Google Drive even if you sign in while playing.'],\n    ['2.2.3','2026-12-30',");
// スカート: 足が布を突き抜けない（skirt_gpu.js）
cut("// ===== スカートのゆれ（patch52 が", "// ===== 地図（M キー）", src('skirt_gpu.js') + '\n');
rep("P.needsUpdate = true; if(typeof _sk !== 'undefined') _sk.st.delete(p);", "P.needsUpdate = true; p.skHem = undefined;");
// 服の下の肌を少し細くして、布の外へ出ないように
rep("varying vec3 vBind;\\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\\n vBind = position; vArm = aArm;');",
  "varying vec3 vBind; uniform float fOn, fHem; uniform vec4 fNeck, fCut;\\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n vBind = position; vArm = aArm; float fBack = 0.;\n if(fOn > .5){ float ny = min(fNeck.x, fNeck.y - fNeck.z), lo = aArm > .5 ? fCut.z : min(fHem, fCut.y);\n fBack = smoothstep(lo + .01, lo + .06, position.y)*(1. - smoothstep(ny - .05, ny - .01, position.y)); transformed -= normalize(normal)*(aArm > .5 ? .005 : .009)*fBack; }`)\n    .replace('#include <project_vertex>', `#include <project_vertex>\n if(fBack > 0.){ vec4 bk = projectionMatrix*vec4(mvPosition.xy, mvPosition.z - .04*fBack, 1.); gl_Position.z = bk.z*gl_Position.w/bk.w; }`);");
// ↑ 布に隠れる肌は、奥行きだけ4cm後ろにあることにする。腕が袖の外へずれても、布がかならず前に見える（すき間には、服の色の肌が見えるので穴はあかない）
rep("U = {fOn:{value:0},", "U = {fOn:{value:0}, fHem:{value:9},");
// ふだん着とパーカーのズボンの縫い目から、肌の色の点々が見えていた。女の子のふだん着でも、布の下の肌を布の色にして奥へ下げる
rep("U.fOn.value = o === 'default' ? 0 : 1; if(o === 'default') return;", "U.fOn.value = o === 'default' && !fem ? 0 : 1; if(o === 'default' && !fem) return;");
rep("  else if(o === 'dress'){ v = .02;", "  else if(o === 'default'){ v = .02; U.fTop.value.set('#f4f4f4'); U.fBot.value.set('#1c1b19'); sleeve = F.sh - .07; waist = .93; low = .8; leg = .14; }\n  else if(o === 'dress'){ v = .02;");
rep("U.fBot.value.set('#222224'); }\n  else if(o === 'sailorW'", "U.fBot.value.set('#222224'); if(fem){ low = .8; leg = .14; } }\n  else if(o === 'sailorW'");
rep("U.fCut.value.set(waist, low, sleeve, leg);", "U.fCut.value.set(waist, low, sleeve, leg);\n  { const p = rig.pieces && rig.pieces[o]; if(p && fem && o !== 'hoodie' && p.skHem === undefined) _skPrep(p); U.fHem.value = p && p.skHem !== undefined ? p.skHem : 9; }");

// スカートの上端を、上着の中へ差し込む（腰のすき間から肌がのぞかないように）
rep("    const geo = new THREE.BufferGeometry();\n    geo.setAttribute('position', new THREE.BufferAttribute(pos,3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor,3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv,2));\n    geo.setAttribute('skinIndex', new THREE.BufferAttribute(si,4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw,4)); geo.setIndex(new THREE.BufferAttribute(idx,1));\n    G.groups.forEach",
`    const ti = D.nb ? G.mn.indexOf('TARTAN') : -1;
    if(ti >= 0){ const gr = G.groups[ti], vs = new Set(idx.subarray(gr[0], gr[0] + gr[1])); let top = -9, zc = 0, n = 0; for(const v of vs) top = Math.max(top, pos[v*3+1]);
      const ring = [...vs].filter(v=> pos[v*3+1] > top - .012); for(const v of ring){ zc += pos[v*3+2]; n++; } zc /= n;
      for(const v of ring){ pos[v*3] *= .95; pos[v*3+1] += .05; pos[v*3+2] = zc + (pos[v*3+2] - zc)*.95; } }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos,3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor,3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv,2));
    geo.setAttribute('skinIndex', new THREE.BufferAttribute(si,4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw,4)); geo.setIndex(new THREE.BufferAttribute(idx,1));
    G.groups.forEach`);
// 髪を体の外へ出す処理（hair_cut.js）が、服まで動かして袖や上着の前をつぶしていた。髪のメッシュに名前を付けて、髪だけを動かす
rep("const m = new THREE.SkinnedMesh(g, S.gl.map(i=> rig.mats[i])); m.frustumCulled", "const m = new THREE.SkinnedMesh(g, S.gl.map(i=> rig.mats[i])); m.name = 'hair'; m.frustumCulled");
rep("const m = new THREE.SkinnedMesh(g, rig.mats[gHair]); m.frustumCulled", "const m = new THREE.SkinnedMesh(g, rig.mats[gHair]); m.name = 'hair'; m.frustumCulled");
// ===== 描画（GPU）=====
// 遠くの草・花・葦・木の幹・竹・りんごは、面を間引いた形で（lod_life.js）
rep("const GRASS = (()=>{", src('lod_life.js') + "const GRASS = (()=>{");
rep("  const tuft = new THREE.BufferGeometry();\n", "  const lod = []; for(let b=0;b<BLADES;b++) _lodStrip(lod, b*(SEGS + 1)*3, SEGS, 3); for(let i=BLADES*SEGS*12 + 6;i<idx.length;i+=6) if((i/6) % 2 || i > idx.length - 13) lod.push(...idx.slice(i, i + 6));\n  const tuft = new THREE.BufferGeometry();\n");
rep("tuft.setIndex(idx); tuft.computeVertexNormals();", "tuft.setIndex(idx); tuft.computeVertexNormals(); _lod(tuft, lod);");
rep("  if(!this.uvs) this.uvs = [];\n  const b = this.pos.length/3;", "  if(!this.uvs){ this.uvs = []; this.lod = []; }\n  const b = this.pos.length/3; _lodStrip(this.lod, b, pts.length - 1, 3);");
rep("g.setIndex(this.idx); g.computeVertexNormals(); g.computeBoundingSphere(); return g;", "g.setIndex(this.idx); g.computeVertexNormals(); return _lod(g, this.lod);");
rep("function _reedMerge(parts){\n  const pos = [], nor = [], col = [];\n  for(const [geo, c] of parts){", "function _reedMerge(parts){\n  const pos = [], nor = [], col = [], lod = [];\n  for(const [geo, c] of parts){ const b0 = pos.length/3, gp = geo.parameters;\n    if(geo.type === 'PlaneGeometry') for(const [r0, r1] of [[0, 2], [2, gp.heightSegments - 1]]) lod.push(b0 + r0*6, b0 + r1*6 + 1, b0 + r0*6 + 2, b0 + r1*6 + 1, b0 + r1*6 + 4, b0 + r0*6 + 2);\n    else if(geo.type === 'CylinderGeometry' || geo.type === 'ConeGeometry') _lodTube(lod, b0, gp.radialSegments, 2);");
rep("function _reedMerge(parts){", "function _reedMerge(parts){                                             // lod: 遠くで描く、少ない面");
cut("  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return out;\n}\nfunction _reedBlade", "function _reedBlade", "  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return _lod(out, lod);\n}\n");
rep("const barkGeo = merge(barkParts, ['position','normal','color','uv']);", "const barkGeo = merge(barkParts, ['position','normal','color','uv']);\n  { const lod = []; let b = 0; for(const g of barkParts){ _lodTube(lod, b, 7, 2); b += g.attributes.position.count; } _lod(barkGeo, lod); }");
rep("const litter = new THREE.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI/2);", "const litter = new THREE.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI/2), culm = _bbCulmGeo(0, 1, 7), cp = culm.attributes.position.count/8; _lodLathe(culm, cp, 7, [0, Math.round(cp*.25), Math.round(cp*.5), Math.round(cp*.75), cp - 1], [0, 2, 4, 6, 7]);");
rep("culm:_bbCulmGeo(0, 1, 7), crown, litter,", "culm, crown, litter,");
rep("CHUNK*.75 + 22); return g;", "CHUNK*.75 + 22); if(geo.userData.lod){ _lod(g, geo.userData.lod.index); } return g;");
rep("P.setXYZ(i, x*k, y, z*k); }\n  const mat = new THREE.MeshPhongMaterial({map:tex, shininess:70,", "P.setXYZ(i, x*k, y, z*k); }\n  _lodLathe(geo, 17, 30, [0, 5, 8, 11, 16], [0, 5, 10, 15, 20, 25, 30]);\n  const mat = new THREE.MeshPhongMaterial({map:tex, shininess:70,");
rep("t.ap = {items, am, sm, taken, zero};", "sm.userData.far = SMALL_D; t.ap = {items, am, sm, taken, zero};");
rep("if(u.ciVer === a.version && u.ciGeo === g) return u.ci;", "const base = g.userData.base || g; if(u.ciVer === a.version && u.ciGeo === base) return u.ci;");
rep("u.ciVer = a.version; u.ciGeo = g; return s;", "u.ciVer = a.version; u.ciGeo = base; return s;");
rep("im.userData.berries = list;", "im.userData.far = SMALL_D; im.userData.berries = list;");
// 枯れ枝と小石: 1本ずつ描いていた（1画面で200回あまり）のを、区画ごとに1回で。乱数の使い方は前と同じ
rep("const m = new THREE.Mesh(STICK_GEO, stickMat); m.position.set(x, y+.04, z); m.rotation.set(rndS(-.08,.08), ry, rndS(-.08,.08)); m.scale.setScalar(sc); m.receiveShadow = true; c.group.add(m);\n      list.push({mesh:m, id, x, z, y});\n    }",
    "THREE.MathUtils.generateUUID(); const m = _litM(x, y+.04, z, rndS(-.08,.08), ry, rndS(-.08,.08), sc);\n      list.push({m, id, x, z, y});\n    }\n    _litPut(c, list, STICK_GEO, stickMat);");
rep("function buildChunkSticks(c){", `const _litO = _quiet(()=> new THREE.Object3D()), _litZ = new THREE.Matrix4().makeScale(0, 0, 0);
function _litM(x, y, z, rx, ry, rz, s){ _litO.position.set(x, y, z); _litO.rotation.set(rx, ry, rz); _litO.scale.setScalar(s); _litO.updateMatrix(); return _litO.matrix.clone(); }
function _litPut(c, list, geo, mat){                                    // 落ちている小物（list の m: 置き方, col: 色）を1つにまとめて置く。拾った分は _litTake で消す
  if(!list.length) return;
  const im = new THREE.InstancedMesh(geo, mat, list.length); im.receiveShadow = true; im.frustumCulled = false; im.userData.far = CHUNK*1.9;
  list.forEach((s, i)=>{ im.setMatrixAt(i, s.m); if(s.col) im.setColorAt(i, s.col); s.im = im; s.i = i; }); c.group.add(im);
}
function _litTake(s){ s.im.setMatrixAt(s.i, _litZ); s.im.instanceMatrix.needsUpdate = true; }
function buildChunkSticks(c){`);
rep("c.group.remove(s.mesh); pickedSticks.add(s.id);", "_litTake(s); pickedSticks.add(s.id);");
rep("const STONE_MATS = [0x8d8a82, 0x9b968a, 0x77746d, 0xa8a398, 0x6e6b66].map(c=> new THREE.MeshLambertMaterial({color:c}));", "const STONE_COLS = [0x8d8a82, 0x9b968a, 0x77746d, 0xa8a398, 0x6e6b66].map(c=>{ THREE.MathUtils.generateUUID(); return new THREE.Color(c); });\nlet _stoneMat = null;");
rep("const m = new THREE.Mesh(STONE_GEOS[Math.floor(Math.random()*3)], STONE_MATS[Math.floor(Math.random()*5)]); m.position.set(sx, sy + .03, sz); m.rotation.set(0, Math.random()*6.283, 0); m.scale.setScalar(.8 + Math.random()*.5); m.receiveShadow = true; c.group.add(m);\n        list.push({mesh:m, id, x:sx, z:sz, y:sy});\n      }\n    }",
    "const gi = Math.floor(Math.random()*3), col = STONE_COLS[Math.floor(Math.random()*5)]; THREE.MathUtils.generateUUID(); const m = _litM(sx, sy + .03, sz, 0, Math.random()*6.283, 0, .8 + Math.random()*.5);\n        list.push({m, col, gi, id, x:sx, z:sz, y:sy});\n      }\n    }\n    if(list.length && !_stoneMat) _stoneMat = new THREE.MeshLambertMaterial();\n    for(let g=0;g<3;g++) _litPut(c, list.filter(s=> s.gi === g), STONE_GEOS[g], _stoneMat);");
rep("c.group.remove(s.mesh); pickedStones.add(s.id);", "_litTake(s); pickedStones.add(s.id);");
// 建物・生き物をまとめた骨の行列は、動いたときだけ GPU へ送る（家や遺跡は、一度送れば済む）
rep("  THREE.Skeleton.prototype.update.call(this);\n  for(let i=0;i<this.bones.length;i++){ let o = this.bones[i]; while(o && o !== this._root){ if(!o.visible){ this.boneMatrices.fill(0, i*16, i*16 + 16); break; } o = o.parent; } }",
    `  const B = this.bones, M = this.boneMatrices; let ch = false;             // もとの部品の行列そのもの（boneInverse は単位行列）
  for(let i=0, j=0;i<B.length;i++, j+=16){
    let o = B[i], on = true; const e = o.matrixWorld.elements; while(o && o !== this._root){ if(!o.visible){ on = false; break; } o = o.parent; }
    for(let k=0;k<16;k++){ const v = on ? Math.fround(e[k]) : 0; if(M[j + k] !== v){ M[j + k] = v; ch = true; } }
  }
  if(ch && this.boneTexture) this.boneTexture.needsUpdate = true;`);
// 道具の絵を作るための2つ目の WebGL は、使い終わったら手放す（スマホの GPU メモリを空ける）
rep("function itemIcon(type){", "var _icoT = 0;\nfunction _icoFree(){ if(!_icoR) return; const r = _icoR; _icoR = null; r.dispose(); r.forceContextLoss(); }\nfunction itemIcon(type){");
rep("_icoR.render(sc, cam); url = _icoR.domElement.toDataURL('image/png');", "_icoR.render(sc, cam); url = _icoR.domElement.toDataURL('image/png'); clearTimeout(_icoT); _icoT = setTimeout(_icoFree, 8000);");
// ===== 毎コマの計算（CPU）=====
rep("const _ciV = new THREE.Vector3(), _ciM", "const _ciM");
cut("  for(const c of [...chunks.values()]){\n    const dd = ", "  if(RUIN_READY) for(const c of chunks.values()) if(c.ruinPending){", `  for(const c of chunks.values()){
    const dd = Math.max(Math.abs(c.cx-pcx), Math.abs(c.cz-pcz));
    if(dd > VIEW_R+1){ disposeChunk(c); continue; }
    if(dd <= GRASS_R){
      if(!c.grass && made < budget){ c.grass = buildGrass(c.cx, c.cz); c.group.add(c.grass); c.flowers = buildFlowers(c.cx, c.cz); for(const f of c.flowers) c.group.add(f); made++; }
      else if(c.grass && !c.grass.visible){ c.grass.visible = true; for(const f of c.flowers) f.visible = true; }
      if(c.grass) c.grass.count = Math.ceil((dd >= 2 ? c.grass.userData.far : dd === 1 ? c.grass.userData.mid : c.grass.userData.full)*_gq.cur.grass);
    }
    else if(c.grass && dd <= GRASS_R + 1){ if(c.grass.visible){ c.grass.visible = false; for(const f of c.flowers) f.visible = false; } }      // すぐ外へ出た区画の草花は、隠して取っておく（境目を行き来しても作り直さない）
    else if(c.grass){ c.group.remove(c.grass); c.grass.dispose(); c.grass = null; for(const f of (c.flowers||[])){ c.group.remove(f); f.dispose(); } c.flowers = null; }
  }
`);
cut("  if(RUIN_READY) for(const c of chunks.values()) if(!c.sticks)", "  if(treesDirty){", "  if(RUIN_READY) for(const c of chunks.values()) if(!c.sticks){ c.sticks = buildChunkSticks(c); c.stones = buildChunkStones(c); }      // 地面の枯れ枝と、川辺の小石\n");
rep("  const sph = new THREE.Sphere(new THREE.Vector3(), CHUNK*1.35);\n", "  const sph = _ucSph;\n");
rep("let _ucKey = '', _ucDone = false; const _ucOff = [];", "let _ucKey = '', _ucDone = false; const _ucOff = [], _ucSph = new THREE.Sphere(new THREE.Vector3(), CHUNK*1.35);");
cut("    for(const o of c.group.children) if(!o.userData.ciSeen) _ciMark(o);", "  }\n}\n// 最初の地形は、スタート地点", `    const near = dc < CHUNK*1.9, far = dc > LOD_D, sh = c.shNear !== near; c.shNear = near;
    for(const o of c.group.children){ const u = o.userData;
      if(!u.ciSeen) _ciMark(o);
      if(u.far || u.under) o.visible = dc < (u.far || CHUNK*1.9);
      if(o.isInstancedMesh){ const g = o.geometry, G = far ? g.userData.lod : g.userData.base; if(G) o.geometry = G; }
      if(sh || u.cast === undefined){ if(u.cast === undefined) u.cast = o.castShadow; o.castShadow = near && u.cast; }
    }
`);
// 画面の上の文字は、変わったときだけ書きかえる（毎コマ書くと、そのたびにブラウザーと翻訳が動く）
rep("  hud.innerHTML = `${area}", "  const hs = `${area}");
rep("N: 音のON/OFF</small>`;\n  if(window.__wind)", "N: 音のON/OFF</small>`; if(hs !== _hudS) hud.innerHTML = _hudS = hs;\n  if(window.__wind)");
rep("function loop(){", "let _hudS = '';\nfunction loop(){");
// 魚と鯉: 画面の外・遠くでは、体をくねらせる計算をしない。同じ輪の点は、ゆれを使い回す
rep("function updateRFish(dt, t){", `const _seeS = new THREE.Sphere();
function _seen(x, y, z, d){ if(d < 12) return true; _seeS.center.set(x, y, z); _seeS.radius = 5; return _pfState().fr.intersectsSphere(_seeS); }      // 直前のコマの視界で見る
function updateRFish(dt, t){`);
cut("    if(dp < 30){ const len = rfSpec(f.sp).len;", "  }\n}\nfunction damageRFish(", `    if(dp < 30 && _seen(f.x, f.y, f.z, dp)){ const len = rfSpec(f.sp).len;      // 尾ほど大きく左右に振る
      for(let n=0;n<2;n++){ const g = f.m.children[n].geometry, P = g.attributes.position, A = P.array, B = g.userData.base; let lz = NaN, lv = 0;
        for(let k=0, e=P.count*3;k<e;k+=3){ const z = B[k+2]; if(z !== lz){ lz = z; const q = Math.max(0, .35 - z/len); lv = Math.sin(f.ph - q*4)*q*q*len*.12; } A[k] = B[k] + lv; } P.needsUpdate = true; } }
`);
rep("    for(const g of koi){ if(g === f) continue; const dx = f.x-g.x, dz = f.z-g.z, d = Math.hypot(dx,dz);", "    for(const g of koi){ if(g === f) continue; const dx = f.x-g.x, dz = f.z-g.z; if(dx > 1.5 || dx < -1.5 || dz > 1.5 || dz < -1.5) continue; const d = Math.hypot(dx,dz);");
rep("    const open = .5 + .5*Math.sin(t*6.9 + f.ph);", "    const kd = Math.hypot(f.x-player.pos.x, f.z-player.pos.z); if(!_seen(f.x, f.y, f.z, kd)) continue; const nrm = kd < 40;\n    const open = .5 + .5*Math.sin(t*6.9 + f.ph);");
rep("bg.attributes.position.needsUpdate = true; bg.computeVertexNormals();", "bg.attributes.position.needsUpdate = true; if(nrm) bg.computeVertexNormals();");
rep("fg.attributes.position.needsUpdate = true; fg.computeVertexNormals();", "fg.attributes.position.needsUpdate = true; if(nrm) fg.computeVertexNormals();");
// ===== 使っていないもの =====
cut("const _cn = (x, y, s)=>{ const f = (a, b)=>{ const k = Math.sin(a*127.1", "const _cf = (x, y, s)=>", "");
{ const i = t.indexOf("const _cf = (x, y, s)=> _cn("), j = t.indexOf('\n', i); if(i < 0) throw new Error('FAIL patch162 _cf'); t = t.slice(0, i) + t.slice(j + 1); }
rep("if(S.st !== 'idle' || true){ const mx", "{ const mx");
rep("'居合斬り':'Iaijutsu', '標準（既存）':'Standard (current)',", "'居合斬り':'Iaijutsu',");
fs.writeFileSync(f, t); console.log('OK');
