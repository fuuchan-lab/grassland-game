// ===== 洞窟のたいまつ・岩・鍾乳石をリアルに（patch38 が index.html に差し込む）=====
// 材質の調べ（洞窟の岩）: 石灰岩・砂岩のようなくすんだ灰褐色。表面は細かい粒でざらつき、うすい層の筋とひび割れがあり、上面は風化して明るく、
//   へこみは暗い。しめった場所にはこけがつく。形は球ではなく、角ばってゆがんでおり、地面にふれる底は平ら。鍾乳石は炭酸カルシウムで、
//   淡いクリーム〜黄土色。根もとが太く、先へ細くなり、表面にうねりがある。
// たいまつ: 木の柄（木目・節）に、油や松脂をしみこませた布を巻いた頭。鉄の金具で壁にとめる。炎は外が赤橙、中が橙、芯が黄白の3層で、ゆらぐ。
function _hh(x, y, z){ const h = Math.sin(x*127.1 + y*311.7 + z*74.7)*43758.5453; return h - Math.floor(h); }
function _vn3(x, y, z){
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi, u = xf*xf*(3 - 2*xf), v = yf*yf*(3 - 2*yf), w = zf*zf*(3 - 2*zf), L = (a, b, t)=> a + (b - a)*t;
  return L(L(L(_hh(xi, yi, zi), _hh(xi+1, yi, zi), u), L(_hh(xi, yi+1, zi), _hh(xi+1, yi+1, zi), u), v), L(L(_hh(xi, yi, zi+1), _hh(xi+1, yi, zi+1), u), L(_hh(xi, yi+1, zi+1), _hh(xi+1, yi+1, zi+1), u), v), w);
}
function caveRockTexture(){
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = '#7b756d'; c.fillRect(0, 0, 256, 256);
  for(let i=0;i<30;i++){ const y = Math.random()*256, h = 2 + Math.random()*9, v = 90 + (Math.random()*60|0); c.fillStyle = `rgba(${v},${v - 6},${v - 14},${.1 + Math.random()*.16})`; c.beginPath(); c.moveTo(0, y); for(let x=0;x<=256;x+=32) c.lineTo(x, y + (Math.random() - .5)*7); c.lineTo(256, y + h); for(let x=256;x>=0;x-=32) c.lineTo(x, y + h + (Math.random() - .5)*5); c.fill(); }     // 層の筋
  for(let i=0;i<9000;i++){ const v = 60 + (Math.random()*120|0); c.fillStyle = `rgba(${v},${v - 4},${v - 10},${.25 + Math.random()*.4})`; const s = .6 + Math.random()*1.7; c.fillRect(Math.random()*256, Math.random()*256, s, s); }   // 粒
  for(let i=0;i<150;i++){ c.fillStyle = `rgba(${150 + (Math.random()*60|0)},${140 + (Math.random()*50|0)},${120 + (Math.random()*40|0)},${.25 + Math.random()*.35})`; c.beginPath(); c.arc(Math.random()*256, Math.random()*256, .8 + Math.random()*2.6, 0, 6.3); c.fill(); }   // 明るい鉱物
  c.strokeStyle = 'rgba(28,24,20,.55)'; c.lineWidth = 1.1;
  for(let i=0;i<22;i++){ let x = Math.random()*256, y = Math.random()*256; c.beginPath(); c.moveTo(x, y); for(let k=0;k<6;k++){ x += (Math.random() - .5)*34; y += (Math.random() - .5)*34; c.lineTo(x, y); } c.stroke(); }      // ひび
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
function caveRockGeo(seed){
  const g = new THREE.IcosahedronGeometry(1, 3), P = g.attributes.position, n = P.count, col = new Float32Array(n*3), uv = new Float32Array(n*2), q = seed*1.37;
  const sx = .85 + _hh(seed, 1, 2)*.3, sz = .85 + _hh(seed, 3, 4)*.3;
  for(let i=0;i<n;i++){
    let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const L = Math.hypot(x, y, z) || 1; x /= L; y /= L; z /= L;
    const big = _vn3(x*1.4 + q, y*1.4, z*1.4), mid = _vn3(x*3.2 + q, y*3.2, z*3.2), fine = _vn3(x*8 + q, y*8, z*8), ridge = 1 - Math.abs(_vn3(x*2.6 + q*2, y*2.6, z*2.6)*2 - 1);
    const r = .82 + .5*(big - .5) + .2*(mid - .5) + .05*(fine - .5) + .12*ridge*ridge;
    let py = y*r*.78; if(py < -.42) py = -.42 + (py + .42)*.12;                                          // 底は平ら
    P.setXYZ(i, x*r*sx, py, z*r*sz);
    const top = Math.max(0, y), shade = .7 + .42*mid + .14*top - (fine < .3 ? .1 : 0), moss = (y > .2 && _vn3(x*5 + q, y*5, z*5) > .64) ? .55 : 0;
    col[i*3] = shade*(1 - .32*moss); col[i*3+1] = shade*(.98 + .08*moss); col[i*3+2] = shade*(.94 - .3*moss);
  }
  g.computeVertexNormals(); const N = g.attributes.normal;
  for(let t=0;t<n;t+=3){ const nx = Math.abs(N.getX(t)), ny = Math.abs(N.getY(t)), nz = Math.abs(N.getZ(t));
    for(let k=0;k<3;k++){ const x = P.getX(t+k), y = P.getY(t+k), z = P.getZ(t+k); let u, v; if(ny >= nx && ny >= nz){ u = x; v = z; } else if(nx >= nz){ u = z; v = y; } else { u = x; v = y; } uv[(t+k)*2] = u*1.5; uv[(t+k)*2+1] = v*1.5; } }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
function caveStalGeo(){
  const g = new THREE.ConeGeometry(1, 1, 11, 7), P = g.attributes.position, n = P.count, col = new Float32Array(n*3);
  for(let i=0;i<n;i++){
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), t = 1 - (y + .5), a = Math.atan2(z, x), w = 1 + .2*(_vn3(Math.cos(a)*2 + 3, y*5, Math.sin(a)*2) - .5) + .1*Math.sin(y*17 + a*2), bulge = 1 + .3*t*t;   // 根もとが太く、うねる
    P.setXYZ(i, x*w*bulge + .05*Math.sin(y*6)*t, y, z*w*bulge);
    const s = .8 + .25*(1 - t) + .08*(_vn3(x*6, y*6, z*6) - .5); col[i*3] = s; col[i*3+1] = s*.94; col[i*3+2] = s*.8;
  }
  g.computeVertexNormals(); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
}
function caveDecoInit(){
  const tx = caveRockTexture();
  _caveRockMat = new THREE.MeshPhongMaterial({vertexColors:true, map:tx, bumpMap:tx, bumpScale:1.6, shininess:9, specular:0x2a2826, emissive:0x120f0c});
  _caveRockGeo = [11, 23, 37, 51, 64].map(caveRockGeo); _caveConeGeo = caveStalGeo();
}
var _torchWood = null, _torchGlow = null;
function buildCaveTorch(sg){
  if(!_torchWood){
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256; const c = cv.getContext('2d'); c.fillStyle = '#6a4829'; c.fillRect(0, 0, 64, 256);
    for(let i=0;i<260;i++){ const x = Math.random()*64, v = 40 + (Math.random()*70|0); c.strokeStyle = `rgba(${v + 30},${v + 8},${v - 10},${.25 + Math.random()*.4})`; c.lineWidth = .6 + Math.random()*1.4; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + (Math.random() - .5)*8, 80, x + (Math.random() - .5)*8, 170, x + (Math.random() - .5)*6, 256); c.stroke(); }   // 木目
    for(let i=0;i<4;i++){ const x = 10 + Math.random()*44, y = 20 + Math.random()*216; c.fillStyle = 'rgba(30,18,8,.6)'; c.beginPath(); c.ellipse(x, y, 4 + Math.random()*3, 7 + Math.random()*4, 0, 0, 6.3); c.fill(); }   // 節
    _torchWood = new THREE.CanvasTexture(cv); _torchWood.wrapS = _torchWood.wrapT = THREE.RepeatWrapping;
    const gc = document.createElement('canvas'); gc.width = gc.height = 128; const x = gc.getContext('2d'), rg = x.createRadialGradient(64, 64, 2, 64, 64, 64); rg.addColorStop(0, 'rgba(255,200,120,1)'); rg.addColorStop(.25, 'rgba(255,140,50,.55)'); rg.addColorStop(1, 'rgba(255,90,20,0)'); x.fillStyle = rg; x.fillRect(0, 0, 128, 128);
    _torchGlow = new THREE.CanvasTexture(gc);
  }
  const g = new THREE.Group(), wood = new THREE.MeshPhongMaterial({map:_torchWood, color:0xc09a6c, bumpMap:_torchWood, bumpScale:.8, shininess:5, emissive:0x140a04});
  const iron = new THREE.MeshPhongMaterial({color:0x2b2b30, shininess:55, specular:0x777777, emissive:0x08080a}), tar = new THREE.MeshPhongMaterial({color:0x22160d, shininess:20, specular:0x442a16, emissive:0x1a0a03}), rope = new THREE.MeshPhongMaterial({color:0xa48c62, shininess:3, emissive:0x1a1408});
  const plate = new THREE.Mesh(new THREE.BoxGeometry(.04, .24, .11), iron); plate.position.set(sg*.5, -.12, 0); g.add(plate);                      // 壁にとめる鉄板
  const arm = new THREE.Mesh(new THREE.BoxGeometry(.38, .028, .028), iron); arm.position.set(sg*.31, -.2, 0); g.add(arm);                           // 壁から出る腕
  const sh = new THREE.Group(); sh.position.set(sg*.14, -.3, 0); sh.rotation.z = sg*.3; g.add(sh);                                                // 柄: 部屋の中心へ少し傾く
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.036, .027, .85, 10).translate(0, .425, 0), wood); sh.add(shaft);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.043, .01, 6, 14).rotateX(Math.PI/2), iron); ring.position.y = .2; sh.add(ring);               // 柄をかこむ鉄の輪
  const head = new THREE.Group(); head.position.y = .84; sh.add(head);
  head.add(new THREE.Mesh(new THREE.CylinderGeometry(.064, .042, .22, 11).translate(0, .09, 0), tar));                                               // 油をしみこませた布
  for(let k=0;k<4;k++){ const r = new THREE.Mesh(new THREE.TorusGeometry(.058 - k*.004, .0065, 5, 12).rotateX(Math.PI/2), rope); r.position.y = .0 + k*.055; r.rotation.z = (k - 1.5)*.05; head.add(r); }   // 縄の巻き
  const emb = new THREE.Mesh(new THREE.CylinderGeometry(.062, .062, .01, 11).translate(0, .2, 0), new THREE.MeshBasicMaterial({color:0xff4a10})); head.add(emb);   // 燃えている面（熾火）
  const fl = new THREE.Group(); fl.position.y = .2; head.add(fl);
  const prof = [[0, 0], [.05, .012], [.072, .06], [.064, .13], [.042, .21], [.02, .29], [0, .37]].map(a=> new THREE.Vector2(a[0], a[1]));
  const layer = (sx, sy, color, op)=>{ const m = new THREE.Mesh(new THREE.LatheGeometry(prof, 10), new THREE.MeshBasicMaterial({color, transparent:true, opacity:op, depthWrite:false, side:THREE.DoubleSide, blending:THREE.AdditiveBlending})); m.scale.set(sx, sy, sx); fl.add(m); return m; };
  layer(1, 1, 0xff4a0c, .5); layer(.74, .82, 0xff9a22, .7); layer(.42, .55, 0xfff0a8, .92);                                                       // 外（赤橙）・中（橙）・芯（黄白）
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({map:_torchGlow, transparent:true, opacity:.6, depthWrite:false, blending:THREE.AdditiveBlending})); gl.position.set(0, .12, 0); fl.add(gl);
  return {g, fl, gl};
}
