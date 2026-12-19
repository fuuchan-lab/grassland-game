// patch41: 草と岩の質感をリアルに / リンゴの木を少し増やす / リンゴの数はバッグの中だけに表示 (v3.0.7 -> v3.0.8)
//  【草】調べた特徴: 細長い葉身が根元から出る。葉色は個体ごとに濃淡があり、古い葉は色あせて目立つ。葉ごとに高さ・向きがばらつき、先は光を受けて明るい。
//        → 葉を細く・多く（17→20枚）、外側に古い（長く垂れて色あせた）葉、先の枯れ、片側ほど明るい面の差、夏のイネ科らしい穂（1本）を足した。
//  【岩】調べた特徴: 花崗岩は粒が大きく白っぽい（石英・長石・黒雲母のつぶ）。玄武岩は暗く緻密。割れ目から風化が進む。
//        → ただの12面体だった岩を、ごつごつ角ばった（面で切った）形に。花崗岩の粒・割れ目・染み・地衣類・苔の模様と、岩ごとの色（花崗岩・褐色・玄武岩）をつけた。上面は苔むす。
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b, cnt){ const n = h.split(a).length - 1; if(n !== (cnt || 1)) throw new Error('anchor x' + n + ': ' + a.slice(0, 90)); h = h.split(a).join(b); }
rep("const GAME_VERSION = '3.0.7';", "const GAME_VERSION = '3.0.8';");

