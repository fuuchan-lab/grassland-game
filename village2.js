// ===== 村の作り直し（patch118 が差し込む）: 道・二階建ての屋敷・案山子・かがり火の置き場所 =====
// ※ 前のほうのコードから呼ばれるので、関数宣言と var だけで書く
var MF2, STX0, STX1, STZ0;
MF2 = 3.2;                                   // 屋敷の二階の床の高さ（家のローカル座標）
STX0 = 1.0; STX1 = 4.9; STZ0 = 2.7;          // 階段: 玄関を入って右手、表の壁ぎわ。x が STX0→STX1 で一階→二階

function bedList(h){                          // その家の布団（一人に一組）。屋敷は二階に7組
  var D = HOUSE_DIM[h.type], ix0 = -D.hx + HOUSE_T, iz0 = -D.hz + HOUSE_T, out = [{lx:ix0 + 1.1, lz:iz0 + 2.35, ly:.14}];
  if(h.type === 'kawara'){
    for(var k=0;k<5;k++) out.push({lx:ix0 + 1.1 + k*1.9, lz:iz0 + 1.35, ly:MF2});
    for(var j=0;j<2;j++) out.push({lx:ix0 + 1.1 + j*1.9, lz:iz0 + 3.9, ly:MF2});
  }
  return out;
}
function bedTaken(h, k, me){
  return villagers.some(function(q){ return q !== me && q.house === h && q.bed === k && q.mode === 'inside' && q.sleeper && !q.dead && !q.gone; });
}
function houseFloorAt(x, z, feet){            // 屋敷の階段と二階の床（足より少し上までのものだけ）
  var vs = villagesNear(x, z), best = null;
  for(var i=0;i<vs.length;i++) for(var j=0;j<vs[i].houses.length;j++){
    var h = vs[i].houses[j]; if(h.type !== 'kawara' || Math.abs(x - h.x) > 13 || Math.abs(z - h.z) > 13) continue;
    var D = HOUSE_DIM.kawara, c = Math.cos(h.yaw), s = Math.sin(h.yaw), dx = x - h.x, dz = z - h.z, lx = (dx*c - dz*s)/h.s, lz = (dx*s + dz*c)/h.s;
    if(Math.abs(lx) > D.hx - HOUSE_T || Math.abs(lz) > D.hz - HOUSE_T) continue;
    var y = lz > STZ0 && lx > STX0 - .3 && lx < STX1 ? .14 + (MF2 - .14)*Math.max(0, lx - STX0)/(STX1 - STX0) : MF2;
    var wy = h.y + y*h.s; if(wy <= feet + .9 && (best === null || wy > best)) best = wy;
  }
  return best;
}
function houseExtraRects(h, p, lx, lz){       // 二階の手すりと、階段の側面（プレイヤーだけ）
  if(h.type !== 'kawara' || p !== player.pos) return [];
  var D = HOUSE_DIM.kawara, f = (p.y - EYE - h.y)/h.s;
  if(f > 2.0) return [[-HOUSE_DW, HOUSE_DW, D.hz - HOUSE_T, D.hz], [STX0, STX1, STZ0 - .05, STZ0 + .05], [STX0 - .05, STX0 + .05, STZ0, D.hz]];
  var out = [[STX0 + 1.0, STX1, STZ0 - .05, STZ0 + .05]];
  if(f < 1.2) out.push([STX1 - .05, STX1 + .05, STZ0, D.hz]);
  return out;
}
function mansionUpper(g, hx, hz, T, box){     // 二階の床・畳・階段・手すり・布団・窓・ひさし
  var ix0 = -hx + T, ix1 = hx - T, iz0 = -hz + T, iz1 = hz - T, n = 12, run = STX1 - STX0;
  var floor = function(x0, x1, z0, z1){ box(x1 - x0, .16, z1 - z0, HK.floor, (x0 + x1)/2, MF2 - .08, (z0 + z1)/2, g, false); };
  floor(ix0, ix1, iz0, STZ0); floor(ix0, STX0, STZ0, iz1); floor(STX1, ix1, STZ0, iz1);
  for(var r=0;r<4;r++) for(var c=0;c<5;c++) box(1.8, .03, .9, HK.tatami, ix0 + 1.0 + c*1.9, MF2 + .015, iz0 + .6 + r*1.4, g, false);
  for(var i=0;i<n;i++){ var top = .14 + (MF2 - .14)*(i + 1)/n; box(run/n + .03, .12, iz1 - STZ0 - .05, HK.woodL, STX0 + run*(i + .5)/n, top - .06, (STZ0 + iz1)/2, g, false); }
  var len = Math.hypot(run, MF2 - .14), ang = Math.atan2(MF2 - .14, run);
  [STZ0 + .04, iz1 - .06].forEach(function(z){ box(len, .26, .09, HK.wood, (STX0 + STX1)/2, (MF2 + .14)/2 - .2, z, g, false).rotation.z = ang; });
  for(var x=STX0; x<=STX1 + .01; x+=run/4) box(.09, .9, .09, HK.wood, x, MF2 + .45, STZ0, g, false);
  box(run + .1, .09, .11, HK.wood, (STX0 + STX1)/2, MF2 + .9, STZ0, g, false);
  [STZ0 + .7, iz1 - .1].forEach(function(z){ box(.09, .9, .09, HK.wood, STX0, MF2 + .45, z, g, false); });
  box(.11, .09, iz1 - STZ0, HK.wood, STX0, MF2 + .9, (STZ0 + iz1)/2, g, false);
  bedList({type:'kawara'}).slice(1).forEach(function(b){ var fu = makeFuton(); fu.position.set(b.lx, b.ly + .03, b.lz); g.add(fu); });
  var win = function(x, z, ry){ var w = new THREE.Group(); w.position.set(x, MF2 + 1.35, z); w.rotation.y = ry; g.add(w);
    box(1.3, .95, .05, HK.dark, 0, 0, 0, w, false);
    for(var k=-2;k<=2;k++) box(.05, .95, .07, HK.woodL, k*.26, 0, .01, w, false);
    [-.5, .5].forEach(function(y){ box(1.45, .09, .09, HK.wood, 0, y, .01, w, false); }); };
  [-4.6, -2.3, 0, 2.3, 4.6].forEach(function(x){ win(x, hz + .03, 0); });
  [-2.0, 1.8].forEach(function(z){ win(hx + .03, z, Math.PI/2); win(-hx - .03, z, -Math.PI/2); });
  box(hx*2 + .9, .12, 1.75, TILEMAT.roof, 0, MF2 + .12, hz + .8, g, true).rotation.x = .2;      // 一階と二階の間のひさし
}

