// ===== 鳥の作り直し（patch76）: シジュウカラ・アカゲラ・ハシブトガラス =====
// 調べた特徴: シジュウカラ=黒い頭に白い大きな頬、のどから腹へ黒いネクタイ、黄緑の背、青灰色の翼に白い帯、尾の外側は白。
//   アカゲラ=黒い背に大きな白斑（逆ハの字）、翼に白い点の列、顔から腹は淡い色、黒い顎線、下腹は赤、オスは後頭部が赤い。
//   ハシブトガラス=全身つやのある黒、太く湾曲したくちばし、丸く出た額。
// ※ 起動の途中で呼ばれるので、関数宣言と var だけで書く
var _bdM;
function bdMats(){                                                         // 体の羽毛の重なりと、風切羽の筋
  if(_bdM) return _bdM;
  const tex = (draw)=>{ const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'); c.fillStyle = '#e8e8e8'; c.fillRect(0, 0, 256, 256); draw(c); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
  const body = tex(c=>{ for(let i=0;i<2400;i++){ const x = Math.random()*256, y = Math.random()*256, l = 7 + Math.random()*13, v = Math.random() < .5 ? 255 : 150 + Math.random()*60; c.strokeStyle = `rgba(${v|0},${v|0},${v|0},.75)`; c.lineWidth = .8 + Math.random(); for(const oy of [-256, 0, 256]){ c.beginPath(); c.moveTo(x, y + oy); c.quadraticCurveTo(x + (Math.random()-.5)*3, y + oy + l*.5, x + (Math.random()-.5)*5, y + oy + l); c.stroke(); } } });
  const flight = tex(c=>{ for(let i=0;i<16;i++){ const x = i*16; c.fillStyle = 'rgba(70,70,70,.55)'; c.fillRect(x, 0, 2, 256); c.fillStyle = '#ffffff'; c.fillRect(x + 7, 0, 1.6, 256); c.strokeStyle = 'rgba(130,130,130,.45)'; c.lineWidth = .8; for(let y=0;y<260;y+=5){ c.beginPath(); c.moveTo(x + 8, y); c.lineTo(x + 2, y + 6); c.moveTo(x + 8, y); c.lineTo(x + 15, y + 6); c.stroke(); } } });
  const mat = (map, shin, spec)=> new THREE.MeshPhongMaterial({vertexColors:true, map, bumpMap:map, bumpScale:.0016, shininess:shin, specular:spec, side:THREE.DoubleSide});
  return _bdM = {body:mat(body, 8, 0x14161a), flight:mat(flight, 16, 0x1a1e26), gloss:mat(body, 28, 0x283654), glossF:mat(flight, 34, 0x2c3a5c), horn:new THREE.MeshPhongMaterial({vertexColors:true, shininess:60, specular:0x555a60, side:THREE.DoubleSide})};
}
function bdMesh(par, pos, col, idx, uv, mat){ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); par.add(m); return m; }
function bdRGB(h){ return [(h >> 16 & 255)/255, (h >> 8 & 255)/255, (h & 255)/255]; }
function bdShade(h, k){ return (Math.min(255, (h >> 16 & 255)*k) << 16) | (Math.min(255, (h >> 8 & 255)*k) << 8) | Math.min(255, (h & 255)*k); }
function bdHash(a, b){ const q = Math.sin(a*127.1 + b*311.7)*43758.5453; return q - Math.floor(q); }
function bdLoft(par, st, paint, o){                                        // st: [z, 半幅, 半高, 中心の高さ]（後ろから前へ）。paint(u, x, y) は色
  o = o || {}; const M = bdMats(), N = o.N || 64, R = o.R || 56, pos = [], col = [], idx = [], uv = [], n = st.length - 1;
  const cr = (i, k, t)=>{ const p0 = st[Math.max(0,i-1)][k], p1 = st[i][k], p2 = st[i+1][k], p3 = st[Math.min(n,i+2)][k]; return .5*(2*p1 + (p2-p0)*t + (2*p0-5*p1+4*p2-p3)*t*t + (3*p1-p0-3*p2+p3)*t*t*t); };
  const surf = (u, a, k)=>{ const f = u*n, i = Math.min(n-1, Math.floor(f)), t = f - i; return [Math.cos(a)*Math.max(0, cr(i,1,t))*k, cr(i,3,t) + Math.sin(a)*Math.max(0, cr(i,2,t))*k, cr(i,0,t)]; };
  const tone = (u, a)=>{ const ju = (bdHash(u*97, a*31) - .5)*.035, ja = (bdHash(a*89, u*53) - .5)*.14; return bdRGB(paint(Math.min(1, Math.max(0, u + ju)), Math.cos(a + ja), Math.sin(a + ja))); };      // 色の境目を羽毛らしく乱す
  for(let q=0;q<=N;q++){ const u = q/N; for(let j=0;j<=R;j++){ const a = j/R*6.2832; pos.push(...surf(u, a, 1)); col.push(...tone(u, j === R ? 0 : a)); uv.push(j/R*(o.ra || 2), u*(o.ru || 1.6)); } }
  for(let q=0;q<N;q++) for(let j=0;j<R;j++){ const a = q*(R+1) + j, b = a + R + 1; idx.push(a, a+1, b, a+1, b+1, b); }
  bdMesh(par, pos, col, idx, uv, o.mat || M.body);
  if(!o.tuft) return;
  const fp = [], fc = [], fi = [], fu = [], [rows, around] = o.tuft;        // 表面にふさふさした小さな羽を重ねる
  for(let q=1;q<rows;q++) for(let j=0;j<around;j++){
    const u = Math.min(.97, Math.max(.04, (q + (Math.random() - .5)*.8)/rows)), a = (j + (q & 1)*.5 + (Math.random() - .5)*.5)/around*6.2832, du = (1.5 + Math.random())/rows, da = 2.6/around;
    const c = tone(u, a), k = .9 + Math.random()*.2, o0 = fp.length/3, p0 = surf(u, a - da, 1.004), p1 = surf(u, a + da, 1.004), m = surf(u, a, 1.05), tip = surf(Math.max(0, u - du), a + (Math.random() - .5)*.1, 1.06);
    fp.push(...p0, ...m, ...p1, ...tip);
    for(let v=0;v<4;v++){ const s = v === 3 ? k*1.08 : k; fc.push(c[0]*s, c[1]*s, c[2]*s); }
    fu.push(0,0, .06,.02, .12,0, .06,.14); fi.push(o0, o0+1, o0+3, o0+1, o0+2, o0+3);
  }
  bdMesh(par, fp, fc, fi, fu, o.mat || M.body);
}
function bdPlane(par, fn, paint, U, V, mat, ru){                           // fn(u,v) → [x,y,z]
  const pos = [], col = [], idx = [], uv = [];
  for(let i=0;i<=U;i++) for(let j=0;j<=V;j++){ pos.push(...fn(i/U, j/V)); col.push(...bdRGB(paint(i/U, j/V))); uv.push(i/U*(ru || 1), j/V); }
  for(let i=0;i<U;i++) for(let j=0;j<V;j++){ const a = i*(V+1) + j, b = a + V + 1; idx.push(a, b, a+1, a+1, b, b+1); }
  return bdMesh(par, pos, col, idx, uv, mat);
}
function bdFeather(par, a, b, w, color, mat, lift){                        // a(付け根)→b(先) の一枚羽。軸は少し明るい
  const d = [b[0]-a[0], b[1]-a[1], b[2]-a[2]], L = Math.hypot(...d) || 1; let s = [d[2], 0, -d[0]]; const sl = Math.hypot(...s) || 1; s = [s[0]/sl, 0, s[2]/sl];
  const pos = [], col = [], idx = [], uv = [], N = 10;
  for(let i=0;i<=N;i++){ const t = i/N, hw = w*.5*Math.sin(Math.PI*Math.min(.97, .12 + t*.86))*(t > .85 ? Math.sqrt(Math.max(.05, (1 - t)/.15)) : 1), up = Math.sin(t*Math.PI)*L*(lift || .03);
    for(const [k, h, sh] of [[-1, 0, .85], [0, w*.1, 1.18], [1, 0, .95]]){ pos.push(a[0] + d[0]*t + s[0]*hw*k, a[1] + d[1]*t + up + h*(1 - t), a[2] + d[2]*t + s[2]*hw*k); col.push(...bdRGB(bdShade(color, sh))); uv.push(.03 + (k + 1)*.03, t); } }
  for(let i=0;i<N;i++) for(let k=0;k<2;k++){ const p = i*3 + k, q = p + 3; idx.push(p, p+1, q, p+1, q+1, q); }
  return bdMesh(par, pos, col, idx, uv, mat);
}
function bdWing(par, sg, px, py, pz, span, chord, paint, mat, fingers){
  const p = new THREE.Group(); p.position.set(sg*px, py, pz); par.add(p);
  const M = bdMats(), lead = u=> chord*(.42 - .55*u*u), rise = u=> Math.sin(u*Math.PI)*chord*.06;
  bdPlane(p, (u, v)=>{ const w = chord*(.66 - .34*u); return [sg*u*span*.72, Math.sin(v*Math.PI)*chord*.09*(1 - u*.5) + rise(u), lead(u*.72) - v*w]; }, (u, v)=> paint(u*.72, v*.6), 24, 10, mat, 1.4);      // 雨覆
  const n = fingers ? 17 : 15;
  for(let i=0;i<n;i++){ const u = i/(n-1), prim = u > .55, k = u*.74;                  // 次列・初列風切を一枚ずつ
    const a = [sg*k*span, rise(k) - i*.00012, lead(k) - chord*.28];
    const out = prim ? (u - .55)/.45 : 0, tx = sg*span*(k + out*out*(1 - k)*1.0 + out*.04), tz = lead(k) - chord*(1 - .12*out) + out*out*chord*.75;
    bdFeather(p, a, [tx, rise(k)*.6, tz], span*(fingers && prim ? .062 : .095), paint(Math.min(1, k + out*.26), .82), mat, .035); }
  return p;
}
function bdFold(par, st, z0, len, paint, mat){                             // たたんだ翼: 胴の断面に沿って脇腹をおおい、長い風切が尾の上へ
  const g = new THREE.Group(); par.add(g);
  const at = z=>{ if(z <= st[0][0]) return [st[0][1], st[0][2], st[0][3]]; let i = 0; while(i < st.length-2 && z > st[i+1][0]) i++; const k = Math.min(1, (z - st[i][0])/(st[i+1][0] - st[i][0])); return [1,2,3].map(q=> st[i][q] + (st[i+1][q] - st[i][q])*k); };
  const wMin = at(st[1][0])[0]*.5;
  const point = (sg, u, v, k)=>{ const z = z0 - u*len, r = at(z), w = Math.max(r[0], wMin*(1 - u*.5)), h = Math.max(r[1], wMin*.5*(1 - u*.5)), top = 1.2, bot = -.25 + 1.2*u*u - (u < .15 ? (u - .15)*4 : 0), a = top + (bot - top)*v;
    return [sg*Math.cos(a)*w*k, r[2] + Math.sin(a)*h*k, z]; };
  for(const sg of [-1,1]){
    bdPlane(g, (u, v)=> point(sg, u*.82, v, 1.1), (u, v)=> paint(u*.82, v), 30, 14, mat, 1.5);
    for(const [n, v0, v1, k] of [[5, .12, .36, 1.19], [6, .46, .6, 1.16], [7, .68, .92, 1.14]])          // 重なる羽の列
      for(let i=0;i<n;i++){ const f = n > 1 ? i/(n-1) : 0, v = v0 + (v1 - v0)*f, u0 = (v0 < .3 ? .05 : v0 < .6 ? .22 : .42) + f*.08, u1 = Math.min(1.04, u0 + (v0 < .3 ? .26 : v0 < .6 ? .42 : .6));
        bdFeather(g, point(sg, u0, v, k), point(sg, u1, v*.82, k + .02 + f*.01), len*.085, paint(Math.min(1, (u0 + u1)/2), v), mat, .02); }
  }
  return g;
}
function bdTail(par, z, y, len, w0, w1, color, mat, notch){                // 一枚ずつの尾羽
  const g = new THREE.Group(); g.position.set(0, y, z); par.add(g);
  const n = 6;
  for(let i=-n+1;i<n;i++){ const s = i/(n-1), a = Math.abs(s), l = len*(1 - notch*(notch > 0 ? a*a : (1 - a)));
    bdFeather(g, [s*w0, -a*w0*.25 - i*.00008, .008], [s*w1, -a*w1*.18, -l], w1*.52, color(a), mat, .015); }
  return g;
}
function bdRod(par, a, b, r0, r1, color){                                  // 2点を結ぶ先細りの円柱
  const d = new THREE.Vector3(b[0]-a[0], b[1]-a[1], b[2]-a[2]), m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, d.length(), 7), bMat(color, 30));
  m.position.set((a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), d.normalize()); par.add(m); return m;
}
function bdFoot(legs, x, y, z, len, r, color, zygo){                       // 腿の羽毛・関節のある脚・指と爪
  const foot = y - len, knee = [x, y - len*.42, z - len*.2], ankle = [x, foot + r, z];
  bdRod(legs, [x, y + len*.15, z], knee, r*2.1, r*1.1, color); bdRod(legs, knee, ankle, r*1.1, r*.9, color);
  for(let i=1;i<6;i++){ const t = i/6; ellip(legs, r*1.15, r*.55, r*1.15, bdShade(color, .8), x, knee[1] + (ankle[1] - knee[1])*t, knee[2] + (ankle[2] - knee[2])*t, 40); }      // うろこ状の節
  const toes = zygo ? [[-.4, 1], [.4, 1.1], [Math.PI - .4, .9], [Math.PI + .4, .8]] : [[-.6, .9], [0, 1.15], [.6, .9], [Math.PI, .85]];      // キツツキは前2・後ろ2
  for(const [a, l] of toes){ const L = len*.45*l + r*3, dx = Math.sin(a), dz = Math.cos(a), m = [x + dx*L*.55, foot + r*1.1, z + dz*L*.55], e = [x + dx*L, foot + r*.35, z + dz*L];
    bdRod(legs, ankle, m, r*.85, r*.65, color); bdRod(legs, m, e, r*.65, r*.45, color); bdRod(legs, e, [e[0] + dx*r*2.2, foot - r*.5, e[2] + dz*r*2.2], r*.4, r*.04, 0x151515); }
}
function bdEyes(head, x, y, z, r, iris){ for(const sg of [-1,1]){ const rim = new THREE.Mesh(new THREE.TorusGeometry(r*.98, r*.16, 6, 16), bMat(0x26262a, 20)); rim.position.set(sg*(x + r*.3), y, z); rim.rotation.y = sg*Math.PI/2; head.add(rim);
  ellip(head, r*.7, r, r, iris, sg*x, y, z, 120); ellip(head, r*.5, r*.68, r*.68, 0x050505, sg*(x + r*.35), y, z + r*.08, 160); ellip(head, r*.16, r*.18, r*.18, 0xffffff, sg*(x + r*.78), y + r*.35, z + r*.3, 10); } }
