// patch133: 鯉と人魚の無駄を省く（v8.4 -> v8.5）。見た目・動きは1ビットも変わらない。
//  ・鯉(updateWater): 体・ひれの頂点ごとに koiLateral(z,…) を呼んでいた。頂点は輪（同じ z）の順に並んでいるので、直前と同じ z なら前の値を使う
//  ・人魚の尾(_mmShape): 輪の頂点ごとに cos/sin(角度) を計算していたのを、1回だけ作った表から引く。P.setXYZ を配列への直接書き込みに
//  ・人魚の胸のヒトデ(_mmStars): 人魚が出てくるたびに、胸の表面を約600本の光線で測り直していた（出現の一瞬のかくつき）。
//      同じ女性モデル・同じ形から作るので結果は毎回同じ。最初の1回だけ測り、あとは覚えた形から作る
// 使い方: node patch133.js index.html   ※patch132適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 80)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '8.4';", "const GAME_VERSION = '8.5';");
// --- 鯉 ---
rep(`    for(let i=0, n=BB.length/3; i<n; i++){
      const z = BB[i*3+2];
      BP[i*3]   = BB[i*3] + koiLateral(z, f.tailPh, amp, bend);`,
`    let lz = NaN, lv = 0;                                                                  // 直前と同じ z（同じ輪）なら koiLateral を呼び直さない
    for(let i=0, n=BB.length/3; i<n; i++){
      const z = BB[i*3+2]; if(z !== lz){ lz = z; lv = koiLateral(z, f.tailPh, amp, bend); }
      BP[i*3]   = BB[i*3] + lv;`);
rep(`    for(let i=0, n=FB.length/3; i<n; i++){
      const z = FB[i*3+2], w = WT[i];
      let x = FB[i*3] + koiLateral(z, f.tailPh, amp, bend), y = FB[i*3+1];`,
`    lz = NaN;
    for(let i=0, n=FB.length/3; i<n; i++){
      const z = FB[i*3+2], w = WT[i]; if(z !== lz){ lz = z; lv = koiLateral(z, f.tailPh, amp, bend); }
      let x = FB[i*3] + lv, y = FB[i*3+1];`);
// --- 人魚の尾 ---
rep(`function _mmShape(tail, th){
  const P = tail.body.geometry.attributes.position, ds = _mmLen/_mmN; let y = .1, z = .002, T = 0;
  for(let i=0;i<=_mmN;i++){ const u = i/_mmN; T = th(u*_mmLen); const c = Math.cos(T), s = Math.sin(T), r = _mmRad(u);
    for(let j=0;j<=_mmM;j++){ const a = j/_mmM*6.2832, k = i*(_mmM + 1) + j, rx = r[0]*Math.cos(a), rz = r[1]*Math.sin(a); P.setXYZ(k, rx, y + s*rz, z + c*rz); }`,
`const _mmCA = [], _mmSA = []; for(let j=0;j<=_mmM;j++){ const a = j/_mmM*6.2832; _mmCA.push(Math.cos(a)); _mmSA.push(Math.sin(a)); }
function _mmShape(tail, th){
  const P = tail.body.geometry.attributes.position, PA = P.array, ds = _mmLen/_mmN; let y = .1, z = .002, T = 0;
  for(let i=0;i<=_mmN;i++){ const u = i/_mmN; T = th(u*_mmLen); const c = Math.cos(T), s = Math.sin(T), r = _mmRad(u);
    for(let j=0;j<=_mmM;j++){ const k3 = (i*(_mmM + 1) + j)*3, rx = r[0]*_mmCA[j], rz = r[1]*_mmSA[j]; PA[k3] = rx; PA[k3+1] = y + s*rz; PA[k3+2] = z + c*rz; }`);
// --- 人魚の胸のヒトデ ---
const a = t.indexOf('function _mmStars(rig){'), b = t.indexOf('function makeMermaid(');
if(a < 0 || b < a || t.indexOf('function _mmStars(rig){', a + 1) >= 0) throw new Error('_mmStars anchor');
let body = t.slice(a, b);
const need = s => { if(body.split(s).length !== 2) throw new Error('_mmStars part: ' + s.slice(0, 60)); };
need("  const g = mesh.geometry, P = g.attributes.position, I = g.index, neck = _wiBoneY(rig, 'head'), tris = [];");
need("    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();\n    const star = new THREE.Mesh(geo, mat); star.frustumCulled = false; rig.by.torso.add(star);");
need("const q = f/(rad(a)/.08 || 1), s = new THREE.Mesh(new THREE.SphereGeometry(f ? .0042 : .006, 8, 6), dot); s.position.set(x - tb.x, y - tb.y, z + .004 + .012*(1 - q*q) - tb.z); rig.by.torso.add(s); } }");
body = body.replace("function _mmStars(rig){\n  const mesh = rig.root.children.find(c=>c.isSkinnedMesh); if(!mesh) return;\n",
  "var _mmStarC = null;                                                    // 胸のヒトデの形（最初の1回だけ光線で測り、あとは使い回す）\nfunction _mmStars(rig){\n  const mesh = rig.root.children.find(c=>c.isSkinnedMesh); if(!mesh) return;\n  const mat = new THREE.MeshPhongMaterial({color:0xf2913a, emissive:0x5a2a08, shininess:25, side:THREE.DoubleSide}), dot = new THREE.MeshPhongMaterial({color:0xffd9a0, emissive:0x5a3a18});\n  if(_mmStarC){ for(const e of _mmStarC){ const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(e.pos, 3)); geo.setIndex(e.idx); geo.computeVertexNormals(); const star = new THREE.Mesh(geo, mat); star.frustumCulled = false; rig.by.torso.add(star);\n      for(const d of e.dots){ const s = new THREE.Mesh(new THREE.SphereGeometry(d[3], 8, 6), dot); s.position.set(d[0], d[1], d[2]); rig.by.torso.add(s); } } return; }\n  const CACHE = _mmStarC = [];\n");
if(body.indexOf('const CACHE = _mmStarC = [];') < 0) throw new Error('_mmStars head');
body = body.replace("  const mat = new THREE.MeshPhongMaterial({color:0xf2913a, emissive:0x5a2a08, shininess:25, side:THREE.DoubleSide}), dot = new THREE.MeshPhongMaterial({color:0xffd9a0, emissive:0x5a3a18});\n  for(const sgn of [-1, 1]){",
                    "  for(const sgn of [-1, 1]){");
body = body.replace("    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();\n    const star = new THREE.Mesh(geo, mat); star.frustumCulled = false; rig.by.torso.add(star);",
                    "    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();\n    const star = new THREE.Mesh(geo, mat); star.frustumCulled = false; rig.by.torso.add(star); const ent = {pos, idx, dots:[]}; CACHE.push(ent);");
body = body.replace("const q = f/(rad(a)/.08 || 1), s = new THREE.Mesh(new THREE.SphereGeometry(f ? .0042 : .006, 8, 6), dot); s.position.set(x - tb.x, y - tb.y, z + .004 + .012*(1 - q*q) - tb.z); rig.by.torso.add(s); } }",
                    "const q = f/(rad(a)/.08 || 1), s = new THREE.Mesh(new THREE.SphereGeometry(f ? .0042 : .006, 8, 6), dot); s.position.set(x - tb.x, y - tb.y, z + .004 + .012*(1 - q*q) - tb.z); rig.by.torso.add(s); ent.dots.push([s.position.x, s.position.y, s.position.z, f ? .0042 : .006]); } }");
t = t.slice(0, a) + body + t.slice(b);
fs.writeFileSync(f, t);