function _vilRoads(cx, cz, houses){           // 村の道: 家をよけながら、中心からつながる道の網を作る
  var C = 2, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  houses.forEach(function(h){ x0 = Math.min(x0, h.x); x1 = Math.max(x1, h.x); z0 = Math.min(z0, h.z); z1 = Math.max(z1, h.z); });
  x0 -= 18; z0 -= 18; x1 += 18; z1 += 18;
  var nx = Math.ceil((x1 - x0)/C) + 1, nz = Math.ceil((z1 - z0)/C) + 1, N = nx*nz, block = new Uint8Array(N), net = new Int32Array(N).fill(-2), use = new Uint16Array(N);
  var cell = function(x, z){ return Math.max(0, Math.min(nx - 1, Math.round((x - x0)/C))) + nx*Math.max(0, Math.min(nz - 1, Math.round((z - z0)/C))); };
  var px = function(i){ return x0 + (i % nx)*C; }, pz = function(i){ return z0 + Math.floor(i/nx)*C; };
  houses.forEach(function(h){
    var D = HOUSE_DIM[h.type], c = Math.cos(h.yaw), s = Math.sin(h.yaw), R = (Math.max(D.hx, D.hz) + 3)*h.s;
    for(var x=h.x - R; x<=h.x + R; x+=C) for(var z=h.z - R; z<=h.z + R; z+=C){
      var i = cell(x, z), dx = px(i) - h.x, dz = pz(i) - h.z, lx = (dx*c - dz*s)/h.s, lz = (dx*s + dz*c)/h.s;
      if(Math.abs(lx) < D.hx + .8 && lz > -D.hz - .8 && lz < D.hz + 1.9) block[i] = 1;
    }
  });
  var root = cell(cx, cz);
  for(var k=0;k<N && block[root];k++){ var t = root + (k % 2 ? 1 : -1)*k; if(t >= 0 && t < N) root = t; }
  net[root] = -1; block[root] = 0;
  var doors = houses.map(function(h){ var d = (HOUSE_DIM[h.type].hz + 2.4)*h.s; return {x:h.x + d*Math.sin(h.yaw), z:h.z + d*Math.cos(h.yaw)}; });
  doors.sort(function(a, b){ return Math.hypot(a.x - cx, a.z - cz) - Math.hypot(b.x - cx, b.z - cz); });
  var ends = [], direct = [], dist = new Float64Array(N), from = new Int32Array(N);
  var DIRS = [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
  doors.forEach(function(dr){
    var start = cell(dr.x, dr.z), heap = [], goal = -1;
    var push = function(d, i){ heap.push([d, i]); var a = heap.length - 1; while(a > 0){ var p = (a - 1) >> 1; if(heap[p][0] <= heap[a][0]) break; var tmp = heap[p]; heap[p] = heap[a]; heap[a] = tmp; a = p; } };
    var pop = function(){ var top = heap[0], last = heap.pop(); if(heap.length){ heap[0] = last; var a = 0; for(;;){ var l = a*2 + 1, r = l + 1, m = a; if(l < heap.length && heap[l][0] < heap[m][0]) m = l; if(r < heap.length && heap[r][0] < heap[m][0]) m = r; if(m === a) break; var tmp = heap[m]; heap[m] = heap[a]; heap[a] = tmp; a = m; } } return top; };
    dist.fill(Infinity); dist[start] = 0; from[start] = -1; push(0, start);
    while(heap.length){
      var cur = pop(), d = cur[0], i = cur[1]; if(d > dist[i]) continue;
      if(net[i] !== -2){ goal = i; break; }
      var ix = i % nx, iz = Math.floor(i/nx);
      for(var q=0;q<8;q++){ var jx = ix + DIRS[q][0], jz = iz + DIRS[q][1]; if(jx < 0 || jz < 0 || jx >= nx || jz >= nz) continue; var j = jx + nx*jz; if(block[j] && net[j] === -2) continue;
        var nd = d + DIRS[q][2]; if(nd < dist[j]){ dist[j] = nd; from[j] = i; push(nd, j); } }
    }
    if(goal < 0){ direct.push({ax:cx, az:cz, bx:dr.x, bz:dr.z, w:1.35}); return; }
    var chain = []; for(var c2=goal; c2 >= 0; c2 = from[c2]) chain.push(c2);      // goal → 戸口
    for(var a=1;a<chain.length;a++) net[chain[a]] = chain[a - 1];                  // 親は中心のほう
    ends.push({cell:start, door:dr});
  });
  ends.forEach(function(e){ for(var i=e.cell, g=0; i >= 0 && g < N; i = net[i], g++) use[i]++; });
  // 枝分かれや幅の変わり目で区切り、折れ線を間引いて線分にする
  var kids = new Uint8Array(N), isDoor = new Map();
  for(var i2=0;i2<N;i2++) if(net[i2] >= 0) kids[net[i2]]++;
  ends.forEach(function(e){ isDoor.set(e.cell, e.door); });
  var wide = function(i){ return use[i] >= 4 ? 2.3 : 1.35; };
  var segs = direct, done = new Uint8Array(N);
  var simplify = function(P, w){
    var far = 0, fi = -1, A = P[0], B = P[P.length - 1], ex = B.x - A.x, ez = B.z - A.z, L = Math.hypot(ex, ez) || 1;
    for(var i=1;i<P.length - 1;i++){ var d = Math.abs((P[i].x - A.x)*ez - (P[i].z - A.z)*ex)/L; if(d > far){ far = d; fi = i; } }
    if(far > 1.1 || (L > 18 && P.length > 2)){ var m = far > 1.1 ? fi : P.length >> 1; simplify(P.slice(0, m + 1), w); simplify(P.slice(m), w); }
    else segs.push({ax:A.x, az:A.z, bx:B.x, bz:B.z, w:w});
  };
  var point = function(i){ return isDoor.get(i) || {x:px(i), z:pz(i)}; };
  var heads = ends.map(function(e){ return e.cell; });
  for(var h2=0;h2<heads.length;h2++){
    var i3 = heads[h2]; if(net[i3] < 0 || done[i3]) continue;
    var w = wide(i3), P = [point(i3)];
    while(net[i3] >= 0 && !done[i3]){ done[i3] = 1; i3 = net[i3]; P.push(i3 === root ? {x:cx, z:cz} : point(i3)); if(net[i3] >= 0 && (kids[i3] > 1 || wide(i3) !== w || isDoor.has(i3))){ heads.push(i3); break; } }
    if(P.length > 1) simplify(P, w);
  }
  return segs;
}

function _houseClear(x, z){                   // 建物（縁側も含む）までの距離
  var m = 1e9, vs = villagesNear(x, z);
  for(var i=0;i<vs.length;i++) for(var j=0;j<vs[i].houses.length;j++){
    var h = vs[i].houses[j]; if(Math.abs(x - h.x) > 40 || Math.abs(z - h.z) > 40) continue;
    var D = HOUSE_DIM[h.type], c = Math.cos(h.yaw), s = Math.sin(h.yaw), dx = x - h.x, dz = z - h.z, lx = (dx*c - dz*s)/h.s, lz = (dx*s + dz*c)/h.s;
    var ox = Math.max(0, Math.abs(lx) - D.hx), oz = lz > 0 ? Math.max(0, lz - (D.hz + 1.6)) : Math.max(0, -lz - D.hz);
    m = Math.min(m, Math.hypot(ox, oz)*h.s);
  }
  return m;
}
function _fireSpot(x, z){                     // 建物から5.5m以上はなれた、いちばん近い場所
  for(var r=0;r<=30;r+=2.5) for(var k=0;k<(r ? 12 : 1);k++){ var a = k/12*6.283, px = x + Math.cos(a)*r, pz = z + Math.sin(a)*r; if(_houseClear(px, pz) >= 5.5) return {x:px, z:pz}; }
  return null;
}

function _scarecrow(x, z, yaw){               // 案山子: 一本足、横木、古着、手ぬぐいの顔、すげ笠
  var g = new THREE.Group(), y = heightAt(x, z); g.position.set(x, y, z); g.rotation.y = yaw;
  var m = function(geo, col, px, py, pz){ var o = new THREE.Mesh(geo, _sfLam(col)); o.position.set(px, py, pz); o.castShadow = true; g.add(o); return o; };
  m(new THREE.CylinderGeometry(.05, .06, 2.1, 8), 0x7b5a3a, 0, .9, 0);
  m(new THREE.CylinderGeometry(.035, .035, 1.5, 8).rotateZ(Math.PI/2), 0x7b5a3a, 0, 1.55, 0);
  m(new THREE.CylinderGeometry(.19, .3, .72, 10), 0x35506e, 0, 1.32, 0);                 // 胴の着物
  [-1, 1].forEach(function(s){ m(new THREE.BoxGeometry(.5, .22, .16), 0x35506e, s*.4, 1.5, 0);
    for(var k=0;k<5;k++) m(new THREE.CylinderGeometry(.008, .012, .24, 4), 0xd8b45a, s*(.76 + .01*k), 1.55 - .02*k, (k - 2)*.025).rotation.z = s*(1.2 + k*.18); });
  m(new THREE.CylinderGeometry(.26, .29, .08, 10), 0x8a2a24, 0, 1.12, 0);                // 帯
  m(new THREE.SphereGeometry(.19, 14, 10), 0xe9ddc2, 0, 1.87, 0);
  [-1, 1].forEach(function(s){ [-.78, .78].forEach(function(a){ m(new THREE.BoxGeometry(.075, .014, .012), 0x1c1814, s*.07, 1.9, .182).rotation.z = a; }); });
  m(new THREE.BoxGeometry(.11, .016, .012), 0x1c1814, 0, 1.8, .183);
  m(new THREE.ConeGeometry(.42, .24, 16), 0xc9a75c, 0, 2.11, 0);                          // すげ笠
  return g;
}

// ===== 建造物の質感（木目・切石・漆喰のざらつき・本瓦） =====
function _ruinStone(t){ return new THREE.MeshPhongMaterial({map:t, bumpMap:t, bumpScale:.09, shininess:3, specular:0x0e0e0e}); }
function _bTex(w, h, fn){ var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var c = cv.getContext('2d'); fn(c, w, h); var t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
function _gray(v, a){ v = v|0; return 'rgba(' + v + ',' + v + ',' + v + ',' + (a === undefined ? 1 : a) + ')'; }
(function(){
  var R = Math.random;
  var wood = _bTex(256, 64, function(c, w, h){
    c.fillStyle = _gray(212); c.fillRect(0, 0, w, h);
    for(var i=0;i<90;i++){ var y = R()*h; c.strokeStyle = R() < .6 ? 'rgba(60,40,24,' + (.12 + R()*.3) + ')' : 'rgba(255,240,215,' + (.1 + R()*.25) + ')'; c.lineWidth = .6 + R()*1.6; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w*.3, y + R()*5 - 2.5, w*.7, y + R()*5 - 2.5, w, y); c.stroke(); }
    for(var k=0;k<3;k++){ var x = R()*w, yy = R()*h; for(var r=7;r>1;r-=1.6){ c.strokeStyle = 'rgba(55,35,20,.35)'; c.lineWidth = .9; c.beginPath(); c.ellipse(x, yy, r*1.9, r*.6, 0, 0, 6.3); c.stroke(); } }
  });
  var stone = _bTex(256, 256, function(c, w, h){
    c.fillStyle = _gray(96); c.fillRect(0, 0, w, h);
    for(var row=0;row<4;row++){ var y = row*64, x = (row % 2)*-40;
      while(x < w){ var bw = 60 + (R()*44|0), v = 190 + R()*55; [0, w].forEach(function(o){ c.fillStyle = _gray(v); c.fillRect(x + 3 + o, y + 3, bw - 5, 59); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 3 + o, y + 3, bw - 5, 3); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x + 3 + o, y + 57, bw - 5, 5); }); x += bw; } }
    for(var i=0;i<1400;i++){ c.fillStyle = R() < .5 ? 'rgba(0,0,0,' + R()*.22 + ')' : 'rgba(255,255,255,' + R()*.25 + ')'; c.fillRect(R()*w, R()*h, 1 + R()*3, 1 + R()*3); }
  });
  var grain = _bTex(128, 128, function(c, w, h){ c.fillStyle = _gray(128); c.fillRect(0, 0, w, h); for(var i=0;i<2600;i++){ c.fillStyle = _gray(70 + R()*130, .55); c.beginPath(); c.arc(R()*w, R()*h, .6 + R()*1.8, 0, 6.3); c.fill(); } });
  var set = function(m, map, col, tile, bump){ m.map = map; m.color.setHex(col); m.userData.tile = tile; m.needsUpdate = true; };
  set(HK.wood, wood, 0x5e412b, 1.4); set(HK.woodL, wood, 0x876440, 1.4); set(HK.stone, stone, 0xaaa496, 1.6);
  HK.floor.userData.tile = 1.6;
  grain.repeat.set(6, 3);
  ['wall', 'front'].forEach(function(k){ HK[k] = new THREE.MeshPhongMaterial({map:HK[k].map, bumpMap:grain, bumpScale:.035, shininess:2, specular:0x0a0a0a}); });
  TILEMAT.plaster.map = _bTex(128, 128, function(c, w, h){ c.fillStyle = _gray(250); c.fillRect(0, 0, w, h); for(var i=0;i<900;i++){ c.fillStyle = 'rgba(120,110,90,' + R()*.12 + ')'; c.fillRect(R()*w, R()*h, 1 + R()*4, 1 + R()*2); } });
  TILEMAT.plaster.userData.tile = 2; TILEMAT.plaster.needsUpdate = true;
  // 本瓦: 丸瓦の列と平瓦を交互に。重なりの段に影
  var tile = _bTex(256, 256, function(c, w, h){
    c.fillStyle = '#4a4f59'; c.fillRect(0, 0, w, h);
    for(var x=0;x<w;x+=32){
      for(var y=0;y<h;y+=32){ var v = R()*14 - 7;
        var f = c.createLinearGradient(x, y, x, y + 32); f.addColorStop(0, 'rgb(' + (52+v|0) + ',' + (56+v|0) + ',' + (65+v|0) + ')'); f.addColorStop(1, 'rgb(' + (86+v|0) + ',' + (92+v|0) + ',' + (103+v|0) + ')'); c.fillStyle = f; c.fillRect(x, y, 18, 32);
        c.fillStyle = 'rgba(8,9,12,.6)'; c.beginPath(); c.moveTo(x, y + 30); c.quadraticCurveTo(x + 9, y + 36, x + 18, y + 30); c.lineTo(x + 18, y + 32); c.lineTo(x, y + 32); c.fill(); }
      var g = c.createLinearGradient(x + 18, 0, x + 32, 0); g.addColorStop(0, '#2b2e36'); g.addColorStop(.45, '#9aa2b0'); g.addColorStop(1, '#2b2e36'); c.fillStyle = g; c.fillRect(x + 18, 0, 14, h);
      for(var j=0;j<h;j+=32){ c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(x + 18, j + 28, 14, 3); c.fillStyle = 'rgba(230,235,245,.3)'; c.fillRect(x + 20, j + 1, 10, 2); }
    }
  });
  TILEMAT.roof.map = tile; TILEMAT.roof.bumpMap = tile; TILEMAT.roof.bumpScale = .12; TILEMAT.roof.needsUpdate = true;
})();
function _uvBox(w, h, d, mat){                // 大きさに合わせて模様をくり返し、木目は長い方向へ
  var g = new THREE.BoxGeometry(w, h, d), T = mat && mat.userData && mat.userData.tile; if(!T) return g;
  var uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for(var i=0;i<uv.count;i++){ var f = dims[i >> 2], u = uv.getX(i), v = uv.getY(i), du = f[0], dv = f[1];
    if(dv > du*1.5) uv.setXY(i, v*dv/T, u*du/T); else uv.setXY(i, u*du/T, v*dv/T); }
  return g;
}

