// ===== 道着（男性）・新しいヘッドホン・素手のパンチ（一人称のこぶし）（patch32 が index.html に差し込む）=====
// 道着: 資料どおり「そでなしの白い道着・黒帯・赤いはちまき(うしろに長いたれ)・赤い手ぬの・はだし」。ストリートファイターのリュウの格好を参考にした。
// ヘッドホン: オーバーイヤー型。左右の耳あて(かたい外がわ＋やわらかいクッション)を、頭の上をまたぐヘッドバンドでつなぐ。
var punchSide = 0;
function outfitFor(fem){ return fem ? (outfitId === 'gi' ? 'default' : outfitId) : (outfitId === 'dress' ? 'default' : outfitId === 'bloomers' ? 'gym' : outfitId); }
function _lamb(c, o){ return new THREE.MeshLambertMaterial(Object.assign({color:c, side:THREE.DoubleSide}, o || {})); }
function _rigIdx(rig, re){ let r = -1; rig.D.mats.forEach((m,i)=>{ if(re.test(m.n)) r = i; }); return r; }

// ---------- ヘッドホン ----------
function applyPhones(rig){
  if(!rig || !rig.by || !rig.by.head) return;
  if(rig.pieces && rig.pieces.headphones) rig.pieces.headphones.mesh.visible = false;           // 古いヘッドホンは使わない
  if(rig.phObj){ rig.by.head.remove(rig.phObj); rig.phObj = null; }
  if(!accHP) return; const hm = headMeasure(rig); if(!hm) return;
  const ac = (design && design.acc) || {}, body = ac.hpBody || '#212126', accent = ac.hpAccent || '#cc1a24', dark = 0x0e0e10;
  const g = new THREE.Group(), cy = hm.T - hm.hx*1.3, Rx = hm.hx*.97, Ry = (hm.T - cy) + .028, zb = hm.zc*.0 - .012;
  const arc = (a0, a1, r, mat)=>{ const pts = []; for(let i=0;i<=40;i++){ const a = a0 + (a1 - a0)*i/40; pts.push(new THREE.Vector3(Rx*Math.cos(a), Ry*Math.sin(a), zb)); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, r, 8), mat); g.add(m); return m; };
  arc(.02, Math.PI - .02, .0085, _lamb(body));                                                  // ヘッドバンド（細い金属がわ）
  arc(Math.PI*.3, Math.PI*.7, .0145, _lamb(0x1a1a1e));                                          // 頭に当たるクッション
  arc(Math.PI*.46, Math.PI*.54, .0165, _lamb(accent));                                          // てっぺんの飾り
  for(const sx of [-1, 1]){
    const cup = new THREE.Group(); cup.position.set(sx*(hm.hx*.9 + .02), 0, zb); cup.rotation.z = -sx*.05;
    const add = (geo, mat, x, y, z, rz)=>{ const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if(rz !== undefined) m.rotation.z = rz; cup.add(m); return m; };
    add(new THREE.CylinderGeometry(.054, .054, .036, 28), _lamb(body), 0, -.012, 0, Math.PI/2);                                  // 耳あての外がわ
    add(new THREE.CylinderGeometry(.034, .034, .008, 24), _lamb(accent), sx*.0215, -.012, 0, Math.PI/2);                         // 外がわの飾りの円ばん
    const cu = add(new THREE.TorusGeometry(.043, .0145, 10, 28), _lamb(dark), -sx*.025, -.012, 0); cu.rotation.y = Math.PI/2;      // やわらかいイヤーパッド
    add(new THREE.CylinderGeometry(.0095, .0095, .05, 10), _lamb(body), 0, .034, 0);                                             // ヘッドバンドとつなぐ金具
    g.add(cup);
  }
  g.position.set(-hm.H[0], cy - hm.H[1], hm.zc - hm.H[2]); rig.phObj = g; rig.by.head.add(g);
}

