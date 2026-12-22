// ===== ジャイアントクラブ（アカテガニを参考にした巨大ガニ）=====
// 体力15・攻撃力3・武器ダメージ20%カット。浜辺（砂地）にすむ。大きさはプレイヤーより少し高い（約1.9m）。
// アカテガニ: 甲羅は四角ぎみで赤〜朱色（褐色のまだら）、目は短い眼柄の先、はさみは赤く先がうすい色。歩脚は4対で、横へ歩く。
const crabs = [];
const CRAB_ATK = 3, CRAB_SCORE = 80;
const crabOK = (x, z)=> heightAt(x, z) > WATER + .12 && seaD(x, z) > -SAND_W - 6 && seaD(x, z) < 8;
// 参考: 広島県・Wikipedia 等の記述（甲羅は厚みのある四角形で表面は滑らか、背は暗い緑褐色で前縁・ふちが黄〜橙〜赤、オスのはさみは大きく赤く高さがあり、可動指が強く曲がって指の間に広いすき間、歩脚は短めで毛が生える、眼は小さい）
const _cv = (W, H, fn)=>{ const cv = document.createElement('canvas'); cv.width = W; cv.height = H; fn(cv.getContext('2d'), W, H); const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const _grooves = (c, col, lw)=>{ c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
  const L = (...p)=>{ c.beginPath(); c.moveTo(p[0], p[1]); for(let i=2;i<p.length;i+=2) c.lineTo(p[i], p[i+1]); c.stroke(); };
  c.beginPath(); c.moveTo(110, 205); c.quadraticCurveTo(256, 170, 402, 205); c.stroke();                 // 頸溝（胃域と心域のあいだ）
  L(200, 200, 196, 250, 214, 330); L(312, 200, 316, 250, 298, 330);                                       // 心域をかこむ縦の溝
  L(256, 120, 256, 190); L(150, 160, 190, 200); L(362, 160, 322, 200);                                    // 胃域のくぼみ
  L(60, 250, 120, 280, 150, 330); L(452, 250, 392, 280, 362, 330); L(70, 300, 130, 330); L(442, 300, 382, 330);   // 側面のななめの筋
  c.beginPath(); c.moveTo(70, 60); c.quadraticCurveTo(256, 28, 442, 60); c.stroke(); };                    // 前縁のふくらみ
// ---- テクスチャ: 甲羅は背が灰褐〜暗緑、前縁と側縁が朱〜橙。斜めの条線・H字のみぞ・粒状突起（アカテガニの標本写真より）----
const _cn = (x, y, s)=>{ const f = (a, b)=>{ const k = Math.sin(a*127.1 + b*311.7 + s*74.7)*43758.5453; return k - Math.floor(k); };
  const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, su = u*u*(3 - 2*u), sv = v*v*(3 - 2*v);
  return (f(xi, yi)*(1 - su) + f(xi+1, yi)*su)*(1 - sv) + (f(xi, yi+1)*(1 - su) + f(xi+1, yi+1)*su)*sv; };
const _cf = (x, y, s)=> _cn(x, y, s)*.5 + _cn(x*2.1, y*2.1, s+1)*.3 + _cn(x*4.3, y*4.3, s+2)*.2;
function crabCanvas(kind){
  const N = 512, cv = document.createElement('canvas'), bv = document.createElement('canvas'); cv.width = cv.height = bv.width = bv.height = N;
  const c = cv.getContext('2d'), b = bv.getContext('2d'), im = c.createImageData(N, N), bm = b.createImageData(N, N), D = im.data, B = bm.data, sm = (a, z, x)=>{ const t = Math.min(1, Math.max(0, (x - a)/(z - a))); return t*t*(3 - 2*t); };
  for(let py=0;py<N;py++) for(let px=0;px<N;px++){
    const u = px/N, v = 1 - py/N, X = u*2 - 1, Z = v*2 - 1, n1 = _cf(u*9, v*9, 1), n2 = _cf(u*38, v*38, 5), edge = Math.pow(Math.pow(Math.abs(X), 4) + Math.pow(Math.abs(Z), 4), .25);
    let col, bump = .5 + (n2 - .5)*.35;
    if(kind === 'shell'){
      col = [.27 + n1*.14, .26 + n1*.1, .17 + n1*.06];                                                          // 背: 灰褐〜暗緑
      col = _mix(col, [.46, .2, .13], sm(.35, .95, Z)*.8*(.6 + n1*.6));                                       // 前側は赤〜朱
      col = _mix(col, [.82, .36, .13], sm(.78, .98, edge)*.85);                                               // 縁は橙
      col = _mix(col, [.5, .22, .16], sm(.45, .85, Math.abs(X))*.35*(1 - sm(.3, .9, Z)));                      // 側面は赤みの強い褐色
      const side = sm(.5, .62, Math.abs(X)); const ph = (Z*.9 + (Math.abs(X) - .5)*2.4)*46;                    // 側面の斜めの条線
      if(side > 0 && Math.pow(Math.abs(Math.sin(ph)), 6) > .6){ col = _dk(col, 1 - .42*side); bump -= .22*side; }
      const gv = Math.abs(X) < .045 && Z > -.55 && Z < .6, gh = Math.abs(Z - .02) < .035 && Math.abs(X) < .62;       // H字のみぞ
      const gw = Math.abs(Z - .5) < .03 && Math.abs(X) < .55;                                                  // 前方の横みぞ
      if(gv || gh || gw){ col = _dk(col, .55); bump -= .3; }
      const gr = _cn(u*120, v*120, 9); if(gr > .86 && Z > -.2){ col = _mix(col, [.9, .5, .25], .35); bump += .25; }       // 粒状突起
    } else {
      col = _mix([.62, .24, .15], [.8, .36, .2], .3 + n1*.7); col = _dk(col, .9 + .1*n2); bump = .5 + (n2 - .5)*.25;   // 脚・はさみ: 赤褐色の細かい条
    }
    const k = (py*N + px)*4; D[k] = Math.max(0, Math.min(1, col[0]))*255; D[k+1] = Math.max(0, Math.min(1, col[1]))*255; D[k+2] = Math.max(0, Math.min(1, col[2]))*255; D[k+3] = 255;
    const bb = Math.max(0, Math.min(1, bump))*255; B[k] = B[k+1] = B[k+2] = bb; B[k+3] = 255;
  }
  c.putImageData(im, 0, 0); b.putImageData(bm, 0, 0);
  const t = new THREE.CanvasTexture(cv), tb = new THREE.CanvasTexture(bv); t.anisotropy = tb.anisotropy = 4; t.wrapS = t.wrapT = tb.wrapS = tb.wrapT = THREE.RepeatWrapping; return [t, tb];
}
const _cm = (a, b, t)=> [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t];

const [crabShellT, crabShellB] = crabCanvas('shell'), [crabLimbT, crabLimbB] = crabCanvas('limb');
const crabShell = new THREE.MeshPhongMaterial({map:crabShellT, bumpMap:crabShellB, bumpScale:2.2, shininess:48, specular:0x6a4a38}),
      crabLimb = new THREE.MeshPhongMaterial({map:crabLimbT, bumpMap:crabLimbB, bumpScale:.5, shininess:55, specular:0x553322, vertexColors:true}),
      crabClaw = new THREE.MeshPhongMaterial({map:crabLimbT, bumpMap:crabLimbB, bumpScale:.3, shininess:80, specular:0x886655, vertexColors:true}),
      crabRed = new THREE.MeshPhongMaterial({color:0xb83a1c, shininess:45, specular:0x442211}), crabDark = new THREE.MeshPhongMaterial({color:0x5a2012, shininess:30}),
      crabBelly = new THREE.MeshPhongMaterial({color:0xd9bf96, shininess:15}), crabEye = new THREE.MeshPhongMaterial({color:0x0a0806, shininess:140, specular:0xffffff}), crabMouth = new THREE.MeshPhongMaterial({color:0xd8a070, shininess:25});
function crabCarapace(rx, ry, rz){                                                                    // 方形の甲羅: 水平断面を角ばった(4乗ノルム)楕円に、背は低いドーム、腹側は平ら
  const g = new THREE.SphereGeometry(1, 40, 22), p = g.attributes.position, uv = g.attributes.uv;
  for(let i=0;i<p.count;i++){ let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const r2 = Math.hypot(x, z), r4 = Math.pow(Math.pow(Math.abs(x), 4) + Math.pow(Math.abs(z), 4), .25) || 1, f = r2/r4;
    x *= f; z *= f; const yy = y > 0 ? Math.pow(y, .75)*ry : y*ry*.28; const fr = z > 0 ? 1 + .06*z : 1 - .04*(-z);   // 前縁はやや張り出す
    p.setXYZ(i, x*rx, yy, z*rz*fr); uv.setXY(i, x*.5 + .5, z*.5 + .5); }
  g.computeVertexNormals(); return g;
}
function taperTube(pts, r0, r1, flat, colFn, seg=8){                                                  // 先細りの管（脚・はさみの指）
  const cur = new THREE.CatmullRomCurve3(pts), n = 10, pos = [], col = [], idx = [], uv = [];
  for(let i=0;i<=n;i++){ const t = i/n, c = cur.getPoint(t), tg = cur.getTangent(t), ref = Math.abs(tg.y) > .9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), a = new THREE.Vector3().crossVectors(tg, ref).normalize(), b = new THREE.Vector3().crossVectors(tg, a).normalize(), r = r0 + (r1 - r0)*t, k = colFn ? colFn(t) : [1, 1, 1];
    for(let j=0;j<=seg;j++){ const q = j/seg*6.2832, ca = Math.cos(q)*r, sb = Math.sin(q)*r*(flat || 1); pos.push(c.x + a.x*ca + b.x*sb, c.y + a.y*ca + b.y*sb, c.z + a.z*ca + b.z*sb); col.push(k[0], k[1], k[2]); uv.push(j/seg*2, t*2); } }
  for(let i=0;i<n;i++) for(let j=0;j<seg;j++){ const a = i*(seg+1) + j, b = a + seg + 1; idx.push(a, b, a+1, a+1, b, b+1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const _legCol = t=> t > .9 ? [.5, .36, .28] : _cm([1, .9, .85], [.9, .78, .7], t).map(v=> v*(1 - .1*Math.max(0, Math.sin(t*12))));
const _fingCol = t=> t > .8 ? _cm([1, .8, .6], [1.05, .98, .85], (t - .8)*5) : [1, .72 + .1*t, .62];
function buildCrab(){
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const P = {body, legs:[], claws:[]}; const sph = new THREE.SphereGeometry(1, 18, 12);
  const el = (par, m, rx, ry, rz, x, y, z)=>{ const o = new THREE.Mesh(sph, m); o.scale.set(rx, ry, rz); o.position.set(x, y, z); par.add(o); return o; };
  const shell = new THREE.Mesh(crabCarapace(.52, .2, .46), crabShell); shell.position.y = .5; body.add(shell);
  el(body, crabBelly, .4, .09, .36, 0, .36, -.02);                                                      // 腹側（淡い色）
  el(body, crabBelly, .1, .03, .12, 0, .33, -.3);                                                       // 腹部（ふんどし）
  for(const sg of [-1, 1]){                                                                             // 目: 前縁の左右の端に、短い眼柄の先の黒い目
    const st = new THREE.Mesh(new THREE.CylinderGeometry(.02, .026, .09, 8), crabRed); st.position.set(sg*.2, .62, .43); st.rotation.set(-.35, 0, sg*.25); body.add(st);
    el(body, crabEye, .042, .046, .046, sg*.215, .67, .455); el(body, crabRed, .05, .03, .05, sg*.2, .6, .42);
  }
  el(body, crabMouth, .17, .05, .05, 0, .46, .45);                                                      // 口まわり（顎脚）
  for(const sg of [-1, 1]) el(body, crabMouth, .045, .04, .05, sg*.1, .43, .46);
  // 歩脚（左右4本ずつ）: 短めで太く、すねに棘、先は細くとがる
  const zs = [.24, .09, -.07, -.22];
  for(const sg of [-1, 1]) zs.forEach((z0, i)=>{
    const root = new THREE.Group(); root.position.set(sg*.45, .42, z0); root.scale.x = sg; body.add(root);
    const up = new THREE.Group(); root.add(up); up.rotation.z = .7;
    up.add(new THREE.Mesh(taperTube([new THREE.Vector3(0, 0, 0), new THREE.Vector3(.12, .02, 0), new THREE.Vector3(.24, .015, 0), new THREE.Vector3(.36, 0, 0)], .06, .05, .75, t=> _legCol(t*.4)), crabLimb));
    const knee = new THREE.Group(); knee.position.x = .36; up.add(knee); knee.rotation.z = -1.9;
    knee.add(new THREE.Mesh(taperTube([new THREE.Vector3(0, 0, 0), new THREE.Vector3(.18, .035, 0), new THREE.Vector3(.38, .02, 0), new THREE.Vector3(.58, -.02, 0)], .05, .014, .7, _legCol), crabLimb));
    el(knee, crabRed, .042, .042, .042, 0, 0, 0);
    for(let k=0;k<4;k++){ const sp = new THREE.Mesh(new THREE.ConeGeometry(.011, .05, 5), crabDark); sp.position.set(.12 + k*.12, .045, 0); sp.rotation.z = -.2; knee.add(sp); }
    root.rotation.y = sg*(i < 2 ? -1 : 1)*(.18 + (i === 0 || i === 3 ? .22 : 0));
    P.legs.push({root, up, knee, sg, i, ry: root.rotation.y});
  });
  // はさみ: オスは赤く高く滑らかな掌、可動指は強く湾曲して指の間が大きくあく（右が少し大きい）
  for(const sg of [-1, 1]){
    const arm = new THREE.Group(); arm.position.set(sg*.36, .48, .36); body.add(arm);
    const sc = sg > 0 ? 1.2 : 1;
    const upper = new THREE.Mesh(taperTube([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, .14, 0), new THREE.Vector3(0, .3, .02)], .065, .055, .85, t=> _cm([.95, .5, .4], [1, .7, .6], t)), crabLimb); upper.rotation.set(1.42, 0, -sg*.42); arm.add(upper);
    const elbow = new THREE.Group(); elbow.position.copy(new THREE.Vector3(0, .3, .02).applyEuler(upper.rotation)); arm.add(elbow);
    el(elbow, crabRed, .07, .07, .07, 0, 0, 0);
    const fore = new THREE.Group(); fore.rotation.set(-.12, -sg*.2, 0); fore.scale.setScalar(.88); elbow.add(fore);
    const palm = el(fore, crabClaw, .105*sc, .135*sc, .19*sc, 0, 0, .19*sc); palm.material = new THREE.MeshPhongMaterial({color:0xc83c1c, shininess:90, specular:0xbb8877});   // 高く滑らかな掌
    el(fore, crabRed, .07*sc, .05*sc, .07*sc, 0, .1*sc, .06*sc);
    const V = (x, y, z)=> new THREE.Vector3(x*sc, y*sc, z*sc);
    fore.add(new THREE.Mesh(taperTube([V(0, -.07, .3), V(0, -.09, .46), V(0, -.07, .62), V(0, -.01, .74)], .04*sc, .011*sc, 1.15, _fingCol), crabClaw));   // 不動指: 内側へゆるく曲がる
    const jaw = new THREE.Group(); jaw.position.set(0, .075*sc, .36*sc); fore.add(jaw);
    jaw.add(new THREE.Mesh(taperTube([V(0, 0, 0), V(0, .045, .14), V(0, .035, .3), V(0, -.04, .4)], .04*sc, .01*sc, 1.1, _fingCol), crabClaw));      // 可動指: 強く湾曲
    for(let k=0;k<4;k++){ const tt = new THREE.Mesh(new THREE.ConeGeometry(.011*sc, .035*sc, 5), crabBelly); tt.position.set(0, -.075*sc, (.4 + k*.1)*sc); tt.rotation.x = Math.PI; fore.add(tt); }
    P.claws.push({arm, upper, elbow, fore, jaw, sg});
  }
  g.traverse(o=>{ if(o.isMesh){ o.castShadow = true; o.frustumCulled = false; } });
  return {g, P};
}
function makeCrab(x, z){
  const {g, P} = buildCrab(), sc = rndS(2.15, 2.4); scene.add(g);
  const c = {g, P, name:'ジャイアントクラブ', kind:'crab', hp:15, maxHp:15, dead:false, deadT:0, x, z, y:heightAt(x, z), yaw:rndS(0, 6.28), baseScale:sc, tx:x, tz:z, tt:rndS(1, 4), side:Math.random() < .5 ? 1 : -1, v:0, ph:rndS(0, 6.3),
             cd:1, wind:-1, aggro:0, flash:0, kb:null, barT:0, rest:rndS(0, 3), snap:0};
  g.scale.setScalar(sc); g.position.set(x, c.y, z); crabs.push(c); return c;
}
function spawnCrabNear(){
  const px = player.pos.x, pz = player.pos.z; if(seaD(px, pz) < -SAND_W - 130) return;
  for(let i=0;i<40;i++){ const a = rndS(0, 6.283), r = rndS(22, 85), x = px + Math.cos(a)*r, z = pz + Math.sin(a)*r;
    if(!crabOK(x, z) || seaD(x, z) < -SAND_W + 3 || crabs.some(m=>!m.dead && Math.hypot(m.x - x, m.z - z) < 30)) continue; return makeCrab(x, z); }
}
let crabSpawnT = 0;
function updateCrab(c, dt, t){
  const sc = c.baseScale, P = c.P;
  if(c.dead){
    c.deadT += dt; c.g.rotation.z += (Math.PI - c.g.rotation.z)*Math.min(1, dt*4); c.g.position.set(c.x, c.y + .3*sc*Math.min(1, c.deadT*2), c.z);
    for(const L of P.legs){ L.knee.rotation.z += (-1.0 - L.knee.rotation.z)*Math.min(1, dt*3); }
    if(c.deadT > 4){ const k = Math.max(0, 1 - (c.deadT - 4)/1.2); c.g.scale.setScalar(sc*k); if(k <= 0){ scene.remove(c.g); c.gone = true; } }
    return;
  }
  const dx = player.pos.x - c.x, dz = player.pos.z - c.z, d = Math.hypot(dx, dz);
  c.cd -= dt; c.aggro -= dt; c.tt -= dt; c.rest -= dt; c.flash = Math.max(0, c.flash - dt);
  const chase = !pstat.dead && (d < 11 || c.aggro > 0) && d < 40 && Math.abs(player.pos.y - EYE - c.y) < 5;
  let spd = 0, ty = c.yaw, face = false;
  if(chase){
    const th = Math.atan2(dx, dz); ty = th; face = true;
    if(c.wind >= 0){ c.wind -= dt; if(c.wind < 0){ c.snap = .3; if(d < 3.4){ hurtPlayer(CRAB_ATK, c); } c.cd = 1.5; } }
    else if(d > 2.5) spd = 3.5;
    else if(c.cd <= 0){ c.wind = .5; }
    let df = th - c.yaw; df = Math.atan2(Math.sin(df), Math.cos(df)); c.yaw += df*Math.min(1, dt*9);
    if(spd > 0){ const nx = c.x + Math.sin(c.yaw)*spd*dt, nz = c.z + Math.cos(c.yaw)*spd*dt; if(crabOK(nx, nz) && seaD(nx, nz) > -SAND_W - 16){ c.x = nx; c.z = nz; } else spd = 0; }
  } else {
    c.wind = -1;
    if(c.rest > 0){ spd = 0; }
    else {
      if(c.tt <= 0 || Math.hypot(c.tx - c.x, c.tz - c.z) < 1){
        if(Math.random() < .4){ c.rest = rndS(1.5, 5); c.tt = c.rest; }
        else for(let i=0;i<14;i++){ const a = rndS(0, 6.283), r = rndS(4, 12), x = c.x + Math.cos(a)*r, z = c.z + Math.sin(a)*r; if(crabOK(x, z) && seaD(x, z) > -SAND_W + 2){ c.tx = x; c.tz = z; c.tt = rndS(4, 9); c.side = Math.random() < .5 ? 1 : -1; break; } }
      }
      const vx = c.tx - c.x, vz = c.tz - c.z, vl = Math.hypot(vx, vz) || 1; const th = Math.atan2(vx, vz); ty = th - c.side*Math.PI/2;                       // 横歩き
      let df = ty - c.yaw; df = Math.atan2(Math.sin(df), Math.cos(df)); c.yaw += df*Math.min(1, dt*4);
      if(Math.abs(df) < .8){ spd = 1.1; const nx = c.x + vx/vl*spd*dt, nz = c.z + vz/vl*spd*dt; if(crabOK(nx, nz)) { c.x = nx; c.z = nz; } else { spd = 0; c.tt = 0; } }
    }
  }
  if(c.kb){ c.kb.t -= dt; c.x += c.kb.x*dt; c.z += c.kb.z*dt; if(c.kb.t <= 0) c.kb = null; }
  c.v += (spd - c.v)*Math.min(1, dt*6); c.y += (heightAt(c.x, c.z) - c.y)*Math.min(1, dt*10);
  c.ph += dt*(c.v > .15 ? 4 + c.v*2.6 : 0);
  c.g.position.set(c.x, c.y, c.z); c.g.rotation.set(0, c.yaw, 0); c.g.scale.setScalar(c.flash > 0 ? sc*1.04 : sc);
  P.body.position.y = Math.abs(Math.sin(c.ph))*.012*Math.min(1, c.v) + (c.wind > 0 ? .0 : 0);
  // 歩脚: 交互の三点支持（前・後ろ脚と中脚が反対の位相）
  const mv = Math.min(1, c.v/1.2);
  for(const L of P.legs){ const ph = c.ph + ((L.i + (L.sg > 0 ? 0 : 1)) % 2)*Math.PI, s = Math.sin(ph), lift = Math.max(0, Math.cos(ph));
    L.root.rotation.y = L.ry + s*.3*mv; L.up.rotation.z = .7 + lift*.35*mv; L.knee.rotation.z = -1.9 - lift*.25*mv + (c.rest > 0 ? 0 : 0); }
  // はさみ: ふだんは胸の前でゆらゆら、威嚇・攻撃では高く構え、ふり下ろす
  const alert = chase ? 1 : 0;
  for(const C of P.claws){
    const wave = Math.sin(t*1.6 + C.sg*1.3 + c.x)*.05;
    let up = .0 + alert*.35, spread = .0 + alert*.25, close = .35 + .25*Math.sin(t*2.4 + C.sg);                                                      // close: 指の開き（大きいほど開く）
    if(c.wind > 0){ const p = 1 - c.wind/.5; up = .35 + p*.5; spread = .25 + p*.1; close = .8; }
    if(c.snap > 0){ const p = c.snap/.3; up = .5 - (1 - p)*.7; close = 0; }
    C.arm.rotation.x = -up + wave; C.arm.rotation.y = C.sg*spread*.14;
    C.jaw.rotation.x = -close*.6; C.fore.rotation.x = -.12 + (c.snap > 0 ? .4*(c.snap/.3) : 0) - alert*.14;
  }
  if(c.snap > 0) c.snap -= dt;
}
function crabAll(dt, t){
  for(const c of crabs){ if(c.gone) continue; if(c.dead) continue; const d = Math.hypot(c.x - player.pos.x, c.z - player.pos.z); if(d > 140){ scene.remove(c.g); c.gone = true; continue; } if(d < 120) updateCrab(c, dt, t); }
  crabSpawnT -= dt; let n = 0; for(const c of crabs) if(!c.dead && !c.gone) n++;
  if(crabSpawnT <= 0){ if(n < 3) spawnCrabNear(); crabSpawnT = n < 1 ? 6 : 30; }
}
