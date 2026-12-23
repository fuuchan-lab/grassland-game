// ===== 獣皮と防具（patch75）: 獣皮5枚でヘルメット、10枚で服。どちらも受けるダメージを20%減らす（両方で40%）=====
// ※ 関数宣言と var だけで書く
var _armM, _armRig, _armKey;
function armorCut(dmg){
  const k = 1 - (inv.helm && inv.helmOn ? ARMOR_CUT : 0) - (inv.coat && inv.coatOn ? ARMOR_CUT : 0);
  return Math.round(dmg*k*10)/10;
}
var _noWear;                                                               // 落下などの、攻撃ではないダメージでは減らない
function armorWear(){                                                       // 身につけた防具は、攻撃を1回受けるごとに耐久が1減り、200回で壊れる
  if(_noWear) return;
  for(const k of ['helm','coat']){ if(!inv[k] || !inv[k + 'On']) continue;
    const d = (inv[k + 'Dur'] === undefined ? ARMOR_DUR : Math.ceil(inv[k + 'Dur'])) - 1; inv[k + 'Dur'] = d;
    if(d <= 0){ inv[k] = 0; inv[k + 'On'] = 0; delete inv[k + 'Dur']; Snd.sfx('rockBreak', .5); armorTick(); renderGear(); if(bagOpen) renderBag(); } }
}
function armorMats(){
  if(_armM) return _armM;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = '#7d5a38'; c.fillRect(0,0,128,128);
  for(let i=0;i<900;i++){ const x = rndS(0,128), y = rndS(0,128), l = rndS(4,12), g = rndS(-30,45)|0; c.strokeStyle = `rgba(${125+g},${90+g},${56+g},.7)`; c.lineWidth = rndS(.6,1.6); c.beginPath(); c.moveTo(x,y); c.lineTo(x+rndS(-2,2), y+l); c.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const L = o=> new THREE.MeshLambertMaterial(o);
  return _armM = {fur:L({map:t, side:THREE.DoubleSide}), leather:L({color:0x5a3a22, side:THREE.DoubleSide}), trim:L({color:0xc9b492, side:THREE.DoubleSide}), dark:L({color:0x2e1e12})};
}
function buildHideMesh(){                                                  // 落ちている獣皮: なめし前の毛皮を広げた形
  const M = armorMats(), g = new THREE.Group(), s = new THREE.Shape();
  [[0,.16],[.07,.12],[.17,.16],[.15,.06],[.11,0],[.15,-.08],[.18,-.17],[.07,-.12],[0,-.17],[-.07,-.12],[-.18,-.17],[-.15,-.08],[-.11,0],[-.15,.06],[-.17,.16],[-.07,.12]].forEach((p,i)=> i ? s.lineTo(p[0],p[1]) : s.moveTo(p[0],p[1]));
  const geo = new THREE.ExtrudeGeometry(s, {depth:.02, bevelEnabled:false}); const uv = geo.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i, uv.getX(i)*3, uv.getY(i)*3);
  const m = new THREE.Mesh(geo, M.fur); m.rotation.x = -.5; g.add(m);
  return g;
}
function buildHelmet(R, Rz, Ry){                                           // 革を継いだ丸い帽体、毛皮のふち、耳あて
  const M = armorMats(), g = new THREE.Group();
  const add = (geo, mat)=>{ const m = new THREE.Mesh(geo, mat); g.add(m); return m; };
  const dome = add(new THREE.SphereGeometry(1, 28, 16, 0, 6.2832, 0, 1.6), M.leather); dome.scale.set(R, Ry, Rz);
  for(const a of [0, Math.PI/2]){ const rib = add(new THREE.TorusGeometry(1, .035, 6, 28, Math.PI), M.dark); rib.rotation.y = a; rib.scale.set(a ? Rz*1.01 : R*1.01, Ry*1.01, a ? R*.5 : Rz*.5); }
  const brim = add(new THREE.TorusGeometry(1, .17, 10, 36), M.fur); brim.rotation.x = Math.PI/2; brim.scale.set(R, Rz, R*.95);
  for(const sg of [-1,1]){ const f = add(new THREE.SphereGeometry(1, 14, 10), M.fur); f.scale.set(R*.13, R*.46, Rz*.34); f.position.set(sg*R*.95, -R*.32, -Rz*.16); }
  return g;
}
function vestGeo(rig){                                                     // 上着の形をそのまま少し外へふくらませる（肩まで体にぴったり沿い、動きにもついてくる）
  const mesh = rig.root.children.find(c=> c.isSkinnedMesh), D = rig.D; if(!D || !mesh) return null;
  const g = mesh.geometry, P = g.attributes.position, Nr = g.attributes.normal, idx = g.index.array;
  const boneY = n=>{ let y = 0; for(let b = D.bones.find(q=> q.n === n); b; b = b.p ? D.bones.find(q=> q.n === b.p) : null) y += b.o[1]; return y; };
  const low = boneY('hips') - .09, keep = [];
  D.mats.forEach((mt, mi)=>{ if(!/Tops/.test(mt.n)) return; const gr = D.groups[mi];
    for(let q=gr[0]; q<gr[0]+gr[1]; q+=3){ const t = [idx[q], idx[q+1], idx[q+2]]; if(t.every(v=> P.getY(v) >= low && Math.abs(P.getX(v)) <= .34)) keep.push(t[0], t[1], t[2]); } });
  if(!keep.length) return null;
  const n = P.count, pos = new Float32Array(n*3), uv = new Float32Array(n*2), box = new THREE.Box3(), v = new THREE.Vector3();
  for(let i=0;i<n;i++){ pos[i*3] = P.getX(i) + Nr.getX(i)*.012; pos[i*3+1] = P.getY(i) + Nr.getY(i)*.012; pos[i*3+2] = P.getZ(i) + Nr.getZ(i)*.012; uv[i*2] = (pos[i*3] + pos[i*3+2])*7; uv[i*2+1] = pos[i*3+1]*7; }
  for(const i of keep) box.expandByPoint(v.set(pos[i*3], pos[i*3+1], pos[i*3+2]));
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', Nr); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setAttribute('skinIndex', g.attributes.skinIndex); geo.setAttribute('skinWeight', g.attributes.skinWeight); geo.setIndex(keep);
  geo.boundingBox = box; geo.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
  return {geo, mesh, low, boneY};
}
function buildVest(rig){                                                   // アイコン用（動かない形）
  const V = vestGeo(rig); if(!V) return null; const g = new THREE.Group(), m = new THREE.Mesh(V.geo, armorMats().fur); g.add(m); return g;
}
function wearVest(rig){                                                    // 体に着せる: 毛皮の胴と、えりの毛皮、腰の革帯
  const V = vestGeo(rig); if(!V) return null; const M = armorMats(), out = [];
  const mat = M.fur.clone(); mat.skinning = true; mat.polygonOffset = true; mat.polygonOffsetFactor = -3; mat.polygonOffsetUnits = -3;
  const sk = new THREE.SkinnedMesh(V.geo, mat); sk.position.copy(V.mesh.position); sk.quaternion.copy(V.mesh.quaternion); sk.scale.copy(V.mesh.scale);
  V.mesh.parent.add(sk); sk.bind(V.mesh.skeleton, V.mesh.bindMatrix); sk.frustumCulled = false; sk.castShadow = true; out.push(sk);
  const P = V.geo.attributes.position, idx = V.geo.index.array;
  const ring = (y, mt, th, bone)=>{ let x = 0, z0 = 9, z1 = -9; for(const i of idx){ if(Math.abs(P.getY(i) - y) > .025 || Math.abs(P.getX(i)) > .17) continue; x = Math.max(x, Math.abs(P.getX(i))); z0 = Math.min(z0, P.getZ(i)); z1 = Math.max(z1, P.getZ(i)); }
    if(x < .04 || !rig.by[bone]) return; const t = new THREE.Mesh(new THREE.TorusGeometry(1, th/x, 8, 40), mt); t.rotation.x = Math.PI/2; t.scale.set(x + .004, (z1 - z0)/2 + .004, x); t.position.set(0, y - V.boneY(bone), (z0 + z1)/2); t.castShadow = true; rig.by[bone].add(t); out.push(t); };
  ring(V.boneY('hips') + .06, M.leather, .016, 'torso');                             // 腰の革帯
  let ny = 0; for(const i of idx) if(Math.abs(P.getX(i)) < .075 && P.getZ(i) < 0) ny = Math.max(ny, P.getY(i));      // えりの高さは、首の後ろのいちばん上
  const col = new THREE.Mesh(new THREE.TorusGeometry(.055, .019, 10, 30), M.trim); col.rotation.x = Math.PI/2 + .28; col.position.set(0, ny - .012 - V.boneY('torso'), .008); if(rig.by.torso){ rig.by.torso.add(col); out.push(col); }      // えりの毛皮
  return out;
}
function armorTick(){                                                      // 装備の見た目をキャラクターに合わせる
  const rig = playerRig; if(!rig || !rig.by || !rig.by.head) return;
  const helm = !!(inv.helm && inv.helmOn), coat = !!(inv.coat && inv.coatOn), key = (helm ? 'h' : '') + (coat ? 'c' : '');
  if(rig !== _armRig || key !== _armKey){
    if(rig._armH){ rig._armH.parent.remove(rig._armH); rig._armH = null; }
    if(rig._armC){ for(const o of rig._armC) o.parent.remove(o); rig._armC = null; }
    _armRig = rig; _armKey = key;
    if(helm){ const hm = headMeasure(rig); if(hm){ const R = hm.hx*1.09, base = hm.T - hm.hx + .025, h = buildHelmet(R, hm.hd*1.09, (hm.T - base)*1.16 + .012); h.position.set(-hm.H[0], base - hm.H[1], hm.zc - hm.H[2]); h.traverse(o=>{ if(o.isMesh) o.castShadow = true; }); rig.by.head.add(h); rig._armH = h; } }
    if(coat) rig._armC = wearVest(rig);
  }
  if(rig.hatObj) rig.hatObj.visible = !helm;
}
function armorCraftRow(){
  const up = document.getElementById('upg'); if(!up) return;
  const row = (id, icon, name, need, has)=> `<div class="urow"><span>${icoImg(icon,26)}${name}を作る <small>獣皮${need}枚（所持 ${inv.hide}）受けるダメージ20%減${has ? '　作成済み' : ''}</small></span><button id="${id}" ${!has && inv.hide >= need ? '' : 'disabled'}>作る</button></div>`;
  up.insertAdjacentHTML('beforeend', row('craftHelm', 'helmet', 'ヘルメット', HELM_NEED, inv.helm) + row('craftCoat', 'coat', '毛皮の服', COAT_NEED, inv.coat));
  const make = (id, key, need, name)=>{ document.getElementById(id).onclick = ()=>{ if(inv[key] || inv.hide < need) return; inv.hide -= need; inv[key] = 1; inv[key + 'On'] = 1; inv[key + 'Dur'] = ARMOR_DUR; Snd.sfx('coin'); toast(`${name}を作って身につけた（ダメージ20%減）`); renderGear(); renderBag(); }; };
  make('craftHelm', 'helm', HELM_NEED, 'ヘルメット'); make('craftCoat', 'coat', COAT_NEED, '毛皮の服');
}
function armorBagExtra(){                                                  // バッグの防具の枠: 着る・脱ぐ
  if(selSlot !== 17) return;
  detailEl.querySelectorAll('[data-arm]').forEach(b=> b.onclick = ()=>{ const k = b.dataset.arm + 'On'; inv[k] = inv[k] ? 0 : 1; armorTick(); renderGear(); renderBag(); });
}
function armorDetail(){
  const line = (k, name)=> inv[k] ? `<div style="margin:6px 0">${name}（20%減）耐久 ${Math.ceil(inv[k + 'Dur'] === undefined ? ARMOR_DUR : inv[k + 'Dur'])}/${ARMOR_DUR} ${inv[k + 'On'] ? '<b>装備中</b>' : '外している'} <button data-arm="${k}">${inv[k + 'On'] ? '外す' : '装備する'}</button></div>` : '';
  const cut = Math.round((1 - armorCut(10)/10)*100);
  return `<h3>防具</h3><p class="desc">獣皮で作った防具。いま受けるダメージは ${cut}% 軽くなる（溺れたときは別）。</p>${line('helm', 'ヘルメット')}${line('coat', '毛皮の服')}`;
}
