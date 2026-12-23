// ===== 川と池の小魚: ウグイ・オイカワ・フナ（patch76）。群れで泳ぐ =====
// ※ 前のほうのコードから呼ばれるので、関数宣言と var だけで書く
// 調べた特徴: ウグイ=細長く銀色、背は暗い。ひげはない。産卵期は体側に朱色のすじ。 オイカワ=オスは尻びれが大きく、青緑とピンクの婚姻色。 フナ=体高があり、ひげがない。黄みがかった灰褐色。
var _rfC;
function rfSpec(sp){                                                       // t, top, bot: 体の輪郭（全長に対する比）
  const T = [0, .05, .12, .23, .38, .54, .72, .86, 1];
  return {
    ugui:  {name:'ウグイ',   len:.56, T, top:[.006,.03,.055,.08,.098,.088,.058,.038,.042], bot:[.012,.032,.05,.074,.092,.082,.05,.034,.04], w:.062, sc:52, dors:[.44,.6,.12,.65], anal:[.66,.77,.085,.5], fork:.55},
    oikawa:{name:'オイカワ', len:.44, T, top:[.006,.032,.058,.084,.102,.09,.058,.036,.04],  bot:[.012,.034,.056,.086,.108,.096,.058,.036,.04], w:.058, sc:46, dors:[.43,.58,.13,.6],  anal:[.6,.79,.165,.1],  fork:.6},
    funa:  {name:'フナ',     len:.45, T, top:[.01,.046,.088,.143,.17,.152,.096,.06,.064],   bot:[.012,.038,.07,.112,.136,.122,.08,.054,.062], w:.078, sc:32, dors:[.36,.74,.09,.3],  anal:[.68,.79,.085,.3],  fork:.32}
  }[sp];
}
function rfAt(T, A, t){                                                    // なめらかな補間
  let i = 0; while(i < T.length-2 && t > T[i+1]) i++;
  const k = Math.min(1, Math.max(0, (t - T[i])/(T[i+1] - T[i]))), p0 = A[Math.max(0,i-1)], p1 = A[i], p2 = A[i+1], p3 = A[Math.min(A.length-1,i+2)];
  return Math.max(0, .5*(2*p1 + (p2-p0)*k + (2*p0-5*p1+4*p2-p3)*k*k + (3*p1-p0-3*p2+p3)*k*k*k));
}
function rfColor(sp, male, t, s){                                          // t: 鼻先0→尾の付け根1、s: 背+1→腹-1
  const sm = (a,b,x)=>{ const k = Math.min(1, Math.max(0, (x-a)/(b-a))); return k*k*(3-2*k); };
  const mix = (p,q,k)=> [p[0]+(q[0]-p[0])*k, p[1]+(q[1]-p[1])*k, p[2]+(q[2]-p[2])*k];
  const band = (mid, w)=> Math.max(0, 1 - Math.abs(s - mid)/w);
  let c;
  if(sp === 'ugui'){ c = mix([.93,.92,.86], [.66,.68,.62], sm(-.5,.1,s)); c = mix(c, [.36,.37,.24], sm(.25,.55,s)); c = mix(c, [.13,.15,.09], sm(.6,.9,s)); c = mix(c, [.2,.2,.17], band(.14,.13)*.6*sm(.2,.35,t));
    if(male){ const k = sm(.1,.22,t)*(1 - sm(.82,.96,t)); c = mix(c, [.88,.36,.1], band(-.22,.16)*k); c = mix(c, [.1,.1,.09], band(-.02,.1)*k*.6); c = mix(c, [.85,.34,.1], band(-.62,.12)*k*.8); } }
  else if(sp === 'oikawa'){ c = mix([.95,.95,.93], [.72,.77,.78], sm(-.45,.15,s)); c = mix(c, [.33,.45,.36], sm(.35,.65,s)); c = mix(c, [.12,.2,.16], sm(.7,.95,s));
    if(male){ const body = sm(.18,.3,t)*(1 - sm(.88,.98,t)); c = mix(c, [.12,.62,.62], body*(1 - sm(.3,.7,s))*sm(-.85,-.5,s)*.7);
      const bar = sm(.35,.85, Math.sin(t*44 + s*2.6 + Math.sin(s*5)*.7)); c = mix(c, [.93,.42,.5], bar*body*sm(-.75,-.4,s)*(1 - sm(.15,.45,s))*.9);
      if(t < .2) c = mix(c, [.86,.42,.24], (1 - sm(-.15,.25,s))*.75); if(t < .17) c = mix(c, [.1,.14,.13], sm(.05,.3,s)*.6); } }
  else { c = mix([.86,.8,.6], [.66,.57,.31], sm(-.6,-.05,s)); c = mix(c, [.38,.33,.15], sm(.2,.55,s)); c = mix(c, [.16,.15,.08], sm(.65,.95,s)); }
  return c;
}
function rfTex(sp, male){                                                  // うろこ・側線・えらぶた・口を描いた体の模様
  const S = rfSpec(sp), W = 512, H = 256, cv = document.createElement('canvas'), bv = document.createElement('canvas'); cv.width = bv.width = W; cv.height = bv.height = H;
  const c = cv.getContext('2d'), b = bv.getContext('2d'), im = c.createImageData(W, H), bm = b.createImageData(W, H);
  const hs = (x, y)=>{ const q = Math.sin(x*127.1 + y*311.7)*43758.5453; return q - Math.floor(q); };
  const cols = S.sc, rows = Math.round(S.sc*.72);
  for(let py=0;py<H;py++){ const v = 1 - (py+.5)/H, a = v*6.2832, s = Math.sin(a), side = Math.cos(a) !== 0;
    for(let px=0;px<W;px++){ const t = (px+.5)/W;
      let k = rfColor(sp, male, t, s), bump = 130;
      const gill = .215 - .045*s*s;
      if(t > gill && side){                                                // うろこ: 後ろへ重なる扇形
        const col = Math.floor(t*cols), q = v*rows*2 + (col & 1)*.5, fx = t*cols - col, fy = q - Math.floor(q) - .5, d = Math.hypot(fx - .15, fy*1.5);
        const edge = Math.max(0, 1 - Math.abs(d - .82)/.2), hi = Math.max(0, 1 - Math.hypot(fx - .45, fy)*2.2), jit = hs(col, Math.floor(q));
        const fade = 1 - .5*Math.max(0, -s - .6)/.4;
        k = k.map(x=> x*(1 - edge*.3*fade)*(.92 + .16*jit) + hi*.09*(1 - Math.max(0, s)));
        bump = 180 - 110*edge - 40*fx;
        const ll = -.02 - .22*Math.sin(Math.min(1, (t - gill)*2.2)*Math.PI/2)*(1 - t*.8);              // 側線
        if(Math.abs(s - ll) < .032 && fx > .25 && fx < .75){ k = k.map(x=> x*.55); bump = 80; }
      } else {                                                             // 頭はなめらか
        k = k.map(x=> x*(.95 + .1*hs(Math.floor(t*200), Math.floor(v*200))));
        const d = Math.abs(t - gill); if(d < .006){ k = k.map(x=> x*.5); bump = 60; } else if(d < .02 && t < gill){ k = k.map(x=> x*1.14); bump = 190; }      // えらぶた
        if(t < .075 && Math.abs(s - (-.1 - t*3.2)) < .07){ k = k.map(x=> x*.38); bump = 70; }          // 口
        if(Math.abs(t - .045) < .007 && s > .42 && s < .62) k = k.map(x=> x*.4);                       // 鼻孔
      }
      const i = (py*W + px)*4; im.data[i] = Math.min(255, k[0]*255); im.data[i+1] = Math.min(255, k[1]*255); im.data[i+2] = Math.min(255, k[2]*255); im.data[i+3] = 255;
      bm.data[i] = bm.data[i+1] = bm.data[i+2] = bump; bm.data[i+3] = 255;
    } }
  c.putImageData(im, 0, 0); b.putImageData(bm, 0, 0);
  const map = new THREE.CanvasTexture(cv), bump = new THREE.CanvasTexture(bv); map.anisotropy = bump.anisotropy = 4;
  return new THREE.MeshPhongMaterial({map, bumpMap:bump, bumpScale:.0022, shininess:75, specular:0x8a959a, side:THREE.DoubleSide});
}
function rfShared(){
  if(_rfC) return _rfC;
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c = cv.getContext('2d');      // ひれ: 半透明の膜と条
  const gr = c.createLinearGradient(0, 64, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,.45)'); c.fillStyle = gr; c.fillRect(0, 0, 256, 64);
  for(let i=0;i<=20;i++){ const x = i*12.8; c.strokeStyle = 'rgba(95,90,75,.9)'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, 64); c.lineTo(x, 0); c.stroke(); c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, 30); c.lineTo(x + 5, 0); c.stroke(); }
  const ft = new THREE.CanvasTexture(cv);
  return _rfC = {
    fin: new THREE.MeshPhongMaterial({vertexColors:true, map:ft, transparent:true, opacity:.9, shininess:40, side:THREE.DoubleSide, depthWrite:false}),
    skin: {}, ball: new THREE.SphereGeometry(1, 14, 10),
    iris: new THREE.MeshPhongMaterial({color:0xd9c58a, shininess:90}), irisR: new THREE.MeshPhongMaterial({color:0xe0793a, shininess:90}),
    pupil: new THREE.MeshPhongMaterial({color:0x07070a, shininess:160, specular:0xffffff}), glint: new THREE.MeshBasicMaterial({color:0xffffff})
  };
}
function rfFish(sp, male){
  const S = rfSpec(sp), L = S.len, M = rfShared(), key = sp + (male ? 'm' : 'f'), g = new THREE.Group();
  const zOf = t=> L*(.5 - t*.8), top = t=> rfAt(S.T, S.top, t)*L, bot = t=> rfAt(S.T, S.bot, t)*L;
  const wid = t=> rfAt(S.T, [.008,.55,.8,.97,1,.86,.52,.24,.1], t)*S.w*L;
  const geo = (pos, idx, uv, col)=>{ const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); if(col) q.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); q.setIndex(idx); q.computeVertexNormals(); q.userData.base = Float32Array.from(pos); return q; };
  { const pos = [], uv = [], idx = [], N = 44, R = 28;
    for(let i=0;i<=N;i++){ const t = i/N, hi = top(t), lo = bot(t), w = wid(t); for(let j=0;j<=R;j++){ const a = j/R*6.2832, cs = Math.cos(a), sn = Math.sin(a);
      pos.push(Math.sign(cs)*Math.pow(Math.abs(cs), .9)*w, sn >= 0 ? sn*hi : sn*lo, zOf(t)); uv.push(t, j/R); } }
    for(let i=0;i<N;i++) for(let j=0;j<R;j++){ const a = i*(R+1) + j, b = a + R + 1; idx.push(a, a+1, b, a+1, b+1, b); }
    g.add(new THREE.Mesh(geo(pos, idx, uv), M.skin[key] || (M.skin[key] = rfTex(sp, male)))); }
  { const pos = [], uv = [], idx = [], col = [];
    const colors = sp === 'funa' ? [[.4,.35,.18],[.55,.48,.26]] : sp === 'oikawa' ? (male ? [[.5,.55,.48],[.93,.5,.4]] : [[.55,.58,.52],[.82,.82,.74]]) : male ? [[.4,.4,.28],[.9,.55,.25]] : [[.42,.42,.3],[.7,.7,.55]];
    const fin = (n, base, tip, warm, rays)=>{                              // base(u)・tip(u) の間に膜を張る
      const o = pos.length/3, V = 4;
      for(let i=0;i<=n;i++){ const u = i/n, p = base(u), q = tip(u); for(let j=0;j<=V;j++){ const v = j/V; pos.push(p[0] + (q[0]-p[0])*v, p[1] + (q[1]-p[1])*v, p[2] + (q[2]-p[2])*v); uv.push(u*(rays || 1), v);
        const k = warm ? v : v*.35; col.push(...[0,1,2].map(m=> colors[0][m] + (colors[1][m] - colors[0][m])*k)); } }
      for(let i=0;i<n;i++) for(let j=0;j<V;j++){ const a = o + i*(V+1) + j, b = a + V + 1; idx.push(a, b, a+1, a+1, b, b+1); }
    };
    const z1 = zOf(1), span = Math.max(top(1), bot(1));
    fin(20, u=>{ const w = 1 - 2*u; return [0, w > 0 ? w*top(.97) : w*bot(.97), zOf(.97)]; },                      // 尾びれ（二股）
      u=>{ const w = 1 - 2*u, a = Math.abs(w); return [0, Math.sign(w)*Math.pow(a, .8)*(span + L*.075), z1 - L*(.2*(1 - S.fork) + .2*S.fork*Math.pow(a, 1.3)) + L*.03*Math.pow(a, 6)]; }, false, 1);
    { const [a, b, h, drop] = S.dors;                                      // 背びれ
      fin(14, u=>{ const t = a + (b - a)*u; return [0, top(t)*.97, zOf(t)]; }, u=>{ const t = a + (b - a)*u; return [0, top(t) + L*h*(1 - drop*u)*(u < .1 ? .75 + u*2.5 : 1), zOf(t) - L*(.04 + .03*u)]; }, false, .8); }
    { const [a, b, h, drop] = S.anal;                                      // 尻びれ（オイカワのオスは長く伸びる）
      const hh = sp === 'oikawa' && !male ? h*.55 : h;
      fin(12, u=>{ const t = a + (b - a)*u; return [0, -bot(t)*.97, zOf(t)]; }, u=>{ const t = a + (b - a)*u; return [0, -bot(t) - L*hh*(1 - drop*u*.8)*(sp === 'ugui' ? 1 - .38*Math.sin(Math.PI*u) : 1), zOf(t) - L*(.05 + (sp === 'oikawa' && male ? .08*u : .02))]; }, sp === 'oikawa', .7); }
    for(const sg of [-1,1]){
      fin(8, u=> [sg*wid(.24)*.93, -bot(.24)*(.28 + .36*u), zOf(.235 + .015*u)], u=> [sg*(wid(.24) + L*.06*(1 - u*.3)), -bot(.3)*(.3 + .75*u), zOf(.235) - L*(.13 - .05*u)], true, .5);      // 胸びれ
      fin(6, u=> [sg*wid(.46)*(.45 - .1*u), -bot(.46 + .04*u)*.92, zOf(.45 + .05*u)], u=> [sg*(wid(.46)*.5 + L*.035), -bot(.5) - L*(.02 + .06*(1 - u*.6)), zOf(.45) - L*(.07 + .03*u)], true, .4); }  // 腹びれ
    const fm = new THREE.Mesh(geo(pos, idx, uv, col), M.fin); fm.renderOrder = 2; g.add(fm); }
  const t = .09, ex = wid(t)*.9, ey = top(t)*.2, ez = zOf(t), r = L*.024;
  for(const sg of [-1,1]) for(const [m, sc, ox, oy, oz] of [[sp === 'oikawa' && male ? M.irisR : M.iris, 1, 0, 0, 0], [M.pupil, .62, .5, 0, .08], [M.glint, .16, 1.04, .32, .3]]){
    const e = new THREE.Mesh(M.ball, m); e.scale.set(r*sc*.55, r*sc, r*sc); e.position.set(sg*(ex + ox*r*.55), ey + oy*r, ez + oz*r); g.add(e); }
  g.traverse(o=>{ o.frustumCulled = false; });
  return g;
}
function addRFishSchool(x, z, sp, n, chunkKey){
  const lead = {x, z, h:rndW(0,6.3), tx:x, tz:z, tt:0, v:.6};
  for(let i=0;i<n;i++){
    const male = Math.random() < .5, m = rfFish(sp, male), sc = rndW(.85,1.15); m.scale.setScalar(sc); scene.add(m);
    rfish.push({m, sp, name:rfSpec(sp).name, kind:'rfish', hp:2, maxHp:2, dead:false, gone:false, deadT:0, chunkKey, lead, sc, x:x + rndW(-1,1), z:z + rndW(-1,1), y:WATER - .45, h:lead.h, v:.6, ph:rndW(0,6.3), ox:rndW(-1.3,1.3), oz:rndW(-1.6,.6), dy:rndW(-.14,.1), flee:0});
  }
}
function _rfWet(x, z){ return WATER - heightAt(x,z) > .7 && seaD(x,z) < -25; }
function spawnChunkRFish(cx, cz, key){
  withChunkRng(cx, cz, 23, ()=>{
    if(rfish.length > 90) return;
    const pp = (()=>{ try{ return player.pos; }catch(e){ return SPAWN; } })(), pts = [], x0 = cx*CHUNK, z0 = cz*CHUNK;
    for(let a=0;a<9;a++) for(let b=0;b<9;b++){ const x = x0 + (a+.5)*CHUNK/9, z = z0 + (b+.5)*CHUNK/9; if(_rfWet(x,z) && Math.hypot(x-pp.x, z-pp.z) >= NO_SPAWN + 4) pts.push({x,z}); }
    if(pts.length < 3) return;
    const list = ['ugui','oikawa','funa'], groups = pts.length > 14 ? 2 : 1, a0 = Math.floor(Math.random()*3);
    for(let g=0; g<groups; g++){ const p = pts[Math.floor(Math.random()*pts.length)]; addRFishSchool(p.x, p.z, list[(a0 + g) % 3], 5 + Math.floor(Math.random()*4), key); }
  });
}
function _rfDrop(f){ scene.remove(f.m); f.m.children[0].geometry.dispose(); f.m.children[1].geometry.dispose(); f.gone = true; }
function removeRFish(key){ for(let i=rfish.length-1;i>=0;i--) if(rfish[i].chunkKey === key){ _rfDrop(rfish[i]); rfish.splice(i,1); } }
function updateRFish(dt, t){
  const leads = new Set();
  for(let i=rfish.length-1;i>=0;i--){
    const f = rfish[i];
    if(f.gone){ rfish.splice(i,1); continue; }
    if(f.dead){ f.deadT += dt; f.y += (WATER - .03 - f.y)*Math.min(1, dt*1.5); f.m.position.set(f.x, f.y, f.z); f.m.rotation.z += (Math.PI/2 - f.m.rotation.z)*Math.min(1, dt*4); if(f.deadT > 2.5){ _rfDrop(f); rfish.splice(i,1); } continue; }
    const dp = Math.hypot(f.x-player.pos.x, f.z-player.pos.z); f.m.visible = dp < 80; if(dp > 70) continue;
    const L = f.lead;
    if(!leads.has(L)){ leads.add(L); L.tt -= dt;
      if(L.tt <= 0 || Math.hypot(L.tx-L.x, L.tz-L.z) < 1){ L.tt = rndS(4,9); for(let k=0;k<10;k++){ const a = rndS(0,6.283), r = rndS(3,12), x = L.x + Math.cos(a)*r, z = L.z + Math.sin(a)*r; if(_rfWet(x,z)){ L.tx = x; L.tz = z; break; } } }
      let d = Math.atan2(L.tx-L.x, L.tz-L.z) - L.h; d = Math.atan2(Math.sin(d), Math.cos(d)); L.h += Math.max(-dt*1.6, Math.min(dt*1.6, d));
      const nx = L.x + Math.sin(L.h)*L.v*dt, nz = L.z + Math.cos(L.h)*L.v*dt; if(_rfWet(nx,nz)){ L.x = nx; L.z = nz; } else { L.h += 2.2; L.tt = 0; } }
    f.flee -= dt;
    const c = Math.cos(L.h), s = Math.sin(L.h), gx = L.x + c*f.ox + s*f.oz, gz = L.z - s*f.ox + c*f.oz;
    let vx = gx - f.x, vz = gz - f.z; const gap = Math.hypot(vx, vz);
    vx = vx + s*1.2; vz = vz + c*1.2;                                       // 群れと同じ向きへ
    if(f.flee > 0){ vx = f.x - player.pos.x; vz = f.z - player.pos.z; }
    let d = Math.atan2(vx, vz) - f.h; d = Math.atan2(Math.sin(d), Math.cos(d)); f.h += Math.max(-dt*3.5, Math.min(dt*3.5, d));
    const want = f.flee > 0 ? 2.6 : Math.min(1.5, .4 + gap*.5); f.v += (want - f.v)*Math.min(1, dt*2);
    const nx = f.x + Math.sin(f.h)*f.v*dt, nz = f.z + Math.cos(f.h)*f.v*dt;
    if(WATER - heightAt(nx,nz) > .45){ f.x = nx; f.z = nz; } else f.h += 2.4;
    const wantY = Math.max(heightAt(f.x,f.z) + .18, WATER - .42 + f.dy); f.y += (wantY - f.y)*Math.min(1, dt*1.5);
    f.m.position.set(f.x, f.y, f.z); f.m.rotation.set(0, f.h, 0);
    f.ph += dt*(5 + f.v*7);
    if(dp < 30){ const len = rfSpec(f.sp).len; for(let n=0;n<2;n++){ const g = f.m.children[n].geometry, P = g.attributes.position, B = g.userData.base; for(let k=0;k<P.count;k++){ const z = B[k*3+2], q = Math.max(0, .35 - z/len); P.setX(k, B[k*3] + Math.sin(f.ph - q*4)*q*q*len*.12); } P.needsUpdate = true; } }      // 尾ほど大きく左右に振る
  }
}
function damageRFish(f, dmg){
  f.hp = Math.max(0, +(f.hp - dmg).toFixed(1)); f.barT = 4;
  popText(new THREE.Vector3(f.x, f.y, f.z), `-${dmg}`, '#ffffff'); Snd.sfx('splash', .6); burst(new THREE.Vector3(f.x, WATER, f.z), 0xdff4ff, 10, 2.2);
  for(const o of rfish) if(o.lead === f.lead) o.flee = 2.5;                 // 群れはいっせいに逃げる
  if(f.hp > 0) return;
  f.dead = true;
  if(Math.random() < .5) dropItem('fish', f.x, WATER, f.z, true);
  popText(new THREE.Vector3(f.x, WATER + .4, f.z), `${f.name}を倒した！ +${RFISH_SCORE}`, '#ffe27a'); addScore(RFISH_SCORE);
}
