// ===== 洞窟の作り直し・最深部の宝箱・バッグ用のリアルなアイコン（patch19 が index.html に差し込む）=====
// ※ 関数宣言だけで書く（元の buildCaveMesh より後ろに置いて上書きするため。宣言は巻き上げられるので、先に呼ばれても大丈夫）

// ---------- バッグ・持ち物のアイコン: 3Dモデルを別のレンダラーで一度だけ撮影して画像にする ----------
var _icoCache = {}, _icoR = null;
function itemIcon(type){
  if(!_icoCache) return '';                                                    // 起動の途中（この定義より前）に呼ばれたときは、まだ作らない
  if(_icoCache[type] !== undefined) return _icoCache[type];
  let url = '';
  try{
    if(!_icoR){ _icoR = new THREE.WebGLRenderer({antialias:true, alpha:true, preserveDrawingBuffer:true}); _icoR.setSize(160,160); _icoR.setClearColor(0x000000, 0); }
    const sc = new THREE.Scene();
    sc.add(new THREE.HemisphereLight(0xffffff, 0x6a5a48, .95));
    const dl = new THREE.DirectionalLight(0xfff0d8, 1.2); dl.position.set(2,3.5,4); sc.add(dl);
    const fl = new THREE.DirectionalLight(0x9db8ff, .35); fl.position.set(-3,1,-2); sc.add(fl);
    let o, rot = [0,0,0];
    if(type === 'sword'){ o = buildSword(); rot = [0,0,-Math.PI/4]; }
    else if(type === 'meat'){ o = buildMeat(); rot = [.7,-.5,.2]; }
    else if(type === 'fish'){ o = buildFish(); rot = [.5,-.4,0]; }
    else if(type === 'potion'){ o = buildPotion(); rot = [.12,.5,.0]; }
    else if(type === 'string'){ o = buildStringMesh(); rot = [.75,.3,0]; }
    else if(type === 'stick'){ o = new THREE.Group(); o.add(new THREE.Mesh(STICK_GEO, stickMat)); rot = [.35,.4,.5]; }
    else if(type === 'stone'){ o = buildStoneMesh(); rot = [.4,.5,0]; }
    else if(type === 'bow'){ const B = buildBowObj(); B.set(.07, 0, false); o = B.g; rot = [0,Math.PI/2,-.5]; }
    else if(type === 'arrow'){ o = buildArrowObj(); rot = [0,Math.PI/2 + .25,.65]; }
    else o = new THREE.Group();
    const pv = new THREE.Group(); pv.add(o); pv.rotation.set(rot[0], rot[1], rot[2]); sc.add(pv); pv.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(pv), ctr = new THREE.Vector3(), size = new THREE.Vector3(); box.getCenter(ctr); box.getSize(size);
    const k = 1.75/Math.max(size.x, size.y, .001); pv.scale.setScalar(k); pv.position.set(-ctr.x*k, -ctr.y*k, -ctr.z*k);
    const cam = new THREE.OrthographicCamera(-1,1,1,-1,.1,20); cam.position.set(0,0,6);
    _icoR.render(sc, cam); url = _icoR.domElement.toDataURL('image/png');
  }catch(e){ url = ''; }
  _icoCache[type] = url; return url;
}
function icoImg(type, px){
  const u = itemIcon(type); if(!u) return '';
  return px ? `<img src="${u}" alt="" style="width:${px}px;height:${px}px;vertical-align:middle;margin-right:3px">` : `<img src="${u}" alt="">`;
}

// ---------- 洞窟の床の高さ: 入口から奥へ、段を何段も降りる ----------
function caveFloorAt(c, s){
  if(s <= 0) return c.fl;
  let d = 0;
  for(let k=0;k<14;k++){
    const cs = 4 + k*5.2; if(cs > c.L - 10) break;
    d += (.8 + .35*Math.abs(Math.sin(k*12.9898 + c.seed*7.13)))*smooth(cs - .95, cs + .95, s);        // 約5mごとに、0.8〜1.15mの段
  }
  d += 1.4*smooth(c.L - 9.5, c.L - 7.5, s);                                      // 最深部は、さらにひとつ低い広間
  return c.fl - d;
}

