// patch126: 村人モデル（VRM）の襟・帯・ハチマキなどを付ける位置の測定（光線）を、約5倍速くする（v7.7 -> v7.8）。結果（付ける位置・形）は1ビットも変わらない。
//  three r128 の Mesh.raycast は、スキンメッシュだと「光線の通る範囲にある全三角形の3頂点」を、光線1本ごとにボーン変換していた
//  （起動時に百本以上の光線を飛ばすので、約3秒）。測っている間は姿勢が変わらないので、変換した頂点を倍精度で一度だけ作って、そこに光線を当てる。
//  （境界球・境界箱・材質・グループ・並び順はそのまま。スキンしない材質が混ざるメッシュは、これまでどおり本体に当てる）
// 使い方: node patch126.js index.html   ※patch125 適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 80)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '7.7';", "const GAME_VERSION = '7.8';");
rep("function _vrmAcc(scene3, key){", `function _vrmRayMeshes(scene3){
  const out = [], v = new THREE.Vector3();
  scene3.traverse(n=>{
    if(!n.isMesh) return;
    const ms = Array.isArray(n.material) ? n.material : [n.material];
    if(!n.isSkinnedMesh || !n.boneTransform || !ms.every(m=> m && m.skinning)){ out.push(n); return; }
    const g = n.geometry, pa = g.attributes.position, cnt = pa.count, P = new Float64Array(cnt*3);
    for(let i=0;i<cnt;i++){ v.fromBufferAttribute(pa, i); n.boneTransform(i, v); P[i*3] = v.x; P[i*3+1] = v.y; P[i*3+2] = v.z; }
    if(g.boundingSphere === null) g.computeBoundingSphere();
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(P, 3));
    if(g.attributes.uv) pg.setAttribute('uv', g.attributes.uv); if(g.attributes.uv2) pg.setAttribute('uv2', g.attributes.uv2);
    pg.index = g.index; pg.groups = g.groups; pg.drawRange = g.drawRange; pg.boundingSphere = g.boundingSphere; pg.boundingBox = g.boundingBox;
    const m = new THREE.Mesh(pg, n.material); m.matrixWorld.copy(n.matrixWorld); m.matrixAutoUpdate = false; m.matrixWorldNeedsUpdate = false; out.push(m);
  });
  return out;
}
function _vrmAcc(scene3, key){`);
const A = "const meshes = []; scene3.traverse(n=>{ if(n.isMesh) meshes.push(n); });", B = "const meshes = _vrmRayMeshes(scene3);";
const parts = t.split(A); if(parts.length !== 4) throw new Error('meshes anchor count ' + (parts.length - 1));
t = parts[0] + B + parts[1] + B + parts[2] + A + parts[3];       // 光線を使うのは最初の2か所（_vrmAcc, _vrmAcc2）。3つ目の _vrmEyes は頂点を読むだけ
fs.writeFileSync(f, t);
