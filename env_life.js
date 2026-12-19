// ===== 海藻（ワカメ・昆布）と砂浜のバイオームの飾り（patch14 が index.html に差し込む）=====
// 見た目の参考:
//  ワカメ: 生は褐色〜オリーブ色。全長1〜2m。太い中肋のまわりに羽のような切れ込みの葉、根元にひだ状のメカブ
//  昆布(マコンブ・リシリコンブ): 黒褐色の細長い帯状の葉。長さ2〜3m以上、幅13〜20cm、縁がゆるく波打つ。根元は細い柄
const seaSwayT = {value:0};
function swayMat(amp){                                                                                // 根元は動かず、先ほど大きくゆらぐ
  const m = new THREE.MeshLambertMaterial({vertexColors:true, side:THREE.DoubleSide});
  m.onBeforeCompile = sh=>{
    sh.uniforms.uSeaT = seaSwayT;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uSeaT;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n float sw = max(position.y, 0.0); float swp = modelMatrix[3].x*.7 + modelMatrix[3].z*.5;\n transformed.x += sin(uSeaT*1.25 + position.y*1.3 + swp)*' + amp.toFixed(4) + '*sw; transformed.z += cos(uSeaT*.95 + position.y*1.1 + swp*1.3)*' + (amp*.7).toFixed(4) + '*sw;');
  };
  return m;
}
const kombuMat = swayMat(.075), wakameMat = swayMat(.07), grassMat = swayMat(.1), palmMat = new THREE.MeshLambertMaterial({vertexColors:true, side:THREE.DoubleSide});      // ヤシは揺らさない
const propMat = new THREE.MeshLambertMaterial({vertexColors:true, side:THREE.DoubleSide});
const _GB = ()=>({p:[], c:[], i:[]});
function _gbDone(gb){ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(gb.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(gb.c, 3)); g.setIndex(gb.i); g.computeVertexNormals(); return g; }
function _ribbon(gb, cen, hw, perp, col){                                                             // 中心線に沿った帯
  const b = gb.p.length/3;
  for(let j=0;j<cen.length;j++){ const p = cen[j], q = perp[j], w = hw[j], k = col[j];
    gb.p.push(p[0] + q[0]*w, p[1], p[2] + q[1]*w, p[0] - q[0]*w, p[1], p[2] - q[1]*w); gb.c.push(k[0],k[1],k[2], k[0],k[1],k[2]); }
  for(let j=0;j<cen.length-1;j++){ const a = b + j*2; gb.i.push(a, a+1, a+2, a+1, a+3, a+2); }
}
function _tri(gb, A, B, C, ca, cb, cc){ const b = gb.p.length/3; gb.p.push(...A, ...B, ...C); gb.c.push(...ca, ...cb, ...cc); gb.i.push(b, b+1, b+2); }
const _R = (a,b)=> a + Math.random()*(b-a);
function makeKombu(){                                                                                 // 長い帯状の葉が根元から数本、ゆるく波打ちながら伸びる
  const gb = _GB(), n = 3 + Math.floor(Math.random()*3);
  for(let k=0;k<n;k++){
    const len = _R(2.2,4.4), bw = _R(.12,.2), a = Math.random()*6.283, lean = _R(.1,.32), S = 18, cen = [], hw = [], pp = [], col = [], ph = _R(0,6.3);
    for(let s=0;s<=S;s++){ const t = s/S, off = lean*len*t*t*1.3 + Math.sin(t*5 + ph)*.1*t, aa = a + Math.sin(t*3 + ph)*.5;
      cen.push([Math.cos(a)*off, len*t, Math.sin(a)*off]); pp.push([-Math.sin(aa), Math.cos(aa)]);
      let w = bw*.5*(t < .12 ? .12 + .88*(t/.12) : 1)*(t > .88 ? Math.max(.15, (1 - t)/.12) : 1); w *= 1 + .1*Math.sin(t*38 + ph*2);                  // 付け根は細い柄、先は丸くすぼむ。縁は波打つ
      hw.push(w); const m = .75 + .25*Math.sin(t*9 + ph); col.push(t < .12 ? [.22,.17,.07] : [.2 + .18*t*m, .15 + .15*t*m, .05 + .06*t]); }
    _ribbon(gb, cen, hw, pp, col);
  }
  for(let r=0;r<5;r++){ const a = r/5*6.283, c0 = [.2,.15,.07]; _tri(gb, [0,.02,0], [Math.cos(a)*.14, 0, Math.sin(a)*.14], [Math.cos(a+.3)*.1, .1, Math.sin(a+.3)*.1], c0, [.15,.11,.05], c0); }   // 根（付着器）
  return {geo:_gbDone(gb), H:4.4};
}
function makeWakame(){                                                                                // 太い中肋のまわりに羽状の葉、根元にひだ状のメカブ
  const gb = _GB(), n = 1 + Math.floor(Math.random()*3);
  for(let k=0;k<n;k++){
    const H = _R(1.0,1.9), a = Math.random()*6.283, ox = Math.cos(a)*_R(0,.35), oz = Math.sin(a)*_R(0,.35), lean = _R(.08,.25), yaw = _R(0,6.283), cx = Math.cos(yaw), sx = Math.sin(yaw);
    const P = (lx, y, lz)=> [ox + cx*lx - sx*lz + Math.cos(a)*lean*y*y*.5, y, oz + sx*lx + cx*lz + Math.sin(a)*lean*y*y*.5];
    const stipe = []; for(let s=0;s<=4;s++){ const y = .36*s/4; stipe.push(P(0,y,0)); }
    _ribbon(gb, stipe, [.022,.02,.018,.016,.015], stipe.map(()=>[cx,sx]), stipe.map((_,i)=>[.38 + .02*i,.3,.12]));
    for(let f=0;f<7;f++){ const fa = f/7*6.283, y0 = .06 + (f%3)*.07, fr = .09 + (f%2)*.03;                  // メカブ: 根元のひだ
      _tri(gb, P(0,y0,0), P(Math.cos(fa)*fr, y0 + .12, Math.sin(fa)*fr), P(Math.cos(fa + .7)*fr*.8, y0 + .02, Math.sin(fa + .7)*fr*.8), [.55,.42,.16], [.62,.5,.2], [.48,.36,.13]); }
    const L = 11, y1 = .34, mid = []; for(let s=0;s<=L;s++) mid.push(P(0, y1 + (H-y1)*s/L, 0));
    _ribbon(gb, mid, mid.map((_,s)=>.026*(1 - s/L*.6)), mid.map(()=>[cx,sx]), mid.map(()=>[.27,.21,.08]));         // 中肋
    for(let s=0;s<L;s++){ const t = s/L, t2 = (s+1)/L, wl = .27*Math.pow(Math.sin(Math.PI*(.1 + .85*(1 - Math.pow(1 - t, 1.2)))), .7)*(1 - .1*t);   // 左右に切れ込んだ羽状の葉（下ほど広く、先はとがる）
      const wl2 = .27*Math.pow(Math.sin(Math.PI*(.1 + .85*(1 - Math.pow(1 - t2, 1.2)))), .7)*(1 - .1*t2), y = y1 + (H-y1)*t, y2 = y1 + (H-y1)*t2, ym = (y + y2)/2;
      for(const sg of [-1,1]){ const dark = [.34,.32,.12], lite = [.46 + .06*t,.45,.18];
        _tri(gb, P(0,y,0), P(0,y2,0), P(sg*wl*.95, ym - .02*wl*5, -.03*wl*3), dark, dark, lite); _tri(gb, P(0,y2,0), P(sg*wl*.95, ym - .02, -.03), P(sg*wl2*.6, y2 + .04, -.02), dark, lite, lite); } }
  }
  return {geo:_gbDone(gb), H:1.9};
}
function makePalm(){
  const gb = _GB(), H = _R(5,7), lean = _R(-.14,.14), R = 8, rings = 12, tr = [];
  for(let s=0;s<=rings;s++){ const t = s/rings; tr.push([lean*H*t*t*1.4, H*t, 0, .27*(1 - .5*t) + .06*Math.max(0, 1 - t*6)]); }                                         // 根元がふくらんだ幹
  for(let s=0;s<=rings;s++){ const q = tr[s], band = s%2 ? [.5,.4,.28] : [.4,.31,.21]; for(let j=0;j<=R;j++){ const a = j/R*6.283; gb.p.push(q[0] + Math.cos(a)*q[3], q[1], Math.sin(a)*q[3]); gb.c.push(...band); } }
  for(let s=0;s<rings;s++) for(let j=0;j<R;j++){ const a = s*(R+1) + j, b = a + R + 1; gb.i.push(a, b, a+1, a+1, b, b+1); }
  const top = tr[rings];
  for(let f=0;f<11;f++){                                                                              // ヤシの葉: 垂れ下がる細長い羽状の葉
    const fa = f/11*6.283 + _R(-.15,.15), len = _R(2.4,3.2), S = 10, cen = [], hw = [], pp = [], col = [];
    for(let s=0;s<=S;s++){ const t = s/S, r = len*t, y = top[1] + .5 + 1.1*Math.sin(Math.min(1, t*1.15)*1.7) - 1.5*t*t*t;
      cen.push([top[0] + Math.cos(fa)*r, y, Math.sin(fa)*r]); pp.push([-Math.sin(fa), Math.cos(fa)]);
      hw.push(.34*Math.sin(Math.PI*(.08 + .88*t))*(.72 + .28*Math.abs(Math.sin(t*46))) + .01); col.push([.15 + .12*t,.38 + .14*t,.12 + .05*t]); }
    _ribbon(gb, cen, hw, pp, col);
  }
  return {geo:_gbDone(gb), H, top};
}
function makeShell(){ const gb = _GB(); const sc = Math.random() < .5 ? [.95,.82,.78] : [.92,.9,.82];                  // 巻貝/二枚貝
  const R = 8; for(let j=0;j<=R;j++){ const a = j/R*6.283; gb.p.push(Math.cos(a)*.05, 0, Math.sin(a)*.04); gb.c.push(...sc); } gb.p.push(0,.045,0); gb.c.push(1,.95,.9);
  for(let j=0;j<R;j++) gb.i.push(j, j+1, R+1); return _gbDone(gb); }