// ===== 茅葺きの家の内装違い: 0=いつもの / 1=機織り / 2=農家 / 3=漁と狩り / 4=行灯とちゃぶ台 =====
function houseStyle(h){ var n = 0, s = String(h.id); for(var i=0;i<s.length;i++) n = (Math.imul(n, 31) + s.charCodeAt(i)) >>> 0; return (Math.imul(n, 0x9E3779B1) >>> 17) % 5; }
function thatchDecor(g, h, ix1, iz0, wh, put, box){
  var kind = houseStyle(h); if(!kind) return;
  var cyl = function(r0, r1, len, mat, x, y, z, n){ return put(new THREE.CylinderGeometry(r0, r1, len, n || 12), mat, x, y, z, g, false); };
  var L = function(c){ return _sfLam(c); }, beam = .1 + wh - .32;
  var mat2 = function(x, z, w, d){ box(w, .02, d, HK.hay, x, .15, z, g, false); };
  if(kind === 1){                                                     // 機織り機と反物
    var x = ix1 - 1.0, z = -.6; mat2(x, z, 1.5, 2.1);
    [-.5, .5].forEach(function(dx){ [-.8, .8].forEach(function(dz){ box(.09, dz < 0 ? 1.3 : .75, .09, HK.wood, x + dx, .14 + (dz < 0 ? .65 : .375), z + dz, g, false); }); box(.08, .08, 1.7, HK.wood, x + dx, .72, z, g, false); });
    cyl(.07, .07, 1.1, HK.woodL, x, 1.42, z - .8).rotation.z = Math.PI/2; cyl(.09, .09, 1.1, HK.woodL, x, .76, z + .75).rotation.z = Math.PI/2;
    box(.8, .012, 1.65, L(0xd9d2c0), x, 1.08, z - .05, g, false).rotation.x = .41;
    box(.95, .06, .06, HK.woodL, x, 1.12, z - .1, g, false); box(.7, .08, .25, HK.wood, x, .55, z + 1.1, g, false);
    [0x2f4f7a, 0x8a3b32, 0x567046, 0xc9b27a].forEach(function(col, i){ cyl(.11, .11, .65, L(col), ix1 - .45, .27 + (i > 2 ? .2 : 0), 1.0 + (i % 3)*.25 + (i > 2 ? .25 : 0)).rotation.z = Math.PI/2; });
  } else if(kind === 2){                                              // 米俵・農具・干し大根
    var bale = function(x, y, z){ cyl(.27, .27, .78, HK.hay, x, y, z, 14).rotation.x = Math.PI/2; [-.22, .22].forEach(function(k){ put(new THREE.TorusGeometry(.275, .018, 5, 18), L(0x7a5c30), x, y, z + k, g, false); }); };
    bale(ix1 - .45, .41, .9); bale(ix1 - 1.02, .41, .9); bale(ix1 - .73, .9, .9); bale(ix1 - .45, .41, 1.75);
    [0, 1, 2].forEach(function(i){ var x = ix1 - .14, z = -1.3 + i*.45; cyl(.025, .025, 1.6, HK.woodL, x, .95, z, 6).rotation.z = -.1;
      if(i === 0) box(.06, .32, .24, HK.iron, x - .06, .28, z, g, false); else if(i === 1) box(.05, .06, .42, HK.wood, x + .06, 1.7, z, g, false); else cyl(.02, .2, .45, HK.hay, x + .08, 1.78, z, 9); });
    for(var i=0;i<6;i++){ var dx = 2.3 + i*.28; cyl(.006, .006, .3, HK.hay, dx, beam - .15, 2.4, 4); cyl(.065, .012, .42, L(0xece6d4), dx, beam - .5, 2.4, 8); cyl(.02, .09, .16, L(0x6e8540), dx, beam - .26, 2.4, 6); }
  } else if(kind === 3){                                              // 干し魚・網・籠・桶
    for(var i=0;i<6;i++){ var fx = .55 + i*.3; cyl(.004, .004, .34, HK.iron, fx, beam - .17, -.9 + .45, 4);
      var f = put(new THREE.SphereGeometry(.1, 10, 8), L(0xa98a5c), fx, beam - .48, -.45, g, false); f.scale.set(.55, 1.5, .28); var tl = put(new THREE.ConeGeometry(.07, .12, 4), L(0x8a6c42), fx, beam - .31, -.45, g, false); tl.scale.z = .3; tl.rotation.z = Math.PI; }
    for(var k=0;k<=8;k++){ var z = -1.2 + k*.24; [-1, 1].forEach(function(s){ box(.012, 1.5, .012, L(0x6d6450), ix1 - .06, 1.45, z, g, false).rotation.x = s*.62; }); }
    for(var m=0;m<4;m++) put(new THREE.SphereGeometry(.055, 8, 6), HK.woodL, ix1 - .08, 2.0, -1.0 + m*.55, g, false);
    [[ix1 - .55, 1.3], [ix1 - .6, 2.0]].forEach(function(p){ cyl(.33, .24, .45, HK.hay, p[0], .37, p[1]); put(new THREE.TorusGeometry(.33, .03, 6, 18), L(0x8a6a38), p[0], .6, p[1], g, false).rotation.x = Math.PI/2; });
    cyl(.3, .26, .4, HK.woodL, ix1 - 1.3, .34, 2.4); cyl(.27, .27, .02, L(0x2f4f6a), ix1 - 1.3, .52, 2.4);
  } else {                                                            // 行灯・ちゃぶ台・むしろ・壷
    var tx = ix1 - 1.35, tz = 1.6; mat2(tx, tz, 2.0, 1.8);
    cyl(.55, .55, .07, HK.woodL, tx, .5, tz, 24); [-.3, .3].forEach(function(dx){ [-.3, .3].forEach(function(dz){ box(.07, .34, .07, HK.wood, tx + dx, .31, tz + dz, g, false); }); });
    [[-.22, -.1], [.2, .16], [.1, -.24]].forEach(function(p){ cyl(.11, .06, .09, L(0xdfe3e8), tx + p[0], .58, tz + p[1]); cyl(.085, .085, .02, L(0xf3efe2), tx + p[0], .62, tz + p[1]); });
    var ax = ix1 - .5, az = -.9; box(.4, .06, .4, HK.wood, ax, .17, az, g, false); box(.32, .55, .32, new THREE.MeshBasicMaterial({color:0xffd9a0}), ax, .55, az, g, false);
    [-.17, .17].forEach(function(dx){ [-.17, .17].forEach(function(dz){ box(.035, .78, .035, HK.wood, ax + dx, .53, az + dz, g, false); }); }); box(.4, .035, .4, HK.wood, ax, .93, az, g, false);
    [[ix1 - .45, 2.45, .3], [ix1 - 1.0, 2.6, .2]].forEach(function(p){ var pot = put(new THREE.SphereGeometry(p[2], 14, 10), L(0x6a4430), p[0], .14 + p[2], p[1], g, false); cyl(p[2]*.45, p[2]*.55, p[2]*.35, L(0x55362a), p[0], .14 + p[2]*2, p[1]); });
  }
}