// ---------- 岩 ----------
const rockKit = `
function makeRockKit(){
  const hh = (x, y, z)=>{ const s = Math.sin(x*127.1 + y*311.7 + z*74.7)*43758.5453; return s - Math.floor(s); };
  const vn = (x, y, z)=>{ const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz, u = fx*fx*(3 - 2*fx), v = fy*fy*(3 - 2*fy), w = fz*fz*(3 - 2*fz), L = (a, b, t)=> a + (b - a)*t;
    return L(L(L(hh(ix,iy,iz), hh(ix+1,iy,iz), u), L(hh(ix,iy+1,iz), hh(ix+1,iy+1,iz), u), v), L(L(hh(ix,iy,iz+1), hh(ix+1,iy,iz+1), u), L(hh(ix,iy+1,iz+1), hh(ix+1,iy+1,iz+1), u), v), w); };
  const fb = (x, y, z)=> vn(x, y, z)*.55 + vn(x*2.1, y*2.1, z*2.1)*.3 + vn(x*4.3, y*4.3, z*4.3)*.15;
  // 模様: 花崗岩（石英・長石・黒雲母の粒）、割れ目、風化の染み、地衣類、苔
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'), rr = (a, b)=> a + Math.random()*(b - a);
  c.fillStyle = '#9a978e'; c.fillRect(0, 0, 256, 256);
  for(let i=0;i<46;i++){ c.fillStyle = 'rgba(' + (rr(95, 125)|0) + ',' + (rr(82, 105)|0) + ',' + (rr(62, 85)|0) + ',' + rr(.05, .13) + ')'; c.beginPath(); c.ellipse(rr(0, 256), rr(0, 256), rr(14, 46), rr(10, 38), rr(0, 3), 0, 6.3); c.fill(); }     // 風化の染み
  for(let i=0;i<2000;i++){ const k = Math.random(), x = rr(0, 256), y = rr(0, 256), r = rr(.7, 2.7);                                                                                                  // 粒
    c.fillStyle = k < .42 ? 'rgba(214,204,194,' + rr(.12, .3) + ')' : k < .72 ? 'rgba(130,130,126,' + rr(.12, .3) + ')' : k < .94 ? 'rgba(196,178,162,' + rr(.1, .26) + ')' : 'rgba(46,44,42,' + rr(.2, .4) + ')';
    for(const ox of [-256, 0, 256]){ c.beginPath(); c.ellipse(x + ox, y, r, r*rr(.6, 1), rr(0, 3), 0, 6.3); c.fill(); } }
  for(let i=0;i<13;i++){                                                                                                                                                                  // 割れ目（ぎざぎざ）
    let x = rr(0, 256), y = rr(0, 256), a = rr(0, 6.3); const w = rr(1, 2.4), n = (rr(10, 26))|0; const pts = [[x, y]];
    for(let k=0;k<n;k++){ a += rr(-.7, .7); x += Math.cos(a)*rr(4, 10); y += Math.sin(a)*rr(4, 10); pts.push([x, y]); }
    for(const [col, lw, dy] of [['rgba(236,230,220,.35)', w + 1.2, 1], ['rgba(22,18,14,.7)', w, 0]]){ c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); pts.forEach((p, k)=> k ? c.lineTo(p[0], p[1] + dy) : c.moveTo(p[0], p[1] + dy)); c.stroke(); }
  }
  for(let i=0;i<6;i++){ const x = rr(0, 256), y = rr(0, 256), R = rr(6, 18);                                                                                                       // 地衣類（淡い黄緑の輪）
    for(let k=0;k<22;k++){ const a = rr(0, 6.3), d = Math.sqrt(Math.random())*R; c.fillStyle = Math.random() < .5 ? 'rgba(186,196,122,' + rr(.2, .4) + ')' : 'rgba(216,218,164,' + rr(.18, .34) + ')'; c.beginPath(); c.arc(x + Math.cos(a)*d, y + Math.sin(a)*d, rr(1.2, 3.6), 0, 6.3); c.fill(); }
    c.strokeStyle = 'rgba(96,104,60,.4)'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, R*1.05, 0, 6.3); c.stroke(); }
  for(let i=0;i<7;i++){ c.fillStyle = 'rgba(' + (rr(62, 84)|0) + ',' + (rr(88, 112)|0) + ',' + (rr(38, 56)|0) + ',' + rr(.16, .34) + ')'; c.beginPath(); c.ellipse(rr(0, 256), rr(0, 256), rr(5, 18), rr(4, 12), rr(0, 3), 0, 6.3); c.fill(); }   // 苔
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 4;
  // 形: ごつごつした塊を、何枚かの面で切り落として角ばらせる。底は平ら
  const geo = new THREE.IcosahedronGeometry(1, 6), P = geo.attributes.position, planes = [];
  for(let k=0;k<5;k++){ const a = hh(k, 1.3, 2.7)*6.283, b = Math.acos(.15 + .85*(1 - 2*hh(k, 4.1, 9.2))*.9); planes.push([Math.sin(b)*Math.cos(a), Math.cos(b), Math.sin(b)*Math.sin(a), .8 + hh(k, 7.7, 1.1)*.14]); }
  for(let i=0;i<P.count;i++){
    let x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    const rad = 1 + (fb(x*1.5 + 3, y*1.5 + 3, z*1.5 + 3) - .5)*.8 + (1 - Math.abs(2*vn(x*3.1 + 9, y*3.1, z*3.1) - 1) - .5)*.16 + (fb(x*8, y*8, z*8) - .5)*.05;
    x *= rad*1.1; y *= rad; z *= rad*.94;
    for(const p of planes){ const d = x*p[0] + y*p[1] + z*p[2]; if(d > p[3]){ x -= (d - p[3])*p[0]; y -= (d - p[3])*p[1]; z -= (d - p[3])*p[2]; } }
    if(y < -.5) y = -.5 + (y + .5)*.15;
    P.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  const N = geo.attributes.normal, uv = new Float32Array(P.count*2), col = new Float32Array(P.count*3);
  for(let i=0;i<P.count;i++){
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), nx = N.getX(i), ny = N.getY(i), nz = N.getZ(i), ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
    if(ay >= ax && ay >= az){ uv[i*2] = x*.4; uv[i*2+1] = z*.4; } else if(ax >= az){ uv[i*2] = z*.4; uv[i*2+1] = y*.4; } else { uv[i*2] = x*.4; uv[i*2+1] = y*.4; }
    const n2 = fb(x*2.3 + 5, y*2.3, z*2.3), moss = Math.max(0, Math.min(1, (ny - .6)/.3))*(.3 + .7*n2), low = y < -.25 ? .78 : 1;               // 上向きの面は苔むす。下のほうは暗い
    col[i*3] = (1 - .22*moss)*low; col[i*3+1] = (1 - .06*moss)*low; col[i*3+2] = (1 - .34*moss)*low;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return {geo, mat:new THREE.MeshPhongMaterial({vertexColors:true, map:tex, shininess:4, specular:0x222222})};
}
function rockTint(r){                                                  // 岩ごとの色: 花崗岩（白っぽい）・褐色・玄武岩（暗く緻密）。位置から決まる
  const k = Math.abs(Math.sin(r.x*12.9898 + r.z*78.233)*43758.5453) % 1, j = Math.abs(Math.sin(r.x*4.1 + r.z*9.3)*9731.7) % 1, c = new THREE.Color();
  if(k < .55) c.setRGB(.8 + j*.07, .79 + j*.07, .75 + j*.07); else if(k < .8) c.setRGB(.98 + j*.1, .86 + j*.08, .72 + j*.08); else c.setRGB(.5 + j*.1, .52 + j*.1, .56 + j*.1);
  return c;
}
`;
rep("const ROCK = {geo:new THREE.DodecahedronGeometry(1,0), mat:new THREE.MeshLambertMaterial({color:0x8c8c86})};", rockKit + "const ROCK = makeRockKit();");
rep("q.setFromEuler(e.set(r.e[0], r.e[1], r.e[2])); s.set(r.sc, r.sc*.7, r.sc); p.set(r.x, r.y + r.sc*.1, r.z); im.setMatrixAt(i, m.compose(p,q,s)); });",
    "q.setFromEuler(e.set(r.e[0]*.08, r.e[1]*2.1, r.e[2]*.08)); s.set(r.sc, r.sc*.7, r.sc); p.set(r.x, r.y + r.sc*.1, r.z); im.setMatrixAt(i, m.compose(p,q,s)); im.setColorAt(i, rockTint(r)); });     // ほぼ水平に置く（上面に苔）");