function makeStarfish(){ const gb = _GB(), c0 = [.9,.42,.22], c1 = [.8,.3,.16];
  for(let a=0;a<5;a++){ const an = a/5*6.283 + .3; _tri(gb, [0,.03,0], [Math.cos(an - .35)*.045, .01, Math.sin(an - .35)*.045], [Math.cos(an)*.16, .012, Math.sin(an)*.16], c0, c1, c1); _tri(gb, [0,.03,0], [Math.cos(an)*.16, .012, Math.sin(an)*.16], [Math.cos(an + .35)*.045, .01, Math.sin(an + .35)*.045], c0, c1, c1); }
  return _gbDone(gb); }
function makeDrift(){ const gb = _GB(), len = _R(1.0,2.6), r = _R(.05,.09), R = 6, S = 5;                                  // 流木
  for(let s=0;s<=S;s++){ const t = s/S, rr = r*(1 - .35*t), k = s%2 ? [.62,.56,.46] : [.55,.49,.4]; for(let j=0;j<=R;j++){ const a = j/R*6.283; gb.p.push(t*len - len/2, rr + Math.cos(a)*rr, Math.sin(a)*rr + Math.sin(t*3)*.05); gb.c.push(...k); } }
  for(let s=0;s<S;s++) for(let j=0;j<R;j++){ const a = s*(R+1) + j, b = a + R + 1; gb.i.push(a, b, a+1, a+1, b, b+1); }
  return _gbDone(gb); }
