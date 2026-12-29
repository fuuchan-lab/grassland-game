// ===== 森の下草: シダとクマザサ（patch152 が index.html に差し込む）=====
// シダ（ベニシダ）: 根元から弓なりに広がる葉。羽片が左右に並び、ふちは細かく切れ込む。若い葉は赤茶色。
// クマザサ: 細い稈の先に、長さ20cmほどの幅広い葉が手のひら状につく。ふちは白っぽい隈取り。
let _fuKit = null;
function _fuTex(w, h, fn){ const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; }
function _fuMesher(){
  const pos = [], uv = [], col = [], idx = [];
  return {
    // pts: 根元から先への点の並び、w: 幅、side: 幅の向き
    strip(pts, w, side, tint){
      const b = pos.length/3;
      pts.forEach((p, i)=>{ const v = i/(pts.length - 1); for(const s of [-1, 1]){ pos.push(p.x + side.x*w/2*s, p.y + side.y*w/2*s, p.z + side.z*w/2*s); uv.push((s + 1)/2, v); col.push(tint[0], tint[1], tint[2]); } });
      for(let i=0;i<pts.length-1;i++){ const o = b + i*2; idx.push(o, o+1, o+2, o+1, o+3, o+2); }
    },
    geo(){
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      const n = []; for(let i=0;i<pos.length/3;i++) n.push(0, 1, 0);                  // 法線は上向きにそろえる（裏面が黒くならない）
      g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(idx); return g;
    }
  };
}
function _fuKitMake(){
  if(_fuKit) return _fuKit;
  const V = (x, y, z)=> new THREE.Vector3(x, y, z), R = _sfRand(0x5a5a17);
  const frond = _fuTex(128, 256, (c, w, h)=>{                                     // シダの葉1枚
    for(let i=0;i<15;i++){
      const v = i/15, y = h - 22 - v*(h - 36), len = 60*Math.pow(1 - v, .6)*(i < 2 ? .8 : 1) + 5;
      for(const s of [-1, 1]){
        const tx = 64 + s*len, ty = y - len*.42;
        c.strokeStyle = '#d8d8d8'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(64, y); c.lineTo(tx, ty); c.stroke();
        const n = Math.max(3, Math.round(len/6.5));
        for(let k=0;k<n;k++){ const u = (k + .5)/n, r = 6.2*(1 - u*.7) + 1; c.fillStyle = k % 2 ? '#fff' : '#e4e4e4';          // 小羽片（左右に並んで切れ込みになる）
          for(const q of [-1, 1]){ c.beginPath(); c.ellipse(64 + (tx - 64)*u + q*1.5, y + (ty - y)*u + q*r*.55, r*.62, r, s*(q < 0 ? .5 : 1.9), 0, 6.283); c.fill(); } }
      }
    }
    c.strokeStyle = '#b8a888'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(64, h); c.lineTo(64, 8); c.stroke();
  });
  const leaf = _fuTex(64, 256, (c, w, h)=>{                                       // 笹の葉1枚: 長い楕円で先がとがる
    const path = ()=>{ c.beginPath(); c.moveTo(32, 254); c.bezierCurveTo(-4, 226, -2, 110, 32, 2); c.bezierCurveTo(66, 110, 68, 226, 32, 254); c.closePath(); };
    path(); c.fillStyle = '#4c8a2c'; c.fill(); c.save(); c.clip();
    c.strokeStyle = 'rgba(30,70,15,.45)'; c.lineWidth = 1; for(let x=8;x<=56;x+=6){ if(Math.abs(x - 32) < 4) continue; c.beginPath(); c.moveTo(32, 252); c.quadraticCurveTo(x, 190, 32 + (x - 32)*.7, 40); c.stroke(); }
    path(); c.strokeStyle = '#d9d3a0'; c.lineWidth = 11; c.stroke();                 // 隈取り（白っぽいふち）
    c.strokeStyle = '#a9c96a'; c.lineWidth = 3; c.beginPath(); c.moveTo(32, 254); c.lineTo(32, 10); c.stroke(); c.restore();
  });
  // シダ: 9枚の葉が株の中心から弓なりに出る。うち2枚は若い赤茶の葉
  const F = _fuMesher();
  for(let i=0;i<9;i++){
    const young = i > 6, a = i/7*6.283 + R()*.5, L = young ? .38 + R()*.08 : .62 + R()*.22, lift = young ? 1.15 : .72 + R()*.25, d = V(Math.cos(a), 0, Math.sin(a)), side = V(-d.z, 0, d.x), pts = [];
    for(let k=0;k<=5;k++){ const u = k/5; pts.push(V(d.x*L*u*Math.cos(lift*.6), .02 + L*(Math.sin(lift)*u - .68*u*u), d.z*L*u*Math.cos(lift*.6))); }
    const j = .85 + R()*.3;
    F.strip(pts, L*.42, side, young ? [.62, .27, .1] : [.2*j, .42*j, .11*j]);
  }
  // クマザサ: 稈5本。それぞれの上のほうに葉を6枚
  const S = _fuMesher(), C = _fuMesher();
  for(let i=0;i<5;i++){
    const a = i*2.4 + R(), r = .04 + R()*.16, H = .5 + R()*.4, x = Math.cos(a)*r, z = Math.sin(a)*r, tx = x*1.8, tz = z*1.8;
    const stem = [V(x, 0, z), V((x + tx)/2, H*.55, (z + tz)/2), V(tx, H, tz)];
    C.strip(stem, .018, V(1, 0, 0), [.36, .44, .2]); C.strip(stem, .018, V(0, 0, 1), [.36, .44, .2]);
    for(let l=0;l<6;l++){
      const la = a + l*1.15 + R()*.4, y = H - (l > 3 ? .14 + R()*.08 : R()*.04), k = y/H, d = V(Math.cos(la), 0, Math.sin(la)), side = V(-d.z, (R() - .5)*.5, d.x).normalize();
      const L = .24 + R()*.1, p0 = V(x + (tx - x)*k, y, z + (tz - z)*k), p1 = p0.clone().addScaledVector(d, L*.55), p2 = p0.clone().addScaledVector(d, L);
      p1.y += .05 + R()*.04; p2.y += -.03 + R()*.05;
      const j = .85 + R()*.3; S.strip([p0, p1, p2], L*.33, side, [j, j, j]);
    }
  }
  // キイチゴ（モミジイチゴ）: 弓なりにしなる枝、モミジのように5つに裂けた葉、下がってつく赤い実（小さな粒の集まり）
  const palm = _fuTex(128, 128, (c)=>{
    const tips = [[-2.3, 44], [-1.2, 58], [0, 70], [1.2, 58], [2.3, 44]];
    const out = [[-3, 14], [-2.7, 34], [-2.55, 32], [-2.3, 46], [-2.05, 32], [-1.75, 30], [-1.5, 46], [-1.4, 44], [-1.2, 60], [-.95, 44], [-.85, 46], [-.6, 34], [-.38, 52], [-.27, 50], [0, 72]];
    c.beginPath(); c.moveTo(64, 92);
    out.concat(out.slice(0, -1).reverse().map(q=> [-q[0], q[1]])).forEach(([a, r])=> c.lineTo(64 + Math.sin(a)*r, 74 - Math.cos(a)*r));
    c.closePath(); c.fillStyle = '#5c9430'; c.fill();
    c.strokeStyle = '#b4d274'; c.lineWidth = 2; for(const [a, L] of tips){ c.beginPath(); c.moveTo(64, 90); c.quadraticCurveTo(64, 74, 64 + Math.sin(a)*L*.85, 74 - Math.cos(a)*L*.85); c.stroke(); }
  });
  const BL = _fuMesher(), BC = _fuMesher(), spots = [];
  for(let i=0;i<7;i++){
    const a = i*.9 + R(), H = .55 + R()*.35, L = .45 + R()*.3, d = V(Math.cos(a), 0, Math.sin(a)), side = V(-d.z, 0, d.x), pts = [];
    for(let k=0;k<=5;k++){ const u = k/5; pts.push(V(d.x*L*u, H*(1.9*u - 1.15*u*u), d.z*L*u)); }
    BC.strip(pts, .016, side, [.45, .24, .14]); BC.strip(pts, .016, V(0, 1, 0), [.45, .24, .14]);
    for(let k=1;k<=5;k++) for(const s of [-1, 1]){
      if(R() < .2) continue;
      const p0 = pts[k], out = V(d.x*.5 + side.x*s, 0, d.z*.5 + side.z*s).normalize(), W = V(-out.z, (R() - .5)*.8, out.x).normalize(), len = .15 + R()*.06, p1 = p0.clone().addScaledVector(out, len); p1.y += .01 + R()*.07;
      const j = .85 + R()*.3; BL.strip([p0, p1], len, W, [j, j, j]);
    }
    for(const k of [2, 3, 4, 5]) if(R() < .85) spots.push(pts[k].clone().add(V((R() - .5)*.07, -.055, (R() - .5)*.07)));
  }
  const bp = [], bc = [], bn = [], drup = new THREE.IcosahedronGeometry(1, 0).toNonIndexed(), DP = drup.attributes.position, up = V(0, 1, 0);
  const ball = (at, r, rgb)=>{ for(let i=0;i<DP.count;i++){ const n = V(DP.getX(i), DP.getY(i), DP.getZ(i)).normalize(); bp.push(at.x + n.x*r, at.y + n.y*r, at.z + n.z*r); bn.push(n.x, n.y, n.z); bc.push(rgb[0], rgb[1], rgb[2]); } };
  for(const c0 of spots){                                                         // 実1つ: 粒を丸く集める。上にがく
    for(let i=0;i<14;i++){ const y = 1 - (i + .5)/14*2, q = Math.sqrt(1 - y*y), g = i*2.4, j = .9 + R()*.2; ball(c0.clone().add(V(Math.cos(g)*q*.034, y*.034, Math.sin(g)*q*.034)), .0195, [.95*j, .03*j, .08*j]); }
    ball(c0.clone().addScaledVector(up, .052), .017, [.25, .4, .1]);
  }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); bg.setAttribute('normal', new THREE.Float32BufferAttribute(bn, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(bc, 3));
  const mat = (map, color)=> new THREE.MeshLambertMaterial({vertexColors:true, map:map || null, alphaTest:map ? .4 : 0, side:THREE.DoubleSide, emissive:color || 0x0c1406});
  return _fuKit = { fern:{geo:F.geo(), mat:mat(frond)}, leaf:{geo:S.geo(), mat:mat(leaf)}, culm:{geo:C.geo(), mat:mat(null)},
    bleaf:{geo:BL.geo(), mat:mat(palm)}, bcane:{geo:BC.geo(), mat:mat(null)}, berry:{geo:bg, mat:new THREE.MeshPhongMaterial({vertexColors:true, emissive:0x5a0410, shininess:60, specular:0x664444})} };
}
// 1チャンク分。笹はまとまって群れ、シダはそのまわりにばらばらと生える
function buildChunkUndergrowth(cx, cz){
  return withChunkRng(cx, cz, 11, ()=>{
    const x0 = cx*CHUNK, z0 = cz*CHUNK, fern = [], sasa = [], berry = [];
    let fmax = 0; for(let a=0;a<5;a++) for(let b=0;b<5;b++) fmax = Math.max(fmax, forestAt(x0 + a*CHUNK/4, z0 + b*CHUNK/4));
    if(fmax < .1) return [];
    const ok = (x, z)=>{
      if(forestAt(x, z) < .12) return null;
      const y = heightAt(x, z);
      if(y > 40 || y < WATER + .5 || bambooAt(x, z) > 0 || caveWaterHide(x, z) || nearRuin(x, z, 16) || villagesNear(x, z).some(v=> Math.hypot(x - v.x, z - v.z) < v.r + 2) || seaD(x, z) > -SAND_W || Math.hypot(x - SPAWN.x, z - SPAWN.z) < 8) return null;
      return {x, z, y:y - .03, ry:rndS(0, 6.283), s:rndS(.75, 1.25), v:rndS(.85, 1.15)};
    };
    for(let i=0;i<230;i++){ const t = ok(x0 + rndS(0, CHUNK), z0 + rndS(0, CHUNK)); if(t) fern.push(t); }
    for(let g=0;g<22;g++){ const gx = x0 + rndS(0, CHUNK), gz = z0 + rndS(0, CHUNK), n = 9 + Math.floor(rndS(0, 10));
      for(let i=0;i<n;i++){ const t = ok(gx + rndS(-2.2, 2.2), gz + rndS(-2.2, 2.2)); if(t) sasa.push(t); } }
    for(let i=0;i<9 && berry.length<3;i++){ const t = ok(x0 + rndS(0, CHUNK), z0 + rndS(0, CHUNK)); if(t){ t.key = Math.round(t.x*2) + ',' + Math.round(t.z*2); berry.push(t); } }
    const K = _fuKitMake(), out = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
    for(const [part, list] of [[K.fern, fern], [K.leaf, sasa], [K.culm, sasa], [K.bcane, berry], [K.bleaf, berry], [K.berry, berry]]){
      if(!list.length) continue;
      const im = new THREE.InstancedMesh(part.geo, part.mat, list.length);
      list.forEach((t, i)=>{ q.setFromEuler(e.set(0, t.ry, 0)); im.setMatrixAt(i, m.compose(p.set(t.x, t.y, t.z), q, s.setScalar(t.s))); im.setColorAt(i, col.setRGB(t.v, t.v, t.v)); });
      im.frustumCulled = false; im.userData.under = true; out.push(im);
      if(part === K.berry){ im.userData.berries = list; list.forEach((t, i)=>{ if(_fuEaten.has(t.key)) _fuShowBerry(im, i, false); }); }
    }
    return out;
  });
}
// ---- キイチゴの実: 近づくと、その場で食べる（バッグには入らない）。翌朝にまた実る ----
const _fuEaten = new Map();                                                       // 株 → 食べた朝の番号
const _fuM = new THREE.Matrix4(), _fuQ = new THREE.Quaternion(), _fuE = new THREE.Euler(), _fuS = new THREE.Vector3(), _fuP = new THREE.Vector3();
function _fuShowBerry(im, i, on){
  const t = im.userData.berries[i]; _fuQ.setFromEuler(_fuE.set(0, t.ry, 0));
  im.setMatrixAt(i, _fuM.compose(_fuP.set(t.x, t.y, t.z), _fuQ, _fuS.setScalar(on ? t.s : 0))); im.instanceMatrix.needsUpdate = true;
}
function berryTick(active){
  for(const c of chunks.values()){
    if(Math.hypot(c.center.x - player.pos.x, c.center.z - player.pos.z) > CHUNK*1.2) continue;
    for(const im of c.group.children){
      const list = im.userData.berries; if(!list) continue;
      for(let i=0;i<list.length;i++){
        const t = list[i], day = _fuEaten.get(t.key);
        if(day !== undefined){ if(_ckMorn <= day) continue; _fuEaten.delete(t.key); _fuShowBerry(im, i, true); }
        if(!active || pstat.dead || pstat.hp >= pstat.maxHp || Math.hypot(player.pos.x - t.x, player.pos.z - t.z) > 1.2 || Math.abs(player.pos.y - EYE - t.y) > 2) continue;
        pstat.hp = Math.min(pstat.maxHp, pstat.hp + 1); renderHp(); Snd.sfx('eat'); toast('キイチゴを食べた  体力 +1');
        _fuEaten.set(t.key, _ckMorn); _fuShowBerry(im, i, false);
      }
    }
  }
}
