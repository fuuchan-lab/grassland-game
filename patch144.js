// patch144: 画面の外の植え込み（InstancedMesh）を描かない（v1.2 -> v1.3）
//  区画の草花・竹・木・岩などは1区画ぶんを1回で描くため、区画が少しでも見えると画面の外の分も頂点の計算をしていた。
//  まとまりごとに全部の株を囲む球を持たせ、球が視界（影なら太陽の影の範囲）の外なら描かない。見える絵は変わらない。
// 使い方: node patch144.js index.html   ※patch143適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '1.2';", "const GAME_VERSION = '1.3';");
rep("function updateChunks(px, pz, budget){", `// 株のまとまりを囲む球。株の位置は instanceMatrix の版が変わったときだけ数え直す。風のゆれの分は余裕を足す
const _ciV = new THREE.Vector3(), _ciM = new THREE.Matrix4(), _ciS = new THREE.Sphere();
function _ciSphere(o){
  const u = o.userData, g = o.geometry, a = o.instanceMatrix, n = a.array.length/16;
  if(u.ciVer === a.version && u.ciGeo === g) return u.ci;
  if(!g.boundingSphere) g.computeBoundingSphere();
  const bs = g.boundingSphere, box = new THREE.Box3(), list = [];
  for(let i = 0; i < n; i++){
    _ciM.fromArray(a.array, i*16); const e = _ciM.elements;
    if(!e[0] && !e[1] && !e[2] && !e[4] && !e[5] && !e[6]) continue;       // 大きさ0（未使用・刈り取った株）は数えない
    const p = bs.center.clone().applyMatrix4(_ciM); box.expandByPoint(p); list.push(p, bs.radius*_ciM.getMaxScaleOnAxis());
  }
  const s = u.ci || (u.ci = new THREE.Sphere()); box.getCenter(s.center); let r = 0;
  for(let i = 0; i < list.length; i += 2) r = Math.max(r, s.center.distanceTo(list[i]) + list[i+1]);
  s.radius = list.length ? r + 3 : 0; u.ciVer = a.version; u.ciGeo = g; return s;
}
const _ciTest = THREE.Frustum.prototype.intersectsObject;
THREE.Frustum.prototype.intersectsObject = function(o){
  if(o.userData.ciOn) return this.intersectsSphere(_ciS.copy(_ciSphere(o)).applyMatrix4(o.matrixWorld));
  return _ciTest.call(this, o);
};
function _ciMark(o){
  if(o.isInstancedMesh){ o.userData.ciOn = true; o.frustumCulled = true; }
  for(const c of o.children) _ciMark(c);
  o.userData.ciSeen = true;
}
function updateChunks(px, pz, budget){`);
rep("    const near = dc < CHUNK*1.9;\n", "    for(const o of c.group.children) if(!o.userData.ciSeen) _ciMark(o);\n    const near = dc < CHUNK*1.9;\n");
fs.writeFileSync(f, t); console.log('OK');