// ===== 鶏小屋・鶏・卵 =====
var chickens, coops, eggShots, _ckMorn, _ckPrevTod, _ckMats;
chickens = []; coops = []; eggShots = []; _ckMorn = 0; _ckPrevTod = null; _ckMats = {};
function _ck(c){ return _ckMats[c] || (_ckMats[c] = new THREE.MeshLambertMaterial({color:c})); }
function buildEgg(){
  var geo = new THREE.SphereGeometry(.07, 14, 12), P = geo.attributes.position;
  for(var i=0;i<P.count;i++){ var y = P.getY(i), k = y > 0 ? 1 - y*2.6 : 1; P.setX(i, P.getX(i)*k); P.setZ(i, P.getZ(i)*k); P.setY(i, y*1.32); }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshPhongMaterial({color:0xf3e6cc, shininess:30, specular:0x222222}));
}
var _ckK;
function _ckKit(){
  if(_ckK) return _ckK;
  var cv = function(w, h, fn){ var c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); var t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
  var R = Math.random;
  var vane = cv(64, 128, function(c){               // 羽1枚: 羽軸と、斜めに並ぶ羽枝。先が丸く、ふちが少し割れる
    c.beginPath(); c.moveTo(32, 126); c.bezierCurveTo(2, 104, 3, 30, 32, 2); c.bezierCurveTo(61, 30, 62, 104, 32, 126); c.closePath(); c.save(); c.clip();
    var g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#fff'); g.addColorStop(.75, '#d8d8d8'); g.addColorStop(1, '#bbb'); c.fillStyle = g; c.fillRect(0, 0, 64, 128);
    c.lineWidth = 1; for(var y=8;y<150;y+=4){ c.strokeStyle = 'rgba(70,70,70,' + (.2 + R()*.3) + ')'; c.beginPath(); c.moveTo(32, y - 20); c.quadraticCurveTo(18, y - 8, 0, y + 2); c.moveTo(32, y - 20); c.quadraticCurveTo(46, y - 8, 64, y + 2); c.stroke(); }
    c.strokeStyle = 'rgba(60,60,60,.75)'; c.lineWidth = 3; c.beginPath(); c.moveTo(32, 126); c.quadraticCurveTo(31, 60, 32, 6); c.stroke(); c.restore();
  });
  var scale = cv(128, 128, function(c){             // 胴の下地: うろこ状に重なる小羽
    c.fillStyle = '#e6e6e6'; c.fillRect(0, 0, 128, 128);
    for(var r=0;r<11;r++) for(var k=-1;k<9;k++){ var x = k*16 + (r % 2)*8, y = r*12; c.strokeStyle = 'rgba(60,60,60,.4)'; c.lineWidth = 1.5; c.beginPath(); c.arc(x + 8, y, 9, .15, Math.PI - .15); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(x + 8, y - 4); c.lineTo(x + 8, y + 8); c.stroke(); }
  });
  scale.wrapS = scale.wrapT = THREE.RepeatWrapping;
  return _ckK = {
    feather:new THREE.MeshPhongMaterial({vertexColors:true, map:vane, alphaTest:.45, side:THREE.DoubleSide, shininess:22, specular:0x28261f}),
    base:new THREE.MeshPhongMaterial({vertexColors:true, map:scale, bumpMap:scale, bumpScale:.006, shininess:8, specular:0x111111}),
    geo:{}
  };
}
function _featherSet(){
  var pos = [], col = [], uv = [], idx = [];
  return {
    // pts: 根元から先への曲線、n: 表の向き、w: 幅、c0→c1: 根元と先の色
    add:function(pts, n, w, c0, c1){
      var cur = new THREE.CatmullRomCurve3(pts), S = pts.length > 3 ? 9 : 4, base = pos.length/3, side = new THREE.Vector3(), j = .9 + Math.random()*.2;
      for(var i=0;i<=S;i++){ var t = i/S, p = cur.getPoint(t); side.crossVectors(cur.getTangent(t), n).normalize().multiplyScalar(w/2);
        for(var k=-1;k<=1;k++){ pos.push(p.x + side.x*k + n.x*(k ? 0 : w*.07), p.y + side.y*k + n.y*(k ? 0 : w*.07), p.z + side.z*k + n.z*(k ? 0 : w*.07)); for(var q=0;q<3;q++) col.push((c0[q] + (c1[q] - c0[q])*t)*j); uv.push((k + 1)/2, t); } }
      for(var i2=0;i2<S;i2++) for(var k2=0;k2<2;k2++){ var a = base + i2*3 + k2; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); }
    },
    geo:function(){ var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
  };
}
function _chickenGeo(kind){                    // kind: 'brown' | 'white' | 'cock'。形は一度だけ作って共有する
  var K = _ckKit(); if(K.geo[kind]) return K.geo[kind];
  var V = function(x, y, z){ return new THREE.Vector3(x, y, z); }, R = Math.random, cock = kind === 'cock';
  var pal = {
    brown:{body:[.55,.29,.11], tip:[.74,.45,.19], neck:[.62,.34,.11], neckTip:[.86,.6,.24], wing:[.45,.22,.09], wingTip:[.66,.38,.16], tail:[.2,.11,.06], tailTip:[.09,.06,.05], breast:[.62,.36,.15]},
    white:{body:[.86,.83,.76], tip:[1,.98,.93], neck:[.9,.87,.8], neckTip:[1,.98,.93], wing:[.84,.81,.74], wingTip:[.98,.96,.9], tail:[.85,.82,.76], tailTip:[1,.98,.94], breast:[.9,.87,.8]},
    cock:{body:[.34,.07,.025], tip:[.66,.17,.035], neck:[.78,.32,.03], neckTip:[1,.66,.14], wing:[.3,.05,.025], wingTip:[.62,.13,.04], tail:[.02,.07,.055], tailTip:[.04,.22,.17], breast:[.035,.045,.05]}
  }[kind];
  var ST = [[0,.37,-.2,.02,.028],[0,.35,-.15,.078,.085],[0,.31,-.065,.122,.132],[0,.297,.04,.128,.15],[0,.312,.125,.105,.128],[0,.34,.19,.035,.05]];
  var at = function(z, a){ var i = 0; while(i < ST.length - 2 && z > ST[i + 1][2]) i++; var p = ST[i], q = ST[i + 1], u = Math.max(0, Math.min(1, (z - p[2])/(q[2] - p[2]))), L = function(k){ return p[k] + (q[k] - p[k])*u; };
    var rx = L(3), ry = L(4), n = V(Math.cos(a)/rx, Math.sin(a)/ry, 0).normalize(); return {p:V(Math.cos(a)*rx, L(1) + Math.sin(a)*ry, z), n:n}; };
  var under = function(y){ return cock ? (y < .31 ? pal.breast : pal.body) : (y < .27 ? pal.breast : pal.body); };
  var base = _hLoft(ST, function(p){ var c = under(p.y); return [c[0], c[1], c[2]]; }, 24, 22);
  var F = _featherSet();
  for(var r=0;r<12;r++){ var z = .165 - r*.028, m = 20; for(var k=0;k<m;k++){ var a = (k + (r % 2)*.5)/m*6.283, s = at(z, a); if(s.p.y < .2 && r > 8) continue;
    var len = .055 + (r > 7 ? .025 : 0) + R()*.012, d = V(0, -.18*(1 - Math.sin(a)), -1).normalize(), p0 = s.p.clone().addScaledVector(s.n, .002), p1 = p0.clone().addScaledVector(d, len*.55).addScaledVector(s.n, .012), p2 = p0.clone().addScaledVector(d, len).addScaledVector(s.n, .008);
    var c0 = under(s.p.y), c1 = cock ? (s.p.y < .31 ? [.05,.09,.1] : pal.tip) : pal.tip; F.add([p0, p1, p2], s.n, .042, c0, c1); } }
  [-1, 1].forEach(function(sg){                                               // 翼: 雨おおい・次列・初列の3段
    var n = V(sg, .12, 0).normalize();
    [[9,.075,.038,0],[8,.125,.034,1],[7,.165,.028,2]].forEach(function(row){ for(var i=0;i<row[0];i++){ var u = i/(row[0] - 1), lv = row[3];
      var p0 = V(sg*(.128 + (2 - lv)*.008), .368 - lv*.03 - u*.075 + (lv ? 0 : .006), .085 - u*.085 - lv*.012), len = row[1]*(.8 + u*.3);
      var p2 = V(sg*(.122 + (2 - lv)*.008), p0.y - .035 + u*.04, p0.z - len), p1 = p0.clone().lerp(p2, .5); p1.x += sg*.02;
      F.add([p0, p1, p2], n, row[2], lv === 2 && cock ? [.02,.05,.06] : pal.wing, lv === 2 && cock ? [.05,.14,.14] : pal.wingTip); } });
    for(var i=0;i<14;i++){ var u2 = i/13, p = V(sg*(.135 - u2*.01), .385 - u2*.04, .09 - u2*.1); F.add([p, V(p.x + sg*.012, p.y - .025, p.z - .03), V(p.x, p.y - .045, p.z - .055)], n, .032, pal.wing, pal.wingTip); }
  });
  var up = V(1, 0, 0);
  [-1, 1].forEach(function(sg){ for(var i=0;i<8;i++){ var u = i/7, L = (cock ? .2 : .17)*(1 - u*.35), lift = (cock ? 1.05 : .85) - u*.5;       // 尾羽（左右に合わせて山形）
    var p0 = V(sg*.012, .365 - u*.015, -.165), d = V(sg*(.12 + u*.22), Math.sin(lift), -Math.cos(lift)).normalize(), p2 = p0.clone().addScaledVector(d, L), p1 = p0.clone().addScaledVector(d, L*.55); p1.y += .02;
    F.add([p0, p1, p2], V(sg, 0, 0), .05, pal.tail, pal.tailTip); } });
  if(cock){
    for(var i=0;i<14;i++){ var sg = i % 2 ? 1 : -1, u = i/13, hi = .2 - u*.09, bk = .2 + u*.12;                                                      // 鎌のように垂れる長い尾羽
      var x = sg*(.012 + R()*.03); F.add([V(x*.4, .375, -.165), V(x, .39 + hi, -.21), V(x*1.6, .37 + hi*.9, -.19 - bk*.55), V(x*2.2, .27 + hi*.5, -.2 - bk*.9), V(x*2.5, .15 + u*.04 + R()*.04, -.19 - bk)], up, .036 - u*.012, pal.tail, pal.tailTip); }
    for(var j=0;j<46;j++){ var sg2 = j % 2 ? 1 : -1, u3 = R(), z3 = -.02 - u3*.14, s3 = at(z3, sg2 > 0 ? .9 - R()*.5 : Math.PI - .9 + R()*.5), q0 = s3.p.clone().addScaledVector(s3.n, .012);           // 腰みの羽
      F.add([q0, V(q0.x + sg2*.035, q0.y - .025, q0.z - .045), V(q0.x + sg2*(.045 + R()*.01), q0.y - .09 - R()*.04, q0.z - .075)], s3.n, .018, pal.neck, pal.neckTip); }
  }
  // 首（頭の位置 (0,.43,.17) を原点にする）
  var NS = [[0,-.115,-.065,.07,.075],[0,-.055,-.02,.05,.056],[0,.02,.012,.036,.04],[0,.085,.035,.033,.035]];
  var neckBase = _hLoft(NS, function(){ return [pal.neck[0], pal.neck[1], pal.neck[2]]; }, 16, 18), H = _featherSet();
  for(var row=0;row<7;row++){ var y = .09 - row*.027, i3 = 0; while(i3 < NS.length - 2 && y > NS[i3 + 1][1]) i3++;
    var pa = NS[i3], pb = NS[i3 + 1], uu = Math.max(0, Math.min(1, (y - pa[1])/(pb[1] - pa[1]))), cz = pa[2] + (pb[2] - pa[2])*uu, rr = pa[3] + (pb[3] - pa[3])*uu;
    for(var h=0;h<16;h++){ var a2 = (h + (row % 2)*.5)/16*6.283, n2 = V(Math.cos(a2), .25, Math.sin(a2)).normalize(), h0 = V(Math.cos(a2)*rr, y, cz + Math.sin(a2)*rr), L2 = (cock ? .075 + row*.012 : .045 + row*.006)*(.85 + R()*.3);
      var front = Math.sin(a2) > .5 ? .6 : 1; var h2 = V(h0.x*(1.25 + row*.05), y - L2*front, cz + Math.sin(a2)*(rr + .012) - L2*.35), h1 = h0.clone().lerp(h2, .45).addScaledVector(n2, .012);
      H.add([h0, h1, h2], n2, cock ? .019 : .026, pal.neck, pal.neckTip); } }
  return K.geo[kind] = {base:base, body:F.geo(), neck:neckBase, hackle:H.geo(), pal:pal};
}
function _combShape(big){
  var s = new THREE.Shape(), k = big ? 1 : .42;
  s.moveTo(.052, 0); var pts = [[.055,.028],[.038,.014],[.032,.052],[.016,.022],[.006,.062],[-.01,.026],[-.022,.056],[-.033,.022],[-.05,.04],[-.058,.008]];
  pts.forEach(function(p){ s.lineTo(p[0], p[1]*k); }); s.lineTo(-.05, -.012); s.lineTo(.04, -.012); s.lineTo(.052, 0);
  return new THREE.ExtrudeGeometry(s, {depth:.006, bevelEnabled:true, bevelThickness:.004, bevelSize:.003, bevelSegments:2});
}
function buildChicken(female){
  var kind = female ? (Math.random() < .7 ? 'brown' : 'white') : 'cock', G = _chickenGeo(kind), K = _ckKit(), g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  var mesh = function(par, geo, mat, cast){ var m = new THREE.Mesh(geo, mat); m.castShadow = cast !== false; par.add(m); return m; };
  var add = function(par, geo, c, x, y, z){ var m = mesh(par, geo, _ck(c)); m.position.set(x, y, z); return m; };
  mesh(body, G.base, K.base); mesh(body, G.body, K.feather, false);
  var head = new THREE.Group(); head.position.set(0, .43, .17); body.add(head);
  mesh(head, G.neck, K.base); mesh(head, G.hackle, K.feather, false);
  var skull = female ? (kind === 'white' ? 0xeee8da : 0xa9642a) : 0xd9781c;
  add(head, new THREE.SphereGeometry(.035, 16, 12), skull, 0, .105, .043).scale.set(.88, .95, 1.22);
  add(head, new THREE.SphereGeometry(.03, 12, 10), skull, 0, .092, .032).scale.set(.95, 1.25, 1);
  [-1, 1].forEach(function(s){
    add(head, new THREE.SphereGeometry(.021, 12, 10), 0xc62d22, s*.028, .1, .062).scale.set(.55, 1, 1.15);       // 顔の赤い皮ふ
    add(head, new THREE.SphereGeometry(.0095, 10, 8), 0xe38a18, s*.0385, .108, .067).scale.x = .6;              // 目（橙の虹彩と黒い瞳）
    add(head, new THREE.SphereGeometry(.0048, 8, 6), 0x0c0805, s*.0438, .108, .068).scale.x = .5;
    add(head, new THREE.SphereGeometry(.011, 8, 6), female ? 0xd9b9a0 : 0xe8ddcb, s*.033, .081, .045).scale.set(.4, 1.3, 1);   // 耳たぶ
    add(head, new THREE.SphereGeometry(female ? .012 : .019, 10, 8), 0xc4231a, s*.009, female ? .065 : .05, .083).scale.set(.45, 1.55, .8);   // 肉垂
  });
  add(head, new THREE.ConeGeometry(.017, .048, 10), 0xd7a53c, 0, .098, .103).rotation.x = Math.PI/2 + .12;        // くちばし（上・下）
  add(head, new THREE.ConeGeometry(.011, .03, 8), 0xb8852c, 0, .086, .095).rotation.x = Math.PI/2 + .3;
  var comb = add(head, _combShape(!female), 0xc9251c, female ? -.003 : -.004, .142, female ? .052 : .044); comb.rotation.y = -Math.PI/2; comb.position.x = .003;
  var legs = [-1, 1].map(function(s){ var l = new THREE.Group(); l.position.set(s*.062, .18, .005); g.add(l);
    add(l, new THREE.SphereGeometry(.04, 12, 10), kind === 'brown' ? 0x9a5a26 : kind === 'white' ? 0xe6e0d2 : 0x14181a, 0, .012, 0).scale.set(.8, 1.3, .95);   // ふとももの羽毛
    add(l, new THREE.CylinderGeometry(.0115, .0095, .15, 8), 0xd9a22c, 0, -.093, 0);
    for(var k=0;k<5;k++) add(l, new THREE.TorusGeometry(.0112 - k*.0003, .0018, 4, 10), 0xb98520, 0, -.05 - k*.022, 0).rotation.x = Math.PI/2;   // すねのうろこ
    [[-.55, .062], [0, .074], [.55, .062], [Math.PI, .032]].forEach(function(t){ var a = t[0], L = t[1];
      add(l, new THREE.CylinderGeometry(.0042, .007, L, 6).rotateX(Math.PI/2), 0xd9a22c, Math.sin(a)*L/2, -.171, Math.cos(a)*L/2).rotation.y = a;
      add(l, new THREE.ConeGeometry(.0038, .016, 5).rotateX(Math.PI/2), 0x5a4426, Math.sin(a)*(L + .006), -.172, Math.cos(a)*(L + .006)).rotation.y = a; });
    if(!female) add(l, new THREE.ConeGeometry(.005, .03, 6).rotateX(-Math.PI/2 - .35), 0x8a6a34, 0, -.12, -.02);   // けづめ
    return l; });
  return {g:g, body:body, head:head, legs:legs};
}
function makeChicken(coop, female){
  var a = Math.random()*6.283, d = .6 + Math.random()*2, x = coop.x + Math.cos(a)*d, z = coop.z + Math.sin(a)*d, o = buildChicken(female), sc = female ? 1.15 : 1.35;
  o.g.scale.setScalar(sc); scene.add(o.g);
  var c = {kind:'chicken', name:female ? 'めんどり' : 'おんどり', female:female, coop:coop, hp:4, maxHp:4, dead:false, deadT:0, x:x, z:z, y:heightAt(x, z), h:Math.random()*6.283, baseScale:sc, g:o.g, mesh:o.g, o:o, flash:0, kb:null, barT:0, fleeT:0, state:'walk', t:Math.random()*3, ph:Math.random()*6, step:0, mv:0};
  o.g.position.set(x, c.y, z); chickens.push(c); return c;
}
function _buildCoop(x, z, yaw){
  var g = new THREE.Group(), y = heightAt(x, z); g.position.set(x, y, z); g.rotation.y = yaw;
  var box = function(w, h, d, mat, px, py, pz, par){ var m = new THREE.Mesh(_uvBox(w, h, d, mat), mat); m.position.set(px, py, pz); m.castShadow = true; m.receiveShadow = true; (par || g).add(m); return m; };
  [[-.7, -1.9], [.7, -1.9], [-.7, -.9], [.7, -.9]].forEach(function(p){ box(.1, 1.1, .1, HK.wood, p[0], 0, p[1]); });   // 高床の脚
  box(1.7, 1.0, 1.3, HK.woodL, 0, 1.05, -1.4);
  box(.46, .5, .04, _ck(0x1c120a), -.35, .86, -.74);                                               // 出入り口
  box(.4, .2, .04, _ck(0x1c120a), .4, 1.3, -.74);
  [-1, 1].forEach(function(s){ box(1.08, .09, 1.7, HK.hay, s*.46, 1.75, -1.4).rotation.z = -s*.5; });
  box(.14, .14, 1.75, HK.wood, 0, 2.03, -1.4);
  box(.5, .05, 1.0, HK.woodL, -.35, .34, -.3).rotation.x = .62;                                    // 渡り板
  for(var i=0;i<4;i++) box(.5, .03, .04, HK.wood, -.35, .16 + i*.13, -.02 - i*.18);
  box(.8, .12, .55, HK.wood, 1.35, .06, -.6); box(.7, .08, .46, HK.hay, 1.35, .15, -.6);                // 産卵箱
  var R = 3.2;                                                                                     // 低い柵（正面は開けておく）
  for(var k=0;k<20;k++){ var a = k/20*6.283; if(k >= 4 && k <= 6) continue; var px = Math.cos(a)*R, pz = Math.sin(a)*R; box(.09, .65, .09, HK.wood, px, .25, pz);
    var b = a + 6.283/20; if(k !== 3){ var qx = Math.cos(b)*R, qz = Math.sin(b)*R; [.24, .47].forEach(function(h){ box(Math.hypot(qx - px, qz - pz), .05, .04, HK.woodL, (px + qx)/2, h, (pz + qz)/2).rotation.y = -Math.atan2(qz - pz, qx - px); }); } }
  scene.add(g); return g;
}
function _placeCoops(v){
  if(v._coops) return; v._coops = true;
  var s = String(v.id), n = 7; for(var i=0;i<s.length;i++) n = (Math.imul(n, 31) + s.charCodeAt(i)) >>> 0;
  var R = _sfRand(n ^ 0x2c1b3c6d), want = 1 + (R() < .5 ? 0 : 1), others = _fields.filter(function(f){ return f.v === v; }).map(function(f){ return {x:f.x, z:f.z, W:7.2}; }), made = 0;
  for(var tr=0; tr<1200 && made<want; tr++){
    var a = R()*6.283, d = R()*(v.r - 8), x = v.x + Math.cos(a)*d, z = v.z + Math.sin(a)*d, yaw = R()*6.283;
    if(!_sfFieldOk(v, x, z, yaw, 6.4, 6.4, others)) continue;
    others.push({x:x, z:z, W:6.4}); made++;
    var coop = {x:x, z:z, yaw:yaw, v:v, eggs:[], morn:_ckMorn, g:_buildCoop(x, z, yaw)}; coops.push(coop); _wells.push({x:x, z:z});
    var num = 2 + Math.floor(R()*5); for(var k=0;k<num;k++) makeChicken(coop, R() < .8);
  }
}
function _layEggs(coop){
  chickens.forEach(function(c){
    if(c.coop !== coop || c.dead || !c.female || coop.eggs.length >= 12 || Math.random() >= .5) return;
    var co = Math.cos(coop.yaw), si = Math.sin(coop.yaw), lx = 1.35 + (Math.random() - .5)*.5, lz = -.6 + (Math.random() - .5)*.3;
    var x = coop.x + lx*co + lz*si, z = coop.z - lx*si + lz*co, m = buildEgg(); m.scale.setScalar(1.4); m.position.set(x, heightAt(coop.x, coop.z) + .3, z); m.rotation.set((Math.random() - .5)*.6, 0, (Math.random() - .5)*1.4); scene.add(m);
    coop.eggs.push({m:m, x:x, z:z});
  });
}
function updateChickens(dt, t, active){
  if(_ckPrevTod !== null && (_ckPrevTod < .26 ? tod >= .26 && tod < .75 : tod < _ckPrevTod && tod >= .26)) _ckMorn++;       // 朝になった
  _ckPrevTod = tod;
  coops.forEach(function(coop){
    if(coop.morn < _ckMorn){ coop.morn = _ckMorn; _layEggs(coop); }
    var near = Math.hypot(coop.x - player.pos.x, coop.z - player.pos.z) < 90; coop.g.visible = near;
    for(var i=coop.eggs.length-1;i>=0;i--){ var e = coop.eggs[i]; e.m.visible = near;
      if(active && !pstat.dead && Math.hypot(player.pos.x - e.x, player.pos.z - e.z) < 1.6 && Math.abs(player.pos.y - EYE - e.m.position.y) < 2){
        inv.egg = (inv.egg || 0) + 1; renderGear(); if(bagOpen) renderBag(); popText(e.m.position.clone().add(new THREE.Vector3(0, .4, 0)), '卵 +1', '#fff3d0'); Snd.sfx('pick'); scene.remove(e.m); coop.eggs.splice(i, 1); } }
  });
  for(var i=chickens.length-1;i>=0;i--){ var c = chickens[i]; if(c.gone){ chickens.splice(i, 1); continue; } if(active || c.dead) _updateChicken(c, dt, t); }
  _updateEggShots(dt);
}
function _updateChicken(c, dt, t){
  var o = c.o;
  if(c.dead){ c.deadT += dt; var u = Math.min(1, c.deadT/.4); c.g.rotation.z = u*1.5; c.g.position.set(c.x, c.y + u*.12, c.z); if(c.deadT > 3){ scene.remove(c.g); c.gone = true; } return; }
  var pd = Math.hypot(c.x - player.pos.x, c.z - player.pos.z); c.g.visible = pd < 60; if(!c.g.visible) return;
  c.t -= dt; c.fleeT = Math.max(0, c.fleeT - dt); c.flash = Math.max(0, c.flash - dt);
  var spd = 0, dxc = c.coop.x - c.x, dzc = c.coop.z - c.z, dc = Math.hypot(dxc, dzc);
  if(c.fleeT > 0){ spd = 2.6; if(c.t <= 0){ c.t = .35; c.h = Math.atan2(c.x - player.pos.x, c.z - player.pos.z) + (Math.random() - .5)*1.6; } }
  else { if(c.t <= 0){ var r = Math.random(); c.state = r < .45 ? 'walk' : r < .85 ? 'peck' : 'idle'; c.t = 1 + Math.random()*3; c.h = Math.random()*6.283; } if(c.state === 'walk') spd = .55; }
  if(dc > 2.7){ c.h = Math.atan2(dxc, dzc); spd = Math.max(spd, .7); }
  if(spd > 0){ var nx = c.x + Math.sin(c.h)*spd*dt, nz = c.z + Math.cos(c.h)*spd*dt; if(Math.hypot(nx - c.coop.x, nz - c.coop.z) < 3 || dc > 3){ c.x = nx; c.z = nz; } else c.t = 0; }
  if(c.kb){ c.kb.t -= dt; c.x += c.kb.x*dt*.3; c.z += c.kb.z*dt*.3; if(c.kb.t <= 0) c.kb = null; }
  c.y = heightAt(c.x, c.z);
  c.mv += ((spd > 0 ? 1 : 0) - c.mv)*Math.min(1, dt*10); c.step += dt*(5 + spd*7);
  var dh = c.h - c.g.rotation.y; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); c.g.rotation.y += dh*Math.min(1, dt*8);
  o.legs.forEach(function(l, i){ l.rotation.x = Math.sin(c.step + i*Math.PI)*.6*c.mv; });
  var peck = c.state === 'peck' && spd === 0 ? Math.max(0, Math.sin(t*7 + c.ph)) : 0;
  o.body.rotation.x = peck*.55; o.head.rotation.x = peck*.9; o.head.position.z = .17 + Math.sin(c.step*2)*.025*c.mv;
  c.g.position.set(c.x, c.y, c.z); c.g.scale.setScalar(c.baseScale*(c.flash > 0 ? 1.08 : 1));
}
function eggThrow(){                          // 卵を持って左クリックで投げる
  if(heldItem() !== 'egg') return false;
  if(!playing || bagOpen || pstat.dead || pstat.atkCd > 0) return true;
  pstat.atkCd = .4; inv.egg--; renderGear();
  var cp = Math.cos(player.pitch), fw = new THREE.Vector3(-Math.sin(player.yaw)*cp, Math.sin(player.pitch), -Math.cos(player.yaw)*cp);
  var m = buildEgg(); m.position.copy(player.pos).addScaledVector(fw, .6); m.position.y -= .15; scene.add(m);
  eggShots.push({m:m, v:fw.multiplyScalar(19).add(new THREE.Vector3(0, 2.2, 0)), t:0}); Snd.sfx('swing');
  return true;
}
function _updateEggShots(dt){
  for(var i=eggShots.length-1;i>=0;i--){
    var e = eggShots[i], p0 = e.m.position.clone(); e.v.y -= 12*dt; var p1 = p0.clone().addScaledVector(e.v, dt); e.t += dt; e.m.rotation.x += dt*11;
    var seg = p1.clone().sub(p0), L2 = seg.lengthSq() || 1e-6, hit = null, hd = 1e9;
    targetsList().forEach(function(c){ if(c.kind === 'web' || c.kind === 'rock') return; var q = centerOf(c), r = radiusOf(c) + .12, u = Math.max(0, Math.min(1, q.clone().sub(p0).dot(seg)/L2)); if(p0.clone().addScaledVector(seg, u).distanceTo(q) < r && u < hd){ hd = u; hit = c; } });
    var ground = p1.y < heightAt(p1.x, p1.z) + .03;
    if(hit || ground || e.t > 4){
      var at = hit ? p0.clone().addScaledVector(seg, hd) : p1; burst(at, 0xf6ecd4, 8, 2); burst(at, 0xffc423, 12, 2.2);
      if(hit) damageCreature(hit, 2, true);
      scene.remove(e.m); eggShots.splice(i, 1);
    } else e.m.position.copy(p1);
  }
}