// 口の位置: 道の中心線とその両わき（±3.2m）で、山の地面が天井より高くなる最初の場所
function caveMouthS(c){
  for(let s=1; s<=16; s+=.5){
    const p = cavePath(c,s), q = cavePath(c,s+.3), p0 = cavePath(c,s-.3); let tx = q.x-p0.x, tz = q.z-p0.z; const l = Math.hypot(tx,tz)||1, fy = caveFloorAt(c,s); let ok = true;
    for(const lat of [-3.2, 0, 3.2]) if(heightBase(p.x - tz/l*lat, p.z + tx/l*lat) < fy + 4.0) ok = false;
    if(ok) return s;
  }
  return 16;
}
// ---------- 洞窟のメッシュ（自然な口・段差・鍾乳石・最深部の宝箱）----------
var _caveMatDS = null, _caveShellMat = null, _caveRockMat = null, _caveConeGeo = null, _caveRockGeo = null;
function buildCaveMesh(c){
  // 山の斜面を切り込んだ溝（掘割）が奥へ続き、山が十分高くなった所（S0）で岩肌の壁に横穴の口が開く。S0より手前は地面だけで、岩の殻や建造物はない
  const hw = c.hw, W = hw + 4.8, step = 1.0, S0 = Math.floor(c.sm || 0), N = Math.round(c.L/step) - S0;
  const pos = [], col = [], uvs = [], idx = [];
  const vn = (a,b)=> vnoise(a + c.seed, b - c.seed*.7), rr = i=> Math.abs(Math.sin(i*91.7 + c.seed*3.1 + 1.7))%1;
  const vert = (x,y,z,sh,u,v,tint)=>{ pos.push(x,y,z); const k = sh*(tint||1); col.push(.56*k, .52*k, .47*k); uvs.push(u*2.2,v*2.2); return pos.length/3 - 1; };      // 模様を細かく（拡大してもブロック状に見えないように）
  const station = s=>{ const p = cavePath(c,s), q = cavePath(c,s+.25), p0 = cavePath(c,s-.25); let tx = q.x-p0.x, tz = q.z-p0.z; const l = Math.hypot(tx,tz)||1; return {x:p.x, z:p.z, px:-tz/l, pz:tx/l, f:caveFloorAt(c,s)}; };
  const idxO = [];                                                     // 山の表面（外側の殻）の三角形は別にして、地面と同じ草の質感で描く
  const quadStrip = (A,B,dst)=>{ dst = dst || idx; for(let k=0;k<A.length-1;k++){ dst.push(A[k],B[k],B[k+1], A[k],B[k+1],A[k+1]); } };
  const innerRel = s=>{                                                // 内側の断面。口の近くは広く高く、凹凸も大きい。奥へ行くほど高さが場所ごとに変わる
    const e2 = 1 - smooth(0, 5, s - S0), jg = 1 + 1.6*e2;
    const w = hw*(1 + .3*e2) + .9*Math.max(0, vn(s*.1,5) - .45)*2, fac = 1.05 + .3*(vn(s*.13,9) - .5)*2 + .25*e2, out = [];
    for(let k=0;k<=14;k++){
      const th = Math.PI*(1 - Math.max(0,Math.min(12,k-1))/12), ed = (k === 0 || k === 14);
      let lat = w*Math.cos(th), y = ed ? 0 : .95 + 1.55*fac*Math.sin(th);
      if(k === 0){ lat = -w; y = 0; } if(k === 14){ lat = w; y = 0; }
      const j = (vn(s*.45, k*2.3) - .5)*jg, j2 = (vn(s*.6 + 4, k*1.7) - .5)*jg;
      if(!ed){ lat += j*.4 + (k < 7 ? -1 : 1)*Math.abs(j2)*.14; y += j2*.5; } else lat += (k === 0 ? 1 : -1)*Math.abs(j)*.12;
      out.push([lat, y]);
    }
    out.w = w; return out;
  };
  const outerRel = (st, s)=>{                                          // 外側（山の表面に沿った岩の殻）
    const ent = 1 - smooth(1.5, 4.5, s - S0);
    const lats = [-W,-.85*W,-.65*W,-.45*W,-.25*W,0,.25*W,.45*W,.65*W,.85*W,W], out = [[-W, -1.2]];
    for(const lt of lats){
      const wx = st.x + st.px*lt, wz = st.z + st.pz*lt, orig = heightBase(wx,wz) - st.f, edge = smooth(0,.25, 1 - Math.abs(lt)/W);
      const minY = .4 + 3.6*(1 - smooth(hw + .4, W, Math.abs(lt)));
      out.push([lt, Math.max(orig + (-.15 + .6*edge)*ent - .5*(1 - ent) + (vn(wx*.2, wz*.2) - .5)*.3*edge*ent, minY)]);
    }
    out.push([W, -1.2]); return out;
  };
  const world = (st, lat, y)=>[st.x + st.px*lat, st.f + y, st.z + st.pz*lat];
  const outerRings = [], innerRings = [], floorRings = [], sts = [];
  for(let i=0;i<=N+2;i++){
    const s = S0 + i*step, st = station(s); sts.push(st);
    const o = outerRel(st, s), ro = [];
    o.forEach(([lat,y],k)=>{ const [x,yy,z] = world(st,lat,y); ro.push(vert(x,yy,z, .78 + vn(x*.3,z*.3)*.4, k*.18, s*.2, k > 0 && k < o.length-1 && y > 2.5 ? 1.0 : .85)); });
    outerRings.push(ro);
    if(i <= N){
      const r = innerRel(s), ri = [];
      r.forEach(([lat,y],k)=>{ const [x,yy,z] = world(st,lat,y); ri.push(vert(x,yy,z, .55 + vn(x*.35, z*.35 + y)*.4 - (k > 1 && k < 13 ? 0 : .05), k*.14, s*.2)); });
      innerRings.push(ri);
      const fr = []; for(let k=0;k<5;k++){ const lat = -r.w + k*r.w/2, [x,yy,z] = world(st,lat,.02 + (vn(x0(st,lat)*.5, z0(st,lat)*.5) - .5)*.05); fr.push(vert(x,yy,z, .6 + vn(x*.5,z*.5)*.25, k*.25, s*.25, .85)); }
      floorRings.push(fr);
    }
  }
  function x0(st,lat){ return st.x + st.px*lat; } function z0(st,lat){ return st.z + st.pz*lat; }
  for(let i=0;i<N+2;i++) quadStrip(outerRings[i], outerRings[i+1], idxO);
  for(let i=0;i<N;i++){ quadStrip(innerRings[i], innerRings[i+1]); quadStrip(floorRings[i], floorRings[i+1]); }
  const st0 = sts[0], o0 = outerRel(st0, S0), i0 = innerRel(S0);
  const cap = (outerPts, holePts, st, s, shade, dst)=>{ dst = dst || idx;
    const V = pts => pts.map(([lat,y])=> new THREE.Vector2(lat,y)), con = V(outerPts), hole = holePts ? V(holePts) : null;
    const tri = THREE.ShapeUtils.triangulateShape(con, hole ? [hole] : []), all = con.concat(hole || []);
    const ids = all.map(v=>{ const [x,y,z] = world(st, v.x, v.y); return vert(x,y,z, shade + vn(x*.3,z*.3)*.3, v.x*.12, v.y*.12); });
    for(const t of tri) dst.push(ids[t[0]], ids[t[1]], ids[t[2]]);
  };
  {                                                                    // 岩肌は口を囲む縁（約1.2m）だけ。その外側は、掘割の土の壁（地面と同じ質感）にする
    const outerTopAt = lat=>{ for(let k=0;k<o0.length-1;k++){ const a = o0[k], b = o0[k+1]; if(lat >= a[0] && lat <= b[0]) return a[1] + (b[1]-a[1])*(lat-a[0])/((b[0]-a[0])||1); } return 1; };
    const rim = i0.map(([lat,y])=>{ const vx = lat, vy = y - 1.2, l = Math.hypot(vx,vy) || 1, k = 1.2/l; let L2 = lat + vx*k, Y2 = y + vy*k;
      L2 = Math.max(-W + .4, Math.min(W - .4, L2)); Y2 = Math.max(-1.0, Math.min(Y2, outerTopAt(L2) - .2)); return [L2, Y2]; });
    cap(rim, i0, st0, 0, .8, idx);
    cap(o0, rim, st0, 0, .8, idxO);
  }
  const stN = sts[N], iN = innerRel(S0 + N*step); cap(iN.slice(), null, stN, S0 + N*step, .5);
  const stE = sts[N+2], oE = outerRel(stE, S0 + (N+2)*step); cap(oE, null, stE, S0 + (N+2)*step, .75);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col,3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs,2));
  geo.setIndex(idx); geo.computeVertexNormals();
  if(!_caveMatDS){ _caveMatDS = caveMat.clone(); _caveMatDS.side = THREE.DoubleSide; }
  const mesh = new THREE.Mesh(geo, _caveMatDS); mesh.frustumCulled = false;
  const g = new THREE.Group(); g.add(mesh);
  {                                                                    // 山の表面: 地面と同じ草・土の質感と色で、周りの山肌とつながって見えるようにする
    const g2 = new THREE.BufferGeometry(), nv = pos.length/3, uv2 = new Float32Array(nv*2), col2 = new Float32Array(nv*3), zero = new Float32Array(nv);
    g2.setAttribute('position', geo.attributes.position); g2.setIndex(idxO); g2.computeVertexNormals();
    const nr = g2.attributes.normal, cc = new THREE.Color();
    for(let v=0; v<nv; v++){
      const x = pos[v*3], y = pos[v*3+1], z = pos[v*3+2]; uv2[v*2] = x/9; uv2[v*2+1] = z/9;
      const slope = 1 - Math.abs(nr.getY(v)), n = fbm(x*.15, z*.15, 2);
      { const k = smooth(.25, .6, slope), nx = Math.abs(nr.getX(v)), nz = Math.abs(nr.getZ(v)), hs = Math.max(.001, nx + nz);   // 急な面は横方向＋高さで貼り、縞にならないようにする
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

  // 飾り: 口のまわりの大きな岩、天井の鍾乳石、床の石筍、壁ぎわのがれき
  if(!_caveRockMat){ _caveRockMat = new THREE.MeshPhongMaterial({color:0xb4ab9d, map:caveTex, flatShading:true, shininess:4, specular:0x111111, emissive:0x1a1612}); _caveConeGeo = new THREE.ConeGeometry(1,1,6); _caveRockGeo = new THREE.DodecahedronGeometry(1,1); }
  const deco = new THREE.Group(); g.add(deco);
  const rock = (x,y,z, sx,sy,sz, i)=>{ const m = new THREE.Mesh(_caveRockGeo, _caveRockMat); m.position.set(x,y,z); m.scale.set(sx,sy,sz); m.rotation.set(rr(i+5)*6.28, rr(i+6)*6.28, rr(i+7)*6.28); m.castShadow = true; deco.add(m); return m; };
  const tg0 = {x:st0.pz, z:-st0.px};                                    // 道の進行方向
  for(let i=0;i<9;i++){                                                 // 口の前の溝の底に、崩れた岩が少しだけ転がっている
    const side = i%2 ? 1 : -1, q = .15 + rr(i+60)*.35, lat = side*(.7 + rr(i)*2.2), s = -.8 - rr(i+30)*5, x = st0.x + st0.px*lat + tg0.x*s, z = st0.z + st0.pz*lat + tg0.z*s;
    rock(x, caveFloorAt(c, S0 + s) + q*.35, z, q*1.4, q*.8, q, i*3);
  }
  for(let s=S0+1.5, n=0; s<c.L-1; s+=1.5, n++){
    const ii = Math.min(N, Math.round((s - S0)/step)), st = sts[ii], r = innerRel(S0 + ii*step);
    if(rr(n+100) < .6){                                                 // 鍾乳石
      const k = 3 + Math.floor(rr(n+200)*9), [lat,y] = r[k], len = .3 + rr(n+300)*.95, rad = .05 + rr(n+400)*.1, [x,yy,z] = world(st, lat*.97, y - len*.5 + .06);
      const m = new THREE.Mesh(_caveConeGeo, _caveRockMat); m.rotation.x = Math.PI; m.scale.set(rad, len, rad); m.position.set(x,yy,z); deco.add(m);
    }
    if(rr(n+500) < .45){                                                // 石筍
      const side = rr(n+600) < .5 ? -1 : 1, lat = side*(r.w - .25 - rr(n+700)*.25), len = .25 + rr(n+800)*.6, rad = .08 + rr(n+850)*.1, [x,yy,z] = world(st, lat, len*.5);
      const m = new THREE.Mesh(_caveConeGeo, _caveRockMat); m.scale.set(rad, len, rad); m.position.set(x,yy,z); deco.add(m);
    }
    if(rr(n+900) < .55){                                                // 壁ぎわのがれき
      const side = rr(n+950) < .5 ? -1 : 1, lat = side*(r.w - .3 - rr(n+960)*.5), q = .1 + rr(n+970)*.26, [x,yy,z] = world(st, lat, q*.3);
      rock(x,yy,z, q*1.3, q*.8, q, n*5);
    }
  }
  // 壁の松明
  const torches = [], mkTorch = (s, sg, k)=>{
    const st = station(s), [x,y,z] = world(st, sg*(hw - .2), 1.35), tg = new THREE.Group(); tg.position.set(x,y,z);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,.6,6), torchWood); stick.rotation.z = -sg*.35; tg.add(stick);
    const fl1 = new THREE.Mesh(new THREE.ConeGeometry(.1,.3,7).translate(0,.15,0), torchFlameMat); fl1.position.set(-sg*.1,.28,0); tg.add(fl1);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(.45,10,8), torchGlowMat); gl.position.set(-sg*.1,.4,0); tg.add(gl);
    g.add(tg); torches.push({fl:fl1, gl, ph:k*1.7});
  };
  for(let s=S0+6, k=0; s<c.L-5; s+=9, k++) mkTorch(s, k%2 ? 1 : -1, k);
  mkTorch(c.L - 3.2, -1, 90); mkTorch(c.L - 3.2, 1, 91);                 // 最深部は両側に松明
  // 最深部の宝箱（入口のほうを向いて置く）
  const sc = c.L - 1.9, pc = cavePath(c, sc), pq = cavePath(c, sc + .3), pp = cavePath(c, sc - .3), tx = pq.x - pp.x, tz = pq.z - pp.z, fy = caveFloorAt(c, sc);
  const chest = buildChest({cave:true}); chest.g.position.set(pc.x, fy, pc.z); chest.g.rotation.y = Math.atan2(-tx, -tz); g.add(chest.g);
  const entry = {chest, id:'cc' + c.id, x:pc.x, z:pc.z, y:fy, house:false, cave:true};
  const stt = ruinState.get(entry.id);
  if(stt && stt.opened){ chest.opened = true; chest.collected = true; chest.openT = 9; chest.g.remove(chest.items); chest.lid.rotation.x = -1.9; chest.glowMesh.material.opacity = .04; }
  scene.add(g);
  return {c, group:g, geo, torches, respT:0, chestEntry:entry};
}

