// 人食い花: 肉厚の花びら（ラフレシアのような斑点）の中央に、とげの歯が並ぶ大きな口。つるの足と、とげのあるつるの腕。目はない
var _meat = [];
function _meatMats(vi){
  if(_meat[vi]) return _meat[vi];
  const base = vi ? '#8e1420' : '#c2561a', wart = vi ? '#f2b7a0' : '#ffe2a0', r = mulberry(31 + vi);
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = base; c.fillRect(0, 0, 256, 256);
  for(let i=0;i<1400;i++){ c.fillStyle = r() < .6 ? 'rgba(40,0,0,.16)' : 'rgba(255,190,150,.12)'; c.beginPath(); c.arc(r()*256, r()*256, 1 + r()*3, 0, 6.283); c.fill(); }
  for(let i=0;i<70;i++){ const x = r()*256, y = r()*256, s = 3 + r()*9; c.fillStyle = 'rgba(30,0,0,.35)'; c.beginPath(); c.arc(x, y + 1.5, s*1.25, 0, 6.283); c.fill(); c.fillStyle = wart; c.beginPath(); c.arc(x, y, s*.8, 0, 6.283); c.fill(); }
  const t = new THREE.CanvasTexture(cv); t.anisotropy = 4;
  // 花びらは、まだらのない無地（根もとが濃く、先へ明るい。縦の筋）
  const pv = document.createElement('canvas'); pv.width = pv.height = 128; const q = pv.getContext('2d'), gr = q.createLinearGradient(0, 128, 0, 0);
  gr.addColorStop(0, vi ? '#5a0a12' : '#8a360c'); gr.addColorStop(.55, base); gr.addColorStop(1, vi ? '#c22a36' : '#ee8a24'); q.fillStyle = gr; q.fillRect(0, 0, 128, 128);
  q.strokeStyle = 'rgba(40,0,0,.18)'; q.lineWidth = 1.5; for(let i=0;i<9;i++){ const x = 12 + i*13; q.beginPath(); q.moveTo(64 + (x - 64)*.25, 128); q.quadraticCurveTo(x, 70, x, 4); q.stroke(); }
  const pt = new THREE.CanvasTexture(pv); pt.anisotropy = 4;
  return _meat[vi] = {
    petal:new THREE.MeshPhongMaterial({map:pt, shininess:30, specular:0x552222, side:THREE.DoubleSide}),
    shell:new THREE.MeshPhongMaterial({map:t, shininess:45, specular:0x664433}),
    maw:new THREE.MeshPhongMaterial({color:0x4a0612, shininess:80, specular:0x883344, side:THREE.BackSide}),
    lip:new THREE.MeshPhongMaterial({color:vi ? 0x6b0d22 : 0x8c2a14, shininess:90, specular:0xaa6666}),
    tongue:new THREE.MeshPhongMaterial({color:0xb4364c, shininess:110, specular:0xffaaaa}),
    drool:new THREE.MeshPhongMaterial({color:0xd8ffb0, transparent:true, opacity:.6, shininess:140, specular:0xffffff})
  };
}
function _meatPetal(len, wid){                                         // 厚みのある花びら（先が反り返る）
  const n = 12, m = 8, pos = [], uv = [], idx = [];
  for(let i=0;i<=n;i++){ const u = i/n, w = wid*Math.sin(Math.PI*(.14 + .78*u))*(u > .9 ? (1 - u)*8 + .2 : 1);
    for(let j=0;j<=m;j++){ const v = j/m*2 - 1; pos.push(v*w, u*len, .07*Math.pow(u, 2.4) - .045*v*v + .012*Math.sin(u*9 + v*5)); uv.push(j/m, u); } }
  for(let i=0;i<n;i++) for(let j=0;j<m;j++){ const a = i*(m+1) + j, b = a + m + 1; idx.push(a, a+1, b, a+1, b+1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function buildFlowerMon(vi){
  const M = _meatMats(vi), g = new THREE.Group(), body = new THREE.Group(), P = {body}; g.add(body);
  const V = (x, y, z)=> new THREE.Vector3(x, y, z), sph = new THREE.SphereGeometry(1, 16, 12);
  const mesh = (geo, mat, x, y, z, par)=>{ const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); (par || body).add(m); return m; };
  const tube = (pts, r0, r1, mat, par)=>{ const g2 = taperTube(pts, r0, r1, 1, null, 9); return mesh(g2, mat, 0, 0, 0, par); };
  const vine = new THREE.MeshPhongMaterial({color:0x3f6a22, shininess:20, side:THREE.DoubleSide}), vineD = new THREE.MeshPhongMaterial({color:0x274a18, shininess:12, side:THREE.DoubleSide}), thorn = new THREE.ConeGeometry(.018, .09, 5);
  const thorns = (pts, r, n, par)=>{ const cur = new THREE.CatmullRomCurve3(pts); for(let i=0;i<n;i++){ const u = (i + .5)/n, p = cur.getPoint(u), a = i*2.4, d = V(Math.cos(a), .2, Math.sin(a)).normalize(), t = mesh(thorn, fTooth, p.x + d.x*r, p.y + d.y*r, p.z + d.z*r, par); t.quaternion.setFromUnitVectors(V(0, 1, 0), d); t.scale.setScalar(.6); } };
  // 茎（ねじれた2本のつる）とふくらんだ根もと
  const s1 = [V(0, .46, 0), V(.07, .7, -.05), V(-.05, .95, -.09), V(0, 1.22, -.06)], s2 = [V(.02, .46, .02), V(-.08, .72, .02), V(.06, .98, -.04), V(0, 1.22, -.04)];
  P.stalk = tube(s1, .085, .07, vine); tube(s2, .06, .045, vineD); thorns(s1, .075, 8);
  mesh(sph, vineD, 0, .52, 0).scale.set(.17, .14, .17);
  P.legs = [];
  for(const sg of [-1, 1]){                                            // つるの足
    const pv = new THREE.Group(); pv.position.set(sg*.11, .54, 0); body.add(pv);
    tube([V(0, 0, 0), V(sg*.08, -.14, .03), V(sg*.05, -.28, 0)], .065, .045, vineD, pv);
    const lo = new THREE.Group(); lo.position.set(sg*.05, -.28, 0); pv.add(lo);
    tube([V(0, 0, 0), V(sg*.02, -.13, -.05), V(sg*.03, -.25, .01)], .045, .032, vine, lo);
    for(let k=0;k<4;k++){ const a = sg*.3 + (k - 1.5)*.85; tube([V(sg*.03, -.24, 0), V(sg*.03 + Math.sin(a)*.1, -.23, Math.cos(a)*.1), V(sg*.03 + Math.sin(a)*.19, -.26, Math.cos(a)*.19)], .028, .006, vineD, lo); }
    P.legs.push({pv, lo});
  }
  for(let i=0;i<7;i++){ const a = i/7*6.283 + .3, l = mesh(_meatPetal(.34, .09), vine, Math.cos(a)*.1, .53, Math.sin(a)*.1); l.rotation.order = 'YXZ'; l.rotation.set(1.95, Math.PI/2 - a, 0); }   // 根もとの葉
  P.arms = [];
  for(const sg of [-1, 1]){                                            // とげのあるつるの腕。先は葉のはさみ
    const sh = new THREE.Group(); sh.position.set(sg*.06, .98, -.06); body.add(sh);
    const pts = [V(0, 0, 0), V(sg*.24, .06, -.03), V(sg*.42, -.12, .04), V(sg*.5, -.3, .16)];
    tube(pts, .045, .014, vine, sh); thorns(pts, .035, 9, sh);
    for(const k of [-1, 1]){ const l = mesh(_meatPetal(.2, .06), vineD, sg*.5, -.3, .16, sh); l.rotation.set(1.9, 0, -sg*.6 + k*.55); }
    P.arms.push({sh, sg});
  }
  const head = new THREE.Group(); head.position.set(0, 1.36, 0); body.add(head); P.head = head;
  P.petals = new THREE.Group(); head.add(P.petals);
  const pg = _meatPetal(.5, .19);
  for(let i=0;i<5;i++){ const a = i/5*6.283 + 1.5708, p = mesh(pg, M.petal, Math.cos(a)*.17, Math.sin(a)*.17, -.14, P.petals); p.rotation.order = 'ZXY'; p.rotation.set(.16, 0, a - Math.PI/2); }   // 大きな5枚の花びら
  for(let i=0;i<5;i++){ const a = i/5*6.283 + 2.2, p = mesh(_meatPetal(.42, .09), vineD, Math.cos(a)*.14, Math.sin(a)*.14, -.19, P.petals); p.rotation.order = 'ZXY'; p.rotation.set(-.1, 0, a - Math.PI/2); }   // がく
  // 口: 上下に開く二枚のあご。内側は濃い赤、ふちにとげの歯
  P.jaws = [];
  const R = .27;
  for(const sg of [1, -1]){
    const jaw = new THREE.Group(); jaw.position.set(0, 0, -.14); head.add(jaw);
    const half = new THREE.SphereGeometry(R, 24, 12, 0, 6.2832, 0, Math.PI/2); if(sg < 0) half.rotateX(Math.PI);
    const shell = mesh(half, M.shell, 0, 0, .2, jaw); shell.scale.set(1.08, .78, 1.05);
    const inner = mesh(half, M.maw, 0, 0, .2, jaw); inner.scale.set(1.0, .68, .97);
    const lip = mesh(new THREE.TorusGeometry(R, .028, 8, 36), M.lip, 0, 0, .2, jaw); lip.rotation.x = Math.PI/2; lip.scale.set(1.06, 1.03, 1);
    for(let i=0;i<22;i++){ const a = i/22*6.2832 + (sg > 0 ? 0 : .14), x = Math.cos(a)*R*1.01, z = Math.sin(a)*R*.99; if(z < -.14) continue;
      const len = z > .12 ? .12 : .08, t = mesh(new THREE.ConeGeometry(.022, len, 6), fTooth, x*.97, -sg*len*.4, .2 + z*.97, jaw); t.rotation.set(sg*-.22*Math.sin(a) + (sg > 0 ? Math.PI : 0), 0, sg*.22*Math.cos(a)); }
    if(sg < 0){ tube([V(0, -.08, .06), V(0, -.1, .26), V(.02, -.05, .43), V(.03, -.12, .55)], .05, .016, M.tongue, jaw);
      for(const [x, z, l] of [[-.11, .43, .13], [.14, .4, .09]]) mesh(sph, M.drool, x, -.04 - l/2, z, jaw).scale.set(.008, l/2, .008); }
    P.jaws.push({j:jaw, sg});
  }
  mesh(sph, new THREE.MeshBasicMaterial({color:0x1a0206}), 0, 0, -.06, head).scale.set(.15, .11, .06);             // のどの奥
  for(const j of P.jaws) j.j.rotation.x = -j.sg*.3;
  g.traverse(o=>{ if(o.isMesh) o.castShadow = true; });
  return {g, P};
}
