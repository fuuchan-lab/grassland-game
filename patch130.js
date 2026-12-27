// patch130: computeVertexNormals を速くする（v8.1 -> v8.2）。結果は1ビットも変わらない。
//  three.js r128 の computeVertexNormals は、三角形ごとに Vector3 を8個使い、頂点の読み書きを getX/setXYZ 越しに行う。
//  毎フレーム作り直している鯉の体・ひれ・翼などでは、これがかなり重い。
//  同じ計算（外積は倍精度、法線への足し込みは Float32 に丸めながら、最後に 1/長さ を掛けて正規化）を
//  Float32Array の直接アクセスで行う。普通の（非インターリーブ・Float32）の形だけ置き換え、そうでなければ元の関数を使う。
// 使い方: node patch130.js index.html   ※patch129適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 80)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '8.1';", "const GAME_VERSION = '8.2';");
rep("// ---------- ワールドの種（起動ごとにランダム。URL末尾に #seed=数字 を付けると同じ世界を再現） ----------\n",
`// ---------- computeVertexNormals の高速版（three.js r128 と同じ結果。patch130） ----------
(function(){
  const orig = THREE.BufferGeometry.prototype.computeVertexNormals;
  THREE.BufferGeometry.prototype.computeVertexNormals = function(){
    const P = this.attributes.position, ix = this.index;
    if(!P || P.isInterleavedBufferAttribute || P.itemSize !== 3 || !(P.array instanceof Float32Array) || (ix && ix.isInterleavedBufferAttribute)) return orig.call(this);
    let N = this.attributes.normal;
    if(N === undefined){ N = new THREE.BufferAttribute(new Float32Array(P.count*3), 3); this.setAttribute('normal', N); }
    else if(N.isInterleavedBufferAttribute || N.itemSize !== 3 || !(N.array instanceof Float32Array) || N.count !== P.count) return orig.call(this);
    else N.array.fill(0);
    const p = P.array, n = N.array;
    if(ix){
      const a = ix.array;
      for(let u = 0, m = ix.count; u < m; u += 3){
        const ia = a[u]*3, ib = a[u+1]*3, ic = a[u+2]*3;
        const ax = p[ia], ay = p[ia+1], az = p[ia+2], bx = p[ib], by = p[ib+1], bz = p[ib+2], cx = p[ic], cy = p[ic+1], cz = p[ic+2];
        const e1x = cx - bx, e1y = cy - by, e1z = cz - bz, e2x = ax - bx, e2y = ay - by, e2z = az - bz;
        const nx = e1y*e2z - e1z*e2y, ny = e1z*e2x - e1x*e2z, nz = e1x*e2y - e1y*e2x;
        n[ia] += nx; n[ia+1] += ny; n[ia+2] += nz;
        n[ib] += nx; n[ib+1] += ny; n[ib+2] += nz;
        n[ic] += nx; n[ic+1] += ny; n[ic+2] += nz;
      }
    } else {
      for(let i = 0, m = P.count*3; i < m; i += 9){
        const ax = p[i], ay = p[i+1], az = p[i+2], bx = p[i+3], by = p[i+4], bz = p[i+5], cx = p[i+6], cy = p[i+7], cz = p[i+8];
        const e1x = cx - bx, e1y = cy - by, e1z = cz - bz, e2x = ax - bx, e2y = ay - by, e2z = az - bz;
        const nx = e1y*e2z - e1z*e2y, ny = e1z*e2x - e1x*e2z, nz = e1x*e2y - e1y*e2x;
        n[i] = nx; n[i+1] = ny; n[i+2] = nz; n[i+3] = nx; n[i+4] = ny; n[i+5] = nz; n[i+6] = nx; n[i+7] = ny; n[i+8] = nz;
      }
    }
    for(let i = 0, m = n.length; i < m; i += 3){
      const x = n[i], y = n[i+1], z = n[i+2], k = 1/(Math.sqrt(x*x + y*y + z*z) || 1);
      n[i] = x*k; n[i+1] = y*k; n[i+2] = z*k;
    }
    N.needsUpdate = true;
  };
})();
` + "// ---------- ワールドの種（起動ごとにランダム。URL末尾に #seed=数字 を付けると同じ世界を再現） ----------\n");
fs.writeFileSync(f, t);
