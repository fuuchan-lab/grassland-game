// ===== 人魚（patch79 が index.html に差し込む）=====
// 上半身は VRoid の女性モデル、下半身は魚の尾（赤・青・緑）。友好的で襲ってはこないが、歌を聴いた人は体がいうことをきかなくなり、水の中へ引き寄せられる。
function mmAll(){ return mmState().list; }
var _mmS;
function mmState(){ return _mmS || (_mmS = {list:[], sp:3, lure:{on:false, m:null, heard:0}, veil:null, au:null}); }
const MM_HP = 15, MM_COLORS = [['#b8202c', '#ff8a7a'], ['#1c4fb0', '#7ac8ff'], ['#127a48', '#8af0b0']];
const _mmLen = 1.25, _mmN = 28, _mmM = 22;
const _mmProf = [[0, .118, .095], [.1, .176, .135], [.24, .152, .12], [.5, .098, .086], [.74, .058, .052], [.9, .036, .03], [1, .032, .022]];
function _mmRad(u){ for(let i=1;i<_mmProf.length;i++) if(u <= _mmProf[i][0]){ const a = _mmProf[i-1], b = _mmProf[i], k = (u - a[0])/(b[0] - a[0]); return [a[1] + (b[1] - a[1])*k, a[2] + (b[2] - a[2])*k]; } return [.03, .02]; }
function _mmScaleTex(c0, c1){
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'); c.fillStyle = c0; c.fillRect(0, 0, 256, 256);
  for(let j=-1;j<17;j++) for(let i=-1;i<17;i++){ const x = i*16 + (j & 1)*8, y = j*16; const g = c.createRadialGradient(x, y - 3, 1, x, y, 11); g.addColorStop(0, c1); g.addColorStop(.55, c0); g.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 10.5, 0, Math.PI); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, 9.5, .25, Math.PI - .25); c.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
