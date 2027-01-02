// ---------- 弓を引く手（testpatch3 が差し込む）----------
// 実際の射の形: 弓手は握りを横から受けて指を巻き、引き手は人差し指（矢の上）・中指・薬指（矢の下）の先を弦に掛ける。
// 一人称では、着ている服の袖を腕に通す。三人称では、体の手の指を曲げる。
const _bhSkin = new THREE.MeshPhongMaterial({color:0xf4d2bd, emissive:0x2e1f1a, shininess:8, specular:0x181210}), _bhNail = new THREE.MeshPhongMaterial({color:0xf0b9b0, emissive:0x3a2422, shininess:60});
function _bhSeg(g, a, b, ra, rb, mat){                                                // 2点を結ぶ、太さが変わる丸い棒（関節はなめらかにつながる）
  const A = new THREE.Vector3(a[0], a[1], a[2]), B = new THREE.Vector3(b[0], b[1], b[2]), d = B.clone().sub(A), L = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rb, ra, L, 10, 1, true), mat || _bhSkin);
  m.position.copy(A).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(m);
  for(const [P, r] of [[A, ra], [B, rb]]){ const s = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat || _bhSkin); s.position.copy(P); g.add(s); }
}
function _bhChain(g, pts, radii){
  for(let i=0;i<pts.length-1;i++) _bhSeg(g, pts[i], pts[i+1], radii[i], radii[i+1]);
  const n = pts.length - 1, a = pts[n-1], b = pts[n], r = radii[n];                    // 爪
  const nail = new THREE.Mesh(new THREE.SphereGeometry(r*.8, 8, 6), _bhNail); nail.scale.set(.75, .75, .75); nail.position.set(a[0]*.25 + b[0]*.75, a[1]*.25 + b[1]*.75 + r*.35, a[2]*.25 + b[2]*.75); g.add(nail);
}
function _bhBowHand(){                                                                // 弓手（左手）。座標は弓の中: +z が的、+x が画面の左
  const g = new THREE.Group(), C = [-.035, .015], wrist = [.022, -.035, -.068];
  const ring = (deg, y, R)=>{ const a = deg*Math.PI/180; return [C[0] + Math.cos(a)*R, y, C[1] + Math.sin(a)*R]; };
  [[.036, .0115], [.013, .012], [-.011, .0115], [-.033, .0102]].forEach(([y, r], i)=>{
    const k = ring(-5, y, .043), m = ring(68, y - .004, .040), d = ring(132, y - .008, .039), tip = ring(188, y - .012, .037);
    _bhSeg(g, [wrist[0], wrist[1] + y*.35, wrist[2]], k, .017, r*1.2);                  // 手のひら（中手骨）
    _bhChain(g, [k, m, d, tip], [r*1.12, r, r*.9, r*.8]);
  });
  _bhSeg(g, wrist, ring(-75, .02, .046), .022, .016);                                  // 親指の付け根
  _bhChain(g, [ring(-75, .02, .046), ring(-125, .048, .04), ring(-172, .054, .037)], [.015, .0125, .01]);
  g.userData.wrist = new THREE.Vector3(wrist[0], wrist[1], wrist[2]);
  return g;
}
function _bhDrawHand(){                                                               // 引き手（右手）。原点は矢筈（弦を引いている点）
  const g = new THREE.Group(), wrist = [-.122, -.018, -.09];
  [[.026, .0112], [-.018, .0118], [-.04, .011]].forEach(([y, r])=>{                     // 人差し指・中指・薬指: 第一関節を弦に掛ける
    const k = [-.068, y*.9, -.028], m = [-.03, y, .008], d = [-.002, y, .015], tip = [.016, y - .002, -.006];
    _bhSeg(g, [wrist[0], wrist[1] + y*.4, wrist[2]], k, .017, r*1.25);
    _bhChain(g, [k, m, d, tip], [r*1.15, r, r*.88, r*.78]);
  });
  _bhSeg(g, [wrist[0], wrist[1] - .022, wrist[2]], [-.07, -.054, -.035], .016, .012);    // 小指は軽く曲げて添える
  _bhChain(g, [[-.07, -.054, -.035], [-.043, -.063, -.012], [-.028, -.066, -.022], [-.032, -.064, -.038]], [.0115, .0095, .0085, .0078]);
  _bhSeg(g, wrist, [-.082, .022, -.056], .022, .016);                                   // 親指は力を抜いて手のひら側へ
  _bhChain(g, [[-.082, .022, -.056], [-.058, .018, -.04], [-.044, .004, -.036]], [.015, .012, .0095]);
  g.userData.wrist = new THREE.Vector3(wrist[0], wrist[1], wrist[2]);
  return g;
}
// ---- 服の袖 ----
function _bhStyle(){
  const rig = playerRig, fem = !!(rig && rig.D && rig.D.nb), o = outfitFor(fem), d = (typeof design === 'object' && design) || {};
  const long = (color, o2)=> Object.assign({color, from:.1, r0:.036, r1:.062, cuff:color, sode:false}, o2 || {});
  if(o === 'furisode') return long(xLook().furiColor, {from:.16, r0:.052, r1:.085, cuff:'#f7f4ee', sode:true, pattern:true});
  if(o === 'hakama') return long('#151518', {from:.16, r0:.05, r1:.082, cuff:'#f4f2ec', sode:true});
  if(o === 'gi') return long('#f3f2ec', {from:.45, r0:.046, r1:.065});
  if(o === 'jacket') return long('#3a3a40', {cuff:xLook().shirt});
  if(o === 'blazer') return long((d.blazer && d.blazer.jacket) || '#131317', {cuff:'#f4f4f4'});
  if(o === 'hoodie') return long((d.hoodie && d.hoodie.color) || '#c72121', {r0:.04, r1:.07});
  if(o === 'sailorW' || o === 'sailorB'){ const C = SAILOR_COL[o].top; return long('#' + new THREE.Color(C[0], C[1], C[2]).getHexString(), {cuff:SAILOR_COL[o].sk}); }
  return {color:o === 'dress' ? ((d.dress && d.dress.color) || '#8fc8ee') : '#f4f4f4', from:.92, r0:.046, r1:.056, cuff:'#f4f4f4', sode:false};      // 半袖
}
function _bhCloth(color, pattern){
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); c.fillStyle = color; c.fillRect(0, 0, 128, 128);
  for(let i=0;i<500;i++){ c.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; c.fillRect(Math.random()*128, Math.random()*128, 1, 3 + Math.random()*9); }
  if(pattern) for(let i=0;i<9;i++){ const x = (i%3)*44 + 20 + Math.random()*14, y = Math.floor(i/3)*44 + 18 + Math.random()*14, r = 5 + Math.random()*5;      // 小花の文様
    c.fillStyle = i%3 ? '#f6f1e6' : '#e2b44a'; for(let k=0;k<5;k++){ const a = k*1.2566; c.beginPath(); c.arc(x + Math.cos(a)*r*.6, y + Math.sin(a)*r*.6, r*.45, 0, 6.3); c.fill(); } c.fillStyle = '#c8551f'; c.beginPath(); c.arc(x, y, r*.3, 0, 6.3); c.fill(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return new THREE.MeshPhongMaterial({map:t, shininess:10, specular:0x181818, emissive:0x222222, emissiveMap:t, side:THREE.DoubleSide});
}
function _bhArm(st, mats){                                                            // 手首→ひじ の向きを +y にした腕。長さは置くときに合わせる
  const g = new THREE.Group(), skin = new THREE.Mesh(new THREE.CylinderGeometry(.036, .022, 1, 14, 1, true).translate(0, .5, 0), _bhSkin), cloth = new THREE.Group();
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(st.r1, st.r0, 1 - st.from + .35, 18, 1, true).translate(0, (1 - st.from + .35)/2, 0), mats.cloth);
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(st.r0, .0055, 8, 22).rotateX(Math.PI/2), mats.cuff);
  cloth.add(tube, cuff); g.add(skin, cloth);
  let sode = null;
  if(st.sode){ sode = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 6, 8).translate(0, -.5, 0), mats.cloth); const P = sode.geometry.attributes.position;      // 袂: 袖から下へ垂れる布
    for(let i=0;i<P.count;i++){ const u = P.getX(i), v = P.getY(i); P.setZ(i, Math.sin(u*9)*.035*-v); if(v < -.8) P.setY(i, v + Math.pow(Math.abs(u)*2, 3)*.18); }
    sode.geometry.computeVertexNormals(); g.add(sode); }
  return {g, skin, cloth, sode};
}
let _bh = null;
function _bhMake(){
  const g = new THREE.Group(); fpRoot.add(g);
  const bow = _bhBowHand(), draw = _bhDrawHand(); bowFP.g.add(bow, draw);
  const clear = new THREE.Mesh(new THREE.BoxGeometry(.001, .001, .001), new THREE.MeshBasicMaterial({colorWrite:false, depthWrite:false, transparent:true}));
  clear.frustumCulled = false; clear.renderOrder = 998; clear.onBeforeRender = r=> r.clearDepth(); fpRoot.add(clear);           // 弓と手は、景色より手前に、前後関係を保って描く
  _bh = {g, bow, draw, key:'', arms:null};
  for(const o of fpRoot.children) if(o !== clear) o.traverse(_bhFront);
}
function _bhFront(o){ if(!o.material) return; o.material.transparent = true; o.material.depthTest = true; o.material.depthWrite = true; o.renderOrder = 999; o.frustumCulled = false; }
function _bhDress(){
  const st = _bhStyle(), key = JSON.stringify(st); if(key === _bh.key) return; _bh.key = key; _bh.st = st;
  _bh.g.clear(); const mats = {cloth:_bhCloth(st.color, st.pattern), cuff:new THREE.MeshPhongMaterial({color:st.cuff, emissive:0x222222})};
  _bh.arms = [_bhArm(st, mats), _bhArm(st, mats)]; for(const a of _bh.arms){ _bh.g.add(a.g); a.g.traverse(_bhFront); }
}
const _bhV = {w:new THREE.Vector3(), e:new THREE.Vector3(), d:new THREE.Vector3(), q:new THREE.Quaternion(), up:new THREE.Vector3(0, 1, 0), x:new THREE.Vector3(), y:new THREE.Vector3(), z:new THREE.Vector3(), m:new THREE.Matrix4()};
function _bhPlaceArm(a, hand, ex, ey, ez){
  const V = _bhV; V.w.copy(hand.userData.wrist).add(hand.position).applyMatrix4(bowFP.g.matrix);                  // 手首（カメラの中の位置）
  V.e.set(V.w.x + ex, V.w.y + ey, V.w.z + ez); V.d.subVectors(V.e, V.w); const L = V.d.length(); V.d.divideScalar(L);
  a.g.position.copy(V.w); a.g.quaternion.setFromUnitVectors(V.up, V.d); a.g.scale.set(.66, 1, .66); a.skin.scale.y = L;
  a.cloth.position.y = L*_bh.st.from; a.cloth.scale.y = L;
  if(a.sode){ V.y.set(0, 1, 0).applyQuaternion(V.q.copy(a.g.quaternion).invert());                               // 袂はいつも下へ垂れる（腕の座標で「上」を求める）
    V.x.set(0, 1, 0).addScaledVector(V.y, -V.y.y).normalize(); V.z.crossVectors(V.x, V.y); V.m.makeBasis(V.x, V.y, V.z);
    a.sode.quaternion.setFromRotationMatrix(V.m); a.sode.position.set(0, L*(_bh.st.from + .45), 0).addScaledVector(V.y, -_bh.st.r0*.7); a.sode.scale.set(L*.55, .24, 1); }
}
function bhFirstPerson(nz, tremble){
  if(!_bh) _bhMake(); _bhDress();
  const drawing = BW.pull > .03; _bh.draw.visible = drawing; _bh.draw.position.set(0, 0, -nz); _bh.arms[1].g.visible = drawing;
  fpArmL.visible = fpArmR.visible = fpHandL.visible = fpHandR.visible = false;
  bowFP.g.position.x += tremble; bowFP.g.updateMatrix();
  _bhPlaceArm(_bh.arms[0], _bh.bow, -.2, -.26, .22);
  if(drawing) _bhPlaceArm(_bh.arms[1], _bh.draw, .34, -.12, .1);
}
// 三人称: 弓を持つ間は左手を握りに巻き、引く間は右手の指を曲げて弦に掛ける
function bhThirdPerson(rig){
  const hold = !!inv.bowEq && !pstat.dead && viewMode !== 0, pull = hold && BW.pull > .08;
  if(!hold){ if(rig.bhOn){ rig.bhOn = false; if(!inv.equipped){ gripSet(rig, 'R', false); gripSet(rig, 'L', false); } } return; }
  bladeWrists(rig); gripBuild(rig); rig.bhOn = true; gripSet(rig, 'L', true); gripSet(rig, 'R', pull);
}