function makeDuneGrass(){ const gb = _GB(), n = 9;                                                                         // 砂丘の草（ハマヒルガオなど）
  for(let k=0;k<n;k++){ const a = Math.random()*6.283, h = _R(.4,.85), cen = [], hw = [], pp = [], col = [], lean = _R(.2,.5);
    for(let s=0;s<=4;s++){ const t = s/4; cen.push([Math.cos(a)*lean*h*t*t, h*t, Math.sin(a)*lean*h*t*t]); pp.push([-Math.sin(a), Math.cos(a)]); hw.push(.028*(1 - t*.9)); col.push([.5 + .15*t,.58 + .1*t,.26]); }
    _ribbon(gb, cen, hw, pp, col); }
  return _gbDone(gb); }
const ENV = {kombu:[], wakame:[], palm:[], shell:null, star:null, drift:[], grass:[]};
for(let i=0;i<3;i++){ ENV.kombu.push(makeKombu()); ENV.wakame.push(makeWakame()); ENV.drift.push(makeDrift()); ENV.grass.push(makeDuneGrass()); }
for(let i=0;i<2;i++) ENV.palm.push(makePalm());
ENV.shell = [makeShell(), makeShell(), makeShell()]; ENV.star = makeStarfish();
const coconutGeo = new THREE.SphereGeometry(.3, 10, 8), coconutMat = new THREE.MeshLambertMaterial({color:0x5a4020});
const envLive = new Map(); let envT = 0;
const envH = (i, j, k)=>{ const s = Math.sin(i*127.1 + j*311.7 + k*74.7 + NOISE_OFF*1.3)*43758.5453; return s - Math.floor(s); };
function envAdd(key, mesh, x, y, z, yaw, s){ mesh.position.set(x, y, z); mesh.rotation.y = yaw; mesh.scale.setScalar(s); mesh.frustumCulled = true; mesh.visible = !caveWaterHide(x, z); scene.add(mesh); envLive.set(key, mesh); }
function updateEnvLife(dt, t){
  seaSwayT.value = t;
  envT -= dt; if(envT > 0) return; envT = .5;
  const px = player.pos.x, pz = player.pos.z;
  for(const [k, m] of envLive) if(Math.hypot(m.position.x - px, m.position.z - pz) > (k[0] === 'w' ? 80 : 105)){ scene.remove(m); envLive.delete(k); }
  { const C = 4.5, R = 70, i0 = Math.floor((px - R)/C), i1 = Math.floor((px + R)/C), j0 = Math.floor((pz - R)/C), j1 = Math.floor((pz + R)/C);          // 深い海の底に海藻
    for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){
      const key = 'w' + i + ',' + j; if(envLive.has(key) || envH(i,j,1) > .8) continue;
      const x = (i + envH(i,j,2))*C, z = (j + envH(i,j,3))*C; if(Math.hypot(x - px, z - pz) > R) continue;
      const y = heightAt(x,z), dep = WATER - y; if(dep < 1.9 || seaD(x,z) < 2) continue;
      let inK = false; { const bi = Math.floor(x/42), bj = Math.floor(z/42);                                 // 昆布は水深6m以上の、ところどころの密集地にだけ生える
        for(let a=-1;a<=1&&!inK;a++) for(let b=-1;b<=1;b++){ const u = bi+a, v = bj+b; if(envH(u,v,31) > .4) continue; if(Math.hypot(x - (u + envH(u,v,32))*42, z - (v + envH(u,v,33))*42) < 9 + envH(u,v,34)*9){ inK = true; break; } } }
      const kombu = dep >= 6 && inK;
      if(!kombu && inK && dep >= 6) continue;
      const V = kombu ? ENV.kombu[Math.floor(envH(i,j,5)*3)] : ENV.wakame[Math.floor(envH(i,j,5)*3)];
      if(kombu ? envH(i,j,8) > .9 : envH(i,j,8) > .55) continue;
      const s = Math.min(.7 + envH(i,j,6)*.6, (dep - .35)/V.H);                                           // 水面から出ない長さにおさえる
      envAdd(key, new THREE.Mesh(V.geo, kombu ? kombuMat : wakameMat), x, y - .03, z, envH(i,j,7)*6.283, Math.max(.35, s)); } }
  { const C = 5, R = 62, i0 = Math.floor((px - R)/C), i1 = Math.floor((px + R)/C), j0 = Math.floor((pz - R)/C), j1 = Math.floor((pz + R)/C);          // 砂浜の飾り（貝・ヒトデ・流木・砂丘の草）
    for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){
      const key = 'b' + i + ',' + j; if(envLive.has(key)) continue; const h0 = envH(i,j,11); if(h0 > .62) continue;
      const x = (i + envH(i,j,12))*C, z = (j + envH(i,j,13))*C; if(Math.hypot(x - px, z - pz) > R) continue;
      const sd = seaD(x,z), y = heightAt(x,z); if(sd < -SAND_W + 3 || y < WATER + .1) continue;
      const yaw = envH(i,j,14)*6.283, near = y < WATER + 1.2;
      if(h0 < .2) envAdd(key, new THREE.Mesh(ENV.shell[Math.floor(envH(i,j,15)*3)], propMat), x, y, z, yaw, .8 + envH(i,j,16)*.8);
      else if(h0 < .25 && near) envAdd(key, new THREE.Mesh(ENV.star, propMat), x, y, z, yaw, .8 + envH(i,j,16)*.6);
      else if(h0 < .29) envAdd(key, new THREE.Mesh(ENV.drift[Math.floor(envH(i,j,15)*3)], propMat), x, y - .01, z, yaw, 1);
      else if(sd < -6 && h0 < .6) envAdd(key, new THREE.Mesh(ENV.grass[Math.floor(envH(i,j,15)*3)], grassMat), x, y - .02, z, yaw, .8 + envH(i,j,16)*.6); } }
  { const C = 15, R = 88, i0 = Math.floor((px - R)/C), i1 = Math.floor((px + R)/C), j0 = Math.floor((pz - R)/C), j1 = Math.floor((pz + R)/C);          // ヤシの木（砂浜にだけ生える）
    for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){
      const key = 'p' + i + ',' + j; if(envLive.has(key) || envH(i,j,21) > .5) continue;
      const x = (i + envH(i,j,22))*C, z = (j + envH(i,j,23))*C; if(Math.hypot(x - px, z - pz) > R) continue;
      const sd = seaD(x,z), y = heightAt(x,z); if(sd < -SAND_W + 6 || sd > -9 || y < WATER + 1.0) continue;
      const P = ENV.palm[Math.floor(envH(i,j,24)*2)], g = new THREE.Group(), tm = new THREE.Mesh(P.geo, palmMat); g.add(tm);
      for(let c=0;c<4;c++){ const co = new THREE.Mesh(coconutGeo, coconutMat); co.position.set(P.top[0] + .3*Math.cos(c*1.57 + .5), P.top[1] - .05 - (c%2)*.12, .3*Math.sin(c*1.57 + .5)); g.add(co); }      // 幹のてっぺんに大きな実
      envAdd(key, g, x, y - .05, z, envH(i,j,25)*6.283, .85 + envH(i,j,26)*.4); } }
}