// ---------- 草 ----------
{
  const a = h.indexOf('const GRASS = (()=>{');
  const endMark = '  return {tuft, mat};\n})();';
  let b = h.indexOf(endMark, a); let endLen = endMark.length;
  if(b < 0){ const m2 = '  return {tuft, mat};\r\n})();'; b = h.indexOf(m2, a); endLen = m2.length; }
  if(a < 0 || b < 0) throw new Error('GRASS block not found');
  const grass = `const GRASS = (()=>{
  const BLADES = 20, SEGS = 2;
  const pos = [], colr = [], uvs = [], idx = [];
  const dark = new THREE.Color(0x2f5a1a), midc = new THREE.Color(0x5f9238), light = new THREE.Color(0x9cc65a), dry = new THREE.Color(0xc4b560), pale = new THREE.Color(0xa6b266), straw = new THREE.Color(0xc2b472), tmp = new THREE.Color();
  const T = new THREE.Vector3(), N = new THREE.Vector3(), S = new THREE.Vector3(), R = new THREE.Vector3();
  for(let b=0; b<BLADES; b++){
    const older = b % 5 === 4;                                         // 外側の古い葉: 長く、くたっと垂れ、色あせている
    const a = (b/BLADES)*Math.PI*2 + Math.random()*.5, len = older ? .6 + Math.random()*.5 : .34 + Math.random()*.74, lean = older ? .5 + Math.random()*.6 : .06 + Math.random()*.62*(b%3 === 0 ? .4 : 1), w = older ? .02 + Math.random()*.012 : .013 + Math.random()*.017;
    const rx = Math.cos(a), rz = Math.sin(a), dryTip = Math.random() < .22, fade = older ? .3 + Math.random()*.4 : (Math.random() < .12 ? .25 : 0), hueJ = (Math.random()-.5)*.03, litJ = (Math.random()-.5)*.09;
    S.set(-rz, 0, rx); R.set(rx, 0, rz);
    const pts = [];
    for(let i=0;i<=SEGS;i++){ const t = i/SEGS; pts.push(new THREE.Vector3(rx*(lean*len*t*t + .015), len*t*(1 - (older ? .5 : .3)*t*lean), rz*(lean*len*t*t + .015))); }
    const base = pos.length/3;
    for(let i=0;i<=SEGS;i++){
      const t = i/SEGS, ww = w*(1 - t*.97)*(i === SEGS ? .02 : 1), p = pts[i], q = pts[Math.min(i+1,SEGS)], r = pts[Math.max(i-1,0)];
      T.set(q.x-r.x, q.y-r.y, q.z-r.z); N.crossVectors(T, S).normalize(); if(N.dot(R) < 0) N.negate();
      tmp.copy(dark).lerp(midc, Math.min(1, t*1.6)).lerp(light, Math.pow(t,1.6)); if(fade) tmp.lerp(pale, fade*(.4 + .6*t)); if(dryTip) tmp.lerp(dry, Math.pow(t,2.2)*.8); tmp.offsetHSL(hueJ, 0, litJ);
      for(const k of [-1,0,1]){
        const f = k === 0 ? ww*.5 : 0;                                  // 中央の主脈を少し持ち上げる
        pos.push(p.x + S.x*ww*k + N.x*f, p.y + N.y*f, p.z + S.z*ww*k + N.z*f);
        const m = k === 0 ? 1.08 : k < 0 ? .9 : 1.05; colr.push(Math.min(1.2,tmp.r*m), Math.min(1.2,tmp.g*m), Math.min(1.2,tmp.b*m)); uvs.push((k+1)*.5, t);    // 片側ほど明るい（葉の折れ目で光の当たり方が変わる）
      }
    }
    for(let i=0;i<SEGS;i++){ const o = base+i*3; idx.push(o,o+3,o+1, o+1,o+3,o+4, o+1,o+4,o+2, o+2,o+4,o+5); }
  }
  {                                                                    // イネ科の穂: 細い茎と、先の細長い穂（わら色〜黄緑）を1本
    const a = Math.random()*6.283, rx = Math.cos(a), rz = Math.sin(a), H = 1.05 + Math.random()*.3, lean = .12 + Math.random()*.2, nS = 4, base = pos.length/3;
    S.set(-rz, 0, rx);
    for(let i=0;i<=nS + 3;i++){
      const t = Math.min(1, i/nS), head = i > nS, hu = head ? (i - nS)/3 : 0, y = head ? H*(1 + hu*.14) : H*t, d = lean*H*Math.pow(head ? 1 : t, 2) + (head ? hu*.05 : 0), ww = head ? .02*Math.sin(Math.PI*(.12 + hu*.76)) + .002 : .004;
      tmp.copy(head ? straw : pale).lerp(light, head ? 0 : (1 - t)*.5);
      for(const k of [-1,1]){ pos.push(rx*d + S.x*ww*k, y, rz*d + S.z*ww*k); colr.push(tmp.r, tmp.g, tmp.b); uvs.push((k+1)*.5, .5); }
    }
    for(let i=0;i<nS + 3;i++){ const o = base + i*2; idx.push(o,o+2,o+1, o+1,o+2,o+3); }
  }
  const tuft = new THREE.BufferGeometry();
  tuft.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); tuft.setAttribute('color', new THREE.Float32BufferAttribute(colr,3)); tuft.setAttribute('uv', new THREE.Float32BufferAttribute(uvs,2));
  tuft.setIndex(idx); tuft.computeVertexNormals();
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const c = cv.getContext('2d');       // 葉脈: 中央の主脈と、縦に走る細い平行脈
  c.fillStyle = '#fff'; c.fillRect(0,0,64,128);
  for(let x=2;x<64;x+=3){ c.fillStyle = \`rgba(20,50,10,\${.06 + Math.random()*.09})\`; c.fillRect(x,0,1.2,128); }
  c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(30,0,4,128);
  for(let i=0;i<120;i++){ c.fillStyle = \`rgba(20,40,10,\${Math.random()*.06})\`; c.fillRect(Math.random()*64, Math.random()*128, 2, Math.random()*8); }
  const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4;
  const mat = new THREE.MeshLambertMaterial({vertexColors:true, map:tex, side:THREE.DoubleSide, emissive:0x0f1c08});      // 薄い葉は光を透かすので、陰もまっ暗にならない
  const windU = {value:0}; window.__wind = windU;
  const gustU = {value:.5}; window.__windG = gustU;                    // 突風の強さ（草・葉・風の音で共有）
  mat.onBeforeCompile = sh=>{                                          // 風でそよぐ
    sh.uniforms.uTime = windU; sh.uniforms.uGust = gustU;
    sh.vertexShader = 'uniform float uTime;\\nuniform float uGust;\\n' + sh.vertexShader.replace('#include <begin_vertex>', \`
      #include <begin_vertex>
      float ph = instanceMatrix[3].x*.35 + instanceMatrix[3].z*.27;
      float sw = sin(uTime*1.6 + ph)*.5 + sin(uTime*2.7 + ph*1.7)*.25;
      float h2 = position.y*position.y;
      float amp = .55 + 1.1*uGust;
      transformed.x += sw*.18*h2*amp;
      transformed.z += cos(uTime*1.3 + ph)*.1*h2*amp;
    \`);
  };
  return {tuft, mat};
})();`;
  h = h.slice(0, a) + grass + h.slice(b + endLen);
}
// 夏のイネ科の草むらのように、ところどころ黄ばんだ株を混ぜる（位置から決める。乱数列は変えない）
rep("c.setHSL(.22+Math.random()*.08, .35+Math.random()*.25, .9+Math.random()*.4); im.setColorAt(k, c); k++;",
    "c.setHSL(.22+Math.random()*.08, .35+Math.random()*.25, .9+Math.random()*.4); if((Math.abs(Math.sin(x*12.9898 + z*78.233)*43758.5453) % 1) < .09) c.multiply(_grassDry); im.setColorAt(k, c); k++;");
rep("function buildGrass(cx, cz){", "const _grassDry = new THREE.Color(1.18, 1.04, .62);\nfunction buildGrass(cx, cz){");
rep("const N = 460, im = new THREE.InstancedMesh(GRASS.tuft", "const N = 650, im = new THREE.InstancedMesh(GRASS.tuft");
rep("const sc = .8 + Math.random()*1.0;", "const sc = .9 + Math.random()*1.1;");fs.writeFileSync(f, h);