// ---------- 道着 ----------
function headRing(rig, y){                                                                         // 高さ y での、頭(髪・顔)の横断面の広がり
  const D = rig.D, m = rig.root.children.find(c=>c.isSkinnedMesh), g = m.geometry, P = g.attributes.position, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, idx = g.index.array, names = D.bones.map(b=>b.n);
  let x0 = 9, x1 = -9, z0 = 9, z1 = -9, n = 0;
  D.mats.forEach((mt, mi)=>{ if(!/HAIR|_Face_|SKIN/.test(mt.n) || /PONY|Body/.test(mt.n)) return; const gr = D.groups[mi]; for(let q=gr[0]; q<gr[0]+gr[1]; q++){ const v = idx[q]; if(Math.abs(P.getY(v) - y) > .022) continue; let b = 0, w = 0; for(let k=0;k<4;k++) if(sw[v*4+k] > w){ w = sw[v*4+k]; b = si[v*4+k]; } if(names[b] !== 'head') continue;
    x0 = Math.min(x0, P.getX(v)); x1 = Math.max(x1, P.getX(v)); z0 = Math.min(z0, P.getZ(v)); z1 = Math.max(z1, P.getZ(v)); n++; } });
  if(n < 12){ const hm = headMeasure(rig); return {rx:hm.hx*1.04, rz:hm.hd*1.05, zc:hm.zc}; }
  return {rx:(x1 - x0)/2, rz:(z1 - z0)/2, zc:(z1 + z0)/2};
}
function limbEnd(rig, name){                                                                       // ひじ→手の向きと手首・手の位置（骨のローカル座標）を、その骨に付いた肌の頂点から調べる
  const key = '_le_' + name; if(rig[key]) return rig[key];
  const D = rig.D, m = rig.root.children.find(c=>c.isSkinnedMesh); if(!m) return null; const g = m.geometry, P = g.attributes.position, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, names = D.bones.map(b=>b.n), bi = names.indexOf(name);
  const world = n=>{ let x = 0, y = 0, z = 0; for(let b = D.bones.find(q=>q.n === n); b; b = b.p ? D.bones.find(q=>q.n === b.p) : null){ x += b.o[0]; y += b.o[1]; z += b.o[2]; } return [x, y, z]; };
  const o = world(name), body = D.mats.findIndex(mt=>/_Body_/.test(mt.n)), gr = D.groups[body], idx = g.index.array, seen = new Set(), pts = [];
  for(let q=gr[0]; q<gr[0]+gr[1]; q++){ const v = idx[q]; if(seen.has(v)) continue; seen.add(v); for(let k=0;k<4;k++) if(si[v*4+k] === bi && sw[v*4+k] > .5){ pts.push([P.getX(v) - o[0], P.getY(v) - o[1], P.getZ(v) - o[2]]); break; } }
  if(pts.length < 10) return null;
  let d = [0, 0, 0]; pts.forEach(p=>{ d[0] += p[0]; d[1] += p[1]; d[2] += p[2]; }); const far = pts.slice().sort((a, b)=> (a[0]*a[0] + a[1]*a[1] + a[2]*a[2]) - (b[0]*b[0] + b[1]*b[1] + b[2]*b[2])).slice(-Math.ceil(pts.length*.2));
  let c = [0, 0, 0]; far.forEach(p=>{ c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; }); c = c.map(v=>v/far.length);
  const dir = new THREE.Vector3(c[0], c[1], c[2]).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir), qi = q.clone().invert();
  const loc = pts.map(p=>{ const v = new THREE.Vector3(p[0], p[1], p[2]).applyQuaternion(qi); return v; }); let tmax = -9; loc.forEach(v=>{ tmax = Math.max(tmax, v.y); });
  const fit = (t0, t1)=>{ const sel = loc.filter(v=> v.y >= t0*tmax && v.y <= t1*tmax); if(sel.length < 4) return null; const mn = new THREE.Vector3(9, 9, 9), mx = new THREE.Vector3(-9, -9, -9); sel.forEach(v=>{ mn.min(v); mx.max(v); });
    const ctr = mn.clone().add(mx).multiplyScalar(.5), hf = mx.clone().sub(mn).multiplyScalar(.5); return {ctr: ctr.applyQuaternion(q), hf}; };
  const hand = fit(.8, 1.01), wrist = fit(.5, .72); if(!hand || !wrist) return null;
  return rig[key] = {q, hand, wrist};
}function applyGi(rig){
  if(!rig || !rig.D || !rig.by) return;
  const fem = !!rig.D.nb, on = outfitId === 'gi' && !fem, G = gymPrep(rig); if(!G) return;
  const ti = _rigIdx(rig, /Tops/), si = _rigIdx(rig, /Shoes/); if(ti < 0) return; const tm = rig.mats[ti];
  if(!rig._giO) rig._giO = {map:tm.map, em:tm.emissiveMap, col:tm.color.getHex(), emc:tm.emissive.getHex(), emi:tm.emissiveIntensity};
  if(rig.giObjs){ rig.giObjs.forEach(o=> o.parent && o.parent.remove(o)); rig.giObjs = null; rig.giTails = null; }
  if(!on){ if(rig._giOn){ const O = rig._giO; tm.map = O.map; tm.emissiveMap = O.em; tm.color.setHex(O.col); tm.emissive.setHex(O.emc); tm.emissiveIntensity = O.emi; tm.needsUpdate = true; rig._giOn = false; } return; }
  rig._giOn = true; const arr = G.idx.array, P = G.p;
  if(si >= 0) rig.mats[si].visible = false;                                                      // はだし
  if(G.tg){ for(let i=0;i<G.tg[1];i+=3){ const o = G.tg[0] + i, a = arr[o], b = arr[o+1], d = arr[o+2];
      const cx = (P.getX(a) + P.getX(b) + P.getX(d))/3, cyy = (P.getY(a) + P.getY(b) + P.getY(d))/3, cz = (P.getZ(a) + P.getZ(b) + P.getZ(d))/3;
      const sleeve = Math.abs(cx) > .165 && cyy > 1.17, vneck = cz > 0 && cyy > 1.28 && Math.abs(cx) < (cyy - 1.28)*.62, tuck = Math.min(P.getY(a), P.getY(b), P.getY(d)) < .995;
      if(sleeve || vneck || tuck) arr[o+1] = arr[o+2] = a; } }                                    // そでを取り、えりを深いV字にあけ、すそは帯の下に入れる
  G.verts || (G.verts = Object.keys(G.ys).map(Number));
  for(const v of G.verts){ const y = G.oy[v]; if(y < 1.0){ const f = 1 + .17*Math.min(1, (1.0 - y)/.55); P.setX(v, G.ox[v]*f); P.setZ(v, G.oz[v]*f); } }      // ズボンはゆったり広がる
  const white = 0xf3f2ec, bm = G.mat; bm.map = null; bm.emissiveMap = null; bm.color.setHex(white); bm.emissive.setHex(white); bm.emissiveIntensity = .3; bm.needsUpdate = true;
  tm.map = null; tm.emissiveMap = null; tm.color.setHex(white); tm.emissive.setHex(white); tm.emissiveIntensity = .3; tm.needsUpdate = true;
  G.idx.needsUpdate = true; P.needsUpdate = true;
  const objs = [], R = rig.by, blk = _lamb(0x141418), red = _lamb(0xc01818), M = (geo, mat, x, y, z)=>{ const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
  { const belt = new THREE.Group(); belt.position.set(0, .017, .004);                                // 黒帯
    const band = M(new THREE.CylinderGeometry(1, 1, .072, 32, 1, true), blk, 0, 0, 0); band.scale.set(.193, 1, .148); belt.add(band);
    for(const [dy, h] of [[.036, .006], [-.036, .006]]){ const e = M(new THREE.CylinderGeometry(1, 1, h, 32, 1, true), _lamb(0x050507), 0, dy, 0); e.scale.set(.195, 1, .15); belt.add(e); }
    belt.add(M(new THREE.BoxGeometry(.07, .066, .04), blk, .045, 0, .152));                          // むすび目
    for(const [sx, rz, h] of [[.028, .13, .22], [.066, -.1, .18]]){ const t = M(new THREE.BoxGeometry(.034, h, .01), blk, .045 + (sx - .045), -h/2 - .02, .165); t.rotation.z = rz; belt.add(t); }
    R.hips.add(belt); objs.push(belt); }
  const hm = headMeasure(rig);
  if(hm){ const hb = new THREE.Group(), yb = hm.T - .118, Rx = hm.hx*1.035 + .006, Rz = hm.hd*1.06 + .004;       // 赤いはちまき
    const band = M(new THREE.CylinderGeometry(1, 1, .042, 36, 1, true), red, 0, 0, 0); band.scale.set(Rx, 1, Rz); hb.add(band);
    const kn = M(new THREE.SphereGeometry(.02, 10, 8), red, 0, 0, -Rz - .004); hb.add(kn);
    rig.giTails = []; for(const sx of [-1, 1]){ const pv = new THREE.Group(); pv.position.set(sx*.012, 0, -Rz - .006); pv.rotation.set(.35, 0, sx*.22);
      const rb = M(new THREE.PlaneGeometry(.034, .36, 1, 6), red, 0, -.18, 0); pv.add(rb); hb.add(pv); rig.giTails.push(pv); }
    hb.position.set(-hm.H[0], yb - hm.H[1], hm.zc - hm.H[2]); hb.rotation.x = -.06; R.head.add(hb); objs.push(hb); }
  for(const nm of ['foreArmR', 'foreArmL']){ const f = R[nm], L = limbEnd(rig, nm); if(!f || !L) continue;                  // 赤い手ぬの＋赤いグローブ（手の形に合わせてはめる）
    const rw = Math.max(.034, Math.max(L.wrist.hf.x, L.wrist.hf.z)*1.22);
    const w = M(new THREE.CylinderGeometry(rw, rw*.94, .08, 18), red, L.wrist.ctr.x, L.wrist.ctr.y, L.wrist.ctr.z); w.quaternion.copy(L.q); f.add(w); objs.push(w);
    const gl = M(new THREE.SphereGeometry(1, 18, 14), red, L.hand.ctr.x, L.hand.ctr.y, L.hand.ctr.z); gl.quaternion.copy(L.q); gl.scale.set(Math.max(.04, L.hand.hf.x*1.3), Math.max(.05, L.hand.hf.y*1.18), Math.max(.04, L.hand.hf.z*1.3)); f.add(gl); objs.push(gl); }
  rig.giObjs = objs;
}
function giTick(rig, t, a, r){                                                                    // はちまきのたれが歩く・走るとなびく
  if(!rig || !rig.giTails) return;
  rig.giTails.forEach((pv, i)=>{ const s = i ? 1 : -1; pv.rotation.x = .35 + (.35 + .5*r)*a + Math.sin(t*5 + i*1.7)*(.08 + .12*a); pv.rotation.z = s*.22 + Math.sin(t*4.2 + i)*(.06 + .1*a); });
}

// ---------- 素手の一人称（こぶし） ----------
var _fistG = null;
function fistHands(rig, on){                                                                       // 三人称で殴るとき、手を「グー」にする（手の上に、にぎりこぶしの形を重ねて開いた指を隠す）
  if(!rig || !rig.by || !rig.D) return;
  if(!rig._fistH){ rig._fistH = [];
    for(const nm of ['foreArmR', 'foreArmL']){ const f = rig.by[nm], L = limbEnd(rig, nm); if(!f || !L) continue;
      const skin = new THREE.MeshLambertMaterial({color:0xf3d2b4, emissive:0x70503c, emissiveIntensity:.55}), hf = L.hand.hf, g = new THREE.Group();
      g.position.copy(L.hand.ctr); g.quaternion.copy(L.q);
      const w = Math.max(.03, hf.x), th = Math.max(.03, hf.z), len = Math.max(.04, hf.y);
      const M = (geom, sx, sy, sz, x, y, z)=>{ const m = new THREE.Mesh(geom, skin); m.scale.set(sx, sy, sz); m.position.set(x, y, z); g.add(m); return m; };
      const sph = new THREE.SphereGeometry(1, 14, 10);
      M(sph, w*1.12, len*.78, th*1.3, 0, -len*.1, 0);                                                  // にぎった手のひら全体
      for(let k=0;k<4;k++) M(sph, w*.27, len*.3, th*.36, (k - 1.5)*w*.5, len*.5, th*.78);             // 曲げた4本の指（第二関節）
      M(sph, w*.34, len*.34, th*.42, w*.5, len*.18, th*1.12);                                         // 親指を指の上にかぶせる
      g.visible = false; f.add(g); rig._fistH.push(g); } }
  const gi = outfitId === 'gi' && !rig.D.nb, vis = on && !gi && viewMode !== 0;
  for(const g of rig._fistH) g.visible = vis;
}
function fistUpdate(dt, t){
  if(!inv.equipped) heldSwing = Math.max(0, heldSwing - dt);
  fistHands(playerRig, !inv.equipped && !inv.bowEq && heldSwing > 0 && !pstat.dead);
  const show = !inv.equipped && !inv.bowEq && heldSwing > 0 && !bagOpen && viewMode === 0 && !pstat.dead;
  if(!_fistG){ if(!show) return;
    _fistG = new THREE.Group(); _fistG.userData.f = [];
    for(let i=0;i<2;i++){ const f = new THREE.Group(), glove = new THREE.Mesh(new THREE.SphereGeometry(.085, 14, 10), new THREE.MeshLambertMaterial({color:0xe8b896, emissive:0x5a3a28})), arm = new THREE.Mesh(new THREE.CylinderGeometry(.055, .07, .55, 12), new THREE.MeshLambertMaterial({color:0xe8b896, emissive:0x5a3a28}));
      glove.scale.set(1, .9, 1.15); arm.rotation.x = Math.PI/2; arm.position.z = .3; f.add(glove); f.add(arm); f.userData.g = [glove, arm]; _fistG.add(f); _fistG.userData.f.push(f); }
    _fistG.traverse(o=>{ if(o.material){ o.material.depthTest = false; o.renderOrder = 998; } }); camera.add(_fistG); }
  _fistG.visible = show; if(!show) return;
  const gi = outfitId === 'gi' && skinId === 'male';
  _fistG.userData.f.forEach(f=> f.userData.g.forEach(m=>{ m.material.color.setHex(gi ? (m === f.userData.g[0] ? 0xc01818 : 0xf3f2ec) : 0xe8b896); m.material.emissive.setHex(gi ? 0x300808 : 0x5a3a28); }));
  const p = Math.min(1, Math.max(0, 1 - heldSwing/heldMax)), F = _fistG.userData.f, pr = punchSide ? 1 : 0;                 // 0=右こぶし 1=左こぶし
  const x = p < .25 ? 0 : p < .47 ? eo((p - .25)/.22) : p < .6 ? 1 : 1 - eio((p - .6)/.4), c = p < .25 ? eo(p/.25) : p < .47 ? 1 - x : 0;
  for(let i=0;i<2;i++){ const sd = i === 0 ? 1 : -1, f = F[i], mine = i === pr;
    const gx = .24*sd, gy = -.3, gz = -.62;
    if(mine){ f.position.set(gx + (.12*sd - .1*sd*0)*c - (.2*sd)*x, gy - .12*c + .12*x, gz + .25*c - .55*x - .05*x); f.rotation.set(0, -.12*sd*(1 - x), 0); }
    else { f.position.set(gx + .06*sd*x, gy - .1*x, gz + .2*x); f.rotation.set(0, 0, 0); }
    f.rotation.y += 0; }
}
