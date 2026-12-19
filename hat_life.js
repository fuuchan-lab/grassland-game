// ===== 瞬き・帽子（ハット／キャップ／サンタ帽）（patch23 が index.html に差し込む）=====
// 瞬き（人の瞬きの観察）: 約3〜6秒に1回、ときどき2回続けて。まず上まぶたが素早く下りて（約0.08秒）、一瞬とじたまま（約0.04秒）、ゆっくり開く（約0.18秒）。
//  上まぶたが下がると上まつげの線が下まぶたの高さまで下りてきて、目玉（黒目・白目）はまぶたに隠れる。閉じた目は下に丸い線になる。眉は動かさない。
function installBlink(rig, D, idx, pos, base, geo){
  const gl = [], ey = new Set(), ln = new Set();
  D.mats.forEach((mt, mi)=>{ const gr = D.groups[mi], s = /EyeIris|EyeHighlight|EyeWhite/.test(mt.n) ? ey : /Eyeline/.test(mt.n) ? ln : null; if(s) for(let q=gr[0]; q<gr[0]+gr[1]; q++) s.add(idx[q]); });
  rig.eyeV = [...ey]; rig.lashV = [...ln]; rig.blink = 0; if(!rig.eyeV.length) return;
  let yb = 9, yt = -9; for(const v of rig.eyeV){ yb = Math.min(yb, pos[v*3+1]); yt = Math.max(yt, pos[v*3+1]); }
  let lb = 9, lt = -9; for(const v of rig.lashV){ lb = Math.min(lb, pos[v*3+1]); lt = Math.max(lt, pos[v*3+1]); }
  rig.setBlink = b=>{
    if(rig.hurt) return; rig.blink = b;
    for(const v of rig.eyeV){ const i = v*3; pos[i+1] = yb + (base[i+1] - yb)*(1 - .97*b); pos[i+2] = base[i+2] - .01*b; }                 // 目玉は下まぶたのほうへつぶれて隠れる
    for(const v of rig.lashV){ const i = v*3, w = lt > lb ? (base[i+1] - lb)/(lt - lb) : 0; pos[i+1] = base[i+1] - b*(lt - lb)*.92*w*w*(3 - 2*w) ; }   // 上まつげの線が下がってくる
    geo.attributes.position.needsUpdate = true;
  };
}
var _blinkT = 2.5, _blinkU = -1;
function blinkUpdate(rig, dt){
  if(!rig || !rig.setBlink) return;
  if(_blinkU < 0){ _blinkT -= dt; if(_blinkT <= 0) _blinkU = 0; }
  else { _blinkU += dt/.3; if(_blinkU >= 1){ _blinkU = -1; _blinkT = Math.random() < .2 ? .25 : 2.2 + Math.random()*3.8; rig.setBlink(0); return; } }
  const u = _blinkU, b = u < 0 ? 0 : u < .27 ? Math.sin(u/.27*Math.PI/2) : u < .4 ? 1 : (1 + Math.cos((u - .4)/.6*Math.PI))/2;       // 速く閉じ、一瞬とじ、ゆっくり開く
  if(b !== rig.blink) rig.setBlink(b);
}// 帽子: 髪の毛の大きさ（頭の骨についた頂点）を測って、そのサイズに合わせた帽子を頭の骨にのせる
var accHat = '';
function headMeasure(rig){
  if(rig._hm) return rig._hm;
  const D = rig.D, m = rig.root.children.find(c=>c.isSkinnedMesh); if(!D || !m) return null;
  const g = m.geometry, p = g.attributes.position, idx = g.index.array, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, names = D.bones.map(b=>b.n);
  let x1 = 0, y1 = -9, z0 = 9, z1 = -9, n = 0;
  D.mats.forEach((mt, mi)=>{ if(!/HAIR/i.test(mt.n) || /PONY/i.test(mt.n) || /Back/i.test(mt.n)) return; const gr = D.groups[mi]; for(let q=gr[0]; q<gr[0]+gr[1]; q++){ const v = idx[q]; let b = 0, w = 0; for(let k=0;k<4;k++) if(sw[v*4+k] > w){ w = sw[v*4+k]; b = si[v*4+k]; } if(names[b] !== 'head') continue;
    n++; x1 = Math.max(x1, Math.abs(p.getX(v))); y1 = Math.max(y1, p.getY(v)); z0 = Math.min(z0, p.getZ(v)); z1 = Math.max(z1, p.getZ(v)); } });
  if(n < 20) return null;
  let hx = 0, hy = 0, hz = 0; for(let b = rig.by.head; b && b !== rig.root; b = b.parent){ hx += b.position.x; hy += b.position.y; hz += b.position.z; }
  return rig._hm = {T:y1, hx:x1, hd:(z1 - z0)/2, zc:(z0 + z1)/2, H:[hx, hy, hz]};
}
function buildHatMesh(kind, hm){
  const g = new THREE.Group(), R = hm.hx*1.07, Rz = hm.hd*1.07, base = hm.T - hm.hx + .02, Ry = (hm.T - base)*1.1 + .01;
  const M = (c, o)=> new THREE.MeshLambertMaterial(Object.assign({color:c, side:THREE.DoubleSide}, o || {}));
  const add = (geo, mat, x, y, z)=>{ const mesh = new THREE.Mesh(geo, mat); mesh.position.set(x, y, z); g.add(mesh); return mesh; };
  if(kind === 'cap'){                                                    // 野球帽: 丸い6枚はぎの帽体＋前だけのつば＋てっぺんのボタン
    const col = M(0x2a4a8c), dome = add(new THREE.SphereGeometry(1, 28, 16, 0, 6.2832, 0, 1.5708), col, 0, 0, 0); dome.scale.set(R, Ry, Rz);
    for(let i=0;i<6;i++){ const seam = add(new THREE.TorusGeometry(1, .012, 5, 24, Math.PI), M(0x1c3568), 0, 0, 0); seam.scale.set(R*1.002, Ry*1.002, Rz*1.002); seam.rotation.y = i*Math.PI/3; seam.rotation.x = 0; seam.rotation.z = 0; seam.rotation.order = 'YXZ'; seam.rotateOnAxis(new THREE.Vector3(0,0,1), 0); }
    add(new THREE.SphereGeometry(.014, 8, 6), col, 0, Ry*.99, 0);
    const visor = add(new THREE.CylinderGeometry(1, 1, .008, 28, 1, false, -Math.PI/2, Math.PI), M(0x1c3568), 0, -.004, 0); visor.scale.set(R*1.02, 1, Rz + .085); visor.rotation.x = .14;
    add(new THREE.CylinderGeometry(1, 1, .02, 28, 1, true), M(0x1c3568), 0, .004, 0).scale.set(R*1.005, 1, Rz*1.005);          // ふちの帯
  } else if(kind === 'hat'){                                             // フェドラ: つば広・くぼんだ山・太いリボン
    const P = [[1.55,.03],[1.5,.012],[1.25,0],[1.05,0],[1.02,.012],[1,.055],[.97,.12],[.92,.18],[.8,.205],[.55,.19],[.3,.18],[0,.158]].map(a=> new THREE.Vector2(a[0], a[1]));
    const felt = M(0x4b4036), h = add(new THREE.LatheGeometry(P, 36), felt, 0, .012, -.008); h.scale.set(R, 1, Rz); h.rotation.x = -.06;
    const band = add(new THREE.CylinderGeometry(1, 1, .05, 36, 1, true), M(0x8a1a2c), 0, .055, -.008); band.scale.set(R*1.035, 1, Rz*1.035); band.rotation.x = -.06;
  } else if(kind === 'santa'){                                           // サンタ帽: 先がたれ下がる赤い円すい＋白い毛皮のふち＋先の白いぽんぽん
    const SEG = 28, RING = 16, pos = [], idx = [], spine = t=> [0, .02 + .3*t - .16*t*t, -.01 - .17*t*t*(1 + .6*t)];
    for(let i=0;i<=SEG;i++){ const t = i/SEG, P0 = spine(t), P1 = spine(Math.min(1, t + .01)), P2 = spine(Math.max(0, t - .01)); let ty = P1[1] - P2[1], tz = P1[2] - P2[2]; const L = Math.hypot(ty, tz) || 1; ty /= L; tz /= L;
      const r = Math.max(.03, Math.pow(1 - t, .8)), n2 = [0, tz, -ty];
      for(let j=0;j<=RING;j++){ const a = j/RING*Math.PI*2; pos.push(R*r*Math.cos(a), P0[1] + n2[1]*Rz*r*Math.sin(a), P0[2] + n2[2]*Rz*r*Math.sin(a)); } }
    for(let i=0;i<SEG;i++) for(let j=0;j<RING;j++){ const a = i*(RING+1) + j, b = a + RING + 1; idx.push(a, b, a+1, a+1, b, b+1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    add(geo, M(0xc4161c), 0, 0, 0);
    const trim = add(new THREE.TorusGeometry(1, .03, 10, 36), M(0xf4f4f0), 0, .012, -.008); trim.rotation.x = Math.PI/2; trim.scale.set(R*1.06, Rz*1.06, 1);
    const tip = spine(1); add(new THREE.SphereGeometry(.05, 14, 10), M(0xf8f8f4), tip[0], tip[1] - .02, tip[2]);
  }
  g.position.set(-hm.H[0], base - hm.H[1], hm.zc - hm.H[2]); return g;
}
function applyHat(rig){
  if(!rig || !rig.by || !rig.by.head) return;
  if(rig.hatObj){ rig.by.head.remove(rig.hatObj); rig.hatObj = null; }
  if(!accHat) return; const hm = headMeasure(rig); if(!hm) return;
  rig.hatObj = buildHatMesh(accHat, hm); rig.by.head.add(rig.hatObj);
}