// ===== 茅葺きの家のかまど（屋外・家の左わき） =====
function outdoorKamado(g, hx, put, box){
  var x = -hx - 1.15, z = 1.0, clay = _sfLam(0x9a7b5c), soot = _sfLam(0x1a1410);
  box(1.0, 1.5, 1.6, HK.stone, x, -.55, z);                                                        // 土台（斜面でも浮かない）
  box(.9, .62, 1.45, clay, x, .5, z); box(.96, .09, 1.51, HK.stone, x, .85, z);
  [-.34, .34].forEach(function(dz){
    box(.04, .3, .36, soot, x - .46, .38, z + dz);
    var fire = put(new THREE.ConeGeometry(.09, .2, 7), new THREE.MeshBasicMaterial({color:0xff7a22}), x - .47, .34, z + dz, g, false); fire.scale.x = .25;
    put(new THREE.CylinderGeometry(.27, .2, .24, 14), HK.iron, x, 1.0, z + dz, g, false);
    put(new THREE.CylinderGeometry(.29, .29, .07, 14), HK.woodL, x, 1.16, z + dz, g, false); box(.34, .05, .07, HK.wood, x, 1.22, z + dz, g, false);
  });
  for(var r=0;r<3;r++) for(var k=0;k<4-r;k++) put(new THREE.CylinderGeometry(.075, .08, .62, 8).rotateZ(Math.PI/2), HK.woodL, x - .05, .09 + r*.13, z + 1.0 + k*.16 + r*.08, g, false);   // 薪
  [[-.55, -1.0], [.5, -1.0], [-.55, 1.7], [.5, 1.7]].forEach(function(p){ box(.09, 2.5, .09, HK.wood, x + p[0], .75, z + p[1]); });
  box(1.45, .1, 3.0, HK.hay, x - .02, 2.02, z + .35).rotation.z = .16;                              // 雨よけの屋根
}

