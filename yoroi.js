// ===== 鎧（patch116 が差し込む）: 屋敷に飾ってある鎧兜を、身につけられる防具にしたもの。人食い熊討伐の報酬 =====
// ※ 前のほうのコードから呼ばれるので、関数宣言と var だけで書く
var YOROI_CUT, YOROI_DUR;
YOROI_CUT = .55; YOROI_DUR = 400;
function yoroiModel(){                                                     // 飾りと同じ形（台は除く）
  const A = new THREE.Group(), part = (geo, mat, x, y, z)=>{ const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); A.add(m); return m; };
  part(new THREE.BoxGeometry(.5, .5, .3), LUX.lac, 0, 1.0, 0); for(let r=0;r<4;r++) part(new THREE.BoxGeometry(.52, .035, .32), LUX.goldM, 0, .82 + r*.13, 0);
  for(let r=0;r<3;r++) part(new THREE.BoxGeometry(.56 + r*.04, .1, .34 + r*.03), r%2 ? LUX.goldM : LUX.lac, 0, .66 - r*.1, 0);
  for(const sg of [-1,1]){ part(new THREE.BoxGeometry(.26, .3, .1), LUX.lac, sg*.4, 1.05, 0).rotation.z = sg*.25; part(new THREE.BoxGeometry(.2, .1, .12), LUX.goldM, sg*.4, 1.2, 0).rotation.z = sg*.25; }
  part(new THREE.SphereGeometry(.17, 14, 10, 0, 6.3, 0, 1.6), LUX.black, 0, 1.42, 0); part(new THREE.CylinderGeometry(.17, .22, .08, 14), LUX.lac, 0, 1.38, 0);
  part(new THREE.TorusGeometry(.12, .015, 6, 14, 3.14), LUX.goldM, 0, 1.52, .17);
  return A;
}
function wearYoroi(rig){                                                   // 体に合わせて、胴・草摺・袖・兜をつける
  const V = vestGeo(rig), out = []; if(!V) return null;
  const P = V.geo.attributes.position, idx = V.geo.index.array;
  const size = y=>{ let x = 0, z0 = 9, z1 = -9; for(const i of idx){ if(Math.abs(P.getY(i) - y) > .03 || Math.abs(P.getX(i)) > .17) continue; x = Math.max(x, Math.abs(P.getX(i))); z0 = Math.min(z0, P.getZ(i)); z1 = Math.max(z1, P.getZ(i)); } return x < .04 ? {x:.13, z0:-.09, z1:.09} : {x, z0, z1}; };
  const put = (bone, geo, mat, x, y, z)=>{ const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; bone.add(m); out.push(m); return m; };
  const torso = rig.by.torso;
  if(torso){
    let ny = 0; for(const i of idx) if(Math.abs(P.getX(i)) < .075 && P.getZ(i) < 0) ny = Math.max(ny, P.getY(i));
    const by = V.boneY('torso'), y0 = V.boneY('hips') + .06, y1 = ny - .07, H = y1 - y0, c = size(y0 + H*.6), w = c.x*2 + .04, d = c.z1 - c.z0 + .05, zc = (c.z0 + c.z1)/2;
    put(torso, new THREE.BoxGeometry(w, H, d), LUX.lac, 0, y0 + H/2 - by, zc);
    for(let r=0;r<4;r++) put(torso, new THREE.BoxGeometry(w + .012, .018, d + .012), LUX.goldM, 0, y0 + H*(.14 + r*.25) - by, zc);
    for(let r=0;r<3;r++) put(torso, new THREE.BoxGeometry(w + .02 + r*.035, .062, d + .02 + r*.03), r%2 ? LUX.goldM : LUX.lac, 0, y0 - .035 - r*.062 - by, zc);
  }
  for(const s of ['L','R']){                                               // 大袖
    const up = rig.by['upperArm' + s], fore = rig.by['foreArm' + s]; if(!up || !fore) continue;
    const dir = fore.position.clone().normalize(), side = Math.sign(up.position.x) || (s === 'L' ? 1 : -1), g = new THREE.Group();
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir); g.position.copy(dir).multiplyScalar(.075); g.position.x += side*.055; up.add(g); out.push(g);
    const a = new THREE.Mesh(new THREE.BoxGeometry(.045, .17, .14), LUX.lac), b = new THREE.Mesh(new THREE.BoxGeometry(.055, .045, .15), LUX.goldM), e = new THREE.Mesh(new THREE.BoxGeometry(.052, .018, .148), LUX.goldM);
    b.position.y = .085; e.position.y = -.055; g.add(a, b, e);
  }
  const head = rig.by.head, hm = head && headMeasure(rig);
  if(hm){                                                                  // 兜
    const R = hm.hx*1.12, base = hm.T - hm.hx + .03, k = new THREE.Group(); k.position.set(-hm.H[0], base - hm.H[1], hm.zc - hm.H[2]); head.add(k); out.push(k);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14, 0, 6.3, 0, 1.6), LUX.black); dome.scale.set(R, (hm.T - base)*1.2 + .02, hm.hd*1.12); k.add(dome);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(R*1.02, R*1.34, .07, 24, 1, true, Math.PI*.4, Math.PI*1.2), LUX.lac.clone()); neck.material.side = THREE.DoubleSide; neck.position.y = -.025; k.add(neck);
    const brim = new THREE.Mesh(new THREE.TorusGeometry(1, .07, 8, 30), LUX.goldM); brim.rotation.x = Math.PI/2; brim.scale.set(R, hm.hd*1.12, R); k.add(brim);
    const crest = new THREE.Mesh(new THREE.TorusGeometry(R*.72, .012, 6, 20, Math.PI), LUX.goldM); crest.rotation.z = Math.PI; crest.position.set(0, (hm.T - base)*.75 + R*.62, hm.hd*1.05); k.add(crest);
  }
  return out;
}
