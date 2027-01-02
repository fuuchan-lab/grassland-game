// ===== 水の見た目（テストワールド）: 着水のしぶきと、水の刀の水 =====
// 実際の着水にならう: 水面から王冠のような薄い水の膜が立ち、ふちが指のように分かれて水滴がちぎれ飛ぶ。少し遅れて中央に水柱が上がり、水面には泡と波紋が残る
let _wtrT = null;
function wtrTex(){
  if(_wtrT) return _wtrT;
  const make = (w, h, draw)=>{ const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; return t; };
  const R = (a, b)=> a + Math.random()*(b - a);
  const dot = (g, x, y, r, a)=>{ const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,' + a + ')'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r*2, r*2); };
  // 流れる水の膜: 薄い地に、流れの筋と、ところどころの泡。左右はつながる
  const flow = make(512, 128, (g, w, h)=>{
    g.fillStyle = 'rgba(120,185,235,.22)'; g.fillRect(0, 0, w, h);
    for(let i=0;i<260;i++){ const x = R(0, w), y = R(4, h - 4), L = R(30, 150), lw = R(.6, 3.4), a = R(.12, .7), bend = R(-9, 9), col = Math.random() < .55 ? '255,255,255' : '90,170,240';
      for(const dx of [0, -w, w]){ const q = g.createLinearGradient(x + dx, 0, x + dx + L, 0); q.addColorStop(0, 'rgba(' + col + ',0)'); q.addColorStop(.7, 'rgba(' + col + ',' + a + ')'); q.addColorStop(1, 'rgba(' + col + ',0)');
        g.strokeStyle = q; g.lineWidth = lw; g.beginPath(); g.moveTo(x + dx, y); g.quadraticCurveTo(x + dx + L/2, y + bend, x + dx + L, y + bend*.3); g.stroke(); } }
    for(let i=0;i<220;i++) dot(g, R(0, w), Math.pow(Math.random(), 2.2)*h, R(1, 4), R(.4, .95));
    g.globalCompositeOperation = 'destination-out'; for(let i=0;i<70;i++) dot(g, R(0, w), R(h*.25, h), R(4, 16), R(.4, .9));      // 膜の穴
  });
  const foam = make(256, 256, g=>{ for(let i=0;i<900;i++){ const a = R(0, 6.283), d = Math.pow(Math.random(), .6)*112, x = 128 + Math.cos(a)*d, y = 128 + Math.sin(a)*d, r = R(1.2, 6)*(1 - d/170);
      if(Math.random() < .5) dot(g, x, y, r*1.6, .5*(1 - d/130)); else { g.strokeStyle = 'rgba(255,255,255,' + .85*(1 - d/130) + ')'; g.lineWidth = 1.1; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.stroke(); } } });
  const ring = make(256, 256, g=>{ const q = g.createRadialGradient(128, 128, 80, 128, 128, 127);
    q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.3, 'rgba(20,60,90,.28)'); q.addColorStop(.52, 'rgba(255,255,255,.85)'); q.addColorStop(.66, 'rgba(255,255,255,.12)'); q.addColorStop(.8, 'rgba(20,60,90,.2)'); q.addColorStop(.9, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = q; g.fillRect(0, 0, 256, 256); });
  // 斬撃の水の帯: 筋の下に濃い水の色を敷き、上のふちに白い波頭
  const band = make(512, 128, (g, w, h)=>{ const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(.18, 'rgba(110,200,255,.8)'); q.addColorStop(.65, 'rgba(35,125,215,.6)'); q.addColorStop(1, 'rgba(25,100,190,.15)');
    g.fillStyle = q; g.fillRect(0, 0, w, h); g.drawImage(flow.image, 0, 0); for(let i=0;i<160;i++) dot(g, R(0, w), R(0, h*.22), R(2, 7), R(.5, 1)); });
  return _wtrT = {flow, foam, ring, band};
}
// 水の膜の材質。夜に光って見えないように、明かりを受ける
const wtrSheetMat = (op, map)=> new THREE.MeshPhongMaterial({map:map || wtrTex().flow, color:0xd6ecff, emissive:0x1c4664, specular:0xffffff, shininess:90, transparent:true, opacity:op, depthWrite:false, side:THREE.DoubleSide});
// 水滴: 進む向きに伸びたしずく。光を反射する
function wtrDrops(max, overlay){
  const geo = new THREE.SphereGeometry(1, 7, 5);
  const mat = new THREE.MeshPhongMaterial({color:0xcde9ff, emissive:0x25506e, specular:0xffffff, shininess:140, transparent:true, opacity:.82, depthWrite:false, depthTest:!overlay});
  const mesh = new THREE.InstancedMesh(geo, mat, max); mesh.frustumCulled = false; mesh.renderOrder = overlay ? 1000 : 6; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const P = new Float32Array(max*3), V = new Float32Array(max*3), life = new Float32Array(max), size = new Float32Array(max);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), pos = new THREE.Vector3(), sc = new THREE.Vector3(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  for(let i=0;i<max;i++) mesh.setMatrixAt(i, zero);
  let next = 0, alive = 0;
  return {pts:mesh,
    emit(x, y, z, vx, vy, vz, lf, s){ const i = next; next = (next + 1) % max; P[i*3] = x; P[i*3+1] = y; P[i*3+2] = z; V[i*3] = vx; V[i*3+1] = vy; V[i*3+2] = vz; life[i] = lf; size[i] = s || (overlay ? .0026 : .008 + Math.random()*Math.random()*.026); alive = Math.max(alive, lf + .05); },
    tick(dt, g, floor){ if(alive <= 0) return; alive -= dt;
      for(let i=0;i<max;i++){ if(life[i] <= 0) continue; life[i] -= dt;
        V[i*3] += g.x*dt; V[i*3+1] += g.y*dt; V[i*3+2] += g.z*dt; for(let k=0;k<3;k++) P[i*3+k] += V[i*3+k]*dt;
        if(life[i] <= 0 || floor !== undefined && P[i*3+1] < floor && V[i*3+1] < 0){ life[i] = 0; mesh.setMatrixAt(i, zero); continue; }
        dir.set(V[i*3], V[i*3+1], V[i*3+2]); const sp = dir.length(), s = size[i]*Math.min(1, life[i]*5);
        q.setFromUnitVectors(up, sp > 1e-4 ? dir.divideScalar(sp) : up); pos.set(P[i*3], P[i*3+1], P[i*3+2]); sc.set(s, s*(1 + Math.min(3.2, sp*(overlay ? 2.5 : .55))), s);
        mesh.setMatrixAt(i, m.compose(pos, q, sc)); }
      mesh.instanceMatrix.needsUpdate = true; }};
}
// ---------- 着水のしぶき ----------
const _wtrFx = []; let _wtrD = null;
function _wtrCrown(R0, R1, H){                                                      // 王冠の形の水の膜。ふちは指のように分かれる
  const N = 56, M = 6, pos = new Float32Array((N + 1)*(M + 1)*3), uv = [], col = [], idx = [], finger = [];
  for(let i=0;i<=N;i++) finger.push(Math.pow(Math.abs(Math.sin(i/N*Math.PI*(9 + (H*3|0)) + Math.sin(i*1.7)*.6)), 3)*(.5 + .5*Math.random()));
  finger[N] = finger[0];
  for(let j=0;j<=M;j++) for(let i=0;i<=N;i++){ uv.push(i/N*3, j/M); col.push(1, 1, 1, j === 0 ? .35 : j === M ? .25 + .75*finger[i] : .85); }
  for(let j=0;j<M;j++) for(let i=0;i<N;i++){ const a = j*(N + 1) + i; idx.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx);
  const mat = wtrSheetMat(1); mat.vertexColors = true;
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 5;
  return {mesh, set(u){ const R = R0 + (R1 - R0)*Math.sin(u*Math.PI/2), h = H*Math.sin(Math.PI*Math.min(1, u*.92 + .04));
    for(let j=0;j<=M;j++){ const v = j/M; for(let i=0;i<=N;i++){ const a = i/N*6.28318, r = R*(1 + .04*Math.sin(a*5 + 1)) + v*v*h*.55, y = v*h*(.72 + .55*finger[i]*v), e = (j*(N + 1) + i)*3; pos[e] = Math.cos(a)*r; pos[e+1] = y; pos[e+2] = Math.sin(a)*r; } }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); mat.opacity = Math.min(1, (1 - u)*1.6); }};
}
function _wtrFlat(map, size, y, op){ const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI/2), new THREE.MeshLambertMaterial({map, emissive:0x6a8896, transparent:true, opacity:op, depthWrite:false})); m.position.y = y; m.scale.setScalar(size); m.rotation.y = Math.random()*6.28; return m; }
function wtrSplash(x, z, k){
  const T = wtrTex(); if(!_wtrD){ _wtrD = wtrDrops(900, false); scene.add(_wtrD.pts); }
  if(_wtrFx.length >= 10) _wtrEnd(0);
  const g = new THREE.Group(); g.position.set(x, WATER + .02, z); scene.add(g);
  const F = {g, t:0, k, dur:1.9, rings:[], crown:null, jet:null, foam:null};
  F.foam = _wtrFlat(T.foam, .8 + 1.6*k, .075, 1); g.add(F.foam);
  for(let i=0, n=k > .6 ? 3 : 2;i<n;i++){ const r = _wtrFlat(T.ring, .5, .06 + i*.003, 0); r.userData = {wait:i*.17, w:1 - i*.22}; g.add(r); F.rings.push(r); }
  if(k >= .5){ F.crown = _wtrCrown(.22 + .18*k, .55 + .95*k, .25 + .75*k*k); g.add(F.crown.mesh); F.crown.set(0); }
  if(k >= .8){ const pts = []; for(let i=0;i<=10;i++){ const v = i/10; pts.push(new THREE.Vector2(.02 + .17*Math.pow(1 - v, 2.2) + .045*Math.exp(-Math.pow((v - .88)/.09, 2)), v)); }
    F.jet = new THREE.Mesh(new THREE.LatheGeometry(pts, 14), wtrSheetMat(0)); F.jet.material.emissive.set(0x5a8cb0); F.jet.renderOrder = 5; g.add(F.jet); }
  const n = Math.round(22 + 130*k*k);
  for(let i=0;i<n;i++){ const a = Math.random()*6.283, r = (.15 + Math.random()*.35)*(.5 + k), sp = (.5 + Math.random()*1.9)*(.5 + k), vy = (1.2 + Math.random()*Math.random()*4.6)*(.35 + .75*k);
    _wtrD.emit(x + Math.cos(a)*r, WATER + .05 + Math.random()*.2*k, z + Math.sin(a)*r, Math.cos(a)*sp, vy, Math.sin(a)*sp, 1.4); }
  _wtrFx.push(F); Snd.sfx('splash', .35 + .65*k);
}
function _wtrEnd(i){ const F = _wtrFx[i]; scene.remove(F.g); F.g.traverse(o=>{ if(o.isMesh){ o.geometry.dispose(); o.material.dispose(); } }); _wtrFx.splice(i, 1); }
function wtrTick(dt){
  if(_wtrT){ _wtrT.flow.offset.x -= dt*1.6; _wtrT.band.offset.x -= dt*2.4; }
  for(let i=_wtrFx.length-1;i>=0;i--){
    const F = _wtrFx[i], k = F.k; F.t += dt; if(F.t >= F.dur){ _wtrEnd(i); continue; }
    const u = F.t/F.dur;
    F.foam.scale.setScalar((.8 + 1.6*k)*(1 + u*1.4)); F.foam.material.opacity = .95*Math.pow(1 - u, 1.4);
    for(const r of F.rings){ const a = Math.max(0, F.t - r.userData.wait)/(F.dur - r.userData.wait); r.scale.setScalar(.6 + a*(3 + 7*k)); r.material.opacity = a > 0 ? r.userData.w*Math.pow(1 - a, 1.3) : 0; }
    if(F.crown){ const c = F.t/(.38 + .22*k); if(c < 1) F.crown.set(c); else F.crown.mesh.visible = false; }
    if(F.jet){ const c = (F.t - .22)/.55; F.jet.visible = c > 0 && c < 1; if(F.jet.visible){ const h = (.5 + 1.1*(k - .6))*Math.sin(Math.PI*c); F.jet.scale.set(1 - c*.35, Math.max(.001, h), 1 - c*.35); F.jet.material.opacity = Math.min(1, 1.4*(1 - c*c));
      if(c > .35 && c < .65 && Math.random() < dt*25) _wtrD.emit(F.g.position.x, WATER + h, F.g.position.z, (Math.random() - .5)*.4, 1 + Math.random(), (Math.random() - .5)*.4, 1, .04); } }
  }
  if(_wtrD) _wtrD.tick(dt, {x:0, y:-9.8, z:0}, WATER);
}
// ---------- 水の刀 ----------
// 刃にまとわりついて流れる水
function wtrBladeSheath(curve){
  const flow = wtrTex().flow.clone(); flow.needsUpdate = true; flow.repeat.set(1.6, 2);
  const mat = wtrSheetMat(.9, flow); mat.emissive.set(0x1f5a8c);
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, .04, 12, false), mat);
  const P = mesh.geometry.attributes.position, base = P.array.slice(), c = new THREE.Vector3(), phase = []; for(let i=0;i<P.count;i++) phase.push(Math.floor(i/13)/48);
  return {mesh, tick(t){ flow.offset.set(-t*2.2, t*.7);
    for(let i=0;i<P.count;i++){ const u = phase[i]; curve.getPointAt(u, c); const w = (1 + .42*Math.sin(u*26 - t*11 + (i % 13)*.97) + .2*Math.sin(u*55 - t*17))*(1 - .55*Math.pow(u, 3));      // 水面のように波打つ
      P.setXYZ(i, c.x + (base[i*3] - c.x)*w, c.y + (base[i*3+1] - c.y)*w, c.z + (base[i*3+2] - c.z)*w); }
    P.needsUpdate = true; mesh.geometry.computeVertexNormals(); }};
}
// 渦を巻く水の帯（うねりながら、先は太く、尾は細く消える）
function wtrRibbon(R, height, len, op){
  const N = 64, M = 3, pos = [], uv = [], col = [], idx = [], ph = Math.random()*6.28;
  for(let i=0;i<=N;i++){ const s = i/N, a = s*len, h = height*Math.pow(Math.sin(Math.PI*Math.min(1, s*.88 + .04)), .7), lift = .16*Math.sin(a*2.3 + ph);
    for(let j=0;j<=M;j++){ const v = j/M, r = R + v*h*.65 + .08*Math.sin(a*5 + ph + v*3); pos.push(Math.cos(a)*r, lift + v*h, -Math.sin(a)*r); uv.push(s*len*.55, v); col.push(1, 1, 1, Math.pow(s, 1.3)*(j === M ? .55 : 1)); } }
  for(let i=0;i<N;i++) for(let j=0;j<M;j++){ const a = i*(M + 1) + j; idx.push(a, a + M + 1, a + 1, a + 1, a + M + 1, a + M + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx); g.computeVertexNormals();
  const mat = wtrSheetMat(op, wtrTex().band); mat.vertexColors = true; mat.emissive.set(0x2a5c82); const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 5; return mesh;
}
