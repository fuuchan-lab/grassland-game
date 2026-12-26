// ===== 遺跡の見た目: 元の型の蔦と、もう一つの型「塔の寺院」（patch102 が index.html に差し込む）=====
// 塔の寺院の参考: アンコールのタ・プローム（積み石の塔と回廊を、締め殺しイチジクの根が覆い、石が崩れている）
//   https://www.atlasobscura.com/places/ta-prohm  /  https://www.lonelyplanet.com/cambodia/attractions/ta-prohm/a/poi-sig/500632/1002179
// 当たり判定・登れる高さ・宝箱の位置は、元の型と同じ（RUIN_COLL と _climbTopBase をそのまま使う）。
// 形と葉の並びは一度だけ作って全遺跡で使い回す（チャンクを捨てるときに GPU のごみを残さない）。
let _rv = null;
// 堂の壁（遺跡のローカル座標の矩形）と屋根
const TEMPLE_HALL = [[-6.2,-5.6,-8,-.4],[5.6,6.2,-8,-.4],[-6.2,6.2,-8.6,-8]], TEMPLE_ROOF = 4.8;
const _inHall = (lx, lz)=> Math.abs(lx) < 5.6 && lz < -.4 && lz > -8;
// 三人称のカメラが堂の外へ出ないようにする
function templeCam(){
  if(viewMode === 0) return;
  for(const u of ruinsNear(player.pos.x, player.pos.z)){ if(!u.temple) continue;
    const c = Math.cos(u.yaw), s = Math.sin(u.yaw), loc = p=> [(p.x - u.x)*c - (p.z - u.z)*s, (p.x - u.x)*s + (p.z - u.z)*c];
    const [px, pz] = loc(player.pos); if(!_inHall(px, pz) || player.pos.y - u.y > TEMPLE_ROOF) continue;
    let [lx, lz] = loc(camera.position); lx = Math.max(-5.3, Math.min(5.3, lx)); lz = Math.max(-7.7, Math.min(-.7, lz));
    camera.position.set(u.x + lx*c + lz*s, Math.min(camera.position.y, u.y + 4.2), u.z - lx*s + lz*c);
    if(viewMode !== 1) camera.lookAt(player.pos.x, player.pos.y - .1, player.pos.z);
  }
}
function _ruinArt(){
  if(_rv) return _rv;
  const leafShape = new THREE.Shape(); leafShape.moveTo(0,-.5); leafShape.quadraticCurveTo(.55,-.35,.42,.08); leafShape.quadraticCurveTo(.3,.12,.16,.3); leafShape.lineTo(0,.52); leafShape.lineTo(-.16,.3); leafShape.quadraticCurveTo(-.3,.12,-.42,.08); leafShape.quadraticCurveTo(-.55,-.35,0,-.5);
  const leafGeo = new THREE.ShapeGeometry(leafShape, 4);
  const V = (x,y,z)=> new THREE.Vector3(x,y,z);
  const tube = (pts, r, seg)=> new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg || Math.max(8, pts.length*5), r, 5, false);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
  // 道すじに沿って葉を並べる。n は面の向き
  const leaves = (list, pts, n, per, size)=>{
    const c = new THREE.CatmullRomCurve3(pts), len = c.getLength(), base = new THREE.Quaternion().setFromUnitVectors(V(0,0,1), n);
    for(let i=0;i<len*per;i++){ const p = c.getPointAt(Math.random()), s = rndS(size*.6, size*1.3);
      q.setFromEuler(e.set(rndS(-.6,.6), rndS(-.6,.6), rndS(-3.14,3.14))).premultiply(base);
      p.addScaledVector(n, rndS(.04,.13)); p.x += rndS(-.22,.22); p.y += rndS(-.18,.18);
      list.push({m:m4.compose(p, q, V(s,s,s)).clone(), c:col.setHSL(rndS(.23,.33), rndS(.45,.7), rndS(.2,.38)).clone()}); }
  };
  // 壁の穴（アーチ門・壁龕）の上には這わせない
  const hole = (x,y)=> (Math.abs(x) < 1.85 && y < 4.95) || (Math.abs(Math.abs(x) - 5.2) < 1.15 && y > .5 && y < 3.7);
  const top = x=>{ const a = Math.abs(x); return a > 8 ? 2.2 : a > 6.4 ? 3.4 : a > 4 ? 4.8 : 6.4; };
  const vine = [], ivy = [];
  const strand = (pts, n, r, per, size)=>{ if(pts.length < 2) return; vine.push(tube(pts, r)); leaves(ivy, pts, n, per, size); };
  for(const [z, nz, xs] of [[.66, 1, [-9,-7.4,-6.6,-3.6,-2.6,2.2,3.9,6.8,8.6]], [-.46, -1, [-8.4,-4.2,-2.1,3,7.2]]]){
    for(const x0 of xs){ let x = x0, pts = []; const hang = Math.random() < .6, H = top(x0);      // 天端から垂れる蔦と、足もとから登る蔦
      const reach = H*rndS(.55,1);
      for(let k=0;k<=7;k++){ const y = hang ? H + .02 - reach*k/7 : .05 + reach*k/7; x += rndS(-.28,.28); if(hole(x,y)) break; pts.push(V(x, Math.min(y, top(x) + .02), z)); }
      strand(pts, V(0,0,nz), .035, 16, .26); }
  }
  for(const [a, b, y] of [[-9.5,-8,2.2],[-8,-6.4,3.4],[-6.4,-4,4.8],[-4,-.5,6.4],[2.2,4,6.4],[4,6.4,4.8],[8,9.5,2.2]]){      // 天端の茂み
    const pts = [V(a, y+.02, .3), V((a+b)/2, y+.1, rndS(-.1,.4)), V(b, y+.02, .2)]; strand(pts, V(0,1,0), .04, 14, .3); }
  for(const sg of [-1,1]){ const pts = [], turns = sg < 0 ? 2.6 : 1.7, H = sg < 0 ? 6 : 4.2;                // 柱に巻きつく蔦
    for(let k=0;k<=24;k++){ const t = k/24, a = t*turns*6.283 + sg, r = .6 - t*.07; pts.push(V(sg*3.4 + Math.cos(a)*r, .55 + t*H, 1.5 + Math.sin(a)*r)); }
    vine.push(tube(pts, .045, 90)); for(let k=0;k<22;k+=2){ const p = pts[k], n = V(p.x - sg*3.4, 0, p.z - 1.5).normalize(); leaves(ivy, [p, pts[k+2]], n, 17, .24); } }
  { const pts = [V(-4.6,7.3,2.08), V(-2.8,7.05,2.1), V(-1.2,7.3,2.1), V(.3,7.1,2.1)]; strand(pts, V(0,0,1), .04, 13, .26);        // 梁をつたって垂れる
    for(const x of [-3,-1.4,.2]) strand([V(x,7.1,2.1), V(x+rndS(-.2,.2),6.2,2.12), V(x+rndS(-.3,.3),rndS(4.8,5.6),2.1)], V(0,0,1), .02, 12, .2);
    strand([V(-4.8,7.35,1.95), V(-2.5,8.3,1.98), V(-.2,9.15,1.98)], V(0,0,1), .03, 14, .24); }               // 三角破風の斜面

  // ---- 塔の寺院: 締め殺しの木の根と葉 ----
  const roots = [], crown = [];
  const root = (pts, r)=> roots.push(tube(pts, r, 40));
  const TX = -7.1;
  root([V(TX,3.3,0), V(TX-.2,4.6,.1), V(TX+.25,5.9,-.1), V(TX,7.3,0)], .42);                                  // 幹
  for(const [dx, z, r] of [[-2.1,.85,.2],[-.9,.95,.13],[.3,.9,.17],[1.5,.85,.11],[-1.5,-.75,.18],[.9,-.7,.14]]){
    const s = Math.sign(z); root([V(TX,4.5,z*.2), V(TX+dx*.25,3.6,z*.75), V(TX+dx*.55,2.4,s*.72), V(TX+dx*.8+rndS(-.2,.2),1.1,s*.8), V(TX+dx,.25,z), V(TX+dx*1.25,.02,z*2.1)], r); }
  for(const [x, y, z] of [[TX-1.8,7.4,.4],[TX+1.6,7.9,-.3],[TX,8.7,.2],[TX-.6,7.7,-1.2],[TX+.5,7.6,1.3]]){
    root([V(TX,6.6,0), V((TX+x)/2, y-.6, z/2), V(x,y,z)], .14);
    for(let i=0;i<150;i++){ const p = V(rndS(-1,1), rndS(-.6,.7), rndS(-1,1)); if(p.length() > 1.15) continue; p.multiplyScalar(1.15).add(V(x,y,z)); const s = rndS(.45,.8);
      q.setFromEuler(e.set(rndS(-1.6,1.6), rndS(-3,3), rndS(-3,3))); crown.push({m:m4.compose(p, q, V(s,s,s)).clone(), c:col.setHSL(rndS(.22,.3), rndS(.45,.65), rndS(.22,.36)).clone()}); } }
  for(const [x, y] of [[2.3,6.4],[8.7,2.2]]) root([V(x,y+.15,-.3), V(x+.3,y-.4,.7), V(x+.1,y*.5,.74), V(x+.6,.2,.9), V(x+1,.02,1.8)], .1);   // 離れた壁にも伸びる根

  const grime = (base)=>{ const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'); c.fillStyle = base; c.fillRect(0,0,256,256);
    for(let i=0;i<150;i++){ c.fillStyle = `rgba(${Math.random()<.55?'74,108,52':Math.random()<.5?'30,32,28':'215,220,200'},${rndS(.06,.22)})`; c.beginPath(); c.arc(rndS(0,256), rndS(0,256), rndS(3,26), 0, 6.3); c.fill(); }
    for(let i=0;i<900;i++){ c.fillStyle = `rgba(0,0,0,${rndS(.08,.24)})`; c.fillRect(rndS(0,256), rndS(0,256), 2, 2); }
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
  _rv = {vine, roots, ivy, crown, leafGeo,
    vineMat:new THREE.MeshLambertMaterial({color:0x4a3a22}), rootMat:new THREE.MeshLambertMaterial({color:0xb7ab93}),
    leafMat:new THREE.MeshLambertMaterial({color:0xffffff, side:THREE.DoubleSide}),
    glowGeo:new THREE.PlaneGeometry(5,5).rotateX(-Math.PI/2),
    stone:new THREE.MeshLambertMaterial({map:grime('#8f917f')}), stoneL:new THREE.MeshLambertMaterial({map:grime('#a5a48d')}),
    block:new THREE.MeshLambertMaterial({map:grime('#e4e8d4'), color:0xaab39a}), dark:new THREE.MeshLambertMaterial({color:0x2e3128}),
    box:new THREE.BoxGeometry(1,1,1), oct:new THREE.CylinderGeometry(.5,.5,1,8), bud:new THREE.ConeGeometry(.5,1,8), ball:new THREE.SphereGeometry(.5,12,8)};
  return _rv;
}
function _ruinLeaves(g, list){
  const A = _rv, m = new THREE.InstancedMesh(A.leafGeo, A.leafMat, list.length);
  list.forEach((l,i)=>{ m.setMatrixAt(i, l.m); m.setColorAt(i, l.c); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m);
}
function _ruinIvy(g){
  const A = _ruinArt(); for(const t of A.vine){ const m = new THREE.Mesh(t, A.vineMat); m.receiveShadow = true; g.add(m); }
  _ruinLeaves(g, A.ivy);
}
function _ruinTemple(g){
  const A = _ruinArt();
  const put = (geo, mat, x, y, z, sx, sy, sz)=>{ const m = new THREE.Mesh(geo, mat); m.position.set(x,y,z); m.scale.set(sx,sy,sz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const box = (x, y, z, w, h, d, mat)=> put(A.box, mat || A.stone, x, y, z, w, h, d);
  // 積み石の壁: 段ごとに石を分けて、少しずつずらす（高さは元の型と同じ階段状）
  const wall = (x0, x1, H)=>{ const n = Math.round(H/.55), hh = H/n;
    for(let k=0;k<n;k++){ let x = x0, i = 0; while(x < x1 - .01){ const w = Math.min(x1 - x, ((k + i)%2 ? 1.25 : .9)), j = Math.sin(x*7.3 + k*3.1);
      box(x + w/2, k*hh + hh/2, .1 + j*.04, w - .04, hh - .03, 1.0 + j*.05, (k + i)%3 ? A.stone : A.stoneL); x += w; i++; } } };
  for(const sg of [-1,1]){
    for(const [a, b, H] of [[1.6,4,6.4],[4,6.4,4.8],[6.4,8,3.4],[8,9.5,2.2]]) wall(sg > 0 ? a : -b, sg > 0 ? b : -a, H);
    box(sg*5.2, 1.95, .62, 2.0, 2.3, .06, A.dark);                                                          // 連子窓（縦の石の格子）
    for(let k=0;k<5;k++){ put(A.oct, A.stoneL, sg*5.2 - .76 + k*.38, 1.95, .68, .2, 2.3, .2); for(const y of [1.2,1.95,2.7]) put(A.oct, A.stoneL, sg*5.2 - .76 + k*.38, y, .68, .27, .12, .27); }
    box(sg*5.2, .72, .66, 2.4, .2, .25, A.stoneL); box(sg*5.2, 3.2, .66, 2.4, .2, .25, A.stoneL);
    box(sg*1.78, 1.8, .66, .36, 3.6, .3, A.stoneL);                                                          // 門の脇柱
    put(A.oct, A.stoneL, sg*3.4, .45, 1.5, 1.45, .4, 1.45); put(A.oct, A.stone, sg*3.4, 3.35, 1.5, 1.05, 5.5, 1.05);   // 八角の石柱
    for(const y of [1.2,4.9,5.9]) put(A.oct, A.stoneL, sg*3.4, y, 1.5, 1.22, .18, 1.22);
    put(A.oct, A.stoneL, sg*3.4, 6.27, 1.5, 1.5, .36, 1.5);
  }
  box(0, 4.05, .1, 3.9, .9, 1.25, A.stoneL); box(0, 4.75, .12, 4.4, .35, 1.4);                              // まぐさ石
  box(0, 5.6, .1, 3.2, 1.6, 1.0);
  for(let k=0;k<3;k++){ const a = -.55 + k*.55; put(A.ball, A.stoneL, a, 5.15 + (k === 1 ? .3 : 0), .66, .5, .62, .2); }        // まぐさの浮き彫り
  // 尖塔: 上ほど小さい段を重ね、角に飾り石、頂に蓮のつぼみ
  const tower = (x, y, w, tiers)=>{ let h = w*.42;
    for(let k=0;k<tiers;k++){ box(x, y + h/2, 0, w, h, w*.6); box(x, y + h + .09, 0, w*1.14, .18, w*.72, A.stoneL);
      box(x, y + h*.45, w*.3 + .02, w*.24, h*.6, .06, A.dark);
      for(const sg of [-1,1]) if(!(k === 1 && sg > 0)) put(A.bud, A.stoneL, x + sg*w*.5, y + h + .42, w*.24, w*.14, .5, w*.14);     // 一か所は欠け落ちている
      y += h + .18; w *= .76; h *= .84; }
    put(A.ball, A.stone, x, y + w*.22, 0, w*.95, w*.55, w*.6); put(A.bud, A.stoneL, x, y + w*.75, 0, w*.45, w*.75, w*.45); };
  tower(0, 6.35, 3.3, 4); tower(-4.9, 4.8, 1.7, 3); tower(5.1, 4.8, 1.7, 3);
  // ---- 屋内: 門の奥を、側壁・奥壁・屋根で囲った堂にする（当たり判定は TEMPLE_HALL）----
  const slab = (x, z, w, d)=>{ const n = 8; for(let k=0;k<n;k++){ const hh = 4.5/n, along = w > d, L = along ? w : d; let a = -L/2, i = 0;
      while(a < L/2 - .01){ const len = Math.min(L/2 - a, (k + i)%2 ? 1.5 : 1.05); box(x + (along ? a + len/2 : 0), k*hh + hh/2, z + (along ? 0 : a + len/2), along ? len - .04 : w, hh - .03, along ? d : len - .04, (k + i)%3 ? A.stone : A.stoneL); a += len; i++; } } };
  for(const sg of [-1,1]) slab(sg*5.9, -4.2, .6, 7.6);
  slab(0, -8.3, 12.4, .6);
  box(0, 4.65, -4.0, 12.8, .3, 9.4);                                                                        // 屋根
  for(let k=0;k<3;k++) box(0, 4.92 + k*.24, -5.0, 9 - k*2.4, .24, 5.4 - k*1.4, k%2 ? A.stoneL : A.stone);       // 段になった屋根
  box(0, .03, -4.2, 11.2, .06, 7.6, A.stoneL);                                                              // 床
  for(const sg of [-1,1]){
    for(const z of [-2.2,-5.9]){ put(A.oct, A.stoneL, sg*4.4, 2.25, z, .7, 4.5, .7); put(A.oct, A.stone, sg*4.4, .2, z, 1, .4, 1); put(A.oct, A.stone, sg*4.4, 4.3, z, 1, .4, 1); }   // 堂内の柱
    put(A.oct, A.stone, sg*2.3, .55, -6.6, .35, 1.1, .35); put(A.oct, A.stoneL, sg*2.3, 1.2, -6.6, .8, .22, .8);        // 灯明台と火
    { const F = makeFire(.75, 1.15, true); F.position.set(sg*2.3, 1.26, -6.6); g.add(F);                              // 灯明の炎と、床を照らす明かり
      const gl = put(A.glowGeo, A.glowMat || (A.glowMat = new THREE.MeshBasicMaterial({map:glowTex, transparent:true, opacity:.55, blending:THREE.AdditiveBlending, depthWrite:false})), sg*2.3, .09, -6.3, 1, 1, 1); gl.castShadow = false; }
  }
  put(A.ball, A.stone, 0, 2.5, -7.9, 2.2, 2.2, .35); put(A.ball, A.stoneL, 0, 2.5, -7.8, 1.3, 1.3, .35); box(0, .9, -7.7, 2.6, 1.2, .6, A.stoneL);   // 奥の祭壇の円盤
  for(const t of A.roots){ const m = new THREE.Mesh(t, A.rootMat); m.castShadow = m.receiveShadow = true; g.add(m); }
  _ruinLeaves(g, A.crown);
}
