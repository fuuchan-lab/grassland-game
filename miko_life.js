// ===== 巫女: 神社に1〜3人。清めと賽銭をすませて、リンゴ15個か桃15個かニンジン20本を渡すと仲間になる（神弓で戦う）=====
const MIKO_HP = 20, MIKO_VALID = 600, MIKO_SAISEN = 300, MIKO_SAISEN_STEP = 100;
const mikos = [], _mkSlots = new Map(), _mk = {now:0, purify:-1e9, tickets:[], spawnT:0, el:null};
const _mkPurified = ()=> _mk.now - _mk.purify < MIKO_VALID;
const _mkTickets = ()=> (_mk.tickets = _mk.tickets.filter(t=> _mk.now - t < MIKO_VALID)).length;      // 有効な賽銭（1口で1人）
const _mkCompanions = ()=> mikos.filter(o=> o.companion && !o.dead && !o.gone);
const _mkPrice = ()=> MIKO_SAISEN + MIKO_SAISEN_STEP*(_mkCompanions().length + _mkTickets());
function _mkLocal(g, lx, lz){ const c = Math.cos(g.yaw), s = Math.sin(g.yaw); return {x:g.x + lx*c + lz*s, z:g.z - lx*s + lz*c}; }
function _mkCount(g){ return 1 + (Math.abs(Math.round(g.x*7.3 + g.z*3.1)) % 3); }
const _MK_SPOTS = [[2.6,12],[-2.6,6],[5,2],[-6,16],[10,9],[-9,7],[3,19],[-3,1.5],[8,-1],[-14,-3],[14,-10]];
let _mkRed = null;
function _mkRedTex(){                                                      // 緋袴: ひだの入った緋色
  if(_mkRed) return _mkRed;
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = '#c4231b'; c.fillRect(0, 0, 128, 128);
  for(let x=0;x<128;x+=16){ c.fillStyle = 'rgba(70,0,0,.45)'; c.fillRect(x, 0, 2, 128); c.fillStyle = 'rgba(255,150,120,.22)'; c.fillRect(x + 3, 0, 3, 128); }
  _mkRed = new THREE.CanvasTexture(cv); _mkRed.wrapS = _mkRed.wrapT = THREE.RepeatWrapping; return _mkRed;
}
const _mkHT = {};
function _mkHairTex(kind){                                                 // 黒髪の質感: 細い毛筋の束、頭を一周するつやの輪（天使の輪）、毛先は筋ごとに分かれる
  if(_mkHT[kind]) return _mkHT[kind];
  const cv = document.createElement('canvas'), W = 512, H = 512; cv.width = W; cv.height = H; const c = cv.getContext('2d'), rnd = (a, b)=> a + Math.random()*(b - a);
  c.fillStyle = '#0c0a0e'; c.fillRect(0, 0, W, H);
  const strand = (x, y0, y1, w, style)=>{ c.strokeStyle = style; c.lineWidth = w; c.beginPath(); c.moveTo(x, y0); c.bezierCurveTo(x + rnd(-5,5), y0 + (y1 - y0)*.33, x + rnd(-7,7), y0 + (y1 - y0)*.66, x + rnd(-4,4), y1); c.stroke(); };
  for(let i=0;i<70;i++) strand(rnd(0,W), 0, H, rnd(5,14), `rgba(${Math.random() < .5 ? '0,0,0' : '42,34,44'},${rnd(.3,.6)})`);      // 毛束の明暗
  for(let i=0;i<1100;i++){ const y = rnd(-80,H); strand(rnd(0,W), y, y + rnd(90,330), rnd(.5,1.4), Math.random() < .6 ? `rgba(92,78,92,${rnd(.18,.5)})` : `rgba(0,0,0,${rnd(.4,.8)})`); }      // 1本1本の毛筋
  const ry = kind === 'tail' ? H*.16 : H*.4;
  for(let x=0;x<W;x+=2){ const h = rnd(14,48), y = ry + Math.sin(x*.05)*9 + rnd(-7,7), gr = c.createLinearGradient(0, y - h, 0, y + h), a = rnd(.15,.75);      // つやの輪: 毛筋ごとに長さが違う、ぎざぎざの帯
    gr.addColorStop(0, 'rgba(150,140,175,0)'); gr.addColorStop(.5, `rgba(166,156,192,${a})`); gr.addColorStop(1, 'rgba(150,140,175,0)'); c.fillStyle = gr; c.fillRect(x, y - h, rnd(1,2.2), h*2); }
  if(kind === 'bang' || kind === 'lock'){ c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000';      // 毛先: 筋の間にすき間を入れて、ばらつかせる
    for(let x=0;x<W;x+=rnd(7,17)){ const d = rnd(20, kind === 'bang' ? 120 : 90), w = rnd(2,7); c.beginPath(); c.moveTo(x - w, H); c.lineTo(x, H - d); c.lineTo(x + w, H); c.fill(); } c.globalCompositeOperation = 'source-over'; }
  let src = cv;
  if(kind === 'tail'){ src = document.createElement('canvas'); src.width = H; src.height = W; const d = src.getContext('2d'); d.translate(0, W); d.rotate(-Math.PI/2); d.drawImage(cv, 0, 0); }      // 束ねた髪は、筋を長さの向きに（TubeGeometry の u が長さ）
  const t = new THREE.CanvasTexture(src); t.anisotropy = 4; return _mkHT[kind] = t;
}
function _mkHair(o){                                                       // 黒髪: 前髪と、頬にかかる髪を残し、後ろで一つに結って垂らす
  const g = o.g, hb = o.bones['J_Bip_C_Head']; if(!hb) return;                      // 侍の髪と同じく、_vrmClone の中（頭を大きくする前）で呼ぶ
  g.updateMatrixWorld(true);
  let face = null; g.traverse(n=>{ if(n.isMesh && !face && /Face_00_SKIN/.test([].concat(n.material)[0].name || '')) face = n; }); if(!face) return;      // 顔の肌のメッシュで頭の大きさを測る
  g.traverse(n=>{ if(!n.isMesh) return; if(n.name === 'Hair'){ n.visible = false; return; } });          // もとの短い髪はかくす
  const bb = new THREE.Box3().setFromObject(face), c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3());
  const rx = sz.x/2*1.09, ry = sz.y/2*1.04, rz = sz.z/2*1.09, cy = bb.min.y + sz.y*.49, H = sz.y;
  const HM = kind=> new THREE.MeshPhongMaterial({map:_mkHairTex(kind), specular:0x34303e, shininess:55, side:THREE.DoubleSide, alphaTest:.5}), hair = HM('head'), bangM = HM('bang'), lockM = HM('lock'), tailM = HM('tail'), white = new THREE.MeshLambertMaterial({color:0xf7f4ec, emissive:0x222220}), red = new THREE.MeshLambertMaterial({color:0xc4231b});
  // 後ろ髪の下地（頭の形そのもの）: 頭を一周する向きで座標をつけ直し、毛筋とつやの輪のある黒髪にする（継ぎ目は顔の側）
  g.traverse(n=>{ if(!n.isMesh || n.name === 'Hair') return; const ms = [].concat(n.material); if(!ms.some(m=> /HairBack/.test(m.name || ''))) return;
    const geo = n.geometry = n.geometry.clone(), p = geo.attributes.position, uv = geo.attributes.uv = geo.attributes.uv.clone(), v = new THREE.Vector3();
    for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p, i).applyMatrix4(n.matrixWorld); uv.setXY(i, .5 + Math.atan2(c.x - v.x, c.z - v.z)/(Math.PI*2), Math.max(0, Math.min(1, .6 + (v.y - cy - H*.12)/(H*1.5)))); }
    const out = ms.map(m=> /HairBack/.test(m.name || '') ? new THREE.MeshPhongMaterial({name:m.name, map:_mkHairTex('head'), specular:0x34303e, shininess:55, skinning:true, side:THREE.DoubleSide}) : m); n.material = Array.isArray(n.material) ? out : out[0]; });
  const put = (geo, mat)=>{ const p = geo.attributes.position, v = new THREE.Vector3(); for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p, i); v.applyMatrix4(g.matrixWorld); hb.worldToLocal(v); p.setXYZ(i, v.x, v.y, v.z); } p.needsUpdate = true; geo.computeVertexNormals(); const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; hb.add(m); return m; };
  const L = g.worldToLocal(c.clone()), y0 = L.y - c.y + cy, x = L.x, z = L.z;                        // 体の座標での頭の中心
  const dome = new THREE.SphereGeometry(1, 32, 18, 0, Math.PI*2, 0, 1.75); dome.scale(rx, ry, rz); dome.rotateX(-.8); dome.translate(x, y0 + ry*.1, z - sz.z*.03); put(dome, hair);      // 頭のかぶさり（前は生えぎわまで）
  // 平たい毛束: 頭の外側へ少しふくらみ、先がとがる（アニメ調の束感）。pts は根もと→毛先、w は幅の半分
  const lock = (pts, w, mat)=>{ const cv = new THREE.CatmullRomCurve3(pts.map(p=> new THREE.Vector3(p[0], p[1], p[2]))), N = 16, pos = [], uv = [], idx = [], O = new THREE.Vector3(), W = new THREE.Vector3();
    for(let i=0;i<=N;i++){ const v = i/N, q = cv.getPoint(v), tg = cv.getTangent(v); O.set(q.x - x, 0, q.z - z + rz*.2).normalize(); W.crossVectors(tg, O).normalize(); const k = w*Math.min(1, .55 + v*2.4)*Math.pow(1 - v, .6);
      for(let j=0;j<=4;j++){ const u = j/4*2 - 1, bulge = (1 - u*u)*k*.38; pos.push(q.x + W.x*k*u + O.x*bulge, q.y + W.y*k*u, q.z + W.z*k*u + O.z*bulge); uv.push(.5 + u*.16 + (pts[0][0] - x)*3, 1 - v*.82); } }
    for(let i=0;i<N;i++) for(let j=0;j<4;j++){ const a = i*5 + j; idx.push(a, a+5, a+1, a+1, a+5, a+6); }
    const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g2.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g2.setIndex(idx); put(g2, mat); };
  const E = (u, s, lift)=> [x + rx*u*1.03, y0 + ry*s, z + rz*1.07*Math.sqrt(Math.max(.03, 1 - u*u*.9 - s*s*.86)) + (lift || 0)*rz];
  // 前髪: 分け目（少し右）から左右へ流れる毛束。長さと向きをそろえない
  for(const [u0, um, u1, end, w, lift] of [[.16, .02, -.14, -.04, .24, .03], [.1, -.22, -.36, .03, .26, 0], [.02, -.42, -.62, -.08, .25, .02], [-.12, -.66, -.9, -.32, .22, -.01], [.2, .14, .02, .08, .18, .045], [.2, .24, .22, -.02, .22, .015], [.24, .44, .48, .05, .24, .02], [.3, .66, .76, -.14, .24, 0], [.34, .8, .93, -.36, .2, -.01]])
    lock([E(u0, 1.0, lift), E((u0 + um)*.5, .9, lift + .02), E(um, .66, lift + .02), E((um + u1*2)/3, (end + .66)*.5, lift + .01), E(u1, end, lift)], rx*w, lockM);
  for(const s of [-1,1]) for(const [dx, dz, len, w] of [[.86, .14, 1.02, .2], [.92, -.18, .92, .22], [.8, .42, .72, .1]])      // 頬にかかる髪: 顔の丸みに沿い、毛先がゆるく内へ
    lock([[x + s*rx*dx*.66, y0 + ry*.82, z + rz*dz*.7], [x + s*rx*(dx + .04), y0 + ry*.3, z + rz*(dz + .02)], [x + s*rx*(dx - .03), y0 - H*len*.3, z + rz*(dz + .12)], [x + s*rx*(dx - .17), y0 - H*len*.58, z + rz*(dz + .2)], [x + s*rx*(dx - .36), y0 - H*len*.78, z + rz*(dz + .34)]], sz.x*w*.55, lockM);
  const bz = z - rz*.92, knotY = y0 - H*.34;
  const nape = new THREE.SphereGeometry(1, 20, 14); nape.scale(rx*.82, ry*.72, rz*.5); nape.translate(x, y0 - H*.14, z - rz*.52); put(nape, hair);      // うなじへまとまる髪
  const curve = new THREE.CatmullRomCurve3([[0, .14, .16], [0, -.06, 0], [.07, -.36, -.14], [-.05, -.7, -.06], [-.09, -1.0, .06], [.02, -1.3, -.06]].map(p=> new THREE.Vector3(x + p[0]*H, knotY + p[1]*H, bz + p[2]*rz*1.6)));      // ゆるく波打つ
  const tail = new THREE.TubeGeometry(curve, 24, sz.x*.17, 10, false);
  { const p = tail.attributes.position, per = 11; for(let i=0;i<p.count;i++){ const u = Math.floor(i/per)/24, q = curve.getPointAt(u), k = u < .3 ? .8 + u : 1.1*(1 - (u - .3)/.7*.72); p.setXYZ(i, q.x + (p.getX(i) - q.x)*k*1.1, q.y + (p.getY(i) - q.y)*k, q.z + (p.getZ(i) - q.z)*k*.62); } }      // 背中に垂れて、先へ細くなる
  put(tail, tailM);
  for(let i=0;i<14;i++){ const a = i/14*Math.PI*2, r = sz.x*.045*(i % 3 ? 1 : .4), e = curve.getPointAt(1), q = curve.getPointAt(.84);      // 毛先は細い束に分かれる
    const tip = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(q.x + Math.cos(a)*r, q.y, q.z + Math.sin(a)*r*.5), new THREE.Vector3(e.x + Math.cos(a)*r*1.3, e.y - H*(.02 + (i*7 % 5)*.035), e.z + Math.sin(a)*r*.6)]), 2, sz.x*.012, 4, false); put(tip, hair); }
  const tie = new THREE.CylinderGeometry(sz.x*.165, sz.x*.155, H*.17, 14); tie.scale(1.15, 1, .72); tie.translate(x, knotY - H*.02, bz - rz*.005); put(tie, white);      // 白い丈長
  const band = new THREE.CylinderGeometry(sz.x*.172, sz.x*.172, H*.03, 14); band.scale(1.16, 1, .74); band.translate(x, knotY - H*.02, bz - rz*.005); put(band, red);      // 赤い水引
  for(const s of [-1,1]){ const wing = new THREE.BoxGeometry(sz.x*.2, H*.09, sz.x*.03); wing.rotateZ(s*.5); wing.translate(x + s*sz.x*.24, knotY + H*.03, bz - rz*.07); put(wing, white); }      // 結び目の端
}
function _mkBow(o){                                                        // 神弓: 白木に朱の握り、金の弭
  const B = buildBowObj(), white = new THREE.MeshLambertMaterial({color:0xf4eedc, emissive:0x3a3420}), red = new THREE.MeshLambertMaterial({color:0xc4231b}), gold = new THREE.MeshLambertMaterial({color:0xe0b23a, emissive:0x4a3406});
  let k = 0; B.g.traverse(m=>{ if(!m.isMesh) return; if(m === B.limb) m.material = white; else if(m.geometry.type === 'SphereGeometry') m.material = gold; else if(m.geometry.type === 'CylinderGeometry' && k++ === 0) m.material = red; });
  B.set(.07, 0, false); B.g.scale.setScalar(1.05); o.g.add(B.g); o.bow = B;
}
function _hkBody(g){                                                       // 着物の胴（腕と袖をのぞく）の頂点。袴の腰まわりを合わせるのに使う
  const out = [], v = new THREE.Vector3(); g.updateMatrixWorld(true);
  g.traverse(n=>{ if(!n.isSkinnedMesh || !n.geometry.index) return; const ms = [].concat(n.material), G = n.geometry, P = G.attributes.position, SI = G.attributes.skinIndex, SW = G.attributes.skinWeight, idx = G.index.array;
    for(const q of (G.groups.length ? G.groups : [{start:0, count:idx.length, materialIndex:0}])){ if(!/Tops/.test((ms[q.materialIndex] || {}).name || '')) continue;
      for(let k=q.start;k<q.start+q.count;k++){ const i = idx[k]; let bi = 0, bw = -1; for(let j=0;j<4;j++){ const w = SW.array[i*4+j]; if(w > bw){ bw = w; bi = SI.array[i*4+j]; } }
        if(/Arm|Hand|Thumb|Index|Middle|Ring|Little|Shoulder/.test(n.skeleton.bones[bi].name)) continue;
        v.fromBufferAttribute(P, i).applyMatrix4(n.matrixWorld); out.push(v.x, v.y, v.z); } } });
  return out;
}
function _mkKireme(g, bones){                                             // 切れ長の目: 上下をせばめ、横に長くして、目じりを上げる（黒目は変えず、まぶたがかぶさる）
  const hb = bones['J_Bip_C_Head']; if(!hb) return; g.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(hb.matrixWorld).invert(), v = new THREE.Vector3(), name = m=> [].concat(m.material)[0].name || '';
  const face = [], extra = []; g.traverse(n=>{ if(!n.isMesh) return; if(n.isSkinnedMesh && /^Face/.test(n.name)) face.push(n); else if(n.parent === hb && /^an(Lash|Hi)$/.test(name(n))) extra.push(n); });
  const toHead = n=> new THREE.Matrix4().multiplyMatrices(inv, n.matrixWorld);
  const white = face.find(n=> /EyeWhite/.test(name(n))); if(!white) return;
  const eye = [null, null], W = toHead(white), ix = white.geometry.index.array, P0 = white.geometry.attributes.position;
  for(let k=0;k<ix.length;k++){ v.fromBufferAttribute(P0, ix[k]).applyMatrix4(W); const s = v.x > 0 ? 1 : 0, e = eye[s] || (eye[s] = [v.x, v.x, v.y, v.y, v.z]); e[4] = Math.max(e[4], v.z); e[0] = Math.min(e[0], v.x); e[1] = Math.max(e[1], v.x); e[2] = Math.min(e[2], v.y); e[3] = Math.max(e[3], v.y); }
  if(!eye[0] || !eye[1]) return;
  const warp = (n, M, brow)=>{ const back = new THREE.Matrix4().copy(M).invert(), geo = n.geometry = n.geometry.clone(), P = geo.attributes.position = geo.attributes.position.clone();
    for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P, i).applyMatrix4(M); const e = eye[v.x > 0 ? 1 : 0], cx = (e[0] + e[1])/2, cy = (e[2] + e[3])/2, w = e[1] - e[0], h = e[3] - e[2], sg = v.x > 0 ? 1 : -1;
      const r = Math.hypot((v.x - cx)/(w*1.25), (v.y - cy)/(h*1.5)); if(r >= 1) continue;
      const front = Math.max(0, Math.min(1, (v.z - eye[v.x > 0 ? 1 : 0][4] + .045)/.015)); if(!front) continue;      // 耳やこめかみ（奥）は動かさない
      const k = Math.min(1, (1 - r)*2.4)*front, out = Math.max(-.7, Math.min(1, (v.x - cx)*sg/(w*.5)));
      v.y = cy + (v.y - cy)*(1 - (brow ? .05 : .34)*k) + out*h*(brow ? .08 : .17)*k; if(out > 0 && !brow) v.x += sg*w*.12*out*k;
      v.applyMatrix4(back); P.setXYZ(i, v.x, v.y, v.z); }
    geo.computeBoundingSphere(); };
  for(const n of face) if(!/EyeIris|EyeHighlight/.test(name(n))) warp(n, toHead(n), /Brow/.test(name(n)));
  for(const n of extra){ n.updateMatrix(); warp(n, n.matrix, false); }
}
function _mkMerge(g){                                                       // 軽くする: 同じ骨についた同じ見た目の部品を、1つにまとめて描く
  const bones = []; g.traverse(n=>{ if(n.isBone) bones.push(n); });
  const key = m=> [m.type, m.color.getHex(), m.emissive ? m.emissive.getHex() : 0, m.map ? m.map.uuid : '', m.side, m.alphaTest, m.polygonOffsetFactor || 0].join();
  for(const b of bones){ const groups = {};
    for(const m of b.children){ if(!m.isMesh || m.isSkinnedMesh || Array.isArray(m.material) || !m.material.color || m.children.length || !m.visible) continue; m.updateMatrix(); (groups[key(m.material)] = groups[key(m.material)] || []).push(m); }
    for(const list of Object.values(groups)){ if(list.length < 2) continue;
      const parts = list.map(m=>{ const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); geo.applyMatrix4(m.matrix); if(!geo.attributes.normal) geo.computeVertexNormals(); return geo; });
      const out = new THREE.BufferGeometry();
      for(const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]]){ let n = 0; for(const p of parts) n += p.attributes.position.count; const a = new Float32Array(n*size); let k = 0; for(const p of parts){ if(p.attributes[name]) a.set(p.attributes[name].array, k); k += p.attributes.position.count*size; } out.setAttribute(name, new THREE.BufferAttribute(a, size)); }
      const one = new THREE.Mesh(out, list[0].material); one.frustumCulled = false; b.add(one); list.forEach(m=> b.remove(m)); } }
}
function makeMiko(shrine, slot){
  if(!_vrm.man || !_vrm.wom) return null;
  const m = _vrmClone(true, 'miko'); if(!m) return null;
  const sp = _MK_SPOTS[(slot*4 + 1) % _MK_SPOTS.length], p = _mkLocal(shrine, sp[0], sp[1]);
  const o = Object.assign(m, {kind:'miko', name:'巫女', role:null, shrine, slot, x:p.x, z:p.z, tx:p.x, tz:p.z, yaw:Math.random()*6.283, wait:Math.random()*4, ph:Math.random()*6, idx:slot + 1, hp:MIKO_HP, maxHp:MIKO_HP, dead:false, deadT:0, gone:false, mode:'day', v:{_rs:[]}, eatP:0, eater:null, scared:0, companion:false, cd:1, aim:0, stuck:0});
  o.g.rotation.order = 'YXZ'; o.g.position.set(o.x, heightAt(o.x, o.z), o.z); scene.add(o.g); mikos.push(o);
  return o;
}
const _mkHostile = c=> !!c && !c.dead && (c.kind === 'oni' || c.kind === 'witch' || c.kind === 'goblin' || c.kind === 'spider' || (c.kind === 'skel' && c.state !== 'rise') || (c.kind === 'owl' && (tod > .73 || tod < .25)) || ((c.kind === 'bear' || c.kind === 'boar') && !!c.provoked));
function _mkTarget(o){
  let best = null, bd = 20;
  for(const c of targetsList()){ if(!_mkHostile(c)) continue; const d = Math.hypot(c.x - o.x, c.z - o.z); if(d < bd && Math.hypot(c.x - player.pos.x, c.z - player.pos.z) < 30){ best = c; bd = d; } }
  return best;
}
function _mkShoot(o, T){
  const from = new THREE.Vector3(o.x + Math.sin(o.yaw)*.6, heightAt(o.x, o.z) + 1.35, o.z + Math.cos(o.yaw)*.6), to = centerOf(T), v = 50, t = from.distanceTo(to)/v;
  const vel = to.clone().sub(from).divideScalar(t); vel.y += 2*t;                 // 矢の落ちる分（重力 4）を見こむ
  const mesh = buildArrowObj(); mesh.position.copy(from); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1), vel.clone().normalize()); scene.add(mesh);
  BW.arrows.push({mesh, vel, life:1.4, dmg:+(bowDmg(1)*1.05).toFixed(2), stuck:0, p:1, fire:false, holy:true});      // 神弓: ふつうの弓の1.05倍
  if(Math.hypot(o.x - player.pos.x, o.z - player.pos.z) < 30) Snd.sfx('swing', .5);
}
function _mkStep(o, tx, tz, spd, dt){
  const dx = tx - o.x, dz = tz - o.z, d = Math.hypot(dx, dz); if(d < .2) return false;
  const st = Math.min(d, spd*dt); o.x += dx/d*st; o.z += dz/d*st;
  for(const tr of trees){ const ex = o.x - tr.x; if(ex > 4 || ex < -4) continue; const ez = o.z - tr.z, e = Math.hypot(ex, ez), m = tr.r + .3; if(e < m && e > 1e-3){ o.x = tr.x + ex/e*m + (-ez/e)*st*.8; o.z = tr.z + ez/e*m + (ex/e)*st*.8; } }      // 木や建物はよけて回る
  let da = Math.atan2(dx, dz) - o.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); o.yaw += da*Math.min(1, dt*8);
  return true;
}
function _mkFace(o, x, z, dt){ let da = Math.atan2(x - o.x, z - o.z) - o.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); o.yaw += da*Math.min(1, dt*8); }
// ---- 夜の結界と、回復の祈り ----
const MK_WARD = 30, MK_HEAL_FROM = .5, MK_HEAL_TO = .8, MK_HEAL_SEC = 1.5;                    // 結界は境内の広さ。体力が半分以下で祈りはじめ、8割まで
const _mkNight = ()=> tod > .73 || tod < .25;
const _mkMonster = c=> /^(oni|witch|goblin|spider|skel|owl|slime|flower|matango|bear)$/.test(c.kind) || (c.kind === 'boar' && !!c.provoked);
function _mkWard(){                                                        // 夜、社務所の前で祈る巫女がいる神社には、モンスターが入れない
  if(!_mkNight()) return;
  for(const g of cedarGroves(player.pos.x, player.pos.z)){
    if(!mikos.some(o=> o.praying && !o.companion && !o.dead && !o.gone && o.shrine.id === g.id)) continue;
    for(const c of targetsList()){ if(c.dead || !_mkMonster(c)) continue;
      const dx = c.x - g.x, dz = c.z - g.z, d = Math.hypot(dx, dz); if(d >= MK_WARD || d < .01) continue;
      const k = (MK_WARD + .2)/d; c.x = g.x + dx*k; c.z = g.z + dz*k; if(c.g){ c.g.position.x = c.x; c.g.position.z = c.z; }
      if(_mk.now - (c.warded || 0) > 1){ c.warded = _mk.now; burst(new THREE.Vector3(c.x, heightAt(c.x, c.z) + 1.2, c.z), 0xfff2c0, 10, 2); } }
  }
}
function _mkHealPick(){                                                    // 体力が減ったら、そばの仲間の巫女がひとり祈る
  let h = _mk.healer;
  if(h && (h.dead || h.gone || !h.companion || pstat.dead || pstat.hp >= pstat.maxHp*MK_HEAL_TO || Math.hypot(h.x - player.pos.x, h.z - player.pos.z) > 8)) h = null;
  if(!h && !pstat.dead && pstat.hp <= pstat.maxHp*MK_HEAL_FROM){ h = _mkCompanions().find(o=> Math.hypot(o.x - player.pos.x, o.z - player.pos.z) < 6) || null; if(h){ h.healT = 0; h.hitT = 0; h.aim = 0; } }
  _mk.healer = h;
}
function _mkHealStep(o, dt){                                               // 祈っているあいだは動けず、弓も引けない（そばのモンスターの攻撃が当たる）
  o.healT += dt; if(o.healT >= MK_HEAL_SEC){ o.healT = 0; pstat.hp = Math.min(pstat.maxHp, pstat.hp + 1); renderHp(); popText(new THREE.Vector3(o.x, heightAt(o.x, o.z) + 1.9, o.z), '体力 +1', '#aaffc0'); }
  o.hitT -= dt; if(o.hitT > 0) return;
  for(const c of targetsList()){ if(c.dead || c.kind === 'oni' || !_mkHostile(c)) continue;           // 鬼はもとから巫女にも当たる
    if(Math.hypot(c.x - o.x, c.z - o.z) < 2.6){ o.hitT = 1.5; _vilHurt(o, c.atk || 2, c); break; } }
}
function _mkShutEyes(g, bones){                                           // 閉じ目を用意する: 目のまわりの肌をまぶたの線へ寄せた形と、下にふくらむまつげの線（_vrmClone の中、_mkKireme のあとで呼ぶ）
  const hb = bones['J_Bip_C_Head']; if(!hb) return; g.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(hb.matrixWorld).invert(), v = new THREE.Vector3(), name = m=> [].concat(m.material)[0].name || '';
  const face = []; g.traverse(n=>{ if(n.isSkinnedMesh && /^Face/.test(n.name)) face.push(n); });
  const toHead = n=> new THREE.Matrix4().multiplyMatrices(inv, n.matrixWorld);
  const white = face.find(n=> /EyeWhite/.test(name(n))), skin = face.find(n=> /Face_00_SKIN/.test(name(n))); if(!white || !skin) return;
  const eye = [null, null], W = toHead(white), ix = white.geometry.index.array, P0 = white.geometry.attributes.position;
  for(let k=0;k<ix.length;k++){ v.fromBufferAttribute(P0, ix[k]).applyMatrix4(W); const s = v.x > 0 ? 1 : 0, e = eye[s] || (eye[s] = [v.x, v.x, v.y, v.y, v.z]); e[4] = Math.max(e[4], v.z); e[0] = Math.min(e[0], v.x); e[1] = Math.max(e[1], v.x); e[2] = Math.min(e[2], v.y); e[3] = Math.max(e[3], v.y); }
  if(!eye[0] || !eye[1]) return;
  const E = eye.map(e=> ({cx:(e[0] + e[1])/2, cy:(e[2] + e[3])/2, w:e[1] - e[0], h:e[3] - e[2], z:e[4]}));
  const lid = (e, x)=>{ const u = Math.max(-1.2, Math.min(1.2, (x - e.cx)/(e.w*.5))); return e.cy - e.h*.3 + e.h*.36*u*u; };      // まぶたの合わせ目（︶の形）
  const swap = [], M = toHead(skin), back = new THREE.Matrix4().copy(M).invert(), geo = skin.geometry = skin.geometry.clone(), open = geo.attributes.position, shut = open.clone(), pts = [];
  for(let i=0;i<shut.count;i++){ v.fromBufferAttribute(shut, i).applyMatrix4(M); const e = E[v.x > 0 ? 1 : 0], r = Math.hypot((v.x - e.cx)/(e.w*((v.x - e.cx)*e.cx < 0 ? .95 : 1.25)), (v.y - e.cy)/(e.h*1.5));      // 鼻すじ側は狭く
    const front = Math.max(0, Math.min(1, (v.z - e.z + .045)/.015));      // 耳やこめかみ（奥）は動かさない
    if(r < 1 && front){ v.y += (lid(e, v.x) - v.y)*Math.min(1, (1 - r)*4.5)*front; pts.push([v.x, v.y, v.z]); v.applyMatrix4(back); shut.setXYZ(i, v.x, v.y, v.z); } }
  swap.push({geo, open, shut});
  const zAt = (x, y)=>{ let w = 0, z = 0; for(const p of pts){ const d = (p[0]-x)*(p[0]-x) + (p[1]-y)*(p[1]-y) + 4e-6, k = 1/(d*d*d); w += k; z += p[2]*k; } let top = w ? z/w : .08; for(const p of pts) if(p[2] > top && Math.hypot(p[0]-x, p[1]-y) < .006) top = p[2]; return top; };      // 肌に埋もれないよう、近くでいちばん手前に合わせる
  const lids = E.map(e=>{ const N = 16, pos = [], idx = [], sg = e.cx > 0 ? 1 : -1, at = (x, y)=> [x, y, zAt(x, y) + .0022];
    for(let k=0;k<=N;k++){ const u = k/N*2 - 1, x = e.cx + u*e.w*.56, y = lid(e, x), t = .00045 + .0021*(1 - u*u) + .0007*Math.max(0, u*sg)*(1 - u*u*.5); pos.push(...at(x, y + t*.55), ...at(x, y - t)); }      // 中ほどが太い ︶ の弧
    for(let k=0;k<N;k++){ const a = k*2; idx.push(a, a+1, a+2, a+2, a+1, a+3); }
    for(const [u, len] of [[.95, .0085], [.72, .0075], [.48, .006]]){ const x = e.cx + sg*u*e.w*.56, y = lid(e, x), n = pos.length/3;      // 目じり側のまつげ（下と外へ）
      const z = zAt(x, y) + .0045; pos.push(x - sg*.0017, y - .0006, z, x + sg*.0017, y + .0006, z, x + sg*len*.6, y - len*.85, z + .001); idx.push(n, n+1, n+2); }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); lg.setIndex(idx); lg.computeVertexNormals();
    const m = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({color:0x1c1012, side:THREE.DoubleSide, name:'anShutEye', polygonOffset:true, polygonOffsetFactor:-8, polygonOffsetUnits:-8})); m.visible = false; m.frustumCulled = false; hb.add(m); return m; });
  g.userData.shut = {swap, lids};
}
function _mkEyesShut(o, on){
  if(!!o._shut === on) return; o._shut = on; let D = null; o.g.traverse(n=>{ if(n.userData.shut) D = n.userData.shut; }); if(!D) return;
  for(const s of D.swap) s.geo.setAttribute('position', on ? s.shut : s.open);
  for(const m of D.lids) m.visible = on;
  o.g.traverse(n=>{ if(n.isMesh && /EyeIris|EyeHighlight|EyeWhite|Eyeline|^anLash$|^anHi$/.test([].concat(n.material)[0].name || '')) n.visible = !on; });
}
const _MK_FINGERS = ['Index', 'Middle', 'Ring', 'Little'];
function _mkFingers(o, straight){                                          // 合掌のあいだは指をまっすぐ伸ばす（ふだんはモデルの自然な曲がりに戻す）
  if(!!o._straight === straight && !straight) return; o._straight = straight;
  for(const S of ['L', 'R']) for(const f of _MK_FINGERS.concat('Thumb')) for(let k=1;k<=3;k++){
    const n = 'J_Bip_' + S + '_' + f + k, b = o.bones[n]; if(!b || !o.rest[n]) continue;
    if(!straight){ b.quaternion.copy(o.rest[n]); continue; }
    let next = o.bones['J_Bip_' + S + '_' + f + (k + 1)] || b.children.find(c=> c.isBone); if(!next) continue;
    _vaim(o, n, next.name, 0, 1, .22); }
}
function _mkPrayPose(o){                                                   // 合掌: 胸の前で両の手のひらを合わせ、指を上に向けて、少しうつむく
  const B = o.bones, V = THREE.Vector3; o.g.updateMatrixWorld(true);
  const at = n=> o.g.worldToLocal(B[n].getWorldPosition(new V()));
  const sL = at('J_Bip_L_UpperArm'), sR = at('J_Bip_R_UpperArm'), mid = sL.clone().add(sR).multiplyScalar(.5), wid = Math.abs(sL.x - sR.x);
  for(const [S, sg, sh] of [['L', 1, sL], ['R', -1, sR]]){
    const up = 'J_Bip_' + S + '_UpperArm', low = 'J_Bip_' + S + '_LowerArm', hand = 'J_Bip_' + S + '_Hand';
    const la = sh.distanceTo(at(low)), lb = at(low).distanceTo(at(hand));
    const T = new V(mid.x + sg*wid*.055, mid.y - wid*.5, mid.z + wid*.72), d = T.clone().sub(sh), L = Math.min(d.length(), (la + lb)*.999); d.normalize();      // 手首の位置
    const x = (la*la - lb*lb + L*L)/(2*L), h = Math.sqrt(Math.max(0, la*la - x*x)), pole = new V(sg*.7, -1, -.1); pole.addScaledVector(d, -pole.dot(d)).normalize();      // ひじは下の外側
    const E = sh.clone().addScaledVector(d, x).addScaledVector(pole, h), u = E.clone().sub(sh), f = T.clone().sub(E);
    _vaim(o, up, low, u.x, u.y, u.z); _vaim(o, low, hand, f.x, f.y, f.z);
    const mf = 'J_Bip_' + S + '_Middle1', ix = 'J_Bip_' + S + '_Index1', li = 'J_Bip_' + S + '_Little1';
    if(!B[mf] || !B[ix] || !B[li]) continue;
    _vaim(o, hand, mf, 0, 1, .22); const q = o.g.getWorldQuaternion(new THREE.Quaternion());
    const axis = at(mf).sub(at(hand)).normalize(), palm = axis.clone().cross(at(ix).sub(at(li))).multiplyScalar(sg).normalize(), want = new V(-sg, 0, 0);
    palm.addScaledVector(axis, -palm.dot(axis)).normalize(); want.addScaledVector(axis, -want.dot(axis)).normalize();
    const ang = Math.atan2(palm.clone().cross(want).dot(axis), palm.dot(want));                                // 手のひらが向かい合うように、指の軸でひねる
    const wq = B[hand].getWorldQuaternion(new THREE.Quaternion()).premultiply(new THREE.Quaternion().setFromAxisAngle(axis.clone().applyQuaternion(q), ang));
    B[hand].quaternion.copy(B[hand].parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(wq)); B[hand].updateMatrixWorld(true);
  }
  _mkFingers(o, true); _vset(o, 'J_Bip_C_Head', .24, 0, 0); o.g.updateMatrixWorld(true);
}
function _mkOne(o, dt){
  if(o.dead){
    if(o.bow) o.bow.g.visible = false;
    if(o.held && o.eater && !o.eater.dead && !o.eater.gone && o.eater.state === 'eat') return;
    if(o.held){ o.held = false; o.g.scale.setScalar(o.sc0 || 1); o.g.rotation.order = 'XYZ'; if(o._fall) o._fall.done = false; }
    o.deadT += dt; _fallVil(o); if(o.deadT > 60 && !o.eater) removeVillager(o); return;
  }
  const px = player.pos.x, pz = player.pos.z, pd = Math.hypot(o.x - px, o.z - pz);
  let speed = 0, T = null;
  o.praying = false;
  if(o.companion && o === _mk.healer){ o.praying = true; _mkFace(o, px, pz, dt); _mkHealStep(o, dt); if(o.dead) return; }
  else if(o.companion){
    const gy = heightAt(px, pz);
    if(pd > 40 && player.pos.y > gy - 3){ const a = player.yaw + (o.slot % 3 - 1)*.6; o.x = px + Math.sin(a)*3.5; o.z = pz + Math.cos(a)*3.5; }      // はぐれたら、後ろに追いつく
    o.cd -= dt; o.aim = Math.max(0, o.aim - dt);
    T = _mkTarget(o);
    const stop = 2.6 + _mkCompanions().indexOf(o)*1.1;
    if(pd > stop + (T ? 6 : 0)){ speed = pd > 9 ? Math.min(11, pd*.7) : 3; _mkStep(o, px, pz, speed, dt); }
    if(T && speed < 4){ _mkFace(o, T.x, T.z, dt); if(o.cd <= 0){ o.cd = 3; o.aim = .7; o.shot = false; } if(o.aim > 0 && o.aim < .2 && !o.shot){ o.shot = true; _mkShoot(o, T); } }
    else if(!speed) _mkFace(o, px, pz, dt);
  } else if(_mkNight()){                                                 // 夜は社務所の前へ行って祈る
    const p = _mkLocal(o.shrine, 12, 6.4 + o.slot*2.4);
    if(Math.hypot(p.x - o.x, p.z - o.z) > .6){ speed = 2.2; _mkStep(o, p.x, p.z, speed, dt); o.stuck += dt; if(o.stuck > 20){ o.x = p.x; o.z = p.z; o.stuck = 0; } }
    else { o.stuck = 0; const f = _mkLocal(o.shrine, 17, 6.4 + o.slot*2.4); _mkFace(o, f.x, f.z, dt); o.praying = true; }
  } else {
    if(pd < 3.4){ _mkFace(o, px, pz, dt); }
    else if(o.wait > 0) o.wait -= dt;
    else if(Math.hypot(o.tx - o.x, o.tz - o.z) > .6){ speed = .9; _mkStep(o, o.tx, o.tz, speed, dt); o.stuck += dt; if(o.stuck > 16){ o.tx = o.x; o.tz = o.z; } }
    else { const sp = _MK_SPOTS[Math.floor(Math.random()*_MK_SPOTS.length)], p = _mkLocal(o.shrine, sp[0], sp[1]); o.tx = p.x; o.tz = p.z; o.wait = 2 + Math.random()*6; o.stuck = 0; }
  }
  o.g.visible = pd < 90;
  if(!o.g.visible) return;
  if(speed > 0) o.ph += dt*Math.min(10, 3 + speed*1.6);
  o.g.position.set(o.x, heightAt(o.x, o.z), o.z); o.g.rotation.set(0, o.yaw, 0); o.g.updateMatrixWorld(true);
  _vrmPose(o, speed > 0 ? Math.sin(o.ph)*Math.min(.2, .12 + speed*.015) : 0, false, speed > 0 ? 1 : 0);
  _mkEyesShut(o, o.praying);
  if(o.praying) _mkPrayPose(o); else _mkFingers(o, false);
  if(o.bow){
    o.bow.g.visible = !o.praying;
    const aim = o.aim > 0;
    if(aim){
      _vaim(o, 'J_Bip_L_UpperArm', 'J_Bip_L_LowerArm', .15, 0, 1); _vaim(o, 'J_Bip_L_LowerArm', 'J_Bip_L_Hand', .05, 0, 1);
      _vaim(o, 'J_Bip_R_UpperArm', 'J_Bip_R_LowerArm', -.9, .05, -.2); _vaim(o, 'J_Bip_R_LowerArm', 'J_Bip_R_Hand', .9, 0, .25); }
    else { _vaim(o, 'J_Bip_L_UpperArm', 'J_Bip_L_LowerArm', .2, -1, .1); _vaim(o, 'J_Bip_L_LowerArm', 'J_Bip_L_Hand', .1, -.5, .8); }
    const hand = o.bones['J_Bip_L_Hand']; if(hand){ o.g.updateMatrixWorld(true); hand.getWorldPosition(o.bow.g.position); o.g.worldToLocal(o.bow.g.position); o.bow.g.position.x += .035; }
    o.bow.set(aim ? .07 + .34*Math.min(1, (.7 - o.aim)*2)*(o.shot ? 0 : 1) : .07, aim && !o.shot ? 1 : 0, aim && !o.shot);
  }
}
function updateMikos(dt){
  _mk.now += dt;
  _mk.spawnT -= dt;
  if(_mk.spawnT <= 0 && RUINS_ON){
    _mk.spawnT = 1.5;
    for(const g of cedarGroves(player.pos.x, player.pos.z)){
      const d = Math.hypot(player.pos.x - g.x, player.pos.z - g.z), key = Math.round(g.x) + ',' + Math.round(g.z);
      let S = _mkSlots.get(key); if(!S){ S = Array.from({length:_mkCount(g)}, ()=> ({o:null, t:0})); _mkSlots.set(key, S); }
      S.forEach((q, i)=>{
        if(q.o && q.o.dead && !q.dead){ q.dead = true; q.t = _mk.now + 300; }      // たおれたら、5分後に神社へ新しい巫女
        if(q.o && q.o.gone && !q.o.dead && !q.o.companion) q.o = null;
        if(q.dead && _mk.now > q.t && (!q.o || q.o.gone)){ q.dead = false; q.o = null; }
        if(!q.o && d < 110) q.o = makeMiko(g, i);
      });
    }
    for(const o of mikos) if(!o.companion && !o.dead && !o.gone && Math.hypot(o.x - player.pos.x, o.z - player.pos.z) > 170) removeVillager(o);
  }
  _mkHealPick();
  for(let i=mikos.length-1;i>=0;i--){ const o = mikos[i]; if(o.gone){ mikos.splice(i,1); continue; } _mkOne(o, dt); }
  _mkWard();
}
// ---- 手水舎・賽銭箱・巫女に話しかける（F キー）----
function _mkNear(){
  if(!playing || bagOpen || pstat.dead) return null;
  let best = null, bd = 3; for(const o of mikos){ if(o.dead || o.gone) continue; const d = Math.hypot(o.x - player.pos.x, o.z - player.pos.z); if(d < bd){ bd = d; best = o; } }
  return best;
}
const _MK_GIFTS = [['apple','リンゴ',15,'個'], ['peach','桃',15,'個'], ['carrot','ニンジン',20,'本']];      // 神社の備え: どれか一つ
const _mkGiftText = id=>{ const g = _MK_GIFTS.find(x=> x[0] === id); return g ? g[1] + g[2] + g[3] : ''; };
function _mkShow(o, text){
  if(!_mk.el){ _mk.el = document.createElement('div'); _mk.el.style.cssText = 'position:fixed;left:50%;bottom:7%;transform:translateX(-50%);width:min(660px,92vw);background:rgba(26,19,10,.94);border:2px solid #b8893a;border-radius:12px;color:#f4e8d0;font:16px/1.7 sans-serif;padding:16px 22px;z-index:45'; document.body.appendChild(_mk.el); }
  const btn = 'margin:10px 10px 0 0;padding:8px 16px;font:15px sans-serif;border-radius:8px;border:1px solid #b8893a;background:#4a3418;color:#fff3d6;cursor:pointer';
  const ready = _mkPurified() && _mkTickets() > 0;
  let html = `<div style="color:#ffd27a;font-weight:700;margin-bottom:2px">巫女</div><div>${text}</div>`;
  if(!o.companion) html += `<div style="margin-top:8px;opacity:.85">${_MK_GIFTS.map(([id, name])=> `${name} <b>${inv[id] || 0}</b>`).join('　')}</div>` + _MK_GIFTS.map(([id, name, n, unit])=> `<button id="mkGive_${id}" style="${btn}" ${ready && (inv[id] || 0) >= n ? '' : 'disabled'}>神社の備え: ${name}${n}${unit}を渡す</button>`).join('');
  html += `<br><button id="mkClose" style="${btn}">閉じる</button>`;
  _mk.el.innerHTML = html; _mk.el.style.display = 'block';
  for(const [id, , n] of _MK_GIFTS){ const give = document.getElementById('mkGive_' + id); if(give) give.onclick = ()=>{
    if(!(_mkPurified() && _mkTickets() > 0 && (inv[id] || 0) >= n)) return;
    inv[id] -= n; _mk.tickets.shift(); o.companion = true; o.gift = id; _mkBow(o); renderGear(); Snd.sfx('coin'); _mkShow(o, `「神社への備え、${_mkGiftText(id)}をたしかに受け取りました。この神弓とともに、お供いたします」`);
  }; }
  document.getElementById('mkClose').onclick = ()=>{ _mk.el.style.display = 'none'; talkOpen = false; bagOpen = false; };
}
function tryMiko(){
  if(!playing || bagOpen || pstat.dead) return false;
  const o = _mkNear();
  if(o){ talkOpen = true; bagOpen = true; for(const k in keys) keys[k] = false;
    _mkShow(o, o.companion ? `「神社への備え${o.gift ? '（' + _mkGiftText(o.gift) + '）' : ''}は、たしかに受け取りました。どこまでもお供いたします」` : _mkPurified() && _mkTickets() > 0 ? '「ようこそお参りくださいました。神社の備えを分けていただけるのでしたら……」' : '「ようこそ。まずは手水で身を清め、神さまにお参りください」'); return true; }
  for(const g of cedarGroves(player.pos.x, player.pos.z)){
    const at = (lx, lz, r)=>{ const p = _mkLocal(g, lx, lz); return Math.hypot(player.pos.x - p.x, player.pos.z - p.z) < r; };
    const temizu = at(-8, 18, 3.2), saisen = at(0, -1.6, 3.2);
    if(!temizu && !saisen) continue;
    if(tod > .73 || tod < .25){ toast('夜はお参りできない'); return true; }
    if(temizu){ _mk.purify = _mk.now; Snd.sfx('squish', .5); toast('手を清めた（10分間）'); return true; }
    const cost = _mkPrice(); if(inv.gold < cost){ toast(`金貨が足りない（賽銭 ${cost}枚）`); return true; }
    inv.gold -= cost; _mk.tickets.push(_mk.now); renderGear(); Snd.sfx('coin'); toast(`金貨${cost}枚を賽銭箱に納めた（10分間）`); return true;
  }
  return false;
}
