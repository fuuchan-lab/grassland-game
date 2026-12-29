// ===== 磯・岩礁（patch155 が差し込む）。壊せない =====
// 実際の岩礁の形: 波に削られた平らな岩の棚に、傾いた地層の硬い層が何本も平行な列になって残る（柔らかい層は溝になり、潮が残る）。
// 陸側には角ばった落石、沖には取り残された離れ岩。上は乾いた灰褐色、波がかかる所は白いフジツボ、その下は黒く、水際に海藻。
let _isoKit = null;
function _isoKitMake(){
  if(_isoKit) return _isoKit;
  const R = _sfRand(0x1500c);
  const build = (fill)=>{ const pos = [], col = []; const tri = (a, b, c, rgb)=>{ for(const v of [a, b, c]){ pos.push(v[0], v[1], v[2]); col.push(rgb[0], rgb[1], rgb[2]); } }; fill(tri); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; };
  // 岩のかたまり: 長さ（x）方向の断面をずらしてつなぐ、角ばった形。大きさは x・y・z とも約 -.5〜.5。縞は地層
  const chunk = (nx, rough, taper)=> build(tri=>{
    const rings = [];
    for(let i=0;i<=nx;i++){
      const u = i/nx, end = taper ? Math.min(1, .25 + 2.2*Math.min(u, 1 - u)) : 1, j = ()=> (R() - .5)*rough;
      const x = u - .5 + (i && i < nx ? (R() - .5)*.7/nx : 0);
      rings.push([[x, -.5, -.5 + j()], [x, .05 + j(), -.5*end + j()], [x, (.5 + j())*end, -.22 + j()], [x, (.5 + j()*1.6)*end, .18 + j()], [x, .0 + j(), .5*end + j()], [x, -.5, .5 + j()]]);
    }
    const shade = ()=>{ const k = .82 + R()*.3; return [k, k*.97, k*.93]; };
    for(let i=0;i<nx;i++) for(let k=0;k<5;k++){ const a = rings[i][k], b = rings[i+1][k], c = rings[i+1][k+1], d = rings[i][k+1], s = shade(), band = k % 2 ? .8 : 1.08, rgb = [s[0]*band, s[1]*band, s[2]*band]; tri(a, b, c, rgb); tri(a, c, d, rgb); }
    for(const [ring, flip] of [[rings[0], false], [rings[nx], true]]) for(let k=1;k<5;k++){ const rgb = shade(); if(flip) tri(ring[0], ring[k+1], ring[k], rgb); else tri(ring[0], ring[k], ring[k+1], rgb); }
  });
  const ridge = chunk(7, .2, true), block = chunk(3, .34, false), boulder = chunk(5, .36, true);
  // フジツボ: 低い円すい台（白っぽい殻に暗い口）がかたまってつく。上向き(+y)に作る
  const barn = build(tri=>{ for(let i=0;i<16;i++){ const a = i*2.4, d = Math.sqrt(i/16)*.16, cx = Math.cos(a)*d, cz = Math.sin(a)*d, r = .022 + R()*.02, h = r*.9, j = .8 + R()*.2;
    for(let k=0;k<6;k++){ const a0 = k/6*6.283, a1 = (k+1)/6*6.283, p = (t, rr, y)=> [cx + Math.cos(t)*rr, y, cz + Math.sin(t)*rr];
      tri(p(a0, r, 0), p(a0, r*.45, h), p(a1, r, 0), [.82*j, .8*j, .72*j]); tri(p(a1, r, 0), p(a0, r*.45, h), p(a1, r*.45, h), [.82*j, .8*j, .72*j]); tri(p(a0, r*.45, h), [cx, h*.7, cz], p(a1, r*.45, h), [.2, .18, .15]); } } });
  // 海藻: 根元から垂れぎみに広がる褐色〜緑の葉
  const weed = build(tri=>{ for(let i=0;i<11;i++){ const a = i*2.4 + R(), L = .22 + R()*.28, w = .03 + R()*.025, dx = Math.cos(a), dz = Math.sin(a), c = R() < .4 ? [.16, .34, .1] : [.3, .2, .06];
    let prev = [[-dz*w*.4, 0, dx*w*.4], [dz*w*.4, 0, -dx*w*.4]];
    for(let k=1;k<=4;k++){ const u = k/4, x = dx*L*u*.8, z = dz*L*u*.8, y = L*(.9*u - .8*u*u), ww = w*(1 - u*.7)*(k % 2 ? 1.25 : .8), cur = [[x - dz*ww, y, z + dx*ww], [x + dz*ww, y, z - dx*ww]];
      tri(prev[0], cur[0], prev[1], c); tri(prev[1], cur[0], cur[1], c); prev = cur; } } });
  const mat = new THREE.MeshLambertMaterial({vertexColors:true, side:THREE.DoubleSide});
  const rockMat = new THREE.MeshLambertMaterial({vertexColors:true, side:THREE.DoubleSide});
  return _isoKit = {ridge, block, boulder, barn, weed, mat, rockMat};
}
function buildChunkIso(cx, cz){
  const mx = (cx + .5)*CHUNK, mz = (cz + .5)*CHUNK;
  if(Math.abs(seaD(mx, mz)) > CHUNK*1.5) return [];
  const K = _isoKitMake();
  return withChunkRng(cx, cz, 12, ()=>{
    const x0 = cx*CHUNK, z0 = cz*CHUNK, ridges = [], blocks = [], boulders = [], hard = [];
    const ok = (x, z, lo, hi)=>{ if(isoK(x, z) < .5) return null; const sd = seaD(x, z); if(sd < lo || sd > hi) return null; const y = heightAt(x, z); if(y < WATER - 3.2 || y > WATER + 3 || nearRuin(x, z, 16) || caveWaterHide(x, z) || Math.hypot(x - SPAWN.x, z - SPAWN.z) < 20) return null; return {sd, y}; };
    // 岩盤: 0.75m ごとの細かい面。高さは地面の判定と同じなので、そのまま歩ける
    const reef = _isoReef(x0, z0);
    // 角ばった落石（陸側）と、離れ岩（沖）
    for(let i=0;i<160 && blocks.length<46;i++){
      const x = x0 + rndS(0, CHUNK), z = z0 + rndS(0, CHUNK), k = rndS(0, 1), size = rndS(0, 1), far = i % 9 === 0;
      const at = far ? _isoSea(x, z) : ok(x, z, 1, 17); if(!at) continue;
      if(far){
        if(k > .22 || blocks.some(o=> o.far && Math.hypot(o.x - x, o.z - z) < 14)) continue;
        let y = at.y, w = 3 + size*3; const top = WATER + 1.4 + size*2.6;
        for(let n=0;n<4 && y < top;n++){ const hh = Math.min(top - y, 1.3 + rndS(0, 1.2)) + .4; blocks.push({x:x + rndS(-.4, .4), z:z + rndS(-.4, .4), y:y + hh*.45, sx:w, sy:hh, sz:w*rndS(.6, .9), ry:rndS(0, 6.28), rx:rndS(-.1, .1), rz:rndS(-.1, .1), far:true}); y += hh*.8; w *= .78; }
        hard.push({x, z, top:y, r:1.6 + size*1.4});
      } else {
        if(k > .45) continue;
        const sc = .35 + size*size*size*1.9;
        blocks.push({x, z, y:at.y + sc*.22, sx:sc*rndS(1, 1.6), sy:sc*rndS(.6, 1), sz:sc*rndS(.8, 1.2), ry:rndS(0, 6.28), rx:rndS(-.35, .35), rz:rndS(-.35, .35)});
        if(sc > 1.2) hard.push({x, z, top:at.y + sc*.6, r:sc*.55});
      }
    }
    // 見上げるほどの大岩（ところどころ。2つが寄りかかることもある）
    const BG = 17;
    for(let j=Math.floor(z0/BG); j<=(z0+CHUNK)/BG; j++) for(let i=Math.floor(x0/BG); i<=(x0+CHUNK)/BG; i++){
      if(cellRand(i, j, 61) > .2) continue;
      const x = (i + .15 + cellRand(i, j, 62)*.7)*BG, z = (j + .15 + cellRand(i, j, 63)*.7)*BG; if(x < x0 || x >= x0 + CHUNK || z < z0 || z >= z0 + CHUNK) continue;
      const at = ok(x, z, -5, 15); if(!at) continue;
      const k = cellRand(i, j, 64), w = 3.6 + k*3.2, h = 2.4 + cellRand(i, j, 65)*2.6, ry = cellRand(i, j, 66)*6.28, base = Math.max(at.y, WATER - 1.2);
      boulders.push({x, z, y:base + h*.36, sx:w, sy:h, sz:w*(.65 + cellRand(i, j, 67)*.3), ry, rx:(cellRand(i, j, 68) - .5)*.35, rz:(cellRand(i, j, 69) - .5)*.35});
      hard.push({x, z, top:base + h*.75, r:w*.42});
      if(k > .55){ const a = ry + 1.9, s2 = w*.5; boulders.push({x:x + Math.cos(a)*w*.55, z:z + Math.sin(a)*w*.55, y:base + h*.18, sx:s2, sy:h*.5, sz:s2*.8, ry:ry + 1, rx:.3, rz:-.2}); }
    }
    if(!reef && !blocks.length && !boulders.length) return [];
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color(), v = new THREE.Vector3(), nv = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), nm = new THREE.Matrix3();
    const total = ridges.length + blocks.length + boulders.length, barn = new THREE.InstancedMesh(K.barn, K.mat, total*4), weed = new THREE.InstancedMesh(K.weed, K.mat, total*3); let nb = 0, nw = 0;
    const out = reef ? [reef] : [];
    for(const [geo, list] of [[K.block, blocks], [K.boulder, boulders]]){
      if(!list.length) continue;
      const im = new THREE.InstancedMesh(geo, K.rockMat, list.length), P = geo.attributes.position, N = geo.attributes.normal;
      const onRock = (lo, hi, minUp)=>{ for(let t=0;t<14;t++){ const i = Math.floor(rndS(0, P.count/3))*3, a = rndS(0, 1), b = rndS(0, 1 - a); v.set(0, 0, 0); for(const [k, w] of [[0, a], [1, b], [2, 1 - a - b]]){ v.x += P.getX(i+k)*w; v.y += P.getY(i+k)*w; v.z += P.getZ(i+k)*w; } v.applyMatrix4(m); nv.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); if(nv.y < 0) nv.negate(); if(nv.y > minUp && v.y > lo && v.y < hi) return true; } return false; };
      list.forEach((r, i)=>{
        m.compose(p.set(r.x, r.y, r.z), q.setFromEuler(e.set(r.rx, r.ry, r.rz, 'YXZ')), s.set(r.sx, r.sy, r.sz)); nm.getNormalMatrix(m);
        const j = rndS(0, 1), wet = r.y < WATER + .25 ? .72 : 1; im.setMatrixAt(i, m); im.setColorAt(i, col.setRGB((.3 + j*.12)*wet, (.285 + j*.115)*wet, (.265 + j*.1)*wet));
        for(let k=0;k<4;k++) if(onRock(WATER - .05, WATER + 1.1, .2)) barn.setMatrixAt(nb++, new THREE.Matrix4().compose(v.clone(), new THREE.Quaternion().setFromUnitVectors(up, nv), s.setScalar(rndS(.7, 1.6))));
        for(let k=0;k<3;k++) if(onRock(WATER - 1.8, WATER + .18, -.1)) weed.setMatrixAt(nw++, new THREE.Matrix4().compose(v.clone(), new THREE.Quaternion().setFromUnitVectors(up, nv), s.setScalar(rndS(.8, 1.5))));
      });
      im.castShadow = true; im.receiveShadow = true; out.push(im);
    }
    // 波がぶつかる所: 岩盤の沖側と両脇のふち
    const splash = [];
    for(let a=x0+1; a<x0+CHUNK; a+=3) for(let b=z0+1; b<z0+CHUNK; b+=3){
      const rm = reefMask(a, b); if(rm < .15 || rm > .75 || seaD(a, b) < -4) continue;
      if(splash.length >= 16 || splash.some(o=> Math.hypot(o.x - a, o.z - b) < 7)) continue;
      splash.push({x:a, z:b, r:1.2 + rndS(0, .8), ph:rndS(0, 9), per:rndS(2.6, 4.4), n:-1});
    }
    // 当たり判定は、背の高い岩だけ（低い岩の棚は、歩いて渡れる）
    out[0].userData.rocks = hard.map((h, i)=>{ const sc = h.r; return {x:h.x, z:h.z, y:h.top - sc*.6, sc, big:false, fixed:true, kind:'rock', name:'岩', baseScale:sc, hp:1, maxHp:1, dead:false, im:null, idx:i, key:'iso' + Math.round(h.x*2) + ',' + Math.round(h.z*2)}; });
    out[0].userData.splash = splash;
    barn.count = nb; weed.count = nw; barn.userData.under = true; weed.userData.under = true;
    if(nb) out.push(barn); if(nw) out.push(weed);
    for(const im of out) if(im.isInstancedMesh) im.frustumCulled = false;
    return out;
  });
}
// ---- 波しぶきと白い泡: 沖側から波が打ちつけるたびに、しぶきが上がって泡が広がる ----
let _spr = null, _sprT = 0;
const SPR_N = 2400, FOAM_N = 90;
function _sprKit(){
  if(_spr) return _spr;
  const tex = draw=>{ const c = document.createElement('canvas'); c.width = c.height = 64; draw(c.getContext('2d')); return new THREE.CanvasTexture(c); };
  const drop = tex(g=>{ const r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.45, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const foam = tex(g=>{ for(let i=0;i<230;i++){ const a = Math.random()*6.283, d = 13 + Math.pow(Math.random(), .7)*16, r = 1 + Math.random()*3.4; g.fillStyle = 'rgba(255,255,255,' + (.25 + Math.random()*.6)*(1 - Math.max(0, d - 22)/11) + ')'; g.beginPath(); g.arc(32 + Math.cos(a)*d, 32 + Math.sin(a)*d, r, 0, 6.283); g.fill(); } });
  const pos = new Float32Array(SPR_N*3).fill(-999), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({map:drop, size:.62, transparent:true, opacity:.9, depthWrite:false})); pts.frustumCulled = false; pts.renderOrder = 4;
  const ring = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({map:foam, transparent:true, opacity:.9, depthWrite:false}), FOAM_N);
  ring.frustumCulled = false; ring.renderOrder = 3; ring.count = 0; scene.add(pts); scene.add(ring);
  return _spr = {pts, ring, pos, vel:new Float32Array(SPR_N*3), life:new Float32Array(SPR_N), next:0};
}
const _sprM = new THREE.Matrix4(), _sprQ = new THREE.Quaternion(), _sprP = new THREE.Vector3(), _sprS = new THREE.Vector3(), _sprUp = new THREE.Vector3(0, 1, 0);
function isoTick(){
  const now = performance.now()*.001, dt = Math.min(.05, now - _sprT); _sprT = now;
  const K = _sprKit(), px = player.pos.x, pz = player.pos.z; let nf = 0;
  for(const c of chunks.values()){
    if(Math.hypot(c.center.x - px, c.center.z - pz) > 130) continue;
    for(const im of c.group.children){
      const list = im.userData.splash; if(!list) continue;
      for(const o of list){
        const d = Math.hypot(o.x - px, o.z - pz); if(d > 110) continue;
        const u = (now + o.ph)/o.per, n = Math.floor(u), f = u - n;
        if(n !== o.n){ const hit = o.n >= 0; o.n = n;
          if(hit) for(let k=0, N=d < 55 ? 110 : 40; k<N; k++){ const i = K.next; K.next = (i + 1) % SPR_N; const a = Math.random()*2.6 - 1.3, ca = Math.cos(a), sa = Math.sin(a), ex = SEA_DIR.x*ca - SEA_DIR.z*sa, ez = SEA_DIR.z*ca + SEA_DIR.x*sa, R = o.r*(.85 + Math.random()*.3);
            K.pos[i*3] = o.x + ex*R; K.pos[i*3+1] = WATER + Math.random()*.4; K.pos[i*3+2] = o.z + ez*R;
            const up = 3 + Math.random()*Math.random()*8.5; K.vel[i*3] = ex*(Math.random()*1.6 - 1) ; K.vel[i*3+1] = up; K.vel[i*3+2] = ez*(Math.random()*1.6 - 1); K.life[i] = .6 + Math.random()*.9; }
        }
        if(nf < FOAM_N){ const g = o.r*(1.15 + f*.9); K.ring.setMatrixAt(nf++, _sprM.compose(_sprP.set(o.x, WATER + .07 + (nf % 7)*.004, o.z), _sprQ.setFromAxisAngle(_sprUp, o.ph + n), _sprS.set(g, 1, g))); }
      }
    }
  }
  K.ring.count = nf; K.ring.instanceMatrix.needsUpdate = true;
  for(let i=0;i<SPR_N;i++){
    if(K.life[i] <= 0) continue;
    K.life[i] -= dt;
    if(K.life[i] <= 0){ K.pos[i*3+1] = -999; continue; }
    K.vel[i*3+1] -= 9*dt; for(let k=0;k<3;k++) K.pos[i*3+k] += K.vel[i*3+k]*dt;
  }
  K.pts.geometry.attributes.position.needsUpdate = true;
  const b = .3 + .7*DAY; K.pts.material.color.setScalar(b); K.ring.material.color.setScalar(b);
  K.pts.visible = K.ring.visible = waterMesh.visible;
}
// 沖の離れ岩を置ける所（岩盤の外の海）
function _isoSea(x, z){ if(isoK(x, z) < .2) return null; const sd = seaD(x, z); if(sd < 34 || sd > 75 || reefMask(x, z) > 0) return null; return {sd, y:Math.max(heightAt(x, z), WATER - 3)}; }
// ---- 岩盤の面: 上は明るい灰色、水際は黒く、少し上に緑がかった藻。溝の底は暗い ----
let _reefMatC = null;
function _reefMatGet(){                                                    // ざらついた岩肌: 細かい粒と、ひびの模様
  if(_reefMatC) return _reefMatC;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), R = _sfRand(0x2eef); g.fillStyle = '#d2d0cc'; g.fillRect(0, 0, 256, 256);
  const dot = (x, y, r, col)=>{ g.fillStyle = col; for(const ox of [-256, 0, 256]) for(const oy of [-256, 0, 256]){ g.beginPath(); g.arc(x + ox, y + oy, r, 0, 6.283); g.fill(); } };
  for(let i=0;i<70;i++) dot(R()*256, R()*256, 7 + R()*20, R() < .5 ? 'rgba(90,82,72,.14)' : 'rgba(255,252,244,.16)');
  for(let i=0;i<1700;i++) dot(R()*256, R()*256, .6 + R()*2.1, R() < .62 ? 'rgba(48,44,40,' + (.2 + R()*.4) + ')' : 'rgba(255,255,255,' + (.25 + R()*.4) + ')');
  g.strokeStyle = 'rgba(40,36,32,.55)';
  for(let i=0;i<34;i++){ let x = R()*256, y = R()*256, a = R()*6.283; g.lineWidth = .8 + R()*1.6; g.beginPath(); g.moveTo(x, y); for(let k=0;k<9;k++){ a += (R() - .5)*1.3; x += Math.cos(a)*7; y += Math.sin(a)*7; g.lineTo(x, y); } g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return _reefMatC = new THREE.MeshLambertMaterial({vertexColors:true, map:t});
}
function _isoReef(x0, z0){
  let any = false;
  for(let a=0;a<=8 && !any;a++) for(let b=0;b<=8;b++) if(reefMask(x0 + a*CHUNK/8, z0 + b*CHUNK/8) > .02){ any = true; break; }
  if(!any) return null;
  const N = 100, st = CHUNK/N, Y = new Float32Array((N+1)*(N+1)), M = new Float32Array((N+1)*(N+1));
  const px = (i, j)=> x0 + i*st + ((i && i < N) ? (cellRand(i + Math.round(x0), j + Math.round(z0), 71) - .5)*st*.7 : 0);      // 格子を少しずらして、四角く見えないように
  const pz = (i, j)=> z0 + j*st + ((j && j < N) ? (cellRand(i + Math.round(x0), j + Math.round(z0), 72) - .5)*st*.7 : 0);
  for(let j=0;j<=N;j++) for(let i=0;i<=N;i++){ const k = j*(N+1) + i, x = px(i, j), z = pz(i, j); M[k] = reefMask(x, z); if(M[k] > 0) Y[k] = heightAt(x, z); }
  const pos = [], col = [], uv = [], AO = new Float32Array((N+1)*(N+1));
  for(let j=1;j<N;j++) for(let i=1;i<N;i++){ const k = j*(N+1) + i; if(M[k] <= 0) continue; const around = (Y[k-1] + Y[k+1] + Y[k-N-1] + Y[k+N+1])/4; AO[k] = M[k-1] > 0 && M[k+1] > 0 && M[k-N-1] > 0 && M[k+N+1] > 0 ? around - Y[k] : 0; }       // 周りより低いほど影になる
  const tri = (ids)=>{
    const P = ids.map(([i, j])=>{ const k = j*(N+1) + i, x = px(i, j), z = pz(i, j); return [x, M[k] > 0 ? Y[k] : heightAt(x, z) - 1.7, z]; });
    const y = (P[0][1] + P[1][1] + P[2][1])/3; if(Math.max(P[0][1], P[1][1], P[2][1]) < WATER - 1.6) return;
    const cx = (P[0][0] + P[1][0] + P[2][0])/3, cz = (P[0][2] + P[1][2] + P[2][2])/3, a = y - WATER, v = .86 + cellRand(Math.round(cx*3), Math.round(cz*3), 73)*.28, patch = fbm(cx*.23, cz*.23, 2);
    let c = a < .08 ? [.11, .11, .095] : a < .42 ? (patch > .5 ? [.2, .22, .1] : [.19, .17, .135]) : [.43, .41, .38];
    if(a >= .42){ const t = smooth(.42, 1.5, a); c = [c[0]*(.7 + .3*t), c[1]*(.7 + .3*t), c[2]*(.7 + .3*t)]; if(patch > .57) c = [c[0]*.84, c[1]*.78, c[2]*.68]; else if(patch < .4) c = [c[0]*1.12, c[1]*1.13, c[2]*1.15]; }
    P.forEach((p, n)=>{ const k = ids[n][1]*(N+1) + ids[n][0], sh = v*Math.max(.45, Math.min(1.25, 1 - AO[k]*1.7)); pos.push(p[0], p[1], p[2]); col.push(c[0]*sh, c[1]*sh, c[2]*sh); uv.push(p[0]/3.1, (p[2] + p[1]*.7)/3.1); });
  };
  for(let j=0;j<N;j++) for(let i=0;i<N;i++){
    const k = j*(N+1) + i; if(M[k] <= 0 && M[k+1] <= 0 && M[k+N+1] <= 0 && M[k+N+2] <= 0) continue;
    if((i + j) % 2){ tri([[i, j], [i, j+1], [i+1, j]]); tri([[i+1, j], [i, j+1], [i+1, j+1]]); }
    else { tri([[i, j], [i, j+1], [i+1, j+1]]); tri([[i, j], [i+1, j+1], [i+1, j]]); }
  }
  if(!pos.length) return null;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, _reefMatGet()); mesh.receiveShadow = true; mesh.userData.ownGeo = true; return mesh;
}