// 最深部の宝箱: 回復薬・干し肉15・弓・矢5本
function caveChestReward(e, p){
  inv.potion++; inv.meat += 15; inv.arrow += 5;
  const first = !inv.bow; inv.bow = true; if(!first){ up.pts += 100; renderScore(); }
  renderGear(); if(bagOpen) renderBag();
  setTimeout(()=> popText(p, '金貨 +50（バッグで確認）', '#ffd24a'), 300);
  setTimeout(()=> popText(p.clone().add(new THREE.Vector3(0,.4,0)), first ? '弓を手に入れた！' : '弓は持っているので 強化ポイント +100', '#e8f1ff'), 700);
  setTimeout(()=> popText(p.clone().add(new THREE.Vector3(0,-.4,0)), '回復薬 ×1　干し肉 ×15　矢 ×5', '#ffb08a'), 1200);
}
// 宝箱の中身の見た目
function caveChestItems(chest){
  const pt = buildPotion(); pt.position.set(.5,.72,.18); chest.items.add(pt);
  for(let i=0;i<15;i++){ const mt = buildMeat(); mt.scale.setScalar(.95); mt.position.set(-.58 + (i%5)*.2, .76 + Math.floor(i/5)*.05, -.3 + Math.floor(i/5)*.2); mt.rotation.y = rndS(-.8,.8); chest.items.add(mt); }
  const B = buildBowObj(); B.set(.07, 0, false); B.g.scale.setScalar(.55); B.g.rotation.set(0, Math.PI/2, Math.PI/2 + .15); B.g.position.set(-.1,.84,.28); chest.items.add(B.g);
  for(let i=0;i<5;i++){ const a = buildArrowObj(); a.scale.setScalar(.7); a.rotation.set(0, Math.PI/2, 0); a.position.set(-.45, .8 + i*.012, .06 + i*.07); chest.items.add(a); }
}

// 強制終了（タイトルへ戻る）
addEventListener('keydown', e=>{ if(e.code === 'F7' || e.key === 'F7'){ e.preventDefault(); location.reload(); } });

// 洞窟の中（口の少し手前から最深部まで）は水が入らない: 水面・水中の効果・水の歩きにくさをすべて切る
var _cvDry = false;
function caveWaterHide(x, z){
  for(const c of cavesNear(x,z)){ if(Math.hypot(x-c.bx, z-c.bz) > c.BR) continue; const f = caveFrame(c,x,z); if(f.s > (c.sm || 0) - 4 && f.s < c.L + 4 && f.d < c.hw + 6) return true; }
  return false;
}