function _mmTail(col){
  const tex = _mmScaleTex(col[0], col[1]), mat = new THREE.MeshPhongMaterial({map:tex, shininess:70, specular:0x668888, emissive:0xffffff, emissiveMap:tex, emissiveIntensity:.18, side:THREE.DoubleSide});
  const pos = new Float32Array((_mmN + 1)*(_mmM + 1)*3), uv = new Float32Array((_mmN + 1)*(_mmM + 1)*2), idx = [];
  for(let i=0;i<=_mmN;i++) for(let j=0;j<=_mmM;j++){ const k = i*(_mmM + 1) + j; uv[k*2] = j/_mmM*3; uv[k*2+1] = -i/_mmN*4;
    if(i < _mmN && j < _mmM) idx.push(k, k + _mmM + 1, k + 1, k + 1, k + _mmM + 1, k + _mmM + 2); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const body = new THREE.Mesh(geo, mat); body.frustumCulled = false;
  // 尾びれ: 左右に分かれた半透明のひれ
  const sh = new THREE.Shape(); sh.moveTo(-.03, -.04); sh.quadraticCurveTo(-.14, .08, -.34, .34); sh.quadraticCurveTo(-.16, .27, 0, .15); sh.quadraticCurveTo(.16, .27, .34, .34); sh.quadraticCurveTo(.14, .08, .03, -.04); sh.lineTo(-.03, -.04);
  const fg = new THREE.ShapeGeometry(sh, 10), fp = fg.attributes.position, base = [];
  for(let i=0;i<fp.count;i++) base.push([fp.getX(i), fp.getY(i)]);
  const fm = new THREE.MeshPhongMaterial({color:col[1], emissive:col[0], emissiveIntensity:.45, transparent:true, opacity:.85, shininess:60, side:THREE.DoubleSide, depthWrite:false});
  const fluke = new THREE.Mesh(fg, fm); fluke.frustumCulled = false;
  return {body, fluke, base};
}
// θ(s): 尾の向き（0=真下、+で体の前へ曲がる）
function _mmShape(tail, th){
  const P = tail.body.geometry.attributes.position, ds = _mmLen/_mmN; let y = .1, z = .002, T = 0;
  for(let i=0;i<=_mmN;i++){ const u = i/_mmN; T = th(u*_mmLen); const c = Math.cos(T), s = Math.sin(T), r = _mmRad(u);
    for(let j=0;j<=_mmM;j++){ const a = j/_mmM*6.2832, k = i*(_mmM + 1) + j, rx = r[0]*Math.cos(a), rz = r[1]*Math.sin(a); P.setXYZ(k, rx, y + s*rz, z + c*rz); }
    if(i < _mmN){ y -= c*ds; z += s*ds; } }
  P.needsUpdate = true; tail.body.geometry.computeVertexNormals();
  const F = tail.fluke.geometry.attributes.position, c = Math.cos(T), s = Math.sin(T);
  tail.base.forEach((p, i)=> F.setXYZ(i, p[0], y - c*p[1], z + s*p[1]));
  F.needsUpdate = true; tail.fluke.geometry.computeVertexNormals();
}
// 肩・胸・おなかは素肌の色にする（上の服の形を肌として使うので、肩にすき間ができない）
function _mmDress(rig){
  const names = rig.D.bones.map(b=>b.n), mesh = rig.root.children.find(c=>c.isSkinnedMesh), bi = rig.D.mats.findIndex(x=>/_Body_/.test(x.n));
  if(!mesh || bi < 0) return;
  const g = mesh.geometry, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, uv = g.attributes.uv, gr = rig.D.groups[bi], I = g.index, arm = [];
  for(let q=gr[0];q<gr[0]+gr[1];q++){ const v = I.getX(q); if(/foreArm/.test(names[si[v*4]]) && sw[v*4] > .9) arm.push(v); }
  if(!arm.length) return; const v = arm[arm.length >> 1], skin = rig.mats[bi];
  _mmSlim(rig, g);
  const U = {uSkinMap:{value:skin.map}, uSkinUV:{value:new THREE.Vector2(uv.getX(v), uv.getY(v))}, uSkinTint:{value:skin.color}};
  rig.D.mats.forEach((m,i)=>{ if(i !== bi && !/Tops/.test(m.n)) return; const mt = rig.mats[i];
    mt.onBeforeCompile = s=>{ Object.assign(s.uniforms, U);
      s.fragmentShader = 'uniform sampler2D uSkinMap; uniform vec2 uSkinUV; uniform vec3 uSkinTint;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 sk = texture2D(uSkinMap, uSkinUV).rgb; diffuseColor = vec4(sk*uSkinTint, 1.); totalEmissiveRadiance = sk*.22; }`); };
    mt.alphaTest = 0; mt.needsUpdate = true; });
}
// 服の形を肌に使うので、ゆったりした袖と、おなかまわりは体に沿うまで細くする
function _mmSlim(rig, g){
  const P = g.attributes.position, I = g.index, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, names = rig.D.bones.map(b=>b.n), neck = _wiBoneY(rig, 'head'), done = new Set();
  const at = n=>{ const v = new THREE.Vector3(); for(let b = rig.D.bones.find(q=>q.n === n); b; b = b.p ? rig.D.bones.find(q=>q.n === b.p) : null) v.add(new THREE.Vector3(b.o[0], b.o[1], b.o[2])); return v; };
  const arm = {}; for(const s of ['R', 'L']){ const a = at('upperArm' + s), d = at('foreArm' + s).sub(a); arm['upperArm' + s] = {a, d:d.normalize()}; }
  const p = new THREE.Vector3(), c = new THREE.Vector3();
  rig.D.mats.forEach((m,i)=>{ if(!/Tops/.test(m.n)) return; const gr = rig.D.groups[i];
    for(let q=gr[0];q<gr[0]+gr[1];q++){ const v = I.getX(q); if(done.has(v)) continue; done.add(v); p.fromBufferAttribute(P, v);
            let sleeve = false;                                                     // 肩から先の袖は、ひじに向かって細くなる腕の太さに締める
      for(const n in arm){ const B = arm[n]; let w = 0; for(let k=0;k<4;k++) if(names[si[v*4+k]] === n) w += sw[v*4+k]; const out = p.x*Math.sign(B.a.x);
        if(out < 0 || p.y < B.a.y - .19 || (w < .2 && out < Math.abs(B.a.x) - .02)) continue;
        const u = p.clone().sub(B.a).dot(B.d), k = Math.max(w > .2 ? Math.min(1, (w - .2)/.3) : 0, Math.min(1, (u + .015)/.04)); if(k <= 0) continue;
        c.copy(B.d).multiplyScalar(Math.max(0, u)).add(B.a); const r = p.distanceTo(c), R = .036 - .012*Math.max(0, Math.min(1, u/.11));
        if(r > R){ p.lerp(c, (1 - R/r)*k); P.setXYZ(v, p.x, p.y, p.z); } sleeve = true; }
      if(sleeve) continue;
      if(p.y >= neck - .34) continue;
      { const k = Math.min(1, (neck - .34 - p.y)/.06)*.13; P.setXYZ(v, p.x*(1 - k), p.y, p.z*(1 - k)); } } });
  P.needsUpdate = true;
}
// 胸を隠すヒトデ: 胸の表面の形に沿わせて作り、胴の骨につける
function _mmStars(rig){
  const mesh = rig.root.children.find(c=>c.isSkinnedMesh); if(!mesh) return;
  const g = mesh.geometry, P = g.attributes.position, I = g.index, neck = _wiBoneY(rig, 'head'), tris = [];
  rig.D.mats.forEach((m,i)=>{ if(!/_Body_|Tops/.test(m.n)) return; const gr = rig.D.groups[i]; for(let q=gr[0];q<gr[0]+gr[1];q+=3){ const f = [I.getX(q), I.getX(q+1), I.getX(q+2)];      // 胸のまわりの面だけ調べる（速くする）
    if(f.some(v=> P.getY(v) > neck - .45 && P.getY(v) < neck - .05 && P.getZ(v) > 0 && Math.abs(P.getX(v)) < .2)) tris.push(...f); } });
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', P); sg.setIndex(tris); sg.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 3);
  const probe = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({side:THREE.DoubleSide})), ray = new THREE.Raycaster(), from = new THREE.Vector3(), dir = new THREE.Vector3(0, 0, -1);
  const surf = (x, y)=>{ ray.set(from.set(x, y, 1), dir); const h = ray.intersectObject(probe); return h.length ? h[0].point.z : null; };
  const tb = new THREE.Vector3(); for(let b = rig.D.bones.find(q=>q.n === 'torso'); b; b = b.p ? rig.D.bones.find(q=>q.n === b.p) : null) tb.add(new THREE.Vector3(b.o[0], b.o[1], b.o[2]));
  const mat = new THREE.MeshPhongMaterial({color:0xf2913a, emissive:0x5a2a08, shininess:25, side:THREE.DoubleSide}), dot = new THREE.MeshPhongMaterial({color:0xffd9a0, emissive:0x5a3a18});
  for(const sgn of [-1, 1]){
    let cx = 0, cy = 0, best = -9; for(const v of tris){ const x = P.getX(v), y = P.getY(v), z = P.getZ(v); if(x*sgn > .03 && x*sgn < .11 && y > neck - .34 && y < neck - .12 && z > best){ best = z; cx = x; cy = y; } }
    if(best < -8) continue;
    const N = 60, M = 5, pos = [], idx = [], rot = sgn*.3, rad = a=> .04 + .04*Math.pow(Math.max(0, Math.cos(2.5*(a - Math.PI/2 - rot))**2*2 - 1), 1.3);
    let last = best;
    for(let i=0;i<=M;i++) for(let j=0;j<=N;j++){ const a = j/N*6.28318, r = rad(a)*i/M, x = cx + Math.cos(a)*r, y = cy + Math.sin(a)*r, z = surf(x, y); if(z !== null) last = z;
      pos.push(x - tb.x, y - tb.y, (z === null ? last : z) + .004 + .012*(1 - (i/M)**2) - tb.z);
      if(i < M && j < N){ const k = i*(N + 1) + j; idx.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const star = new THREE.Mesh(geo, mat); star.frustumCulled = false; rig.by.torso.add(star);
    for(let k=0;k<5;k++){ const a = Math.PI/2 + rot + k*1.25664; for(const f of [0, .3, .55]){ if(k && !f) continue; const x = cx + Math.cos(a)*.08*f, y = cy + Math.sin(a)*.08*f, z = surf(x, y); if(z === null) continue;
      const q = f/(rad(a)/.08 || 1), s = new THREE.Mesh(new THREE.SphereGeometry(f ? .0042 : .006, 8, 6), dot); s.position.set(x - tb.x, y - tb.y, z + .004 + .012*(1 - q*q) - tb.z); rig.by.torso.add(s); } }
  }
}
function makeMermaid(x, z, colorIdx){
  const rig = buildPlayerRig(PLAYER_SKINS.female); rig.irisKey = PLAYER_SKINS.female.mats.find(m=>/EyeIris/.test(m.n)).t;
  if(rig.setHair) rig.setHair('long'); if(rig.setEyeShape) rig.setEyeShape('tare');
  const ci = colorIdx === undefined ? Math.floor(Math.random()*3) : colorIdx, col = MM_COLORS[ci];
  rig.D.mats.forEach((m,i)=>{ if(/Bottoms|Shoes/.test(m.n)) rig.mats[i].visible = false; });
  if(rig.setBust) rig.setBust(1.6);
  _mmDress(rig); _mmStars(rig);
  rig.by.thighR.scale.setScalar(.001); rig.by.thighL.scale.setScalar(.001);                       // 脚は尾の中にしまう
  const hipY = _wiBoneY(rig, 'hips'), g = new THREE.Group(); rig.root.visible = true; rig.root.position.set(0, -hipY, 0); g.add(rig.root);
  const tail = _mmTail(col); rig.by.hips.add(tail.body); rig.by.hips.add(tail.fluke);
  const o = {g, rig, tail, color:ci, song:Math.floor(Math.random()*3), name:'人魚', kind:'mermaid', hp:MM_HP, maxHp:MM_HP, dead:false, deadT:0, x, z, y:WATER - 1.2, h:Math.random()*6.28, flash:0, kb:null, barT:0, baseScale:1, gone:false,
    state:'swim', rock:null, st:6 + Math.random()*10, tx:x, tz:z, ph:Math.random()*6, pitch:0, singT:0, quiet:0, singing:false};
  _mmShape(tail, ()=>0);
  g.rotation.order = 'YXZ'; g.position.set(x, o.y, z); scene.add(g); mmAll().push(o); return o;
}
function _mmFree(o){ scene.remove(o.g); o.gone = true; o.g.traverse(m=>{ if(m.isMesh){ m.geometry.dispose(); for(const t of Array.isArray(m.material) ? m.material : [m.material]) t.dispose(); } }); }
function mmKill(o){
  const pos = new THREE.Vector3(o.x, o.y + .4, o.z); burst(pos, 0xdff4ff, 26, 4); Snd.sfx('splash'); o.singing = false;
  if(o.rock){ const r = o.rock; o.x = r.x + Math.sin(o.h)*r.sc*1.4; o.z = r.z + Math.cos(o.h)*r.sc*1.4; o.y = WATER - .2; o.rock = null; }
  for(let i=0, n=2 + Math.floor(Math.random()*2); i<n; i++) dropItem('fish', o.x, WATER, o.z, true);
  inv.potion++; renderGear(); if(bagOpen) renderBag(); popText(new THREE.Vector3(o.x, o.y + 1.3, o.z), '回復薬 +1', '#ffd24a');
}
function _mmTop(){                                                        // 岩の中心あたりの高さ（形の頂点から）
  const st = mmState(); if(st.topK === undefined){ let k = 0; const P = ROCK.geo.attributes.position; for(let i=0;i<P.count;i++) if(Math.abs(P.getX(i)) < .3 && Math.abs(P.getZ(i)) < .3) k = Math.max(k, P.getY(i)); st.topK = k || .9; } return st.topK;
}
const _mmRockY = r=> r.y + r.sc*.1 + r.sc*.7*_mmTop();
function _mmFindRock(o){
  let best = null, bd = 45;
  for(const c of chunks.values()){ if(!c.rocks) continue; for(const r of c.rocks){ if(!r.big || r.dead || mmAll().some(m=> m !== o && !m.dead && m.rock === r)) continue; const d = Math.hypot(r.x - o.x, r.z - o.z); if(d < bd){ bd = d; best = r; } } }
  return best;
}
const _mmWet = (x, z)=> seaD(x, z) > -4 && WATER - heightAt(x, z) > .9;
function updateMermaid(o, dt, t){
  if(o.dead){
    o.deadT += dt; o.y += (WATER - .15 - o.y)*Math.min(1, dt*2) - (o.deadT > 4 ? dt*.5 : 0); o.pitch += (-1.45 - o.pitch)*Math.min(1, dt*2);
    o.g.position.set(o.x, o.y, o.z); o.g.rotation.set(o.pitch, o.h, 0); if(o.rig.setHurt && !o.hurtFace){ o.hurtFace = true; o.rig.setHurt(true); }
    if(o.deadT > 4.5) o.g.scale.setScalar(Math.max(0, 1 - (o.deadT - 4.5)/1.2));
    if(o.deadT > 5.8 && !o.gone) _mmFree(o);
    return;
  }
  const S = mmState(), px = player.pos.x, pz = player.pos.z, d = Math.hypot(px - o.x, pz - o.z) || 1, lured = S.lure.on && S.lure.m === o;
  o.flash = Math.max(0, o.flash - dt); o.barT = o.barT || 0;
  // 歌: プレイヤーを見つけると歌い出す。ひとふし歌うと、しばらく黙る
  o.quiet = Math.max(0, o.quiet - dt);
  const see = !pstat.dead && d < 40;
  if(!o.singing && !pstat.dead && d <= 55){                                  // 先に歌い出した仲間がいれば、同じ曲を合わせて歌う
    const lead = mmAll().find(m=> m !== o && !m.dead && !m.gone && m.singing && m.singT > .5 && Math.hypot(m.x - o.x, m.z - o.z) < 60);
    if(lead){ o.singing = true; o.tune = lead.tune; o.singT = lead.singT; o.quiet = 0; }
    else if(see && o.quiet <= 0){ o.singing = true; o.tune = o.song; o.singT = 18; }
  }
  if(o.singing){ o.singT -= dt; if(o.singT <= 0 || pstat.dead || d > 55){ o.singing = false; o.quiet = 14; } }
  if(lured && o.rock) o.rock = null, o.state = 'swim';                      // 引き込むときは、岩から海へ下りる
  o.st -= dt;
  if(o.rock && (o.rock.dead || o.st <= 0 && !o.singing)){ o.rock = null; o.state = 'swim'; o.st = 18 + Math.random()*14; o.y = WATER - .5; }
  else if(!o.rock && o.st <= 0 && !lured){ const r = o.state === 'torock' ? null : _mmFindRock(o); if(r){ o.state = 'torock'; o.goal = r; o.st = 20; } else { o.state = 'swim'; o.st = 8 + Math.random()*8; } }
  if(o.kb){ o.kb.t -= dt; const nx = o.x + o.kb.x*dt*.5, nz = o.z + o.kb.z*dt*.5; if(!o.rock && _mmWet(nx, nz)){ o.x = nx; o.z = nz; } if(o.kb.t <= 0) o.kb = null; }
  let speed = 0, face = o.h, ty = o.y, pitch = 0;
  if(o.rock){
    const r = o.rock; o.x = r.x; o.z = r.z; ty = _mmRockY(r) + .11; if(see) face = Math.atan2(px - o.x, pz - o.z);
  } else if(o.state === 'torock' && o.goal && !o.goal.dead && !lured){
    const r = o.goal, dx = r.x - o.x, dz = r.z - o.z, rd = Math.hypot(dx, dz);
    if(rd < r.sc*1.1){ o.rock = r; o.state = 'rest'; o.st = 16 + Math.random()*12; burst(new THREE.Vector3(o.x, WATER + .2, o.z), 0xeef8ff, 14, 2.5); o.y = _mmRockY(r) + .11; ty = o.y; }
    else { face = Math.atan2(dx, dz); speed = 2.6; ty = WATER - .35; pitch = 1.25; }
  } else if(lured){
    face = Math.atan2(px - o.x, pz - o.z); ty = WATER - .12;
    if(d < 3 && player.pos.y - EYE < WATER - .3){ const nx = o.x + SEA_DIR.x*dt*.8, nz = o.z + SEA_DIR.z*dt*.8; o.x = nx; o.z = nz; ty = Math.max(heightAt(o.x, o.z) + .5, player.pos.y - .7); }     // 手を取って深い方へ
  } else if(o.singing){
    face = Math.atan2(px - o.x, pz - o.z); ty = WATER - .1;
    if(d > 16){ const nx = o.x + (px - o.x)/d*dt*1.4, nz = o.z + (pz - o.z)/d*dt*1.4; if(_mmWet(nx, nz)){ o.x = nx; o.z = nz; speed = .6; } }
  } else {
    if(Math.hypot(o.tx - o.x, o.tz - o.z) < 1.5 || !_mmWet(o.tx, o.tz)){ const a = Math.random()*6.28, r = 4 + Math.random()*14, x = o.x + Math.cos(a)*r, z = o.z + Math.sin(a)*r; if(_mmWet(x, z)){ o.tx = x; o.tz = z; } }
    else { face = Math.atan2(o.tx - o.x, o.tz - o.z); speed = 1.8; }
    ty = Math.max(heightAt(o.x, o.z) + .55, WATER - .75 + Math.sin(t*.4 + o.ph)*.35); pitch = speed ? 1.25 : .2;
  }
  let da = face - o.h; da = Math.atan2(Math.sin(da), Math.cos(da)); o.h += da*Math.min(1, dt*3.5);
  if(speed > 1){ const nx = o.x + Math.sin(o.h)*speed*dt, nz = o.z + Math.cos(o.h)*speed*dt; if(_mmWet(nx, nz)){ o.x = nx; o.z = nz; } else { o.tx = o.x - Math.sin(o.h)*6; o.tz = o.z - Math.cos(o.h)*6; } }
  if(!o.rock) o.y += (ty - o.y)*Math.min(1, dt*2); else o.y = ty;
  o.pitch += (pitch - o.pitch)*Math.min(1, dt*3); o.ph += dt*(1.6 + speed*2);
  o.g.position.set(o.x, o.y, o.z); o.g.rotation.set(o.pitch, o.h, 0); o.g.scale.setScalar(o.flash > 0 ? 1.04 : 1);
  if(Math.hypot(o.x - px, o.z - pz) > 90){ o.g.updateMatrixWorld(true); return; }
  // 尾の形
  const sit = !!o.rock, moving = o.pitch > .6, amp = moving ? .55 : .22, ph = o.ph;
  const sm = k=>{ k = Math.max(0, Math.min(1, k)); return k*k*(3 - 2*k); };
  _mmShape(o.tail, sit ? s=> 1.58*sm(s/.42) + .55*sm((s - .8)/.45) + .2*Math.sin(t*1.7 + o.ph - s*2)*sm((s - .7)/.5)
                       : s=> amp*Math.sin(ph*1.6 - s*4)*(s/_mmLen) + (moving ? 0 : -.3*sm(s/_mmLen)));
  // 腕・顔
  const B = o.rig.by;
  B.torso.rotation.x = sit ? -.08 : 0; B.head.rotation.x = moving ? -.9 : o.singing ? -.14 + Math.sin(t*1.3)*.05 : 0; B.head.rotation.z = o.singing ? Math.sin(t*.9)*.12 : 0;
  o.g.updateMatrixWorld(true);
  const A = (side, up, fore)=>{ const L = limbEnd(o.rig, 'foreArm' + side); if(!L) return; _wiAim(o, 'upperArm' + side, B['foreArm' + side].position, up); _wiAim(o, 'foreArm' + side, L.hand.ctr, fore); };
  const sw = Math.sin(t*1.1 + o.ph*.1)*.12;
  if(o.singing && !moving){ A('R', [-.42, -.85, .25], [.62, .42, .55]); A('L', [.6, -.7 + sw, .35], [.35, .1 + sw*2, .9]); }
  else if(moving){ A('R', [-.22, -1, -.08], [-.1, -1, .05]); A('L', [.22, -1, -.08], [.1, -1, .05]); }
  else { A('R', [-.35, -.9, -.2], [-.12, -.98, .02]); A('L', [.35, -.9, -.2], [.12, -.98, .02]); }
  if(o.rig.setMouth) o.rig.setMouth(o.singing && Math.sin(t*5.2 + o.ph*.3) > -.55);
}
function updateMermaids(dt, t){
  const S = mmState(), L = S.list, active = playing && !bagOpen;
  for(const o of L) if(active || o.dead) updateMermaid(o, dt, t);
  for(let i=L.length-1;i>=0;i--){ const o = L[i]; if(o.gone){ L.splice(i, 1); continue; } if(!o.dead && Math.hypot(o.x - player.pos.x, o.z - player.pos.z) > 210) _mmFree(o); }
  _mmLureTick(dt, active); _mmSongTick(active);
  if(!active) return;
  S.sp -= dt; if(S.sp > 0) return; S.sp = 9;
  if(L.filter(o=>!o.dead).length >= 3 || seaD(player.pos.x, player.pos.z) < -130) return;
  for(let k=0;k<50;k++){ const a = Math.random()*6.283, r = NO_SPAWN + Math.random()*60, x = player.pos.x + Math.cos(a)*r, z = player.pos.z + Math.sin(a)*r;
    if(seaD(x, z) < 3 || WATER - heightAt(x, z) < 1.4) continue;
    makeMermaid(x, z); return; }
}
// ---- 魅了: 歌を聴き続けると、体が勝手に歌い手の方へ向かう ----
function _mmLureTick(dt, active){
  const S = mmState(), Q = S.lure, P = player.pos;
  let near = null, nd = 28;
  for(const o of S.list) if(o.singing && !o.dead){ const d = Math.hypot(o.x - P.x, o.z - P.z); if(d < nd){ nd = d; near = o; } }
  if(Q.on && (!Q.m.singing || Q.m.dead || Q.m.gone || pstat.dead)){ Q.on = false; Q.m = null; Q.heard = 0; }
  if(active && !Q.on){
    Q.heard = near ? Q.heard + dt : Math.max(0, Q.heard - dt);
    if(near && Q.heard > 2.5 && !pstat.dead){ Q.on = true; Q.m = near; if(ride.horse){ ride.horse.state = 'graze'; ride.horse = null; syncEye(); } bowCancel(); }
  }
  if(!S.veil){ S.veil = document.createElement('div'); S.veil.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;transition:opacity .8s;background:radial-gradient(ellipse at center, rgba(255,160,230,0) 42%, rgba(170,110,255,.55) 100%)'; document.body.appendChild(S.veil); }
  S.veil.style.opacity = Q.on ? '1' : near ? '.3' : '0';
}
function mmLured(){ return mmState().lure.on; }
function mmPull(dt, speed){
  const o = mmState().lure.m, P = player.pos, dx = o.x - P.x, dz = o.z - P.z, d = Math.hypot(dx, dz) || 1;
  let da = Math.atan2(-dx, -dz) - player.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); player.yaw += da*Math.min(1, dt*2.5);      // 目は歌い手から離せない
  if(P.y - EYE < WATER - .1) player.vy = Math.min(player.vy, -2);                                                                        // 水に入ると沈んでいく
  const v = d > 1.3 ? Math.min(speed, 6)*.55*dt : 0;
  return {dx:dx/d*v, dz:dz/d*v};
}
// ---- 歌声: 少女の合唱（澄んだ母音の重なり）とハープ。Web Audio で作るオリジナルの旋律 ----
const _MM_STEP = 60/66;
const _MM_SONG = [[76,2],[79,1],[83,1],[81,3],[79,1],[78,2],[76,1],[74,1],[76,4],[79,2],[81,1],[83,1],[86,3],[84,1],[83,2],[81,1],[79,1],[81,4]];
const _MM_CHORD = [[52,59,64,67],[48,55,60,64],[50,57,62,66],[52,59,64,67],[55,62,67,71],[50,57,62,66],[48,55,60,64],[57,60,64,69]];
function _mmAudio(){
  const S = mmState(), s = Snd.ctxGet && Snd.ctxGet(); if(!s) return null;
  if(S.au && S.au.c === s.ctx) return S.au;
  const c = s.ctx, out = c.createGain(); out.gain.value = 0; out.connect(s.master);
  const bus = c.createGain(); bus.connect(out);
  const L = Math.floor(c.sampleRate*3.2), ir = c.createBuffer(2, L, c.sampleRate);
  for(let ch=0;ch<2;ch++){ const d = ir.getChannelData(ch); for(let i=0;i<L;i++) d[i] = (Math.random()*2 - 1)*Math.pow(1 - i/L, 2.8); }
  const cv = c.createConvolver(); cv.buffer = ir; const wet = c.createGain(); wet.gain.value = .5; bus.connect(cv); cv.connect(wet); wet.connect(out);
  const vow = {}; for(const [k, F] of [['a', [[950, 7, 1], [1450, 9, .55], [3000, 12, .22]]], ['u', [[450, 6, 1], [1000, 9, .35], [2900, 12, .1]]]]){
    const inp = c.createGain(); vow[k] = inp; for(const [f, q, a] of F){ const b = c.createBiquadFilter(), g = c.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.value = a*2.2; inp.connect(b).connect(g).connect(bus); } }
  const lfo = c.createOscillator(); lfo.frequency.value = 5.4; lfo.start();
  return S.au = {c, out, bus, vow, lfo, T:0, i:0, song:-1};
}
function _mmSing(A, t, midi, dur, vol, vowel){
  const c = A.c, g = c.createGain(), lg = c.createGain(), f = 440*Math.pow(2, (midi - 69)/12);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.3, dur*.4)); g.gain.setValueAtTime(vol, t + dur*.8); g.gain.linearRampToValueAtTime(.0001, t + dur + .35); g.connect(A.vow[vowel]);
  lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(22, t + Math.min(.7, dur)); A.lfo.connect(lg);
  [['triangle', -7, 1], ['sawtooth', 6, .28], ['sine', 0, .9]].forEach(([type, det, a], k)=>{ const o = c.createOscillator(), og = c.createGain(); o.type = type; og.gain.value = a; o.frequency.setValueAtTime(f*.985, t); o.frequency.linearRampToValueAtTime(f, t + .12); o.detune.value = det; lg.connect(o.detune); o.connect(og).connect(g); o.start(t); o.stop(t + dur + .4); if(!k) o.onended = ()=>{ A.lfo.disconnect(lg); g.disconnect(); }; });
}
function _mmHarp(A, t, midi, vol){
  const c = A.c, o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = 440*Math.pow(2, (midi - 69)/12);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + 1.6); o.connect(g).connect(A.bus); o.start(t); o.stop(t + 1.65);
}
// ---- 3つの歌。人魚ごとにどれか1曲を歌う。曲は [時刻, 種類, 引数…] の並びにしておき、少しずつ鳴らす ----
function _mmScore(n){
  const S = mmState(); if(!S.scores) S.scores = []; if(S.scores[n]) return S.scores[n];
  const ev = [], sing = (t, m, d, v, vw)=> ev.push([t, _mmSing, m, d, v, vw]), harp = (t, m, v)=> ev.push([t, _mmHarp, m, v]);
  const len = [_mmSongChorus, _mmSongLullaby, _mmSongDeep][n](sing, harp);
  ev.sort((a, b)=> a[0] - b[0]);
  return S.scores[n] = {ev, len};
}
// 1「潮の合唱」: ハープに合わせた合唱
function _mmSongChorus(sing, harp){
  let t = 0, beat = 0;
  for(const [m, len] of _MM_SONG){ const dur = len*_MM_STEP, ch = _MM_CHORD[Math.floor(beat/4) % _MM_CHORD.length];
    sing(t, m, dur, .12, 'a'); sing(t + .04, m - (m % 12 === 4 || m % 12 === 11 ? 4 : 5), dur, .07, 'u');                // 主旋律と下のハーモニー
    if(beat % 4 === 0){ sing(t, ch[2] + 12, _MM_STEP*4, .045, 'u'); sing(t, ch[1] + 12, _MM_STEP*4, .045, 'u'); }
    for(let k=0;k<len*2;k++) harp(t + k*_MM_STEP/2, ch[k % ch.length] + 12, .05);
    t += dur; beat += len; }
  return t;
}
// 2「月夜の子守唄」: 3拍子・ニ長調。澄んだ声に下の声がそっと寄りそい、オルゴールが3拍を刻む
function _mmSongLullaby(sing, harp){
  const B = 60/88, mel = [[78,2],[81,1],[79,2],[76,1],[78,2],[74,1],[76,3],[78,2],[81,1],[86,2],[85,1],[83,2],[79,1],[81,3],[83,2],[81,1],[79,2],[78,1],[76,2],[79,1],[78,3],[76,2],[74,1],[73,2],[76,1],[74,6]];
  const ch = [[50,57,62,66],[55,59,62,67],[50,57,62,66],[57,61,64,69],[50,57,62,66],[55,59,62,67],[55,59,62,67],[57,61,64,69],[55,59,62,67],[52,55,59,64],[50,57,62,66],[52,55,59,64],[57,61,64,67],[50,57,62,66],[50,57,62,66]];
  let t = 0, beat = 0;
  for(const [m, len] of mel){ const d = len*B; sing(t, m, d*.95, .13, 'a'); if(len >= 2) sing(t + .08, m - (m % 12 === 1 || m % 12 === 4 ? 3 : 4), d*.9, .045, 'u'); t += d; beat += len; }
  for(let bar=0; bar*3 < beat; bar++){ const c = ch[bar % ch.length], s = bar*3*B; harp(s, c[0] + 12, .07); harp(s + B, c[2] + 24, .032); harp(s + B*2, c[3] + 24, .032); sing(s, c[1] + 12, B*2.9, .028, 'u'); }
  return t + B*3;
}
// 3「深海の呼び声」: ゆっくり・半音のまじる妖しい旋律。後から追いかける声と、低い持続音、遠い鈴
function _mmSongDeep(sing, harp){
  const B = 60/58, mel = [[69,3],[70,1],[73,2],[74,2],[76,4],[77,2],[76,1],[74,1],[73,3],[70,1],[69,4],[76,2],[77,1],[80,1],[81,4],[80,2],[77,2],[76,3],[74,1],[73,2],[70,2],[69,6]];
  let t = 0, beat = 0;
  for(const [m, len] of mel){ const d = len*B; sing(t, m + 2, d, .11, len >= 3 ? 'a' : 'u'); sing(t + B*2, m - 10, d, .05, 'u'); t += d; beat += len; }
  for(let k=0; k*4 < beat; k++){ const s = k*4*B, root = [47,47,48,47,52,50,48,47,47,48,47][k % 11]; sing(s, root, B*4.1, .09, 'u'); sing(s + .05, root + 7, B*4.1, .045, 'u');
    for(let n=0;n<4;n++) harp(s + B*(n + .5), [83,86,87,90][(k + n*3) % 4] + (n % 2 ? 0 : 12), .018); if(k % 2) for(let n=0;n<8;n++) harp(s + B*3 + n*.07, [59,60,63,64,66,67,69,71][n] + 12, .022); }
  return t + B*2;
}
function _mmSongTick(active){
  const S = mmState(); let vol = 0, who = null;                              // いちばん近くで歌っている人魚の曲を流す
  if(active) for(const o of S.list) if(o.singing && !o.dead){ const v = Math.max(0, 1 - Math.hypot(o.x - player.pos.x, o.z - player.pos.z)/50); if(v > vol){ vol = v; who = o; } }
  if(!vol && !S.au) return;
  const A = _mmAudio(); if(!A || A.c.state !== 'running') return;
  const now = A.c.currentTime; A.out.gain.setTargetAtTime(Math.min(1, vol*1.5), now, .4);
  if(!who){ A.song = -1; return; }
  const score = _mmScore(who.tune || 0);
  if(A.song !== who.tune || A.T + score.len + 1 < now){ A.song = who.tune; A.T = now + .1; A.i = 0; }
  if(A.i >= score.ev.length){ if(A.T + score.len >= now + .4) return; A.T += score.len; A.i = 0; }          // 1曲おわったら、くり返す
  while(A.i < score.ev.length && A.T + score.ev[A.i][0] < now + .4){ const [at, f, ...a] = score.ev[A.i++]; if(A.T + at > now - .1) f(A, A.T + at, ...a); }
}

