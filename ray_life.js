// ===== 落下ダメージ と フライングレイ（patch34 が index.html に差し込む）=====
// 落下: 足もとが 4m 以上落ちて着地すると 1 ダメージ、その後 2m ごとに +1。体力が 2 増えるごとに 1m ぶん余計に耐えられる。水に落ちたときと、乗り物に乗っているときはダメージなし。
// フライングレイ: トビエイ（Myliobatidae）をもとにした飛行生物。背は青黒く白い斑点、腹は白。ひし形の大きな胸びれ（先がとがり、後ろ縁は少しへこむ）、
// 円盤から出っぱった頭と鴨のくちばし状の吻、目は頭の左右、頭の下に1対のひれ、細く長いムチ状の尾（付け根に背びれと毒のとげ）、腹びれ。標高50m以上にだけいる。体力20。乗って飛べる。
var fallPeak = null;
function fallTick(){
  const feet = player.pos.y - EYE, bed = heightAt(player.pos.x, player.pos.z);
  if(ride.horse || pstat.dead || (!_cvDry && (feet < WATER + .3 || bed < WATER - .2))){ fallPeak = null; return; }
  if(!player.onGround){ fallPeak = fallPeak === null ? feet : Math.max(fallPeak, feet); return; }
  if(fallPeak === null) return;
  const drop = fallPeak - feet; fallPeak = null;
  const eff = Math.floor(drop + 1e-6) - Math.floor((pstat.maxHp - 10)/2), dmg = eff >= 4 ? Math.floor((eff - 4)/2) + 1 : 0;      // 4m で 1、その後 2m ごとに +1（6m で 2、8m で 3 …）。体力+2 ごとに 1m 強くなる
  if(dmg >= 1){ pstat.inv = 0; hurtPlayer(dmg); toast('落下ダメージ -' + dmg + '（' + drop.toFixed(1) + 'm 落下）'); }
}
const RAY_NS = 44, RAY_NV = 22, RAY_W = 1.9, RAY_ALT = 35;
let rayGeoBase = null, rayTopMat = null, rayBotMat = null, rayTailMat = null, rayEyeMat = null, rayHeadMat = null;
function rayPlan(s, v){                                                                              // 平面形: s=-1..1（翼ばば）, v=0..1（前→後ろ）
  const as = Math.abs(s);
  const head = .2*Math.pow(Math.max(0, 1 - as/.2), 1.6);                                            // 頭の出っぱり（くちばし状）
  const zf = .5 - .8*as + .05*Math.sin(Math.PI*as) + head;                                            // 前縁: 頭から翼の先まで、ほぼまっすぐ斜め後ろへ（ひし形）
  const zb = -.62 + .32*as - .1*Math.exp(-Math.pow((as - .28)/.09, 2));                               // 後縁: 先から体の後ろへまっすぐ。付け根に腹びれのふくらみ
  const ch = Math.max(.012, zf - zb), z = zf - v*ch;
  const bump = Math.pow(Math.sin(Math.PI*v), .75), th = (.2*Math.pow(1 - Math.pow(as, 1.5), 1.1) + .03*Math.exp(-as*as*60))*bump;   // 厚み: 中央が厚く、ひれの縁は薄い
  const dorsal = .035*Math.exp(-as*as*90)*Math.exp(-Math.pow((v - .45)*3.2, 2));                      // 背中の中央の盛り上がり
  return {x:s*RAY_W, z:z - .22, top:th + dorsal, bot:-th*.3, as};
}
function rayInit(){
  if(rayGeoBase) return;
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const cx = cv.getContext('2d');
  const gr = cx.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, '#6a4c38'); gr.addColorStop(.18, '#3b2f22'); gr.addColorStop(.5, '#201b14'); gr.addColorStop(.82, '#3b2f22'); gr.addColorStop(1, '#6a4c38');   // 写真のエイ: 背は濃い茶褐色、翼のふちは赤みのある明るい茶
  cx.fillStyle = gr; cx.fillRect(0, 0, 512, 512);
  const gv = cx.createLinearGradient(0, 0, 0, 512); gv.addColorStop(0, 'rgba(20,16,10,.3)'); gv.addColorStop(.45, 'rgba(20,16,10,0)'); gv.addColorStop(1, 'rgba(150,110,80,.28)'); cx.fillStyle = gv; cx.fillRect(0, 0, 512, 512);
  let sd = 11; const rn = ()=>{ sd = (sd*16807) % 2147483647; return sd/2147483647; };
  for(let i=0;i<90;i++){                                                                              // ぬれたような、やわらかな濃淡のむら（斑点はない）
    const u = rn(), v = rn(), r = 18 + 40*rn(); const g2 = cx.createRadialGradient(u*512, v*512, 0, u*512, v*512, r); const dk = rn() < .5; g2.addColorStop(0, dk ? 'rgba(10,8,5,.16)' : 'rgba(170,130,95,.1)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = g2; cx.fillRect(u*512 - r, v*512 - r, r*2, r*2); }
  const tx = new THREE.CanvasTexture(cv); tx.anisotropy = 4;
  const cb = document.createElement('canvas'); cb.width = cb.height = 256; const cc = cb.getContext('2d');
  cc.fillStyle = '#f3f3ef'; cc.fillRect(0, 0, 256, 256); const rg = cc.createRadialGradient(128, 110, 40, 128, 110, 150); rg.addColorStop(0, 'rgba(255,255,255,0)'); rg.addColorStop(1, 'rgba(120,132,145,.75)'); cc.fillStyle = rg; cc.fillRect(0, 0, 256, 256);
  cc.strokeStyle = 'rgba(150,160,170,.55)'; cc.lineWidth = 1.5; for(let i=0;i<5;i++){ cc.beginPath(); cc.arc(88, 70 + i*8, 22, 0, 3.1416); cc.stroke(); cc.beginPath(); cc.arc(168, 70 + i*8, 22, 0, 3.1416); cc.stroke(); }     // えらの切れ込み
  const tb = new THREE.CanvasTexture(cb); tb.anisotropy = 4;
  rayTopMat = new THREE.MeshPhongMaterial({map:tx, emissive:0xffffff, emissiveMap:tx, emissiveIntensity:.1, specular:0x2c2a26, shininess:40, side:THREE.DoubleSide});
  rayBotMat = new THREE.MeshLambertMaterial({map:tb, emissive:0xffffff, emissiveMap:tb, emissiveIntensity:.55, side:THREE.DoubleSide});
  rayHeadMat = new THREE.MeshPhongMaterial({color:0x2e281f, emissive:0x2e281f, emissiveIntensity:.35, specular:0x555048, shininess:45});
  rayTailMat = new THREE.MeshPhongMaterial({color:0x151517, emissive:0x151517, emissiveIntensity:.4, specular:0x444444, shininess:40});
  rayEyeMat = new THREE.MeshLambertMaterial({color:0x08090b, emissive:0x15171c, emissiveIntensity:.5});
  const nu = RAY_NS + 1, nv = RAY_NV + 1, n = nu*nv, pos = new Float32Array(n*2*3), uv = new Float32Array(n*2*2), base = new Float32Array(n*2*4), idx = [];
  for(let i=0;i<nu;i++) for(let j=0;j<nv;j++){
    const s = i/RAY_NS*2 - 1, v = j/RAY_NV, p = rayPlan(s, v), a = i*nv + j, b = n + a;
    pos.set([p.x, p.top, p.z], a*3); pos.set([p.x, p.bot, p.z], b*3);
    uv.set([s*.5 + .5, 1 - v], a*2); uv.set([s*.5 + .5, 1 - v], b*2);
    base.set([p.x, p.top, p.z, p.as], a*4); base.set([p.x, p.bot, p.z, p.as], b*4);
  }
  const g0 = [], g1 = [];
  for(let i=0;i<RAY_NS;i++) for(let j=0;j<RAY_NV;j++){
    const a = i*nv + j, b = (i + 1)*nv + j, c = (i + 1)*nv + j + 1, d = i*nv + j + 1;
    g0.push(a, d, b, b, d, c); g1.push(n + a, n + b, n + d, n + b, n + c, n + d);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(g0.concat(g1)); geo.addGroup(0, g0.length, 0); geo.addGroup(g0.length, g1.length, 1);
  geo.userData.base = base; rayGeoBase = geo;
}
function buildRay(){
  rayInit();
  const g = new THREE.Group(), body = new THREE.Group(); body.position.set(0, 1.05, .32); g.add(body);       // 乗る人は円盤の真ん中（背中）に来る
  const geo = rayGeoBase.clone(); geo.userData.base = rayGeoBase.userData.base; geo.attributes.position = rayGeoBase.attributes.position.clone();
  const mesh = new THREE.Mesh(geo, [rayTopMat, rayBotMat]); mesh.frustumCulled = false; body.add(mesh);
  const E = (geom, mat, x, y, z, sx, sy, sz, rx, ry, rz)=>{ const m = new THREE.Mesh(geom, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx || 0, ry || 0, rz || 0); body.add(m); return m; };
  const sph = new THREE.SphereGeometry(1, 14, 10);
  E(sph, rayHeadMat, 0, .08, .4, .26, .11, .26, .06);                                                  // 頭の盛り上がり（円盤より少し出る）
  E(sph, rayHeadMat, 0, .03, .6, .13, .06, .12, .12);                                              // 吻（くちばし状に前へ）
  E(sph, rayBotMat, 0, -.05, .64, .11, .035, .12);                                                     // 口のあたり（腹側は白）
  for(const sg of [-1, 1]){
    E(sph, rayHeadMat, sg*.22, .07, .4, .06, .07, .08);                                                // 目のまわりのもり上がり
    E(sph, rayEyeMat, sg*.27, .075, .42, .045, .05, .055);                                            // 目（頭の左右）
    E(sph, rayHeadMat, sg*.2, .11, .28, .03, .012, .045, 0, sg*.3, 0);                              // 噴水孔（目のうしろ）
    E(sph, rayHeadMat, sg*.1, -.07, .6, .08, .028, .13, 0, -sg*.25, 0);                              // 頭の下にある1対の頭びれ
  }
  const tail = new THREE.Group(); tail.position.set(0, .0, -.48); body.add(tail); const segs = []; let par = tail;
  const NSEG = 24, L = .32;                                                                          // 尾は円盤の幅の約2倍ある、細いムチ
  for(let i=0;i<NSEG;i++){ const r0 = Math.max(.004, .028 - i*.0011), r1 = Math.max(.003, .028 - (i + 1)*.0011); const sg = new THREE.Group();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, L, 7).rotateX(Math.PI/2).translate(0, 0, -L/2), rayTailMat); sg.add(m); par.add(sg); if(i) sg.position.z = -L; segs.push(sg); par = sg; }
  const fin = new THREE.Mesh(new THREE.ConeGeometry(.07, .2, 4).rotateX(Math.PI/2).translate(0, .06, 0), rayTailMat); fin.scale.set(.35, 1, 1.4); fin.position.set(0, .02, -.1); tail.add(fin);           // 背びれ
  const barb = new THREE.Mesh(new THREE.ConeGeometry(.012, .16, 5).rotateX(-Math.PI/2 - .1).translate(0, .035, -.1), rayEyeMat); segs[2].add(barb);                                             // 尾の付け根のとげ
  for(const sg of [-1, 1]){ const pv = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), rayBotMat); pv.scale.set(.1, .015, .2); pv.position.set(sg*.22, -.03, -.62); pv.rotation.y = sg*.35; body.add(pv); }    // 腹びれ
  g.traverse(o=>{ if(o.isMesh) o.castShadow = true; });
  return {g, P:{body, mesh, geo, tail, segs}};
}
function makeRay(x, z){
  const {g, P} = buildRay(), sc = rndS(1.35, 1.6); scene.add(g);
  const gh = heightAt(x, z), h = {g, P, name:'フライングレイ', kind:'horse', ray:true, hp:20, maxHp:20, dead:false, deadT:0, x, z, y:gh, fy:gh + rndS(8, 16), h:rndS(0, 6.28), state:'glide', t:rndS(4, 9), flash:0, kb:null, baseScale:sc, vid:-1,
    tx:x, tz:z, v:0, ph:rndS(0, 6.28), fleeT:0, cruise:rndS(8, 16), curT:rndS(2, 6), curCd:0, lowT:0, bank:0, pitch:0, fvy:0, flap:1, glideP:rndS(0, 6.28)};
  g.scale.setScalar(sc); g.position.set(x, h.fy - 1.05*sc, z); horses.push(h); return h;
}
let rayT = 2;
function rayTick(dt){
  rayT -= dt; if(rayT > 0) return; rayT = 1.5;
  let near = 0; for(const h of horses) if(h.ray && !h.dead && Math.hypot(h.x - player.pos.x, h.z - player.pos.z) < 170) near++;
  if(near >= 8) return;
  for(let i=0;i<90;i++){
    const a = rndS(0, 6.283), r = rndS(25, 120), x = player.pos.x + Math.cos(a)*r, z = player.pos.z + Math.sin(a)*r;
    if(Math.abs(x) > HALF - 10 || Math.abs(z) > HALF - 10 || heightAt(x, z) < RAY_ALT + 2) continue;
    return makeRay(x, z);
  }
}
function rayReach(h){                                                                                 // 足もとが背中の近くにあれば乗れる
  const top = h.fy + .22*h.baseScale, feet = player.pos.y - EYE; return feet > top - 4.4 && feet < top + 1.2;
}
function updateRay(h, dt, t){
  const P = h.P, sc = h.baseScale, ridden = ride.horse === h;
  if(h.dead){                                                                                          // 落ちて、横たわって、消える
    h.deadT += dt; const gh = heightAt(h.x, h.z) + .5*sc; h.fy = Math.max(gh, h.fy - (4 + h.deadT*9)*dt);
    h.g.rotation.z = Math.min(1.2, h.deadT*1.4); h.g.position.set(h.x, h.fy - 1.05*sc - Math.max(0, h.deadT - 4)*.4, h.z);
    if(h.deadT > 7 && !h.gone){ scene.remove(h.g); h.gone = true; } return;
  }
  h.flash = Math.max(0, h.flash - dt);
  const dxp = player.pos.x - h.x, dzp = player.pos.z - h.z, dp = Math.hypot(dxp, dzp), gh = heightAt(h.x, h.z);
  let face = h.h, want = 0, tfy = h.fy, turn = 0, flapK = 1;
  if(ridden){
    face = player.yaw + Math.PI; const mx = player.pos.x - h.x, mz = player.pos.z - h.z; h.x = player.pos.x; h.z = player.pos.z;
    want = Math.hypot(mx, mz)/Math.max(dt, 1e-3); h.fy = player.pos.y - .95 - .22*sc; h.fvy = player.vy; flapK = (keys.ShiftLeft || keys.ShiftRight) ? 1.7 : (keys.KeyW ? 1 : .6); h.v = want;
  } else {
    if(h.kb){ h.kb.t -= dt; h.x += h.kb.x*dt; h.z += h.kb.z*dt; if(h.kb.t <= 0) h.kb = null; }
    h.curCd -= dt;
    if(gh < RAY_ALT - 12 && h.state !== 'leave' && h.state !== 'flee' && h.state !== 'curious'){ h.lowT += dt; if(h.lowT > 6) h.state = 'leave'; } else if(gh >= RAY_ALT - 12) h.lowT = 0;     // 標高50m未満には住めない: 空高く去っていく
    if(h.state === 'flee'){ h.fleeT -= dt; face = Math.atan2(-dxp, -dzp); want = 10; tfy = gh + 18; flapK = 1.6; if(h.fleeT <= 0){ h.state = 'glide'; h.t = rndS(3, 6); } }
    else if(h.state === 'leave'){ face = h.h; want = 5; tfy = h.fy + 30; flapK = 1.4; if(h.fy > gh + 70 && dp > 30 && !h.gone){ scene.remove(h.g); h.gone = true; return; } }
    else if(h.state === 'curious'){                                                                    // 人に近づき、乗れる高さまで降りてくる
      const stop = dp < 4.2; face = Math.atan2(dxp, dzp); want = stop ? 0 : Math.min(6, dp*.8); tfy = (player.pos.y - EYE) + .22*sc - .05; flapK = stop ? .5 : .9;
      tfy = Math.max(tfy, gh + .95*sc); h.curT -= dt; if(h.curT <= 0 || dp > 40 || pstat.dead){ h.state = 'glide'; h.curCd = rndS(14, 26); h.t = rndS(3, 6); }
    } else {
      face = Math.atan2(h.tx - h.x, h.tz - h.z); want = 4.5; tfy = gh + h.cruise; flapK = .55 + .45*(.5 + .5*Math.sin(t*.4 + h.glideP));   // ときどき羽ばたきをやめて滑空する
      if(Math.hypot(h.tx - h.x, h.tz - h.z) < 4 || h.t <= 0 || heightAt(h.tx, h.tz) < RAY_ALT){
        h.t = rndS(5, 10); h.cruise = rndS(8, 16);
        for(let i=0;i<12;i++){ const a = rndS(0, 6.283), r = rndS(15, 40), tx = h.x + Math.cos(a)*r, tz = h.z + Math.sin(a)*r; if(heightAt(tx, tz) >= RAY_ALT){ h.tx = tx; h.tz = tz; break; } }
      }
      h.t -= dt;
      if(dp < 28 && h.curCd <= 0 && !pstat.dead && !ride.horse){ h.state = 'curious'; h.curT = rndS(10, 18); }
    }
    const dh0 = Math.atan2(Math.sin(face - h.h), Math.cos(face - h.h)); turn = dh0; h.h += dh0*Math.min(1, dt*(h.state === 'flee' ? 4 : 1.8));
    face = h.h;
    h.v += (want - h.v)*Math.min(1, dt*1.5); h.x += Math.sin(face)*h.v*dt; h.z += Math.cos(face)*h.v*dt;
    const nfy = h.fy + Math.max(-5, Math.min(5, (tfy - h.fy)*.8))*dt; h.fvy = (nfy - h.fy)/Math.max(dt, 1e-3); h.fy = nfy;
    h.fy = Math.max(h.fy, heightAt(h.x, h.z) + .9*sc);
  }
  h.y = h.fy - 1.05*sc;
  if(ridden){ let dh = face - h.g.rotation.y; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); turn = dh; h.g.rotation.y += dh*Math.min(1, dt*8); } else h.g.rotation.y = h.h;
  // 羽ばたき: 胸びれの付け根から先へ波が伝わり、先端ほど大きく遅れてしなう。ゆっくり大きく打ち、強く打つほど体が持ち上がる
  h.flap = h.flap || 1; h.flap += (flapK - h.flap)*Math.min(1, dt*2.5); h.ph += dt*(2.2 + 1.5*h.flap);
  const bs = P.geo.userData.base, pos = P.geo.attributes.position.array, n = pos.length/6, A = .1 + .42*Math.min(1.3, h.flap), ph = h.ph;
  const dih = .16*(1.15 - Math.min(1, h.flap));                                                         // 滑空中は翼を少し上にそらせる
  for(let k=0;k<n*2;k++){ const as = bs[k*4 + 3], w = Math.sin(ph - as*2.1)*A*Math.pow(as, 1.15) + dih*as*as - .06*as*as; pos[k*3 + 1] = bs[k*4 + 1] + w*1.5; pos[k*3 + 2] = bs[k*4 + 2] - Math.abs(Math.cos(ph - as*2.1))*.04*as - w*.12*as; }
  P.geo.attributes.position.needsUpdate = true; P.geo.computeVertexNormals();
  P.body.position.y = 1.05 + Math.sin(ph - .6)*.05*Math.min(1.3, h.flap);
  P.segs.forEach((s, i)=>{ s.rotation.y = Math.sin(ph*.7 - i*.3)*(.03 + i*.0025) + h.bank*.06 + (i > 14 ? .035 : 0); s.rotation.x = Math.sin(ph*.7 - i*.38 + 1)*.035 - .01 + Math.min(.04, h.v*.002); });
  h.tailD = (h.tailD || 0) + ((ridden ? -.6 : 0) - (h.tailD || 0))*Math.min(1, dt*4); P.tail.rotation.x = .08 + h.tailD + Math.sin(ph - 1.2)*.05*h.flap;       // 乗っているときは尾を下げて、視界をふさがない
  h.bank += (Math.max(-1, Math.min(1, turn*2.2)) - h.bank)*Math.min(1, dt*3); h.pitch += (Math.max(-.5, Math.min(.5, -h.fvy*.04)) - h.pitch)*Math.min(1, dt*3);
  h.g.rotation.order = 'YXZ'; h.g.rotation.x = -h.pitch; h.g.rotation.z = -h.bank*.45;
  h.g.position.set(h.x, h.y, h.z); h.g.scale.setScalar(h.flash > 0 ? sc*1.03 : sc);
}
