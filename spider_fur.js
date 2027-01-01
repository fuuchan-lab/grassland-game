// ---------- タランチュラの毛深い体（patch193 が index.html に差し込む）----------
// 参考: メキシカンレッドニー（Brachypelma）。黒褐色の体、膝は橙赤、脛の先に淡い輪、甲羅のふちは淡い茶、腹には赤みのある長い毛。
// 節と毛を1つの形にまとめて、描く回数を増やさない。形はすべてのタランチュラで使い回す。
const spFurMat = new THREE.MeshPhongMaterial({vertexColors:true, map:spFur, shininess:6, specular:0x111111, side:THREE.DoubleSide});
const _spGeo = new Map();
const _spC = h=> new THREE.Color(h);
function _spRnd(seed){ return ()=> (seed = (seed*16807) % 2147483647)/2147483647; }
function _spMake(key, build){
  let g = _spGeo.get(key); if(g) return g;
  const pos = [], nor = [], uv = [], col = [], rnd = _spRnd(key.length*7919 + _spGeo.size*104729 + 13);
  const vert = (p, n, c, u, v)=>{ pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); uv.push(u, v); col.push(c.r, c.g, c.b); };
  const add = (geo, colorAt)=>{                                          // 面の形を足して、場所ごとに色を塗る
    const a = geo.index ? geo.toNonIndexed() : geo, P = a.attributes.position, N = a.attributes.normal, U = a.attributes.uv, p = new THREE.Vector3(), n = new THREE.Vector3();
    for(let i=0;i<P.count;i++){ p.fromBufferAttribute(P, i); n.fromBufferAttribute(N, i); vert(p, n, colorAt(p), U.getX(i), U.getY(i)); }
  };
  const hair = (root, n, dir, len, wid, c)=>{                            // 毛1本は細い三角形。陰影は生えている面に合わせる
    const side = new THREE.Vector3().crossVectors(dir, n); if(side.lengthSq() < 1e-6) side.set(0, 0, 1); side.normalize().multiplyScalar(wid);
    const tip = root.clone().addScaledVector(dir, len), tc = c.clone().lerp(_spC(0xd8b090), .35);
    vert(root.clone().add(side), n, c, .5, .5); vert(root.clone().sub(side), n, c, .5, .5); vert(tip, n, tc, .5, .5);
  };
  build({add, hair, rnd});
  g = new THREE.BufferGeometry();
  for(const [nm, arr, k] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(nm, new THREE.Float32BufferAttribute(arr, k));
  _spGeo.set(key, g); return g;
}
// 脚の1節（+x 方向に len）。bulge は中ほどのふくらみ、bands は [始まり, 終わり, 色]（長さに対する割合）
function spSegGeo(len, r0, r1, bulge, bands, hairs, hairLen, lo){
  const g = _spMake(['seg', len, r0, r1, bulge, JSON.stringify(bands), hairs, lo ? 1 : 0].join(), ({add, hair, rnd})=>{
    const dark = _spC(0x2a201a), colorAt = f=>{ for(const b of bands) if(f >= b[0] && f <= b[1]) return _spC(b[2]); return dark; };
    const rad = f=> (r0 + (r1 - r0)*f)*(1 + bulge*Math.sin(Math.PI*Math.min(1, Math.max(0, f))));
    const cyl = new THREE.CylinderGeometry(1, 1, len, lo ? 5 : 9, lo ? 8 : 20, true).rotateZ(-Math.PI/2).translate(len/2, 0, 0), P = cyl.attributes.position;
    for(let i=0;i<P.count;i++){ const f = P.getX(i)/len, r = rad(f); P.setY(i, P.getY(i)*r); P.setZ(i, P.getZ(i)*r); }
    cyl.computeVertexNormals();
    add(cyl, p=> colorAt(p.x/len));
    for(const [x, r] of [[0, r0], [len, r1]]) add(new THREE.SphereGeometry(r*1.03, lo ? 5 : 9, lo ? 4 : 7).translate(x, 0, 0), ()=> colorAt(x/len));   // 関節を丸く
    for(let i=0;i<(lo ? 0 : hairs);i++){ const f = rnd(), a = rnd()*6.283, n = new THREE.Vector3(0, Math.cos(a), Math.sin(a)), r = rad(f);
      const dir = n.clone().multiplyScalar(.75 + rnd()*.5).add(new THREE.Vector3(.55 + rnd()*.5, 0, 0)).normalize();
      hair(new THREE.Vector3(f*len, n.y*r*.92, n.z*r*.92), n, dir, hairLen*(.6 + rnd()*.8), .0032, colorAt(f).clone().lerp(_spC(0x8a6a52), rnd()*.35)); }
  });
  if(!lo && !g.userData.lo) g.userData.lo = spSegGeo(len, r0, r1, bulge, bands, hairs, hairLen, true);
  return g;
}
// 球の形の体（半径1。使う側で縮尺をかける）。scale は、毛の長さがつぶれないようにするための目安
function spBallGeo(name, colorAt, hairs, hairLen, scale, hairColor, lo){
  const g = _spMake('ball' + name + (lo ? '-lo' : ''), ({add, hair, rnd})=>{
    add(new THREE.SphereGeometry(1, lo ? 12 : 24, lo ? 9 : 18), p=> colorAt(p));
    for(let i=0;i<(lo ? 0 : hairs);i++){ const y = rnd()*1.7 - .7, a = rnd()*6.283, s = Math.sqrt(1 - y*y), p = new THREE.Vector3(Math.cos(a)*s, y, Math.sin(a)*s);
      const n = new THREE.Vector3(p.x/scale[0], p.y/scale[1], p.z/scale[2]).normalize();
      const w = n.clone().multiplyScalar(.9).add(new THREE.Vector3(rnd() - .5, rnd()*.4, -.35 - rnd()*.5)).normalize();          // 後ろへ寝かせる
      const dir = new THREE.Vector3(w.x/scale[0], w.y/scale[1], w.z/scale[2]), l = dir.length(); dir.divideScalar(l);
      hair(p.clone().multiplyScalar(.97), n, dir, hairLen*(.5 + rnd())*l, .016, hairColor(p, rnd)); }
  });
  if(!lo && !g.userData.lo) g.userData.lo = spBallGeo(name, colorAt, hairs, hairLen, scale, hairColor, true);
  return g;
}
// 近くだけ毛深い形、離れたら軽い形に切り替える
function spDetail(s, near){
  if(s.near === near) return; s.near = near;
  s.g.traverse(o=>{ if(!o.isMesh) return; const hi = o.userData.hi || (o.geometry.userData.lo ? (o.userData.hi = o.geometry) : null); if(hi) o.geometry = near ? hi : hi.userData.lo; });
}
