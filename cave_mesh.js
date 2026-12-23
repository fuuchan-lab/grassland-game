// ---------- 洞窟の床の高さ: 入口から奥へ、段を降りる ----------
// 洞窟の口の奥で、掘り下げた地面と山肌をつなぐ三角形は描かない（口をふさぐ壁になるので。上は岩の殻が覆う）
function caveTerrainHole(x, z){
  for(const c of cavesNear(x,z)){ if(Math.hypot(x-c.bx, z-c.bz) > c.BR + 4) continue; const f = caveFrame(c,x,z), S0 = Math.floor(c.sm || 0); if(f.s > S0 + 3 && f.s < S0 + 9 && f.d < caveHW(c, f.s) + 2.5) return true; }
  return false;
}
function caveFloorAt(c, s){
  if(s <= 0) return c.fl;
  let d = 0;
  for(let k=0;k<10;k++){
    const cs = 9 + k*11; if(cs > c.L - 30) break;
    d += (.55 + .15*Math.abs(Math.sin(k*12.9898 + c.seed*7.13)))*smooth(cs - .95, cs + .95, s);
  }
  d += 1.1*smooth(c.L - 27, c.L - 25, s);                                       // 大広間は、さらに一段低い
  return c.fl - d;
}
// 口の位置: 道の中心線とその両わきで、山の地面が天井より高くなる最初の場所
function caveMouthS(c){
  for(let s=1; s<=30; s+=.5){
    const p = cavePath(c,s), q = cavePath(c,s+.3), p0 = cavePath(c,s-.3); let tx = q.x-p0.x, tz = q.z-p0.z; const l = Math.hypot(tx,tz)||1, fy = caveFloorAt(c,s); let ok = true;
    for(const lat of [-4.6, 0, 4.6]) if(heightBase(p.x - tz/l*lat, p.z + tx/l*lat) < fy + 5.0) ok = false;
    if(ok) return s;
  }
  return 30;
}
// ---------- 洞窟のメッシュ（大きな口・通路・広間・鍾乳石・ゴブリンの野営跡・最深部の宝箱）----------
var _caveMatDS = null, _caveShellMat = null, _caveRockMat = null, _caveConeGeo = null, _caveRockGeo = null;
function buildCaveMesh(c){
  const step = 1.0, S0 = Math.floor(c.sm || 0), N = Math.round(c.L/step) - S0, K = 20;
  const pos = [], col = [], uvs = [], idx = [], idxO = [];
  const vn = (a,b)=> vnoise(a + c.seed, b - c.seed*.7), rr = i=> Math.abs(Math.sin(i*91.7 + c.seed*3.1 + 1.7))%1;
  const vert = (x,y,z,sh,u,v,tint)=>{ pos.push(x,y,z); const k = sh*(tint||1); col.push(.54*k, .49*k, .43*k); uvs.push(u*2.2,v*2.2); return pos.length/3 - 1; };
  const station = s=>{ const p = cavePath(c,s), q = cavePath(c,s+.25), p0 = cavePath(c,s-.25); let tx = q.x-p0.x, tz = q.z-p0.z; const l = Math.hypot(tx,tz)||1; return {x:p.x, z:p.z, px:-tz/l, pz:tx/l, f:caveFloorAt(c,s)}; };
  const quadStrip = (A,B,dst)=>{ dst = dst || idx; for(let k=0;k<A.length-1;k++){ dst.push(A[k],B[k],B[k+1], A[k],B[k+1],A[k+1]); } };
  const innerRel = s=>{                                                // 内側の断面: 床→壁→アーチ天井。広間ほど高く、ごつごつしている
    const e2 = 1 - smooth(0, 6, s - S0), base = caveHW(c, s), big = base - CAVE_HW, jg = 1 + 1.4*e2 + big*.22;
    const w = base*(1 + .25*e2) + .9*Math.max(0, vn(s*.1,5) - .45)*2, top = caveCeil(c, s) + (vn(s*.13,9) - .5)*1.2 + e2*.8, wall = 1.1 + big*.28, out = [];
    for(let k=0;k<=K;k++){
      const th = Math.PI*(1 - Math.max(0,Math.min(K-2,k-1))/(K-2)), ed = (k === 0 || k === K);
      let lat = w*Math.sign(Math.cos(th))*Math.pow(Math.abs(Math.cos(th)), .8), y = ed ? 0 : wall + (top - wall)*Math.pow(Math.sin(th), .85);
      if(k === 0){ lat = -w; y = 0; } if(k === K){ lat = w; y = 0; }
      const j = (vn(s*.45, k*2.3) - .5)*jg, j2 = (vn(s*.6 + 4, k*1.7) - .5)*jg;
      if(!ed){ lat += j*.5 + (k < K/2 ? -1 : 1)*Math.abs(j2)*.2; y += j2*.7; } else lat += (k === 0 ? 1 : -1)*Math.abs(j)*.12;
      out.push([lat, y]);
    }
    out.w = w; out.top = top; return out;
  };
  const Wm = caveHW(c, S0) + 4.8;
  const outerRel = (st, s)=>{                                          // 口のまわりの外側の殻（山の表面に沿う）
    const ent = 1 - smooth(1.5, 4.5, s - S0), hw = caveHW(c, s), W = Wm;
    const lats = [-W,-.85*W,-.65*W,-.45*W,-.25*W,0,.25*W,.45*W,.65*W,.85*W,W], out = [[-W, -1.2]];
    for(const lt of lats){
      const wx = st.x + st.px*lt, wz = st.z + st.pz*lt, orig = heightBase(wx,wz) - st.f, edge = smooth(0,.25, 1 - Math.abs(lt)/W);
      const minY = .4 + 5.2*(1 - smooth(hw + .4, W, Math.abs(lt)));
      out.push([lt, Math.max(orig + (-.15 + .6*edge)*ent - .5*(1 - ent) + (vn(wx*.2, wz*.2) - .5)*.4*edge*ent, minY)]);
    }
    out.push([W, -1.2]); return out;
  };
  const world = (st, lat, y)=>[st.x + st.px*lat, st.f + y, st.z + st.pz*lat];
  const outerRings = [], innerRings = [], floorRings = [], sts = [];
  for(let i=0;i<=N;i++){
    const s = S0 + i*step, st = station(s); sts.push(st);
    if(i <= 8){ const o = outerRel(st, s), ro = []; o.forEach(([lat,y],k)=>{ const [x,yy,z] = world(st,lat,y); ro.push(vert(x,yy,z, .78 + vn(x*.3,z*.3)*.4, k*.18, s*.2, k > 0 && k < o.length-1 && y > 2.5 ? 1.0 : .85)); }); outerRings.push(ro); }
    const r = innerRel(s), ri = [];
    r.forEach(([lat,y],k)=>{ const [x,yy,z] = world(st,lat,y); ri.push(vert(x,yy,z, .5 + vn(x*.35, z*.35 + y)*.5 - (k > 1 && k < K-1 ? 0 : .08), k*.14, s*.2)); });
    innerRings.push(ri);
    const fr = []; for(let k=0;k<=8;k++){ const lat = -r.w + k*r.w/4, wx = st.x + st.px*lat, wz = st.z + st.pz*lat, [x,yy,z] = world(st,lat,.02 + (vn(wx*.5, wz*.5) - .5)*.05); fr.push(vert(x,yy,z, .55 + vn(x*.5,z*.5)*.3, k*.2, s*.25, .85)); }
    floorRings.push(fr);
  }
  for(let i=0;i<outerRings.length-1;i++) quadStrip(outerRings[i], outerRings[i+1], idxO);
  for(let i=0;i<N;i++){ quadStrip(innerRings[i], innerRings[i+1]); quadStrip(floorRings[i], floorRings[i+1]); }
  const st0 = sts[0], o0 = outerRel(st0, S0), i0 = innerRel(S0);
  const cap = (outerPts, holePts, st, shade, dst)=>{ dst = dst || idx;
    const V = pts => pts.map(([lat,y])=> new THREE.Vector2(lat,y)), con = V(outerPts), hole = holePts ? V(holePts) : null;
    const tri = THREE.ShapeUtils.triangulateShape(con, hole ? [hole] : []), all = con.concat(hole || []);
    const ids = all.map(v=>{ const [x,y,z] = world(st, v.x, v.y); return vert(x,y,z, shade + vn(x*.3,z*.3)*.3, v.x*.12, v.y*.12); });
    for(const t of tri) dst.push(ids[t[0]], ids[t[1]], ids[t[2]]);
  };
  {                                                                    // 口を囲む岩の縁（約1.6m）と、その外の土の壁
    const outerTopAt = lat=>{ for(let k=0;k<o0.length-1;k++){ const a = o0[k], b = o0[k+1]; if(lat >= a[0] && lat <= b[0]) return a[1] + (b[1]-a[1])*(lat-a[0])/((b[0]-a[0])||1); } return 1; };
    const rim = i0.map(([lat,y])=>{ const vx = lat, vy = y - 1.6, l = Math.hypot(vx,vy) || 1, k = 1.6/l; let L2 = lat + vx*k, Y2 = y + vy*k;
      L2 = Math.max(-Wm + .4, Math.min(Wm - .4, L2)); Y2 = Math.max(-1.0, Math.min(Y2, outerTopAt(L2) - .2)); return [L2, Y2]; });
    cap(rim, i0.slice(), st0, .8, idx);
    cap(o0, rim, st0, .8, idxO);
  }
  cap(innerRel(S0 + N*step).slice(), null, sts[N], .5);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col,3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs,2));
  geo.setIndex(idx); geo.computeVertexNormals();
  if(!_caveMatDS){ _caveMatDS = caveMat.clone(); _caveMatDS.side = THREE.DoubleSide; }
  const mesh = new THREE.Mesh(geo, _caveMatDS); mesh.frustumCulled = false;
  const g = new THREE.Group(); g.add(mesh);
  {                                                                    // 山の表面: 地面と同じ草・土の質感
    const g2 = new THREE.BufferGeometry(), nv = pos.length/3, uv2 = new Float32Array(nv*2), col2 = new Float32Array(nv*3), zero = new Float32Array(nv);
    g2.setAttribute('position', geo.attributes.position); g2.setIndex(idxO); g2.computeVertexNormals();
    const nr = g2.attributes.normal, cc = new THREE.Color();
    for(let v=0; v<nv; v++){
      const x = pos[v*3], y = pos[v*3+1], z = pos[v*3+2]; uv2[v*2] = x/9; uv2[v*2+1] = z/9;
      const slope = 1 - Math.abs(nr.getY(v)), n = fbm(x*.15, z*.15, 2);
      { const k = smooth(.25, .6, slope), nx = Math.abs(nr.getX(v)), nz = Math.abs(nr.getZ(v)), hs = Math.max(.001, nx + nz);
        uv2[v*2] = (x/9)*(1-k) + ((x*nz + z*nx)/hs/9)*k; uv2[v*2+1] = (z/9)*(1-k) + (y/9)*k; }
      if(terrainMat.map){ cc.setRGB(.8 + n*.35, .8 + n*.35, .8 + n*.35); cc.lerp(COL.tDirt, smooth(.25, .5, slope)); }
      else { cc.setHSL(.25 + (n-.5)*.05, .45, .22 + n*.1); cc.lerp(COL.dirt, smooth(.25, .5, slope)); }
      col2[v*3] = cc.r; col2[v*3+1] = cc.g; col2[v*3+2] = cc.b;
    }
    g2.setAttribute('uv', new THREE.BufferAttribute(uv2,2)); g2.setAttribute('color', new THREE.BufferAttribute(col2,3)); g2.setAttribute('aGravel', new THREE.BufferAttribute(zero,1)); g2.setAttribute('aSand', new THREE.BufferAttribute(zero,1));
    if(!_caveShellMat){ _caveShellMat = new THREE.MeshLambertMaterial({vertexColors:true, side:THREE.DoubleSide}); _caveShellMat.onBeforeCompile = terrainMat.onBeforeCompile; }
    if(_caveShellMat.map !== terrainMat.map){ _caveShellMat.map = terrainMat.map; _caveShellMat.needsUpdate = true; }
    const m2 = new THREE.Mesh(g2, _caveShellMat); m2.frustumCulled = false; m2.receiveShadow = true; g.add(m2);
  }

  // 飾り: 口の岩、鍾乳石、石筍、がれき、骨の山、たき火
  if(!_caveRockMat) caveDecoInit();
  const deco = new THREE.Group(); g.add(deco);
  const rock = (x,y,z, sx,sy,sz, i)=>{ const m = new THREE.Mesh(_caveRockGeo[Math.abs(Math.floor(i))%_caveRockGeo.length], _caveRockMat); m.position.set(x,y,z); m.scale.set(sx,sy,sz); m.rotation.set((rr(i+5)-.5)*.5, rr(i+6)*6.28, (rr(i+7)-.5)*.5); deco.add(m); return m; };
  const stal = (x,y,z, rad,len, down)=>{ const m = new THREE.Mesh(_caveConeGeo, _caveRockMat); if(down) m.rotation.x = Math.PI; m.scale.set(rad, len, rad); m.position.set(x,y,z); deco.add(m); };
  const tg0 = {x:st0.pz, z:-st0.px};                                    // 道の進行方向
  for(let i=0;i<12;i++){                                                // 口の前に崩れた岩
    const side = i%2 ? 1 : -1, q = .25 + rr(i+60)*.55, lat = side*(2 + rr(i)*2.6), s = -.8 - rr(i+30)*6, x = st0.x + st0.px*lat + tg0.x*s, z = st0.z + st0.pz*lat + tg0.z*s;
    rock(x, caveFloorAt(c, S0 + s) + q*.35, z, q*1.4, q*.9, q, i*3);
  }
  for(let s=S0+1.5, n=0; s<c.L-1; s+=1.0, n++){
    const ii = Math.min(N, Math.round((s - S0)/step)), st = sts[ii], r = innerRel(S0 + ii*step), big = r.w/CAVE_HW;
    if(rr(n+100) < .45*big){                                            // 鍾乳石
      const k = 4 + Math.floor(rr(n+200)*(K-7)), [lat,y] = r[k], len = (.3 + rr(n+300)*1.0)*Math.sqrt(big), rad = (.06 + rr(n+400)*.13)*Math.sqrt(big), [x,yy,z] = world(st, lat*.97, y - len*.5 + .1);
      stal(x,yy,z, rad,len, true);
    }
    if(rr(n+500) < .3*big){                                             // 石筍（壁ぎわ）
      const side = rr(n+600) < .5 ? -1 : 1, lat = side*(r.w - .35 - rr(n+700)*.3), len = (.3 + rr(n+800)*.8)*Math.sqrt(big), rad = .1 + rr(n+850)*.14, [x,yy,z] = world(st, lat, len*.5);
      stal(x,yy,z, rad,len, false);
    }
    if(rr(n+900) < .4){                                                 // 壁ぎわのがれき
      const side = rr(n+950) < .5 ? -1 : 1, lat = side*(r.w - .35 - rr(n+960)*.6), q = .12 + rr(n+970)*.34, [x,yy,z] = world(st, lat, q*.3);
      rock(x,yy,z, q*1.3, q*.8, q, n*5);
    }
  }
  const halls = c._halls || caveHalls(c), boneM = new THREE.MeshLambertMaterial({color:0xcfc6a8}), boneG = new THREE.CylinderGeometry(.025,.025,.34,6);
  const bones = (s, lat, seed)=>{ const st = station(s); for(let i=0;i<9;i++){ const [x,y,z] = world(st, lat + (rr(seed+i)-.5)*.9, .04 + i*.008), m = new THREE.Mesh(boneG, boneM); m.position.set(x, y, z + (rr(seed+i+9)-.5)*.9); m.rotation.set(1.5708, 0, rr(seed+i+20)*6.28); deco.add(m); }
    const [x,y,z] = world(st, lat, .14), sk = new THREE.Mesh(SKSPH, boneM); sk.scale.set(.12,.11,.14); sk.position.set(x,y,z); deco.add(sk); };
  halls.forEach((h,i)=>{ if(h.s < c.L - 3) bones(h.s + 3, (i%2 ? 1 : -1)*(caveHW(c, h.s) - 1.4), i*31 + 5); });
  const torches = [];
  {                                                                    // 第1の広間のたき火（ゴブリンの野営跡）
    const s = halls[0].s, st = station(s), [x,y,z] = world(st, -caveHW(c,s)*.45, 0), fg = new THREE.Group(); fg.position.set(x,y,z);
    for(let i=0;i<9;i++){ const a = i/9*6.283; const m = new THREE.Mesh(_caveRockGeo[i%_caveRockGeo.length], _caveRockMat); m.position.set(Math.cos(a)*.6, .08, Math.sin(a)*.6); m.scale.setScalar(.17); fg.add(m); }
    for(let i=0;i<4;i++){ const lg = new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,.9,7), torchWood); lg.rotation.set(1.25, i*1.571 + .4, 0, 'YXZ'); lg.position.y = .18; fg.add(lg); }
    const fl = new THREE.Mesh(new THREE.ConeGeometry(.26,.75,9).translate(0,.35,0), torchFlameMat); fl.position.y = .12; fg.add(fl);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(.8,12,10), torchGlowMat); gl.position.y = .5; fg.add(gl);
    g.add(fg); torches.push({fl, gl, ph:2.2});
  }
  const mkTorch = (s, sg, k)=>{
    const st = station(s), [x,y,z] = world(st, sg*(caveHW(c,s) - .25), 1.6), tg = new THREE.Group(); tg.position.set(x,y,z); tg.rotation.y = Math.atan2(-st.pz, st.px);
    const T = buildCaveTorch(sg); tg.add(T.g); g.add(tg); torches.push({fl:T.fl, gl:T.gl, ph:k*1.7});
  };
  for(let s=S0+6, k=0; s<c.L-6; s+=9, k++){ mkTorch(s, k%2 ? 1 : -1, k); if(caveHW(c,s) > 5) mkTorch(s, k%2 ? -1 : 1, k+40); }
  mkTorch(c.L - 3.2, -1, 90); mkTorch(c.L - 3.2, 1, 91);                 // 最深部は両側に松明
  const sc = c.L - 1.9, pc = cavePath(c, sc), pq = cavePath(c, sc + .3), pp = cavePath(c, sc - .3), tx = pq.x - pp.x, tz = pq.z - pp.z, fy = caveFloorAt(c, sc);
  const chest = buildChest({cave:true}); chest.g.position.set(pc.x, fy, pc.z); chest.g.rotation.y = Math.atan2(-tx, -tz); g.add(chest.g);
  const entry = {chest, id:'cc' + c.id, x:pc.x, z:pc.z, y:fy, house:false, cave:true};
  const stt = ruinState.get(entry.id);
  if(stt && stt.opened){ chest.opened = true; chest.collected = true; chest.openT = 9; chest.g.remove(chest.items); chest.lid.rotation.x = -1.9; chest.glowMesh.material.opacity = .04; }
  scene.add(g);
  return {c, group:g, geo, torches, respT:0, chestEntry:entry};
}

