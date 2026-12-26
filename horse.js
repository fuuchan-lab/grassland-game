// ===== 馬（リメイク）: 断面をつないだ滑らかな体、短い毛並み、流れるたてがみと尾 =====
var _hrs;
function _horseKit(){
  if(_hrs) return _hrs;
  var cv = function(w, h, fn){ var c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); var t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
  var R = Math.random;
  var fur = cv(256, 256, function(c, w, h){ c.fillStyle = 'rgb(225,225,225)'; c.fillRect(0, 0, w, h); for(var i=0;i<5200;i++){ var x = R()*w, y = R()*h, v = R() < .5 ? 150 + R()*40 : 235 + R()*20; c.strokeStyle = 'rgba(' + (v|0) + ',' + (v|0) + ',' + (v|0) + ',.55)'; c.lineWidth = .7; c.beginPath(); c.moveTo(x, y); c.lineTo(x + R()*2 - 1, y + 4 + R()*8); c.stroke(); } });
  fur.wrapS = fur.wrapT = THREE.RepeatWrapping;
  var hair = cv(64, 256, function(c, w, h){ for(var i=0;i<70;i++){ var x = 6 + R()*52, len = h*(.6 + R()*.4), v = 90 + R()*130; c.strokeStyle = 'rgba(' + (v|0) + ',' + (v*.9|0) + ',' + (v*.82|0) + ',1)'; c.lineWidth = 1 + R()*1.4; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + R()*10 - 5, len*.35, x + R()*16 - 8, len*.7, w/2 + (x - w/2)*(.5 + R()*.7), len); c.stroke(); } });
  return _hrs = {
    coat:new THREE.MeshPhongMaterial({vertexColors:true, map:fur, bumpMap:fur, bumpScale:.012, shininess:14, specular:0x2a1c12}),
    mane:new THREE.MeshPhongMaterial({color:0x2a1d16, map:hair, alphaTest:.35, side:THREE.DoubleSide, shininess:28, specular:0x3a2c22}),
    hoof:new THREE.MeshPhongMaterial({color:0x2f2620, shininess:40}),
    eye:new THREE.MeshPhongMaterial({color:0x140b05, shininess:140, specular:0xffffff}),
    dark:new THREE.MeshLambertMaterial({color:0x140e0b}), lid:new THREE.MeshLambertMaterial({color:0x3a241a}), glint:new THREE.MeshBasicMaterial({color:0xffffff})
  };
}
// stations: [x, y, z, 横の半径, 縦の半径]。paint(点, 上向き度, 横向き度) が頂点色を返す
function _hLoft(st, paint, N, M){
  N = N || 30; M = M || 24;
  var cur = new THREE.CatmullRomCurve3(st.map(function(s){ return new THREE.Vector3(s[0], s[1], s[2]); }), false, 'centripetal');
  var pos = [], col = [], uv = [], idx = [], X = new THREE.Vector3(1, 0, 0), len = cur.getLength();
  var cr = function(k, u, j){ var p0 = st[Math.max(0, k - 1)][j], p1 = st[k][j], p2 = st[k + 1][j], p3 = st[Math.min(st.length - 1, k + 2)][j], u2 = u*u, u3 = u2*u; return Math.max(0, .5*(2*p1 + (-p0 + p2)*u + (2*p0 - 5*p1 + 4*p2 - p3)*u2 + (-p0 + 3*p1 - 3*p2 + p3)*u3)); };
  for(var i=0;i<=N;i++){
    var t = i/N, f = t*(st.length - 1), k = Math.min(st.length - 2, Math.floor(f)), u = f - k;
    var c = cur.getPoint(t), tan = cur.getTangent(t), nv = new THREE.Vector3().crossVectors(tan, X).normalize();
    if(nv.y < -.3 || (Math.abs(nv.y) <= .3 && nv.z < 0)) nv.negate();                      // 断面の「上」をそろえる
    var rx = cr(k, u, 3), ry = cr(k, u, 4); if(i === 0 || i === N){ rx *= .15; ry *= .15; }
    for(var j=0;j<=M;j++){ var a = j/M*6.283185, ca = Math.cos(a), sa = Math.sin(a), p = new THREE.Vector3(c.x + ca*rx, c.y + nv.y*sa*ry, c.z + nv.z*sa*ry);
      pos.push(p.x, p.y, p.z); var C = paint(p, sa, ca, t); col.push(C[0], C[1], C[2]); uv.push(j/M*3, t*len*2.6); }
  }
  for(var i2=0;i2<N;i2++) for(var j2=0;j2<M;j2++){ var a0 = i2*(M + 1) + j2, b0 = a0 + M + 1; idx.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); }
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  // 裏返っていたら向きを直す
  var P = g.attributes.position, Nm = g.attributes.normal, m = Math.floor(N/2)*(M + 1), cc = cur.getPoint(Math.floor(N/2)/N);
  if((P.getX(m) - cc.x)*Nm.getX(m) + (P.getY(m) - cc.y)*Nm.getY(m) + (P.getZ(m) - cc.z)*Nm.getZ(m) < 0){ for(var q=0;q<idx.length;q+=3){ var tmp = idx[q + 1]; idx[q + 1] = idx[q + 2]; idx[q + 2] = tmp; } g.setIndex(idx); g.computeVertexNormals(); }
  return g;
}
function _hLock(pts, w){                       // 毛の房: 曲線にそった、先の細い帯
  var cur = new THREE.CatmullRomCurve3(pts), n = 8, pos = [], uv = [], idx = [], side = new THREE.Vector3();
  for(var i=0;i<=n;i++){ var t = i/n, p = cur.getPoint(t), tan = cur.getTangent(t); side.set(Math.abs(tan.x) > .8 ? 0 : 1, 0, Math.abs(tan.x) > .8 ? 1 : .35).normalize(); side.sub(tan.clone().multiplyScalar(side.dot(tan))).normalize();
    var ww = w*(1 - t*.6)/2; pos.push(p.x - side.x*ww, p.y - side.y*ww, p.z - side.z*ww, p.x + side.x*ww, p.y + side.y*ww, p.z + side.z*ww); uv.push(0, 1 - t, 1, 1 - t); }
  for(var k=0;k<n;k++){ var a = k*2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function buildHorse(blaze, socks){
  socks = socks || [false,false,true,true];
  var K = _horseKit(), g = new THREE.Group(), body = new THREE.Group(), P = {body:body, legs:[], maneS:[], tailS:[], ears:[]}; g.add(body);
  var V = function(x, y, z){ return new THREE.Vector3(x, y, z); };
  var BAY = [.47, .235, .11], DARK = [.2, .1, .06], LIGHT = [.62, .37, .2], BLK = [.085, .065, .055], WHT = [.93, .9, .84];
  var mix = function(a, b, k){ k = Math.max(0, Math.min(1, k)); return [a[0] + (b[0] - a[0])*k, a[1] + (b[1] - a[1])*k, a[2] + (b[2] - a[2])*k]; };
  var mottle = function(C, p){ var m = 1 + .07*Math.sin(p.x*23 + p.z*11)*Math.sin(p.y*17 + p.z*7) + .04*Math.sin(p.z*41 + p.y*29); return [C[0]*m, C[1]*m, C[2]*m]; };
  var coatPaint = function(p, up){ var C = BAY; if(up > .55) C = mix(C, DARK, (up - .55)*1.5); if(up < -.45) C = mix(C, LIGHT, (-.45 - up)*1.3); return mottle(C, p); };
  var add = function(par, geo, mat){ var m = new THREE.Mesh(geo, mat || K.coat); par.add(m); return m; };
  var blob = function(par, x, y, z, rx, ry, rz, paint){ var geo = new THREE.SphereGeometry(1, 22, 16), Ps = geo.attributes.position, col = [];
    for(var i=0;i<Ps.count;i++){ var p = V(Ps.getX(i)*rx, Ps.getY(i)*ry, Ps.getZ(i)*rz), up = Ps.getY(i); Ps.setXYZ(i, p.x, p.y, p.z); var C = (paint || coatPaint)(p.clone().add(V(x, y, z)), up*.5); col.push(C[0], C[1], C[2]); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); var m = add(par, geo); m.position.set(x, y, z); return m; };
  // --- 胴 ---
  P.torso = add(body, _hLoft([[0,1.27,-.95,.05,.08],[0,1.25,-.86,.19,.25],[0,1.25,-.66,.29,.31],[0,1.21,-.43,.285,.305],[0,1.14,-.14,.28,.305],[0,1.155,.16,.275,.32],[0,1.2,.42,.26,.34],[0,1.19,.62,.23,.31],[0,1.17,.76,.15,.23],[0,1.17,.83,.04,.08]], coatPaint, 46, 30));
  [-1, 1].forEach(function(s){ blob(body, s*.145, 1.2, .47, .09, .23, .19).rotation.x = .35; blob(body, s*.14, 1.23, -.61, .11, .25, .26).rotation.x = -.25; });
  // --- 首 ---
  var neck = new THREE.Group(); neck.position.set(0, 1.38, .54); neck.rotation.x = .78; body.add(neck); P.neck = neck;
  var NK = [[-.16,.15,.24,-.03],[.04,.15,.245,-.01],[.24,.12,.205,0],[.45,.092,.155,0],[.66,.074,.118,.005],[.85,.066,.092,.012]];
  add(neck, _hLoft(NK.map(function(s){ return [0, s[0], s[3], s[1], s[2]]; }), function(p, up, side){ return mottle(mix(BAY, DARK, -p.z*4 - .35), p); }, 30, 24));
  var neckR = function(y){ var i = 0; while(i < NK.length - 2 && y > NK[i + 1][0]) i++; var a = NK[i], b = NK[i + 1], u = Math.max(0, Math.min(1, (y - a[0])/(b[0] - a[0]))); return [a[1] + (b[1] - a[1])*u, a[2] + (b[2] - a[2])*u, a[3] + (b[3] - a[3])*u]; };
  var lock = function(par, list, root, pts, w){ var m = new THREE.Mesh(_hLock(pts, w), K.mane); m.position.copy(root); m.userData = {rx:0, rz:0, i:list.length}; par.add(m); list.push(m); return m; };
  for(var i=0;i<52;i++){                                                                 // たてがみ: 首すじから片側へ流れる
    var y = .04 + (i % 26)*.03 + (i >= 26 ? .015 : 0), r = neckR(y), rx = r[0], rz = r[1], L = .8 + Math.random()*.45, j = Math.random()*.012;
    var root = V(0, y, r[2] - rz - .004);
    lock(neck, P.maneS, root, [V(0,0,0), V(rx*.95 + j, -.04*L, rz*.3), V(rx + .05 + j, -.2*L, rz*.9), V(rx + .065 + j, -.45*L, rz*1.3)], .095);
  }
  // --- 頭 ---
  var head = new THREE.Group(); head.position.set(0, .8, .02); head.rotation.x = .2; neck.add(head); P.head = head;
  var headPaint = function(p, up, side){
    var C = mottle(mix(BAY, DARK, (p.z - .38)*5), p);
    if(p.z > .52) C = mix(C, BLK, (p.z - .52)*14);
    if(blaze && up > .5){ var wide = p.z < .12 ? .012 + Math.max(0, p.z)*.14 : p.z < .5 ? .028 - (p.z - .12)*.03 : .022; if(p.z > .02 && p.z < .6 && Math.abs(p.x) < wide) C = WHT; }
    return C;
  };
  add(head, _hLoft([[0,.01,-.08,.045,.06],[0,.0,.02,.09,.115],[0,-.018,.13,.098,.135],[0,-.032,.27,.07,.098],[0,-.048,.41,.05,.072],[0,-.062,.54,.058,.068],[0,-.068,.62,.052,.058],[0,-.072,.668,.022,.028]], headPaint, 54, 36));
  [-1, 1].forEach(function(s){
    blob(head, s*.058, -.07, .11, .045, .09, .11);                                        // 頬（あご）
    blob(head, s*.078, .035, .15, .024, .022, .034, function(p){ return mix(BAY, DARK, .4); });   // 目のくぼみの骨
    var e = add(head, new THREE.SphereGeometry(.024, 16, 12), K.eye); e.position.set(s*.09, .032, .156);
    var l = add(head, new THREE.TorusGeometry(.024, .006, 8, 20, 3.6), K.lid); l.position.set(s*.103, .034, .156); l.rotation.set(0, s*Math.PI/2, s > 0 ? -.2 : -.2);
    var gl = add(head, new THREE.SphereGeometry(.004, 6, 5), K.glint); gl.position.set(s*.113, .042, .163);
    var no = add(head, new THREE.SphereGeometry(.017, 10, 8), K.dark); no.position.set(s*.044, -.05, .627); no.scale.set(.55, 1.25, .8); no.rotation.z = s*.55;
    var ear = new THREE.Group(); ear.position.set(s*.055, .09, -.005); ear.rotation.z = -s*.2; head.add(ear); P.ears.push(ear);
    add(ear, _hLoft([[0,0,0,.028,.022],[0,.05,.004,.036,.022],[0,.11,.006,.024,.014],[0,.165,.008,.003,.003]], function(p){ return mix(BAY, DARK, (p.y - .08)*8); }, 12, 12));
    var inn = add(ear, new THREE.SphereGeometry(1, 10, 8), K.dark); inn.scale.set(.016, .052, .006); inn.position.set(0, .07, .022);
  });
  var mouth = add(head, new THREE.TorusGeometry(.05, .0035, 5, 20, Math.PI), K.dark); mouth.position.set(0, -.096, .6); mouth.rotation.x = Math.PI/2; mouth.scale.set(1, .9, 1);
  for(var f=0;f<9;f++){ var fx = (f - 4)*.012, fl = [], L2 = .8 + Math.random()*.5; lock(head, fl, V(fx*.5, .105, -.01), [V(0,0,0), V(fx*.6, .022, .05), V(fx, .0, .11*L2), V(fx*1.4, -.03, .17*L2)], .034); }      // 前髪
  // --- 鞍（乗っているときだけ） ---
  /*SADDLE*/
  // --- 尾 ---
  var tail = new THREE.Group(); tail.position.set(0, 1.42, -.87); tail.rotation.x = .16; body.add(tail); P.tail = tail;
  add(tail, _hLoft([[0,.02,.04,.05,.055],[0,-.04,-.05,.045,.05],[0,-.16,-.09,.028,.03],[0,-.27,-.1,.006,.006]], function(){ return DARK; }, 12, 12));
  for(var k=0;k<64;k++){
    var dx = (Math.random() - .5)*.2, dz = (Math.random() - .5)*.12, len = .75 + Math.random()*.4, top = -Math.random()*.18;
    lock(tail, P.tailS, V(dx*.15, top, -.05 - Math.random()*.03), [V(0,0,0), V(dx*.45, -.14*len, -.1 + dz), V(dx*.9, -.5*len, -.11 + dz), V(dx*.8, -.92*len, -.05 + dz*1.4)], .085);
  }
  // --- 脚 ---
  var LEG = {
    fore:[[[.1,.125],[.092,.105],[.064,.072],[.05,.056]], [[.052,.056],[.034,.042],[.032,.04],[.045,.05]], [[.044,.05],[.036,.042],[.044,.052]]],
    hind:[[[.125,.21],[.115,.17],[.085,.115],[.07,.09]], [[.078,.105],[.062,.08],[.048,.058],[.046,.062]], [[.05,.062],[.035,.045],[.034,.042],[.046,.052]], [[.045,.05],[.037,.043],[.046,.052]]]
  };
  [[-1,.5,1],[1,.5,1],[-1,-.56,0],[1,-.56,0]].forEach(function(d, idx){
    var sx = d[0], z = d[1], fore = d[2], segs = fore ? HLEG.fore : HLEG.hind, root = new THREE.Group(); root.position.set(sx*(fore ? .16 : .185), fore ? 1.05 : 1.23, z); body.add(root);
    var joints = [], par = root, sock = !!socks[idx], prof = fore ? LEG.fore : LEG.hind, low = fore ? 1 : 2;
    segs.forEach(function(sg, i){
      var j = new THREE.Group(); j.rotation.x = sg.rest; par.add(j); joints.push(j);
      var pr = prof[i], n = pr.length, st = pr.map(function(r, k){ return [0, -sg.len*k/(n - 1), 0, r[0], r[1]]; });
      st.unshift([0, pr[0][0]*.7, 0, pr[0][0]*.5, pr[0][1]*.5]); st.push([0, -sg.len - pr[n - 1][0]*.7, 0, pr[n - 1][0]*.5, pr[n - 1][1]*.5]);
      var paint = function(p){
        var t = -p.y/sg.len, C = BAY;
        if(i === low - 1) C = mix(BAY, BLK, (t - .55)*2.4);                              // ひざ下は黒くなっていく
        if(i >= low) C = BLK;
        if(sock && (i > low || (i === low && t > .55))) C = WHT;
        return mottle(C, p);
      };
      add(j, _hLoft(st, paint, 20, 16));
      var nx = new THREE.Group(); nx.position.y = -sg.len; j.add(nx); par = nx;
    });
    var hoof = add(par, new THREE.CylinderGeometry(.05, .07, .095, 18).translate(0, -.04, .012), K.hoof);
    P.legs.push({root:root, joints:joints, fore:!!fore, rest:segs.map(function(s){ return s.rest; })});
  });
  g.traverse(function(o){ if(o.isMesh) o.castShadow = true; });
  return {g:g, P:P};
}
