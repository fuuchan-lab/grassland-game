// ===== 女性の髪型 と 目のハイライト（patch38 が index.html に差し込む）=====
// 髪型（特徴を調べたうえで）:
//  ・標準（既存）: 今までの髪。あご先までの髪に、背中までのポニーテール。
//  ・ショート: ボブより短く、耳と襟足が見える長さ（あごより上で切りそろえる）。前髪と頭の形はそのまま。
//  ・ツインテール: 結び目が耳より上（正統派）で左右に1本ずつ。毛先は胸〜腰のあたりまで垂れる。結んだぶん、横と後ろの髪は短くなる。
//  ・ストレートロング: 胸より下まである長い髪。まっすぐ下へ落ち、すそは少し広がる。前の髪は肩の前へ。
//  ・三つ編み: 3本の束を交互に編みこんだ、ひとつ結びのおさげ。束が斜めにかさなって見える。毛先は細くなってゴムでとめる。
// 実装: 髪（HairBack と Hair）と PONYTAIL を別メッシュにして、三角形の取りのぞきや頂点の動きで形を変える。三つ編みは束の玉をならべて作る。
// 目のハイライト: 黒目の上に、大きな丸い光と小さな丸い光（アニメの目のような反射）を重ねる。まばたきや痛がる顔では消える。
var hairId = 'std';
const HAIR_STYLES = {std:'標準（既存）', short:'ショート', twin:'ツインテール', long:'ストレートロング', braid:'三つ編み'};
const HAIR_TW = {s:[.8,.8,.8], rz:.22, ry:0, off:[.12,-.05,.15]};                                      // ツインテールの付け根: 耳より少し上、横
const isLock = (x, z)=> Math.abs(x) > .072 && z > -.02;                                              // 顔の横にたれる横髪（耳の前の細い毛束）。切るときも、のばすときも、そのまま残す
function _vget(a, k, v){ return k === 0 ? a.getX(v) : k === 1 ? a.getY(v) : k === 2 ? a.getZ(v) : a.getW(v); }
function hairInit(rig, D, mesh, skel){
  const nm = D.mats.map(m=>m.n), gHair = nm.findIndex(n=>/_Hair_00_HAIR/.test(n)), gBack = nm.findIndex(n=>/HairBack/.test(n)), gP = nm.findIndex(n=>/^PONYTAIL/.test(n)), gB = nm.findIndex(n=>/^PONYBAND/.test(n));
  if(gP < 0 || gHair < 0) return;
  const geo = mesh.geometry, P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, SI = geo.attributes.skinIndex, SW = geo.attributes.skinWeight, I = geo.index, G = geo.groups;
  const mk = (gl)=>{                                                                                   // 指定の素材グループから、独立した頂点リストを作る
    const map = new Map(), vs = [], tris = [];
    gl.forEach((gx, gk)=>{ const gr = G[gx], t = []; for(let k=gr.start;k<gr.start+gr.count;k++){ const v = I.getX(k); let n = map.get(v); if(n === undefined){ n = vs.length; map.set(v, n); vs.push(v); } t.push(n); } tris.push(t); });
    const nv = vs.length, bp = new Float32Array(nv*3), bn = new Float32Array(nv*3), uv = new Float32Array(nv*2), si = new Uint16Array(nv*4), sw = new Float32Array(nv*4);
    vs.forEach((v, n)=>{ bp[n*3] = P.getX(v); bp[n*3+1] = P.getY(v); bp[n*3+2] = P.getZ(v); bn[n*3] = N.getX(v); bn[n*3+1] = N.getY(v); bn[n*3+2] = N.getZ(v); uv[n*2] = U.getX(v); uv[n*2+1] = U.getY(v);
      for(let a=0;a<4;a++){ si[n*4+a] = _vget(SI, a, v); sw[n*4+a] = _vget(SW, a, v); } });
    return {nv, bp, bn, uv, si, sw, tris, gl};
  };
  const newMesh = (S)=>{
    const g = new THREE.BufferGeometry(), pos = new Float32Array(S.bp), nor = new Float32Array(S.bn);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(S.uv, 2));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(S.si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(S.sw, 4)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(S.tris.reduce((a, t)=>a + t.length, 0)), 1));
    const m = new THREE.SkinnedMesh(g, S.gl.map(i=> rig.mats[i])); m.frustumCulled = false; m.visible = false; rig.root.add(m); m.bind(skel, mesh.matrixWorld);
    return {m, g, pos, nor, S};
  };
  const hairGl = [gBack, gHair].filter(i=>i >= 0), A = newMesh(mk(hairGl)), pcl = [newMesh(mk([gP, gB].filter(i=>i >= 0))), newMesh(mk([gP, gB].filter(i=>i >= 0)))];
  // 髪の素材から、色をそろえる基準のUV（三つ編み用）
  let ux = 0, uy = 0; { const gr = G[gHair], v = I.getX(gr.start + Math.floor(gr.count/6)*3); ux = U.getX(v); uy = U.getY(v); }                  // 髪の頂点のUVをそのまま使う（平均だと透明な部分に当たることがある）
  const setTris = (cl, filter)=>{                                                                      // 三角形を選んで、グループを作り直す
    const S = cl.S, out = []; cl.g.clearGroups(); let st = 0;
    S.tris.forEach((t, gk)=>{ const s0 = out.length; for(let k=0;k<t.length;k+=3){ const a = t[k], b = t[k+1], c = t[k+2]; if(!filter || filter((S.bp[a*3+1] + S.bp[b*3+1] + S.bp[c*3+1])/3, (S.bp[a*3+2] + S.bp[b*3+2] + S.bp[c*3+2])/3, (S.bp[a*3] + S.bp[b*3] + S.bp[c*3])/3)) out.push(a, b, c); } cl.g.addGroup(s0, out.length - s0, gk); });
    cl.g.setIndex(new THREE.BufferAttribute(new Uint32Array(out), 1));
  };
  const hairReset = ()=>{ A.pos.set(A.S.bp); A.nor.set(A.S.bn); A.g.attributes.position.needsUpdate = true; A.g.attributes.normal.needsUpdate = true; };
  const hairLong = ()=>{                                                                               // すそを下へのばす: 後ろは長く、前は肩の前まで
    const bp = A.S.bp, bn = A.S.bn;
    for(let n=0;n<A.S.nv;n++){ const x = bp[n*3], y = bp[n*3+1], z = bp[n*3+2];
      if(y >= 1.5){ A.pos[n*3] = x; A.pos[n*3+1] = y; A.pos[n*3+2] = z; continue; }
      const fz = Math.max(0, Math.min(1, (z + .06)/.12)), k = 5.6 - 2.2*fz, d = (1.5 - y)*k, y2 = 1.5 - d, sp = 1 + Math.min(.6, d*.9);   // 前(z大)は短め
      A.pos[n*3] = x*sp + Math.sign(x)*Math.min(.05, d*.09)*fz; A.pos[n*3+1] = y2; A.pos[n*3+2] = z*(1 - .25*Math.min(1, d*1.6)) - (1 - fz)*Math.min(.06, d*.14) + fz*Math.min(.02, d*.05); }
    A.g.attributes.position.needsUpdate = true;
  };
  const place = (cl, cfg)=>{                                                                           // ポニーテールの形を、付け根を中心に動かす
    const S = cl.S, bp = S.bp, bn = S.bn; let px = 0, py = 1.57, pz = -.17;
    const mr = cfg.mir ? -1 : 1, cz = Math.cos(cfg.rz*mr), sz = Math.sin(cfg.rz*mr), cy = Math.cos(cfg.ry*mr), sy = Math.sin(cfg.ry*mr);
    for(let n=0;n<S.nv;n++){
      const x = (bp[n*3] - px)*mr*cfg.s[0], y = (bp[n*3+1] - py)*cfg.s[1], z = (bp[n*3+2] - pz)*cfg.s[2];
      const x1 = x*cz - y*sz, y1 = x*sz + y*cz, x2 = x1*cy + z*sy, z2 = -x1*sy + z*cy;
      cl.pos[n*3] = px + cfg.off[0]*mr + x2; cl.pos[n*3+1] = py + cfg.off[1] + y1; cl.pos[n*3+2] = pz + cfg.off[2] + z2;
      const nx = bn[n*3]*mr, ny = bn[n*3+1], nz = bn[n*3+2], a1 = nx*cz - ny*sz, b1 = nx*sz + ny*cz; cl.nor[n*3] = a1*cy + nz*sy; cl.nor[n*3+1] = b1; cl.nor[n*3+2] = -a1*sy + nz*cy; }
    cl.g.attributes.position.needsUpdate = true; cl.g.attributes.normal.needsUpdate = true;
  };
  // --- 三つ編み: 3本の束が交互に前後へ入れかわりながら下へ ---
  let braid = null;
  const buildBraid = ()=>{
    const pos = [], nor = [], uvs = [], idx = [], si = [], sw = [], L = .5, NS = 30, x0 = 0, y0 = 1.5, z0 = -.135;
    const sph = new THREE.SphereGeometry(1, 9, 7), sp = sph.attributes.position, sn = sph.attributes.normal, si0 = sph.index;
    const addBall = (cx, cy, cz, rx, ry, rz, tilt)=>{ const b = pos.length/3, c = Math.cos(tilt), s = Math.sin(tilt);
      for(let i=0;i<sp.count;i++){ const x = sp.getX(i)*rx, y = sp.getY(i)*ry, z = sp.getZ(i)*rz; pos.push(cx + x*c - y*s, cy + x*s + y*c, cz + z);
        const nx = sn.getX(i)/rx, ny = sn.getY(i)/ry, nz = sn.getZ(i)/rz, l = Math.hypot(nx, ny, nz) || 1; nor.push((nx*c - ny*s)/l, (nx*s + ny*c)/l, nz/l); uvs.push(ux, uy); si.push(2, 0, 0, 0); sw.push(1, 0, 0, 0); }
      for(let i=0;i<si0.count;i++) idx.push(b + si0.getX(i)); };
    for(let k=0;k<=NS;k++){ const t = k/NS, y = y0 - t*L, taper = 1 - .55*Math.pow(t, 1.4), amp = .02*taper, ph = t*Math.PI*2*5.5;       // 3本とも、位相をずらして左右に振れる（振れが大きいと前、小さいと後ろ）
      for(let i=0;i<3;i++){ const a = ph + i*Math.PI*2/3, dx = Math.sin(a)*amp, dz = Math.cos(a)*amp*.55, tilt = Math.cos(a)*.55*taper;
        addBall(x0 + dx, y, z0 + dz - t*.012, .0165*taper, .0235, .0155*taper, tilt); } }
    for(let k=0;k<2;k++) addBall(x0, y0 - L - .015 + k*.0, z0 - .012, .014, .02, .013, 0);                                                      // 毛先
    const band = (y, r)=>{ const g = new THREE.TorusGeometry(r, .006, 6, 14).rotateX(Math.PI/2); const b = pos.length/3, tp = g.attributes.position, tn = g.attributes.normal; for(let i=0;i<tp.count;i++){ pos.push(x0 + tp.getX(i), y + tp.getY(i), z0 - .006 + tp.getZ(i)); nor.push(tn.getX(i), tn.getY(i), tn.getZ(i)); uvs.push(.02, .02); si.push(2, 0, 0, 0); sw.push(1, 0, 0, 0); } for(let i=0;i<g.index.count;i++) idx.push(b + g.index.getX(i)); };
    band(y0 + .004, .03); band(y0 - L - .005, .016);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(si), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Float32Array(sw), 4)); g.setIndex(idx);
    const bandMat = new THREE.MeshLambertMaterial({color:0xc7141f, emissive:0x400508}), nb = pos.length/3;
    // ゴムは別素材: 最後の2つのリング分（三角形）だけ赤
    const m = new THREE.SkinnedMesh(g, rig.mats[gHair]); m.frustumCulled = false; m.visible = false; rig.root.add(m); m.bind(skel, mesh.bindMatrix);   // 本体と同じ基準で結ぶ（あとから作ると、その時の世界位置で結んでしまい、はるか遠くに描かれていた）
    const ringTri = 2*g.index.count/g.index.count; void ringTri; void bandMat; void nb;
    return m;
  };
  const origCnt = [gP, gB, gHair, gBack].map(i=> i >= 0 ? G[i].count : 0);
  rig.setHair = id=>{
    if(!HAIR_STYLES[id]) id = 'std'; rig.hairId = id;
    const std = id === 'std';
    [gP, gB, gHair, gBack].forEach((gi, k)=>{ if(gi >= 0) G[gi].count = std ? origCnt[k] : 0; });     // 標準は元の髪をそのまま描く。ほかは別メッシュで描く
    A.m.visible = !std; pcl.forEach(c=> c.m.visible = false); if(braid) braid.visible = false;
    if(std) return;
    hairReset();
    if(id === 'short') setTris(A, (y, z, x)=> y >= 1.455 || isLock(x, z) || (z < -.03 && y >= 1.41));
    else if(id === 'long'){ setTris(A, null); hairLong(); }
    else if(id === 'twin'){ setTris(A, (y, z, x)=> y >= 1.5 || isLock(x, z)); for(let k=0;k<2;k++){ const c = pcl[k]; setTris(c, (y, z)=> z < -.1 && y < 1.6); place(c, Object.assign({mir:k === 1}, HAIR_TW)); c.m.visible = true; } }
    else if(id === 'braid'){ setTris(A, (y, z, x)=> y >= 1.52 || isLock(x, z) || (z < -.03 && y >= 1.41)); if(!braid) braid = buildBraid(); braid.visible = true; }
  };
}
function eyeHLInit(rig, D, mesh){
  const gi = D.mats.findIndex(m=> /EyeIris/.test(m.n)); if(gi < 0 || !rig.by || !rig.by.head) return;
  const geo = mesh.geometry, P = geo.attributes.position, I = geo.index, gr = geo.groups[gi];
  const acc = ()=>({x0:1e9, x1:-1e9, y0:1e9, y1:-1e9, z1:-1e9});
  const S = [acc(), acc()];                                                                            // [左(x<0), 右(x>0)]
  for(let k=gr.start;k<gr.start+gr.count;k++){ const v = I.getX(k), x = P.getX(v), y = P.getY(v), z = P.getZ(v), a = S[x < 0 ? 0 : 1];
    a.x0 = Math.min(a.x0, x); a.x1 = Math.max(a.x1, x); a.y0 = Math.min(a.y0, y); a.y1 = Math.max(a.y1, y); a.z1 = Math.max(a.z1, z); }
  rig.root.updateMatrixWorld(true);
  const head = rig.by.head, hl = [], mat = new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:.96, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-8, polygonOffsetUnits:-8});
  const circ = new THREE.CircleGeometry(1, 20);
  for(const a of S){ if(a.x1 < a.x0) continue;
    const cx = (a.x0 + a.x1)/2, cy = (a.y0 + a.y1)/2, w = a.x1 - a.x0, h = a.y1 - a.y0, z = a.z1 + .0035;
    const add = (dx, dy, r, sy)=>{ const m = new THREE.Mesh(circ, mat); m.scale.set(r, r*sy, 1); m.position.copy(head.worldToLocal(new THREE.Vector3(cx + dx, cy + dy, z))); m.renderOrder = 5; head.add(m); hl.push(m); };
    add(-w*.17, h*.2, w*.15, 1.1);                                                                     // 大きな光（左上）
    add(w*.2, -h*.2, w*.068, 1);                                                                       // 小さな光（右下）
  }
  rig.hlMeshes = hl;
  const sb = rig.setBlink, sh = rig.setHurt;
  if(sb) rig.setBlink = b=>{ sb(b); const v = b < .3 && !rig.hurt; for(const m of hl) m.visible = v; };
  if(sh) rig.setHurt = on=>{ sh(on); for(const m of hl) m.visible = !on; };
}
function refreshHairUI(){
  const fem = typeof skinId !== 'undefined' && skinId === 'female', row = document.getElementById('hairrow'); if(!row) return;
  row.style.display = fem ? '' : 'none';
  document.querySelectorAll('#hairsel button').forEach(b=> b.classList.toggle('on', b.dataset.h === hairId));
}
document.querySelectorAll('#hairsel button').forEach(b=> b.addEventListener('click', e=>{
  e.stopPropagation(); hairId = b.dataset.h; for(const k in skinRigs) if(skinRigs[k].setHair) skinRigs[k].setHair(hairId); saveAvatar(); refreshAvatarUI(); }));