// ===== 七輪（約25%の家の前）: 魚肉を1つずつ、約7秒で焼く =====
var grills, GRILL_SEC, _grillSmoke;
grills = new Map(); GRILL_SEC = 7; _grillSmoke = 0;
function hasShichirin(h){ var n = 3, s = String(h.id) + 'sk'; for(var i=0;i<s.length;i++) n = (Math.imul(n, 31) + s.charCodeAt(i)) >>> 0; return (Math.imul(n, 0x9E3779B1) >>> 0)/4294967296 < .25; }
function skPos(h){
  var D = HOUSE_DIM[h.type], lx = -D.hx*.55, lz = D.hz + 2.3, c = Math.cos(h.yaw), s = Math.sin(h.yaw), x = h.x + (lx*c + lz*s)*h.s, z = h.z + (-lx*s + lz*c)*h.s;
  return {lx:lx, lz:lz, x:x, z:z, y:heightAt(x, z)};
}
function buildShichirin(g, h, put, box){
  var p = skPos(h), y = (p.y - h.y)/h.s, clay = _sfLam(0xb98f6a), dark = _sfLam(0x26201c);
  put(new THREE.CylinderGeometry(.24, .2, .34, 18), clay, p.lx, y + .2, p.lz, g);
  put(new THREE.TorusGeometry(.232, .022, 8, 24).rotateX(Math.PI/2), dark, p.lx, y + .37, p.lz, g, false);
  put(new THREE.CircleGeometry(.2, 18).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({color:0xff6a1c}), p.lx, y + .372, p.lz, g, false);
  box(.12, .1, .04, dark, p.lx, y + .13, p.lz + .22, g, false);                        // 風口
  for(var i=-3;i<=3;i++){ box(.012, .012, .44, HK.iron, p.lx + i*.062, y + .405, p.lz, g, false); }
  for(var j=-1;j<=1;j++){ box(.46, .012, .012, HK.iron, p.lx, y + .398, p.lz + j*.16, g, false); }
  box(.34, .06, .14, HK.woodL, p.lx + .55, y + .06, p.lz + .1, g, false);                // うちわ置きの板
  put(new THREE.CircleGeometry(.13, 16).rotateX(-Math.PI/2), _sfLam(0xd8cba0), p.lx + .55, y + .1, p.lz + .1, g, false);
}
function _cooked(o){ o.traverse(function(m){ if(m.material){ m.material = m.material.clone(); if(m.material.color) m.material.color.setHex(0xa8622a); if(m.material.emissive) m.material.emissive.setHex(0x1a0a02); } }); return o; }
function buildGrilledFish(){ return _cooked(buildFish()); }
function _nearGrill(){
  if(!playing || bagOpen || pstat.dead) return null;
  var vs = villagesNear(player.pos.x, player.pos.z);
  for(var i=0;i<vs.length;i++) for(var j=0;j<vs[i].houses.length;j++){
    var h = vs[i].houses[j]; if(Math.abs(player.pos.x - h.x) > 16 || Math.abs(player.pos.z - h.z) > 16 || !hasShichirin(h)) continue;
    var p = skPos(h); if(Math.hypot(player.pos.x - p.x, player.pos.z - p.z) < 1.9 && Math.abs(player.pos.y - EYE - p.y) < 1.5) return {h:h, p:p};
  }
  return null;
}
function grillHint(){
  var n = _nearGrill(); if(!n) return '';
  var q = grills.get(n.h.id); if(q) return q.t >= GRILL_SEC ? 'F キーで焼き魚を取る' : '焼いている… あと' + Math.ceil(GRILL_SEC - q.t) + '秒';
  return inv.fish > 0 ? 'F キーで魚を焼く' : '';
}
function _takeGrill(id, q){
  inv.yaki = (inv.yaki || 0) + 1; renderGear(); if(bagOpen) renderBag(); Snd.sfx('pick'); popText(q.m.position.clone().add(new THREE.Vector3(0, .4, 0)), '焼き魚 +1', '#ffd09a');
  scene.remove(q.m); grills.delete(id);
}
function tryGrill(){
  var n = _nearGrill(); if(!n) return false;
  var q = grills.get(n.h.id);
  if(q){ if(q.t >= GRILL_SEC) _takeGrill(n.h.id, q); return true; }
  if(!(inv.fish > 0)) return false;
  inv.fish--; renderGear(); if(bagOpen) renderBag();
  var m = buildFish(); m.scale.setScalar(.95); m.position.set(n.p.x, n.p.y + .44, n.p.z); m.rotation.y = n.h.yaw; scene.add(m);
  grills.set(n.h.id, {t:0, m:m, x:n.p.x, z:n.p.z}); Snd.sfx('rustle'); return true;
}
function updateGrills(dt){
  _grillSmoke -= dt; var puff = _grillSmoke <= 0; if(puff) _grillSmoke = .5;
  grills.forEach(function(q, id){
    var near = Math.hypot(player.pos.x - q.x, player.pos.z - q.z);
    if(q.t < GRILL_SEC){ q.t += dt; if(puff && near < 40) burst(q.m.position.clone().add(new THREE.Vector3(0, .15, 0)), 0xbab6b0, 3, .7);
      if(q.t >= GRILL_SEC){ _cooked(q.m); Snd.sfx('pick'); } }
    else if(near < 3 && !pstat.dead) _takeGrill(id, q);
  });
}

