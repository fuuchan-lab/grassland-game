// patch89: 新しい海の生き物タコフグ / 新アイテム タコ足 / スライムは水のマナを5つ散らす (v6.5)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }

const code = String.raw`
// ===== タコフグ: トラフグの体にタコの腕。水深5m以上の海にすむ。かみつき（3）と、長い腕のひと打ち（2） =====
const TAKO_HP = 22, TAKO_BITE = 3, TAKO_WHIP = 2, TAKO_SCORE = 80, TAKO_DEPTH = 5, TAKO_REACH = 1.5, TAKO_MAX = 3;
const takos = [];
let takoSpawnT = 2, _takoK = null;
// --- タコの腕: 先へ細くなり、内側に吸盤が2列（先端は1列）。赤茶のまだら模様で、内側は淡い。吸盤は白く、ふちが濃い。腕と吸盤をまとめて1つの形にする ---
function tentacleGeo(pts, r0, suckN, flip){
  const cur = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2]))), N = 36, M = 10;
  const pos = [], col = [], idx = [];
  const top = new THREE.Color(0x9c4534), top2 = new THREE.Color(0xc4705a), under = new THREE.Color(0xdf9c86), white = new THREE.Color(0xf6ddd2), rim = new THREE.Color(0xa85848), hole = new THREE.Color(0xd9a294);
  const push = (p, c)=>{ pos.push(p.x, p.y, p.z); col.push(c.r, c.g, c.b); return pos.length/3 - 1; };
  const frame = u => { const p = cur.getPointAt(u), T = cur.getTangentAt(u).normalize();
    let inner = new THREE.Vector3(1, 0, 0).cross(T); if(inner.lengthSq() < 1e-4) inner.set(0, 1, 0).cross(T); inner.normalize(); if(flip) inner.negate();   // 内側（吸盤のある側）。flip は体の腕で、中心を向く側にする
    return {p, T, inner, side:new THREE.Vector3().crossVectors(T, inner).normalize(), r:r0*(1 - .9*Math.pow(u, .85))}; };
  const c = new THREE.Color();
  for(let i=0;i<=N;i++){ const F = frame(i/N);
    for(let j=0;j<M;j++){ const a = j/M*6.2832, ci = Math.cos(a), si = Math.sin(a), mott = Math.sin(i*2.3 + j*4.1)*Math.sin(i*.9 - j*2.7);
      c.copy(top).lerp(top2, Math.max(0, mott)); if(ci > .25) c.lerp(under, Math.min(1, (ci - .25)*2));
      push(F.p.clone().addScaledVector(F.inner, ci*F.r).addScaledVector(F.side, si*F.r), c); } }
  for(let i=0;i<N;i++) for(let j=0;j<M;j++){ const a = i*M + j, b = i*M + (j+1)%M; idx.push(a, b, a + M, b, b + M, a + M); }
  const K = 9;
  for(let k=0;k<suckN;k++){ const u = .04 + .9*(k/suckN), F = frame(u), two = u < .82, a = two ? (k % 2 ? .46 : -.46) : 0;
    const n = F.inner.clone().multiplyScalar(Math.cos(a)).addScaledVector(F.side, Math.sin(a)).normalize();
    const R = F.r*(two ? .5 : .62), o = F.p.clone().addScaledVector(n, F.r*.9);
    const e1 = F.T.clone().addScaledVector(n, -F.T.dot(n)).normalize(), e2 = new THREE.Vector3().crossVectors(n, e1);
    const ring = (rad, lift, colr)=>{ const s = []; for(let j=0;j<K;j++){ const t = j/K*6.2832; s.push(push(o.clone().addScaledVector(e1, Math.cos(t)*rad).addScaledVector(e2, Math.sin(t)*rad).addScaledVector(n, lift), colr)); } return s; };
    const r1 = ring(R, F.r*.04, rim), r2 = ring(R*.82, F.r*.3, white), r3 = ring(R*.34, F.r*.22, white), mid = push(o.clone().addScaledVector(n, F.r*.1), hole);
    for(const [p, q] of [[r1, r2], [r2, r3]]) for(let j=0;j<K;j++){ const j2 = (j+1)%K; idx.push(p[j], p[j2], q[j], p[j2], q[j2], q[j]); }
    for(let j=0;j<K;j++) idx.push(r3[j], r3[(j+1)%K], mid); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const takoArmMat = new THREE.MeshPhongMaterial({vertexColors:true, shininess:38, specular:0x553a34, side:THREE.DoubleSide});
function buildTakoArm(){                                                  // 落ちているタコ足・アイコン
  if(!window.__takoItemG) window.__takoItemG = tentacleGeo([[-.2,-.03,0],[-.07,.01,.01],[.06,.0,0],[.15,.06,0],[.13,.14,0],[.07,.12,0],[.085,.085,0]], .045, 30);
  const g = new THREE.Group(); g.add(new THREE.Mesh(window.__takoItemG, takoArmMat)); return g;
}
// --- トラフグの体: 丸い頭から細い尾の付け根へすぼまる形。背は黒っぽく、腹は白い。胸びれの後ろに白ふちの大きな黒紋。背と腹に小さなとげ ---
const TAKO_PROF = [   // 体の輪郭: 前後の位置z, 半幅, 背の高さ, 腹の深さ
  [-.70,.040,.075,.062], [-.62,.050,.072,.060], [-.50,.092,.108,.095], [-.36,.172,.182,.175], [-.18,.262,.262,.272], [.02,.312,.305,.335], [.20,.303,.290,.322], [.36,.258,.240,.262], [.48,.178,.162,.182], [.545,.108,.096,.118], [.575,.062,.052,.072]];
function takoProf(z){
  const P = TAKO_PROF, n = P.length; let i = 0; while(i < n - 2 && z > P[i+1][0]) i++;
  const a = P[Math.max(0, i-1)], b = P[i], c = P[i+1], d = P[Math.min(n-1, i+2)], u = Math.max(0, Math.min(1, (z - b[0])/(c[0] - b[0])));
  return [1, 2, 3].map(k => Math.max(.01, .5*(2*b[k] + (c[k] - a[k])*u + (2*a[k] - 5*b[k] + 4*c[k] - d[k])*u*u + (3*b[k] - a[k] - 3*c[k] + d[k])*u*u*u)));
}
function takoSurf(z, th, out){ const [w, top, bot] = takoProf(z), s = Math.sin(th), k = 1 + (out || 0); return new THREE.Vector3(Math.cos(th)*w*k, s*(s >= 0 ? top : bot)*k, z); }
function takoKit(){
  if(_takoK) return _takoK;
  let seed = 7; const R = ()=> (seed = (seed*16807) % 2147483647)/2147483647;
  const Z0 = TAKO_PROF[0][0], Z1 = TAKO_PROF[TAKO_PROF.length-1][0], N = 48, M = 40;
  const pos = [], uv = [], idx = [];
  for(let i=0;i<=N;i++) for(let j=0;j<=M;j++){ const z = Z0 + (Z1 - Z0)*i/N, q = takoSurf(z, -Math.PI/2 + j/M*6.28318); pos.push(q.x, q.y, q.z); uv.push(j/M, i/N); }
  for(let i=0;i<N;i++) for(let j=0;j<M;j++){ const a = i*(M+1) + j, c = a + M + 1; idx.push(a, a+1, c, a+1, c+1, c); }
  const body = new THREE.BufferGeometry(); body.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); body.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); body.setIndex(idx); body.computeVertexNormals();
  // 模様は体の表面の位置から塗る
  const W = 512, H = 384, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), im = c.createImageData(W, H);
  const spots = []; for(let k=0;k<120;k++){ const z = -.64 + R()*1.06, th = .02 + R()*3.1, q = takoSurf(z, th); spots.push([q.x, q.y, q.z, .012 + Math.pow(R(), 2)*.034]); }
  const blot = [-1, 1].map(s => { const q = takoSurf(-.035, s > 0 ? .28 : Math.PI - .28); return [q.x, q.y, q.z]; });
  const noise = (x, y, z)=> Math.sin(x*31 + Math.sin(y*23)*2)*Math.sin(y*37 + Math.sin(z*19)*2)*Math.sin(z*29 + Math.sin(x*17)*2);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, mix = (a, b, t)=> a + (b - a)*t;
  for(let j=0;j<H;j++){ const z = Z0 + (Z1 - Z0)*(1 - (j + .5)/H), [w, top, bot] = takoProf(z);
    for(let i=0;i<W;i++){ const th = -Math.PI/2 + (i + .5)/W*6.28318, s = Math.sin(th), x = Math.cos(th)*w, y = s*(s >= 0 ? top : bot), n = noise(x, y, z), n2 = noise(x*2.7 + 3, y*2.7, z*2.7);
      const back = clamp((s + .10 + n*.14 + n2*.06)*4.5);                                     // 背と腹の境目は少し入り組む
      const crown = clamp((s - .25)*1.6), olive = clamp(n2*1.6 + .2);
      let r = mix(236, mix(mix(88, 66, olive), 38, crown), back), g = mix(236, mix(mix(90, 70, olive), 43, crown), back), b = mix(230, mix(mix(80, 52, olive), 44, crown), back);
      let dark = 0; if(back > .3) for(const q of spots){ const d = Math.hypot(x-q[0], y-q[1], z-q[2]) + n*.008; if(d < q[3]) dark = Math.max(dark, clamp((q[3] - d)/(q[3]*.4))); }
      r = mix(r, 17, dark*.92); g = mix(g, 18, dark*.92); b = mix(b, 23, dark*.92);
      for(const q of blot){ const d = Math.hypot(x-q[0], (y-q[1])*1.08, (z-q[2])*.92) + n*.006; if(d < .118){ const ring = clamp((d - .082)/.012), edge = clamp((.118 - d)/.01);
          r = mix(r, mix(12, 232, ring), edge); g = mix(g, mix(12, 232, ring), edge); b = mix(b, mix(17, 218, ring), edge); } }
      const k = (j*W + i)*4, gr = (R() - .5)*14; im.data[k] = r + gr; im.data[k+1] = g + gr; im.data[k+2] = b + gr; im.data[k+3] = 255; } }
  c.putImageData(im, 0, 0);
  const skin = new THREE.MeshPhongMaterial({map:new THREE.CanvasTexture(cv), shininess:46, specular:0x3a4040});
  // 小さなとげ（背は黒っぽく、腹は白っぽい）
  const thorn = new THREE.ConeGeometry(.0055, .017, 4), tp = thorn.attributes.position, tix = thorn.index.array;
  const thorns = (count, th0, th1)=>{ const all = [], tri = []; let si = 0;
    for(let k=0;k<count;k++){ const z = -.3 + R()*.72, th = th0 + R()*(th1 - th0), at = takoSurf(z, th), nr = takoSurf(z, th, .2).sub(at).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), nr);
      for(let i=0;i<tp.count;i++){ const v = new THREE.Vector3(tp.getX(i), tp.getY(i), tp.getZ(i)).applyQuaternion(q).add(at); all.push(v.x, v.y, v.z); }
      for(const n of tix) tri.push(n + si); si += tp.count; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(all, 3)); g.setIndex(tri); g.computeVertexNormals(); return g; };
  // ひれ: すじ（軟条）のある膜。背びれと尾びれは黒く、しりびれは白く、胸びれは透ける
  const finTex = (from, to, ray)=>{ const t = document.createElement('canvas'); t.width = t.height = 128; const f = t.getContext('2d'), gr = f.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, from); gr.addColorStop(1, to); f.fillStyle = gr; f.fillRect(0, 0, 128, 128);
    f.strokeStyle = ray; for(let k=0;k<15;k++){ const y = 4 + k*8.6; f.lineWidth = 2; f.beginPath(); f.moveTo(0, 64 + (y - 64)*.6); f.lineTo(128, y); f.stroke(); } return new THREE.CanvasTexture(t); };
  _takoK = {body, skin, thornW:thorns(150, -2.9, -.25), thornD:thorns(90, .35, 2.8),
    texDark:finTex('rgba(46,48,42,1)', 'rgba(12,13,16,.96)', 'rgba(105,108,96,.75)'), texWhite:finTex('rgba(244,243,236,1)', 'rgba(230,232,230,.9)', 'rgba(165,168,160,.8)'), texClear:finTex('rgba(150,140,96,.92)', 'rgba(214,208,170,.5)', 'rgba(96,88,54,.85)'),
    white:new THREE.MeshLambertMaterial({color:0xe2e2da}), thornDark:new THREE.MeshLambertMaterial({color:0x3a3e34}), lip:new THREE.MeshPhongMaterial({color:0x9a9688, shininess:25}), tooth:new THREE.MeshPhongMaterial({color:0xf2eedc, shininess:90}),
    iris:new THREE.MeshPhongMaterial({color:0x8a8a3c, shininess:90, specular:0x666666}), black:new THREE.MeshPhongMaterial({color:0x05070c, shininess:140, specular:0xaaaaaa}), lid:new THREE.MeshPhongMaterial({color:0x2e332c, shininess:30}), slit:new THREE.MeshBasicMaterial({color:0x1a1a18}), flesh:new THREE.MeshPhongMaterial({color:0x8a5044, shininess:30}),
    ball:new THREE.SphereGeometry(1, 16, 12), lidG:new THREE.TorusGeometry(1, .2, 8, 24), lipG:new THREE.TorusGeometry(.034, .017, 8, 18, Math.PI), slitG:new THREE.TorusGeometry(.052, .006, 6, 16, 1.7),
    arms:[tentacleGeo([[0,0,0],[0,0.064,-0.288],[0,0.224,-0.544],[0,0.48,-0.64],[0,0.64,-0.512],[0,0.544,-0.384],[0,0.464,-0.464]], .064, 56, true), tentacleGeo([[0,0,0],[0,0.032,-0.32],[0,0,-0.672],[0,0.08,-0.96],[0,0.24,-1.024],[0,0.288,-0.88],[0,0.192,-0.848]], .058, 60, true)]};
  return _takoK;
}
// ひれの形: uは付け根から先、vは幅の向き。dirは伸びる向き
function takoFinGeo(dir, len, base, spread, sweep, round){
  const N = 8, M = 10, pos = [], uv = [], idx = [];
  for(let i=0;i<=N;i++) for(let j=0;j<=M;j++){ const u = i/N, v = j/M*2 - 1, out = u*len*(1 - round*v*v), wide = v*(base + spread*Math.pow(u, .7));
    if(dir === 'back') pos.push(0, wide, -out); else pos.push(0, dir === 'up' ? out : -out, wide - sweep*u*u);
    uv.push(u, j/M); }
  for(let i=0;i<N;i++) for(let j=0;j<M;j++){ const a = i*(M+1) + j, b = a + M + 1; idx.push(a, b, a+1, a+1, b, b+1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function takoFinMat(tex){                                            // 先の方ほど遅れてしなる
  const m = new THREE.MeshLambertMaterial({map:tex, transparent:true, side:THREE.DoubleSide}), U = {uPh:{value:0}, uAmp:{value:.02}}; m.userData = U;
  m.onBeforeCompile = sh=>{ sh.uniforms.uPh = U.uPh; sh.uniforms.uAmp = U.uAmp;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uPh; uniform float uAmp;').replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.x += sin(uPh - uv.x*2.6 + uv.y*2.2)*uAmp*uv.x;'); };
  m.customProgramCacheKey = ()=> 'takoFin';
  return m;
}
function takoArmWaveMat(){                                           // 腕は付け根から先へ波を送る
  const m = takoArmMat.clone(), U = {uT:{value:0}, uAmp:{value:.05}}; m.userData = U;
  m.onBeforeCompile = sh=>{ sh.uniforms.uT = U.uT; sh.uniforms.uAmp = U.uAmp;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; uniform float uAmp;').replace('#include <begin_vertex>', '#include <begin_vertex>\n float ad = length(position); transformed.x += sin(uT - ad*9.0)*uAmp*ad*1.6; transformed.y += sin(uT*0.8 - ad*7.0)*uAmp*ad;'); };
  m.customProgramCacheKey = ()=> 'takoArm';
  return m;
}
function buildTako(){
  const K = takoKit(), g = new THREE.Group(), bodyG = new THREE.Group(); g.add(bodyG);
  const add = (to, geo, mat, v, sx, sy, sz)=>{ const m = new THREE.Mesh(geo, mat); if(v) m.position.copy(v); m.scale.set(sx || 1, sy || sx || 1, sz || sx || 1); to.add(m); return m; };
  const V = (x, y, z)=> new THREE.Vector3(x, y, z);
  add(bodyG, K.body, K.skin); add(bodyG, K.thornW, K.white); add(bodyG, K.thornD, K.thornDark);
  for(const s of [-1, 1]){                                             // 目（頭の高い位置）・まぶた・鼻・えら穴
    const th = s > 0 ? .62 : Math.PI - .62, at = takoSurf(.375, th), nr = takoSurf(.375, th, .2).sub(at).normalize();
    add(bodyG, K.ball, K.iris, at.clone().addScaledVector(nr, -.012), .046); add(bodyG, K.ball, K.black, at.clone().addScaledVector(nr, .022), .022);
    const lid = add(bodyG, K.lidG, K.lid, at.clone().addScaledVector(nr, .006), .047, .047, .06); lid.quaternion.setFromUnitVectors(V(0, 0, 1), nr);
    add(bodyG, K.ball, K.lip, takoSurf(.485, s > 0 ? .75 : Math.PI - .75, .04), .013, .02, .013);
    const sl = add(bodyG, K.slitG, K.slit, takoSurf(.165, s > 0 ? -.05 : Math.PI + .05, .025)); sl.rotation.set(0, s*Math.PI/2, -.85, 'YXZ'); }
  // 口: 上下の板のような歯（くちばし状）と、厚いくちびる
  add(g, K.ball, K.slit, V(0, -.012, .562), .042, .034, .02);
  add(g, K.lipG, K.lip, V(0, -.004, .583), 1.1, .85, 1);
  add(g, K.ball, K.tooth, V(0, .001, .576), .026, .012, .012);
  const jaw = new THREE.Group(); jaw.position.set(0, -.016, .535); g.add(jaw);
  const lip2 = add(jaw, K.lipG, K.lip, V(0, -.008, .046), 1.05, .8, 1); lip2.rotation.z = Math.PI;
  add(jaw, K.ball, K.tooth, V(0, -.005, .04), .024, .011, .012);
  const fin = (to, geo, tex, v)=>{ const hold = new THREE.Group(); hold.position.copy(v); const m = new THREE.Mesh(geo, takoFinMat(tex)); hold.add(m); to.add(hold); return {hold, m, U:m.material.userData}; };
  const dorsal = fin(bodyG, takoFinGeo('up', .215, .085, .012, .12, .22), K.texDark, V(0, takoProf(-.34)[1] - .022, -.34));
  const anal = fin(bodyG, takoFinGeo('down', .195, .072, .012, .11, .22), K.texWhite, V(0, -takoProf(-.35)[2] + .022, -.35));
  const pects = [-1, 1].map(s => { const F = fin(bodyG, takoFinGeo('back', .165, .045, .058, 0, .24), K.texClear, takoSurf(.12, s > 0 ? -.08 : Math.PI + .08, .01)); F.s = s; return F; });
  const tail = fin(g, takoFinGeo('back', .29, .068, .085, 0, .07), K.texDark, V(0, .006, -.69));
  const arms = [[.75, 0], [2.3, 1], [3.14, 0], [-2.3, 1], [-.75, 0], [1.55, 1]].map(([a, v], i)=>{           // タコの腕は尾の付け根のまわりから
    const hold = new THREE.Group(); hold.position.set(Math.sin(a)*.052, Math.cos(a)*.062, -.47); hold.rotation.z = -a; const m = new THREE.Mesh(K.arms[v], takoArmWaveMat()); hold.add(m); g.add(hold); return {hold, m, a, ph:i*1.3, U:m.material.userData}; });
  const o = {g, bodyG, jaw, dorsal, anal, pects, tail, arms};
  takoAnim(o, {ph:0, fast:0, turn:0, puff:0, bite:0, whip:0, t:0});
  return o;
}
// --- 泳ぎ方: フグは体をほとんど曲げない。ふだんは背びれとしりびれを同じ向きに振ってこぎ、胸びれを細かくはためかせて向きを保つ。速いときは尾びれを広げて打ち、胸びれは体につける ---
function takoAnim(o, a){
  const f = a.fast, s = Math.sin(a.ph);
  o.dorsal.hold.rotation.z = s*(.34 + .16*f); o.anal.hold.rotation.z = -s*(.34 + .16*f);
  o.dorsal.U.uPh.value = o.anal.U.uPh.value = a.ph; o.dorsal.U.uAmp.value = o.anal.U.uAmp.value = .03 + .015*f;
  for(const P of o.pects){ const open = (.62 + .3*Math.sin(a.t*13 + (P.s > 0 ? 0 : 1.4)))*(1 - f) + .1*f; P.hold.rotation.y = -P.s*open; P.U.uPh.value = a.t*19; P.U.uAmp.value = .034*(1 - f) + .004; }
  o.tail.hold.rotation.y = a.turn*.55 + Math.sin(a.ph*1.15 + 1)*(.06 + .46*f);
  o.tail.m.scale.y = .72 + .38*f + .2*Math.abs(a.turn);                  // ふだんは尾びれをすぼめている
  o.tail.U.uPh.value = a.ph*1.15; o.tail.U.uAmp.value = .012 + .04*f;
  const k = a.puff; o.bodyG.scale.set(1 + .34*k, 1 + .34*k, 1 - .04*k);   // おどろくと水を吸ってふくらむ
  o.jaw.rotation.x = .06 + .03*Math.sin(a.t*3.2) + a.bite*.75;           // えら呼吸で口が小さく動き、かむときは大きく開く
  for(let i=0;i<o.arms.length;i++){ const A = o.arms[i], w = Math.sin(a.t*2.2 + A.ph), use = a.whip && (i % 2 === 0) ? a.whip : 0;
    A.m.rotation.x = (w*.14 - f*.42*(1 - use)) - use*3.0; A.m.rotation.y = Math.sin(a.t*1.6 + A.ph*2)*.14*(1 - use);
    A.m.scale.set(1, 1 - use*.75, 1 + use*1.9); A.U.uT.value = a.t*(3.2 + 4*f) + A.ph; A.U.uAmp.value = (.055 - .02*f)*(1 - use); }
}
const takoWaterOK = (x, z)=> WATER - heightAt(x, z) >= TAKO_DEPTH;
function makeTako(x, z){
  const o = buildTako(), sc = rndS(1.35, 1.5); scene.add(o.g); o.g.scale.setScalar(sc);
  const bed = heightAt(x, z), c = {kind:'tako', name:'タコフグ', hp:TAKO_HP, maxHp:TAKO_HP, dead:false, deadT:0, x, z, y:bed + Math.max(.8, (WATER - bed)*rndS(.2, .6)), h:rndS(0, 6.28), baseScale:sc, g:o.g, mesh:o.g, o, flash:0, kb:null, barT:0, tx:x, tz:z, tt:0, cd:1, att:null, provoked:false, ph:rndS(0, 6.3)};
  takos.push(c); return c;
}
function spawnTakoNear(){
  const px = player.pos.x, pz = player.pos.z; if(seaD(px, pz) < -200) return;
  for(let i=0;i<60;i++){
    const a = Math.random() < .7 ? Math.atan2(SEA_DIR.z, SEA_DIR.x) + rndS(-1.3, 1.3) : rndS(0, 6.28), r = rndS(NO_SPAWN, 110); let x = px + Math.cos(a)*r, z = pz + Math.sin(a)*r;
    if(i > 25){ const push = rndS(30, 160); x += SEA_DIR.x*push; z += SEA_DIR.z*push; }
    const d = Math.hypot(x - px, z - pz); if(d < NO_SPAWN || d > 150 || !takoWaterOK(x, z) || takos.some(m => !m.dead && Math.hypot(m.x - x, m.z - z) < 14)) continue;
    return makeTako(x, z);
  }
}
function updateTako(c, dt, t){
  const o = c.o;
  if(c.dead){ c.deadT += dt; c.y = Math.min(WATER - .1, c.y + dt*.5); c.g.rotation.z += (Math.PI - c.g.rotation.z)*Math.min(1, dt*3); c.g.position.set(c.x, c.y, c.z);
    if(c.deadT > 3){ const k = Math.max(0, 1 - (c.deadT - 3)); c.g.scale.setScalar(c.baseScale*k); if(k <= 0){ scene.remove(c.g); c.gone = true; } } return; }
  c.cd -= dt; c.tt -= dt; c.flash = Math.max(0, c.flash - dt);
  const px = player.pos.x, pz = player.pos.z, feet = player.pos.y - EYE, inW = !pstat.dead && feet < WATER - .4;
  const aimY = Math.max(feet + .3, Math.min(player.pos.y - .2, c.y)), dx = px - c.x, dz = pz - c.z, dh = Math.hypot(dx, dz), d = Math.hypot(dh, aimY - c.y);
  const chase = inW && (d < 14 || (c.provoked && d < 30));
  let spd = 0, want = c.h, wy = c.y;
  if(chase){ want = Math.atan2(dx, dz); wy = aimY; if(d > 1.0*c.baseScale) spd = c.att ? .6 : 2.9; }
  else { c.provoked = false;
    c.rest = Math.max(0, (c.rest || 0) - dt);
    if(c.tt <= 0 || Math.hypot(c.tx - c.x, c.tz - c.z) < .8){ c.tt = rndS(5, 11); c.rest = rndS(1, 3.5); for(let i=0;i<10;i++){ const a = rndS(0, 6.28), r = rndS(3, 12), x = c.x + Math.cos(a)*r, z = c.z + Math.sin(a)*r; if(takoWaterOK(x, z)){ c.tx = x; c.tz = z; break; } } }
    want = Math.atan2(c.tx - c.x, c.tz - c.z); spd = c.rest > 0 ? 0 : .8; const bed = heightAt(c.x, c.z); wy = bed + Math.max(.8, (WATER - bed)*(.35 + .2*Math.sin(t*.21 + c.ph))); }
  let da = want - c.h; da = Math.atan2(Math.sin(da), Math.cos(da)); c.h += da*Math.min(1, dt*(chase ? 3.5 : 1.8));
  c.v = (c.v || 0) + (spd - (c.v || 0))*Math.min(1, dt*(chase && spd < (c.v || 0) ? 9 : 2.2)); spd = c.v;
  const nx = c.x + Math.sin(c.h)*spd*dt, nz = c.z + Math.cos(c.h)*spd*dt;
  if(WATER - heightAt(nx, nz) > (chase ? 1.2 : TAKO_DEPTH)){ c.x = nx; c.z = nz; } else c.tt = 0;          // ふだんは深い所から出ない（追うときは浅瀬の手前まで）
  if(c.kb){ c.kb.t -= dt; c.x += c.kb.x*dt; c.z += c.kb.z*dt; if(c.kb.t <= 0) c.kb = null; }
  c.y += (wy - c.y)*Math.min(1, dt*1.4); c.y = Math.max(heightAt(c.x, c.z) + .42*c.baseScale, Math.min(WATER - .3*c.baseScale, c.y));
  if(chase && !c.att && c.cd <= 0){ if(d < 1.15*c.baseScale) c.att = {type:'bite', t:0, done:false}; else if(d < 2.8*c.baseScale) c.att = {type:'whip', t:0, done:false}; }
  let lunge = 0, whip = 0;
  if(c.att){ const A = c.att; A.t += dt; const u = A.t/(A.type === 'bite' ? .55 : .9), s = Math.sin(Math.min(1, u)*Math.PI);
    if(A.type === 'bite') lunge = s; else whip = s;
    if(!A.done && u > .5){ A.done = true; const reach = (A.type === 'bite' ? 1.3 : 3.1)*c.baseScale; if(d < reach){ pstat.inv = Math.min(pstat.inv, .2); hurtPlayer(A.type === 'bite' ? TAKO_BITE : TAKO_WHIP, c); } Snd.sfx(A.type === 'bite' ? 'hit' : 'swing', .7); }
    if(u >= 1){ c.att = null; c.cd = rndS(1.3, 2.2); } }
  const far = Math.hypot(dx, dz) > 90; c.g.visible = !far; if(far) return;
  c.g.position.set(c.x + Math.sin(c.h)*lunge*.45, c.y + Math.sin(t*1.7 + c.ph)*.05, c.z + Math.cos(c.h)*lunge*.45);
  c.g.rotation.set(chase ? Math.max(-.6, Math.min(.6, -Math.atan2(aimY - c.y, Math.max(.3, dh)))) : 0, c.h, 0, 'YXZ');
  c.g.scale.setScalar(c.baseScale*(c.flash > 0 ? 1.08 : 1));
  c.fast = (c.fast || 0) + (Math.max(0, Math.min(1, (spd - 1.1)/1.6)) - (c.fast || 0))*Math.min(1, dt*4);
  c.turn = (c.turn || 0) + (Math.max(-1, Math.min(1, -da*1.4)) - (c.turn || 0))*Math.min(1, dt*4);
  c.fph = (c.fph || c.ph) + dt*(7 + spd*3.2 + Math.abs(c.turn)*4);
  c.puffT = Math.max(0, (c.puffT || 0) - dt);
  c.puff = (c.puff || 0) + ((c.puffT > 0 ? 1 : 0) - (c.puff || 0))*Math.min(1, dt*(c.puffT > 0 ? 7 : 1.6));
  c.g.rotation.y += Math.sin(c.fph*1.15)*.05*c.fast;                       // 尾を打つ反動で頭がわずかに振れる
  takoAnim(o, {ph:c.fph, fast:c.fast, turn:c.turn, puff:c.puff, bite:lunge, whip, t:t + c.ph});
}
function updateTakos(dt, t, active){
  for(const c of takos){ if(c.gone) continue; if(!c.dead && Math.hypot(c.x - player.pos.x, c.z - player.pos.z) > 185){ scene.remove(c.g); c.gone = true; } else if(active || c.dead) updateTako(c, dt, t); }
  for(let i=takos.length-1;i>=0;i--) if(takos[i].gone) takos.splice(i, 1);
  if(!active) return;
  takoSpawnT -= dt; if(takoSpawnT <= 0){ takoSpawnT = 3; if(takos.filter(c => !c.dead).length < TAKO_MAX) spawnTakoNear(); }
}

// ===== スライムを倒すと、水のマナが5つ散る =====
const manaBits = [];
let _mbK = null;
function scatterMana(c){
  if(!_mbK) _mbK = {geo:new THREE.SphereGeometry(1, 10, 8), core:new THREE.MeshBasicMaterial({color:0xd8f6ff}), glow:new THREE.MeshBasicMaterial({color:0x2a9cff, transparent:true, opacity:.5, blending:THREE.AdditiveBlending, depthWrite:false})};
  const base = Math.random()*6.28;
  for(let i=0;i<5;i++){
    const a = base + i*1.2566, r = 1.6 + Math.random()*1.2, m = new THREE.Mesh(_mbK.geo, _mbK.core), g = new THREE.Mesh(_mbK.geo, _mbK.glow);
    m.scale.setScalar(.07); g.scale.setScalar(2.6); m.add(g); scene.add(m);
    manaBits.push({m, x:c.x, z:c.z, y:c.y + .5, vx:Math.cos(a)*r*1.6, vz:Math.sin(a)*r*1.6, vy:3 + Math.random()*1.5, t:0, ph:Math.random()*6});
  }
}
function updateManaBits(dt, t){
  if(!playing || bagOpen) return;
  for(let i=manaBits.length-1;i>=0;i--){ const b = manaBits[i]; b.t += dt;
    const k = Math.max(0, 1 - dt*2); b.x += b.vx*dt; b.z += b.vz*dt; b.vx *= k; b.vz *= k;
    const rest = Math.max(heightAt(b.x, b.z), WATER) + .7 + Math.sin(t*2 + b.ph)*.15; b.vy -= 9*dt; b.y += b.vy*dt; if(b.y < rest){ b.y += (rest - b.y)*Math.min(1, dt*6); b.vy = 0; }
    b.m.position.set(b.x, b.y, b.z);
    const got = b.t > .6 && !pstat.dead && Math.hypot(player.pos.x - b.x, player.pos.z - b.z) < 1.5 && Math.abs(player.pos.y - EYE*.5 - b.y) < 2.2;
    if(got){ inv.wmana = (inv.wmana || 0) + 1; renderGear(); burst(b.m.position.clone(), 0x4ac8ff, 10, 2.4); Snd.sfx('pick'); }
    if(got || b.t > 120){ scene.remove(b.m); manaBits.splice(i, 1); }
  }
}

// ===== タコ足を腕に着ける: 手の届く距離がのびる =====
let _tkRig = null, _tkObj = null, _tkFP = null;
function takoWear(t){
  const on = !!inv.takoOn, rig = playerRig;
  if(_tkObj && (!on || rig !== _tkRig)){ _tkObj.parent.remove(_tkObj); _tkObj = null; }
  if(on && !_tkObj && rig && rig.by && rig.by.foreArmL){ const L = limbEnd(rig, 'foreArmL');
    if(L){ const w = L.wrist.ctr.clone(), hand = L.hand.ctr.clone(), ax = w.clone().normalize(), side = new THREE.Vector3(0, 0, 1).cross(ax).normalize(), up = new THREE.Vector3().crossVectors(ax, side), l = w.length(), P = [];
      for(let i=0;i<=22;i++){ const u = i/22, a = u*15, r = .052 - u*.012; P.push(ax.clone().multiplyScalar(l*u*1.05).addScaledVector(side, Math.cos(a)*r).addScaledVector(up, Math.sin(a)*r).toArray()); }
      for(const [k, s] of [[.08, .05], [.18, .02], [.24, -.04], [.19, -.07]]) P.push(hand.clone().addScaledVector(ax, k).addScaledVector(side, s).toArray());      // 先は手の先へ伸びて、くるりと巻く
      _tkObj = new THREE.Mesh(tentacleGeo(P, .032, 70), takoArmMat); _tkObj.frustumCulled = false; rig.by.foreArmL.add(_tkObj); _tkRig = rig; } }
  if(on && !_tkFP){ _tkFP = new THREE.Mesh(tentacleGeo([[-.34,-.4,-.3],[-.27,-.27,-.45],[-.2,-.2,-.6],[-.13,-.2,-.74],[-.11,-.14,-.82],[-.16,-.11,-.8],[-.17,-.15,-.77]], .045, 40), takoArmMat); _tkFP.frustumCulled = false; camera.add(_tkFP); }
  if(_tkFP){ _tkFP.visible = on && viewMode === 0 && !bagOpen && !pstat.dead && !inv.bowEq;
    const s = heldSwing > 0 && heldMax > 0 ? Math.sin((1 - heldSwing/heldMax)*Math.PI) : 0; _tkFP.position.set(s*.08, s*.05 + Math.sin(t*2.2)*.006, -s*.35); _tkFP.rotation.z = -s*.35; }
}
function takoToggle(){
  if(inv.takoOn){ inv.takoOn = 0; inv.tako++; toast('タコ足を外した'); }
  else if(inv.tako > 0){ inv.tako--; inv.takoOn = 1; toast('タコ足を腕に着けた'); }
  else return;
  Snd.sfx('pick'); renderGear(); renderBag();
}
function takoBagRow(){
  const up = document.getElementById('upg'); if(!up || !(inv.tako > 0 || inv.takoOn)) return;
  up.insertAdjacentHTML('beforeend', '<div class="urow"><span>' + icoImg('tako', 26) + 'タコ足 <small>×' + inv.tako + (inv.takoOn ? '　腕に装備中' : '') + '</small></span><span><button id="takoEat" ' + (inv.tako > 0 ? '' : 'disabled') + '>食べる</button> <button id="takoWearBtn">' + (inv.takoOn ? '外す' : '腕に着ける') + '</button></span></div>');
  document.getElementById('takoEat').onclick = ()=> eat('tako');
  document.getElementById('takoWearBtn').onclick = takoToggle;
}
`;
rep("// ---- 引き絞りと発射 ----", code + "\n// ---- 引き絞りと発射 ----");

