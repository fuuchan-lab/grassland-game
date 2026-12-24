// ===== 描画を軽くする（patch78）: 生き物の部品をまとめる・遠くと画面の外は描かない =====
// ※ 関数宣言と var だけで書く
var _pf;
function _pfState(){ return _pf || (_pf = {t:0, roots:new Set(), fr:new THREE.Frustum(), mat:new THREE.Matrix4(), sp:new THREE.Sphere(), hid:[]}); }
function _pfLists(){                                                       // [一覧, 描く距離]
  const out = [], add = (get, lim)=>{ try{ const a = get(); if(a) out.push([a, lim]); }catch(e){} };
  add(()=> spiders, 65); add(()=> birds, 75); add(()=> rfish, 40); add(()=> butterflies, 45); add(()=> flowers, 90); add(()=> matangos, 90); add(()=> slimes, 100);
  add(()=> boars, 110); add(()=> goblins, 110); add(()=> bears, 120); add(()=> skeletons, 110); add(()=> crabs, 100); add(()=> witches, 150); add(()=> onis, 180); add(()=> horses, 130); add(()=> seaMobs.filter(c=> c.sp !== 'turtle'), 60); add(()=> seaMobs.filter(c=> c.sp === 'turtle'), 90); add(()=> crayfish, 60); add(()=> rabbits, 80); add(()=> dolphins, 160);
  return out;
}
function _pfFar(){                                                           // まとめずに、遠くだけ描かないもの（人の姿の体はそのまま）
  const out = [], add = (get, lim)=>{ try{ const a = get(); if(a) out.push([a, lim]); }catch(e){} };
  add(()=> villagers, 120); add(()=> mmAll(), 160); return out;
}
// 家と遺跡は動かないので、同じ材質の部品をまとめて1回で描く
function _pfBuildings(){ const out = []; for(const c of chunks.values()){ for(const b of (c.houses || [])) out.push(b.group); for(const b of (c.ruins || [])) out.push(b.group); } return out; }
function _pfRefs(v, set, depth){                                            // 記録が直接さわっている部品は、まとめない
  if(!v || typeof v !== 'object') return;
  if(v.isObject3D){ set.add(v); return; }
  if(depth <= 0) return;
  if(Array.isArray(v)){ for(const q of v) _pfRefs(q, set, depth - 1); return; }
  const p = Object.getPrototypeOf(v); if(p !== Object.prototype && p !== null) return;
  for(const k in v) if(k !== 'lead') _pfRefs(v[k], set, depth - 1);
}
// 形はそのまま、同じ材質の部品を1回で描く。もとの部品は「骨」になるので、関節の動きは変わらない（骨 = 部品そのもの、頂点はその部品に100%つく）
function _pfBake(meshes, names){
  const arr = {}, idx = [], si = [], sw = []; for(const n of names) arr[n] = [];
  let base = 0;
  meshes.forEach((m, bone)=>{
    const g = m.geometry, count = g.attributes.position.count;
    for(let i=0;i<count;i++){ si.push(bone, 0, 0, 0); sw.push(1, 0, 0, 0); }
    for(const n of names){ const a = g.attributes[n], out = arr[n]; for(let i=0;i<count;i++){ out.push(a.getX(i)); if(a.itemSize > 1) out.push(a.getY(i)); if(a.itemSize > 2) out.push(a.getZ(i)); if(a.itemSize > 3) out.push(a.getW(i)); } }
    const I = g.index, n3 = I ? I.count : count; for(let i=0;i<n3;i++) idx.push(base + (I ? I.getX(i) : i));
    base += count;
  });
  const out = new THREE.BufferGeometry(); for(const n of names) out.setAttribute(n, new THREE.Float32BufferAttribute(arr[n], meshes[0].geometry.attributes[n].itemSize));
  out.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); out.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); out.setIndex(idx); return out;
}
function _pfSkelUpdate(){                                                  // 隠された部品（親ごと隠れた場合も）は、つぶして描かない
  THREE.Skeleton.prototype.update.call(this);
  for(let i=0;i<this.bones.length;i++){ let o = this.bones[i]; while(o && o !== this._root){ if(!o.visible){ this.boneMatrices.fill(0, i*16, i*16 + 16); break; } o = o.parent; } }
}
function _pfMerge(root, rec){
  const keep = new Set(); for(const k in rec) if(k !== 'lead') _pfRefs(rec[k], keep, 3);
  root.traverse(o=>{ if(o.userData) for(const k in o.userData) _pfRefs(o.userData[k], keep, 2); });
  root.updateMatrixWorld(true);
  const groups = new Map();
  root.traverse(m=>{
    if(!m.isMesh || m.isSkinnedMesh || m.isInstancedMesh || keep.has(m) || !m.visible || Array.isArray(m.material) || m.material.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) return;
    const g = m.geometry; if(!g || !g.attributes.position || g.morphAttributes.position || g.drawRange.count !== Infinity || m.matrixWorld.determinant() < 0) return;
    const scope = root;
    const names = Object.keys(g.attributes).filter(n=> n === 'position' || n === 'normal' || n === 'uv' || n === 'color').sort();
    const key = scope.uuid + '|' + m.material.uuid + '|' + names.join() + '|' + m.renderOrder + '|' + (m.castShadow ? 1 : 0);
    let e = groups.get(key); if(!e) groups.set(key, e = {scope, names, list:[]}); e.list.push(m);
  });
  const made = [];
  for(const e of groups.values()){
    if(e.list.length < 2) continue; const f = e.list[0], src = f.material, mat = src.clone(); mat.skinning = true;
    const mesh = new THREE.SkinnedMesh(_pfBake(e.list, e.names), mat); mesh.frustumCulled = false; mesh.castShadow = f.castShadow; mesh.receiveShadow = f.receiveShadow; mesh.renderOrder = f.renderOrder;
    const skel = new THREE.Skeleton(e.list, e.list.map(()=> new THREE.Matrix4())); skel.update = _pfSkelUpdate; skel._root = root;
    e.scope.add(mesh); mesh.bind(skel, new THREE.Matrix4());
    mesh.onBeforeRender = ()=>{ if(src.color) mat.color.copy(src.color); if(src.emissive){ mat.emissive.copy(src.emissive); mat.emissiveIntensity = src.emissiveIntensity; } mat.opacity = src.opacity; };      // ダメージの光りなどを写す
    for(const m of e.list) m.layers.set(31);                                  // もとの部品は描かない（子はそのまま描かれる）
    made.push(mesh);
  }
  root._pfMade = made;
}
function _pfTick(){
  const S = _pfState(), now = performance.now(); if(now - S.t < 500) return; S.t = now;
  let budget = 14;                                                          // 一度にまとめすぎると、その瞬間がカクつく
  for(const [list] of _pfLists()){ for(const o of list){ const r = o && (o.g || o.m); if(!r || !r.isObject3D || r._pfMade || budget <= 0) continue; budget--; try{ _pfMerge(r, o); }catch(e){ r._pfMade = []; console.warn('merge', e); } if(o.m === r) r.traverse(q=>{ q.frustumCulled = true; }); S.roots.add(r); } }
  let bud = 2;
  for(const r of _pfBuildings()){
    if(!r) continue;
    if(!r._pfMade){ if(bud <= 0) continue; bud--; try{ _pfMerge(r, {}); }catch(e){ r._pfMade = []; console.warn('merge', e); } S.roots.add(r); }
    if(!r._pfSph){ const b = new THREE.Box3().setFromObject(r); if(b.isEmpty()) continue; r._pfSph = b.getBoundingSphere(new THREE.Sphere()); }
  }
  for(const r of S.roots) if(!r.parent){ for(const m of r._pfMade){ m.geometry.dispose(); m.material.dispose(); if(m.skeleton.boneTexture) m.skeleton.boneTexture.dispose(); } S.roots.delete(r); }
}
function perfRender(){
  const S = _pfState(), hid = S.hid; _pfTick();
  const hide = o=>{ if(o.visible){ o.visible = false; hid.push(o); } };
  const px = camera.position.x, pz = camera.position.z;
  camera.updateMatrixWorld(); S.fr.setFromProjectionMatrix(S.mat.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  for(const [list, lim] of _pfLists()) for(const o of list){ const r = o && (o.g || o.m); if(!r || !r.isObject3D || !r.visible) continue; const d = Math.hypot(r.position.x - px, r.position.z - pz); S.sp.center.copy(r.position); S.sp.radius = 5; if(d > Math.min(lim, scene.fog.far + 5) || (d > 14 && !S.fr.intersectsSphere(S.sp))) hide(r); }
  const fog = scene.fog.far + 5;                                             // 霧の先は見えないので描かない（水の中では約25m）
  for(const [list, lim] of _pfFar()) for(const o of list){ const r = o && o.g; if(!r || !r.visible) continue; const d = Math.hypot(r.position.x - px, r.position.z - pz); S.sp.center.copy(r.position); S.sp.radius = 5; if(d > Math.min(lim, fog) || (d > 14 && !S.fr.intersectsSphere(S.sp))) hide(r); }
  for(const r of _pfBuildings()){
    const q = r && r._pfSph; if(!q || !r.visible) continue; const d = Math.hypot(q.center.x - px, q.center.z - pz) - q.radius;
    if(d > fog || (d > 40 && !S.fr.intersectsSphere(q))){ hide(r); continue; }
    for(const m of (r._pfMade || [])){ if(m.userData.cast === undefined) m.userData.cast = m.castShadow; m.castShadow = m.userData.cast && d < 90; }      // 影の範囲の外は影を作らない
  }
  for(const c of chunks.values()){                                          // 霧の向こうと、画面に入らない区画は描かない（すぐそばは影のために残す）
    const x = (c.cx + .5)*CHUNK, z = (c.cz + .5)*CHUNK, d = Math.hypot(x - px, z - pz); if(!c.group) continue;
    S.sp.center.set(x, 18, z); S.sp.radius = CHUNK*.75 + 24;
    if(d > 190 + CHUNK*.75 || (d > CHUNK*1.1 && !S.fr.intersectsSphere(S.sp))) hide(c.group);
  }
  for(const c of scene.children) if(c.isGroup && c.visible && (c.position.x || c.position.z) && Math.hypot(c.position.x - px, c.position.z - pz) > 260) hide(c);
  renderer.render(scene, camera);
  for(const o of hid) o.visible = true; hid.length = 0;
}