// ---- 大きな岩の当たり判定: 岩の形（回転・大きさ込み）から、向きごとの外周を測っておく ----
function _bigRockR(r, x, z){
  if(!r.prof){
    const N = 36, pr = new Float32Array(N), P = ROCK.geo.attributes.position, v = new THREE.Vector3(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(r.e[0]*.08, r.e[1]*2.1, r.e[2]*.08)), s = new THREE.Vector3(r.sc, r.sc*.7, r.sc);
    for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P, i).multiply(s).applyQuaternion(q); if(v.y < -r.sc*.15) continue; const k = Math.floor((Math.atan2(v.z, v.x) + Math.PI)/6.28319*N) % N; pr[k] = Math.max(pr[k], Math.hypot(v.x, v.z)); }
    for(let k=0;k<N;k++) if(!pr[k]) pr[k] = r.sc*.85;
    r.prof = pr;
  }
  const N = r.prof.length, f = (Math.atan2(z - r.z, x - r.x) + Math.PI)/6.28319*N - .5, i = Math.floor(f), k = f - i;
  return r.prof[(i + N) % N]*(1 - k) + r.prof[(i + 1) % N]*k;
}
// ---- 大きな岩に乗る: 岩に向かって前進（または Space）すると、水の中からでもよじ登って上に立てる ----
function _mmMount(dt, list){
  if(ride.horse || pstat.dead || mmLured() || !(keys.KeyW || keys.ArrowUp || keys.Space)) return;
  const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw), px = player.pos.x, pz = player.pos.z, feet = player.pos.y - EYE;
  for(const r of _rocksNear(px, pz, [])){
    if(!r.big) continue;
    const top = _mmRockY(r), d = Math.hypot(r.x - px, r.z - pz), R = _bigRockR(r, px, pz);
    if(d > R + .8 || d < 1e-3 || feet > top + .02 || feet < top - 3.5 || ((r.x - px)*fx + (r.z - pz)*fz)/d < .3) continue;
    if(feet >= top - .02 && d <= R - .35) return;                                   // もう上に立っている
    player.pos.y = Math.min(top + EYE, player.pos.y + 3.8*dt); player.vy = 0;
    if(player.pos.y - EYE >= top - .3){ const s = Math.min(4*dt, d - (R - .4)); if(s > 0){ player.pos.x += (r.x - px)/d*s; player.pos.z += (r.z - pz)/d*s; } }
    return;
  }
}