// 攻撃対象・位置・大きさ・倒したとき
rep("const targetsList = ()=> mmAll()", "const targetsList = ()=> takos.filter(k=>!k.dead).concat(mmAll())");
rep("const centerOf = c => c.kind === 'mermaid' ?", "const centerOf = c => c.kind === 'tako' ? new THREE.Vector3(c.x, c.y, c.z) : c.kind === 'mermaid' ?");
rep("const radiusOf = c => c.kind === 'mermaid' ?", "const radiusOf = c => c.kind === 'tako' ? .55*c.baseScale : c.kind === 'mermaid' ?");
rep("else if(c.kind === 'flower'){ burst(centerOf(c), c.variant.burst, 30, 4);", "else if(c.kind === 'tako'){ burst(centerOf(c), 0xc4705a, 18, 3); burst(centerOf(c), 0xdff4ff, 14, 2.4); Snd.sfx('splash'); for(let i=0, n=2+Math.floor(Math.random()*3); i<n; i++) dropItem('fish', c.x, WATER, c.z, true); dropItem('tako', c.x, WATER, c.z, true); }\n  else if(c.kind === 'flower'){ burst(centerOf(c), c.variant.burst, 30, 4);");
rep("const pts = c.kind === 'mermaid' ? 0 :", "const pts = c.kind === 'tako' ? TAKO_SCORE : c.kind === 'mermaid' ? 0 :");
rep("if(c.kind === 'slime'){ burst(centerOf(c), 0x7fd8ff, 30, 4); Snd.sfx('squish'); }", "if(c.kind === 'slime'){ burst(centerOf(c), 0x7fd8ff, 30, 4); Snd.sfx('squish'); scatterMana(c); }");
rep("if(c.kind === 'koi'){ Snd.sfx('splash'); c.fleeT = 3;", "if(c.kind === 'tako'){ c.provoked = true; c.puffT = 3; }\n  if(c.kind === 'koi'){ Snd.sfx('splash'); c.fleeT = 3;");
rep("p.y += c.kind === 'rfish' ? .25 :", "p.y += c.kind === 'tako' ? .4*c.baseScale + .15 : c.kind === 'rfish' ? .25 :");
// 毎コマの更新
rep("updateMermaids(dt, t); updateDrops(dt, t); fsUpdate(dt, t);", "updateMermaids(dt, t); updateDrops(dt, t); fsUpdate(dt, t); updateTakos(dt, t, playing && !bagOpen); updateManaBits(dt, t); takoWear(t);");
// アイテム: 落ちる形・アイコン・持ち物スロット・バッグ・リーチ
rep("const mesh = type === 'meat' ? buildMeat() :", "const mesh = type === 'tako' ? buildTakoArm() : type === 'meat' ? buildMeat() :");
rep("else if(type === 'fish'){ o = buildFish(); rot = [.5,-.4,0]; }", "else if(type === 'fish'){ o = buildFish(); rot = [.5,-.4,0]; }\n    else if(type === 'tako'){ o = buildTakoArm(); rot = [.2,.25,.55]; }");
rep("corn:'トウモロコシ', camp:'焚き火'}[id] || ''", "corn:'トウモロコシ', camp:'焚き火', tako:'タコ足'}[id] || ''");
rep("'apple','carrot','corn','camp'].concat(fsOrder())", "'apple','carrot','corn','camp','tako'].concat(fsOrder())");
rep("return ['meat','fish','potion','apple','carrot','corn'].indexOf(id) >= 0;", "return ['meat','fish','potion','apple','carrot','corn','tako'].indexOf(id) >= 0;");
rep("hbCraftRow(); armorCraftRow(); fsCraftRow();", "hbCraftRow(); armorCraftRow(); fsCraftRow(); takoBagRow();");
rep("const reachNow = ()=> REACH_BARE + (inv.equipped ? wpn().reach : 0);", "const reachNow = ()=> REACH_BARE + (inv.equipped ? wpn().reach : 0) + (inv.takoOn ? 1.5 : 0);");
rep("HEAL.apple = 2; FOODNAME.apple = 'リンゴ'; inv.apple = 0;", "HEAL.apple = 2; FOODNAME.apple = 'リンゴ'; inv.apple = 0;\nHEAL.tako = 4; FOODNAME.tako = 'タコ足'; inv.tako = 0; inv.takoOn = 0;");
// 人魚の歌で魅了されていても、通常攻撃（剣・素手・弓）はできる。必殺技は今までどおり使えない
rep('pstat.atkCd > 0 || mmLured()) return;', 'pstat.atkCd > 0) return;');
rep('if(!inv.bowEq || BW.cd > 0 || mmLured()) return;', 'if(!inv.bowEq || BW.cd > 0) return;');
fs.writeFileSync(f, h);