// ===== 村人と侍は道に沿って歩く =====
function _roadGraph(v){
  if(v._road) return v._road;
  var nodes = [], map = new Map(), segs = [];
  var id = function(x, z){ var k = Math.round(x*2) + ',' + Math.round(z*2), i = map.get(k); if(i === undefined){ i = nodes.length; nodes.push({x:x, z:z, e:[]}); map.set(k, i); } return i; };
  v.paths.forEach(function(s){ var a = id(s.ax, s.az), b = id(s.bx, s.bz); if(a === b) return; var d = Math.hypot(s.bx - s.ax, s.bz - s.az); nodes[a].e.push([b, d]); nodes[b].e.push([a, d]); segs.push({a:a, b:b, s:s}); });
  return v._road = {nodes:nodes, segs:segs};
}
function _onRoad(G, x, z){
  var best = null, bd = 1e9;
  for(var i=0;i<G.segs.length;i++){ var s = G.segs[i].s, ex = s.bx - s.ax, ez = s.bz - s.az, t = Math.max(0, Math.min(1, ((x - s.ax)*ex + (z - s.az)*ez)/(ex*ex + ez*ez || 1))), px = s.ax + ex*t, pz = s.az + ez*t, d = Math.hypot(x - px, z - pz);
    if(d < bd){ bd = d; best = {x:px, z:pz, i:i}; } }
  return best;
}
function roadRoute(v, fx, fz, tx, tz){         // 道を通る経由点（最後が目的地）
  var end = [{x:tx, z:tz}]; if(!v || !v.paths || Math.hypot(tx - fx, tz - fz) < 3) return end;
  var G = _roadGraph(v), A = _onRoad(G, fx, fz), B = _onRoad(G, tx, tz); if(!A || !B) return end;
  if(A.i === B.i) return [{x:A.x, z:A.z}, {x:B.x, z:B.z}].concat(end);
  var N = G.nodes, sa = G.segs[A.i], sb = G.segs[B.i], dist = N.map(function(){ return Infinity; }), from = N.map(function(){ return -1; }), done = N.map(function(){ return false; });
  [sa.a, sa.b].forEach(function(k){ dist[k] = Math.hypot(N[k].x - A.x, N[k].z - A.z); });
  for(;;){ var c = -1; for(var i=0;i<N.length;i++) if(!done[i] && dist[i] < Infinity && (c < 0 || dist[i] < dist[c])) c = i; if(c < 0) break; done[c] = true;
    N[c].e.forEach(function(e){ var nd = dist[c] + e[1]; if(nd < dist[e[0]]){ dist[e[0]] = nd; from[e[0]] = c; } }); }
  var da = dist[sb.a] + Math.hypot(N[sb.a].x - B.x, N[sb.a].z - B.z), db = dist[sb.b] + Math.hypot(N[sb.b].x - B.x, N[sb.b].z - B.z), g = da <= db ? sb.a : sb.b;
  if(!(dist[g] < Infinity)) return end;
  var chain = []; for(var q=g; q >= 0; q = from[q]) chain.unshift({x:N[q].x, z:N[q].z});
  return [{x:A.x, z:A.z}].concat(chain, [{x:B.x, z:B.z}], end);
}
function vilGo(o, p){                          // 村人の行き先を、道を通る道順にする
  var r = roadRoute(o.v, o.x, o.z, p.x, p.z), w = r.shift();
  o.tx = w.x; o.tz = w.z; o.moving = true; o.nav = {r:r, x:w.x, z:w.z};
}
function vilNext(o){                           // 経由点に着いたら次へ（ほかの理由で行き先が変わっていたら、道順は捨てる）
  var n = o.nav; if(!n || !n.r.length || o.scared > 0 || o.tx !== n.x || o.tz !== n.z){ o.nav = null; return false; }
  var w = n.r.shift(); o.tx = n.x = w.x; o.tz = n.z = w.z; return true;
}

// ===== 水に沈まないための確認 =====
function wetAt(x, z){                          // 村の配置の計算中にも使えるよう、地形の元の高さと川・池で判定する
  if(heightBase(x, z) < WATER + .5 || riverLat(x, z) < RIVER_W + 3) return true;
  var ps = pondsNear(x, z); for(var i=0;i<ps.length;i++) if(pondD(ps[i], x, z) < ps[i].r + 1.5) return true;
  return false;
}
function dryAround(x, z, R){                  // まわりR mに水（海・川・池）がかからないか
  for(var k=0;k<3;k++){ var r = R*(1 - k*.33); for(var i=0;i<14;i++){ var a = i/14*6.283; if(wetAt(x + Math.cos(a)*r, z + Math.sin(a)*r)) return false; } }
  return !wetAt(x, z);
}