function bdBill(head, st, paint){ bdLoft(head, st, paint, {N:18, R:14, mat:bdMats().horn}); }
function buildBird(kind){
  const g = new THREE.Group(), b = new THREE.Group(), head = new THREE.Group(), legs = new THREE.Group(), M = bdMats();
  g.add(b); b.add(head, legs); let wl, wr, tail, sc, legH, fold;
  if(kind === 'tit'){
    const st = [[-.064,.004,.004,.006],[-.042,.018,.017,.003],[-.012,.029,.029,0],[.018,.031,.031,0],[.042,.023,.025,.012],[.058,.013,.016,.022]];
    bdLoft(b, st, (u, c, s)=>{
      if(s < -.45 && Math.abs(c) < .24 + .2*Math.max(0, u - .55)) return 0x14151a;            // ネクタイ
      if(u > .78 && s < 0 && Math.abs(c) < .6) return 0x14151a;                               // のど
      if(s > .28) return u > .42 ? 0x839c48 : 0x65798a;
      return s > -.15 ? 0xcfd2be : 0xe9e6d2; }, {tuft:[20,30]});
    head.position.set(0,.031,.052);
    bdLoft(head, [[-.027,.003,.003,0],[-.017,.021,.021,0],[0,.027,.026,0],[.015,.022,.021,-.001],[.027,.006,.006,-.003]], (u, c, s)=>{
      if(s < .2 && s > -.62 && Math.abs(c) > .38 && u > .2 && u < .9) return 0xf1f0e8;          // 白い頬
      if(u < .26 && s > .25 && s < .8) return 0xe6e8da;                                        // 後頭部の白斑
      return 0x121318; }, {N:44, R:44, ra:1.4, ru:1, tuft:[13,24]});
    bdBill(head, [[.024,.0062,.0052,-.001],[.032,.0036,.0032,-.001],[.042,.0004,.0005,-.002]], ()=> 0x25252a); bdBill(head, [[.023,.0048,.0028,-.0055],[.031,.0025,.0018,-.0055],[.037,.0003,.0003,-.0045]], ()=> 0x3a3a40);
    bdEyes(head, .0228, .006, .012, .0042, 0x2a1a0a);
    tail = bdTail(b, -.05, .006, .068, .009, .019, a=> a > .75 ? 0xe8ebea : 0x3f5266, M.flight, -.06);
    const wp = (u, v)=> v < .34 ? (u < .3 ? 0x6f8b52 : 0x587493) : v < .47 && u < .78 ? 0xf0f0e8 : u > .55 || v > .7 ? 0x2b333e : 0x54708e;
    wl = bdWing(b,-1,.022,.014,.006,.072,.036,wp,M.flight); wr = bdWing(b,1,.022,.014,.006,.072,.036,wp,M.flight); fold = bdFold(b, st, .032, .11, wp, M.flight);
    for(const sg of [-1,1]) bdFoot(legs, sg*.01, -.025, .006, .021, .0017, 0x565660);
    sc = 1.9; legH = .045;
  } else if(kind === 'wood'){
    const st = [[-.105,.007,.007,-.004],[-.075,.022,.022,-.006],[-.03,.034,.034,-.002],[.02,.037,.037,.002],[.06,.029,.03,.012],[.09,.017,.019,.022]];
    bdLoft(b, st, (u, c, s)=>{
      if(s < -.2 && u < .3) return 0xbd1d2a;                                                    // 赤い下腹
      if(s > .15){ if(u > .42 && u < .76 && Math.abs(c) > .4 && Math.abs(c) < .85) return 0xeeece2; return 0x141419; }      // 黒い背と白斑
      if(u > .7 && u < .82 && Math.abs(c) > .7) return 0x141419;
      return 0xd9cfb8; }, {tuft:[24,30]});
    head.position.set(0,.027,.086);
    bdLoft(head, [[-.032,.004,.004,0],[-.022,.023,.022,0],[0,.029,.028,0],[.018,.022,.022,-.001],[.034,.008,.008,-.003]], (u, c, s)=>{
      if(s > .5) return u < .34 ? 0xc01e28 : 0x131317;                                          // 頭頂は黒、後頭部は赤
      if(s < -.02 && s > -.36 && Math.abs(c) > .5) return 0x131317;                             // 顎線
      if(u < .2) return 0x131317;
      return 0xe8e1d0; }, {N:44, R:44, ra:1.4, ru:1, tuft:[13,24]});
    bdBill(head, [[.028,.0085,.0075,-.001],[.05,.0058,.0048,-.001],[.072,.0034,.0026,-.001],[.088,.0012,.0007,-.001]], ()=> 0x3a3e44); bdBill(head, [[.028,.0068,.0038,-.0078],[.05,.0046,.0026,-.0066],[.072,.0028,.0017,-.0048],[.086,.001,.0007,-.0028]], ()=> 0x6a6e74);      // のみ形のくちばし
    bdEyes(head, .0242, .006, .013, .0046, 0x6a1a10);
    tail = bdTail(b, -.095, -.004, .092, .011, .022, a=> a > .7 ? 0xd9d3c4 : 0x131316, M.flight, -.22);
    const wp = (u, v)=> (v < .5 && u > .06 && u < .4 && v > .12) || (v > .42 && u > .3 && Math.sin(v*24) > .35 && Math.sin(u*22) > -.3) ? 0xeeece2 : 0x131318;
    wl = bdWing(b,-1,.028,.014,.004,.13,.058,wp,M.flight); wr = bdWing(b,1,.028,.014,.004,.13,.058,wp,M.flight); fold = bdFold(b, st, .05, .17, wp, M.flight);
    for(const sg of [-1,1]) bdFoot(legs, sg*.014, -.026, .018, .025, .0024, 0x62645c, true);
    sc = 1.6; legH = .05;
  } else {
    const gloss = (u, c, s)=> s > .5 ? 0x15182a : s > .1 ? 0x101119 : 0x0b0b0f;
    const st = [[-.2,.013,.012,-.01],[-.14,.043,.043,-.008],[-.05,.072,.074,-.004],[.05,.074,.078,.002],[.13,.056,.062,.018],[.2,.036,.042,.034]];
    bdLoft(b, st, (u, c, s)=> Math.sin(u*46 + c*7) > .86 && s > 0 ? 0x1b2036 : gloss(u, c, s), {mat:M.gloss, ra:3, ru:2.4, tuft:[26,34]});
    head.position.set(0,.04,.19);
    bdLoft(head, [[-.06,.012,.012,-.005],[-.038,.045,.045,0],[0,.053,.056,.007],[.032,.042,.048,.009],[.056,.022,.023,-.002]], gloss, {N:44, R:44, mat:M.gloss, tuft:[14,26]});
    bdBill(head, [[.04,.024,.027,.003],[.085,.018,.024,.003],[.128,.011,.016,-.007],[.156,.004,.007,-.024],[.166,.0006,.001,-.035]], (u, c, s)=> s > .7 ? 0x24262e : 0x101013);      // 太く湾曲した上のくちばし
    bdBill(head, [[.04,.019,.012,-.02],[.09,.012,.009,-.023],[.14,.0015,.0015,-.024]], ()=> 0x131316);
    for(let i=0;i<14;i++){ const x = (i/13 - .5)*.04; bdFeather(head, [x, .03 - Math.abs(x)*.3, .042], [x*1.3, .024 - Math.abs(x)*.4, .088 - Math.abs(x)*.6], .006, 0x0d0d12, M.gloss, .08); }      // くちばしの付け根の毛
    bdEyes(head, .046, .014, .022, .0082, 0x2a1608);
    tail = bdTail(b, -.17, -.008, .2, .028, .062, ()=> 0x0e101c, M.glossF, .22);
    const wp = (u, v)=> v < .3 ? 0x171b30 : u > .66 ? 0x0a0a11 : 0x11142a;
    wl = bdWing(b,-1,.052,.03,.02,.38,.17,wp,M.glossF,true); wr = bdWing(b,1,.052,.03,.02,.38,.17,wp,M.glossF,true); fold = bdFold(b, st, .11, .38, wp, M.glossF);
    for(const sg of [-1,1]) bdFoot(legs, sg*.032, -.055, .02, .115, .0062, 0x23232a);
    sc = 1.55; legH = .17;
  }
  g.scale.setScalar(sc); g.traverse(o=>{ if(o.isMesh) o.castShadow = false; });
  wl.visible = wr.visible = false;
  return {g, b, head, wl, wr, tail, legs, sc, legH, fold};
}
