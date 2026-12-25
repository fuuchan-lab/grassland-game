// patch91: ベッドヒツジの見た目をリアルに（顔と脚は黒、背中は平ら、毛並みのある体） (v6.5.2 -> v6.5.3)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '6.5.2';", "const GAME_VERSION = '6.5.3';");

const kit = String.raw`function bsKit(){
  if(_bsK) return _bsK;
  let seed = 11; const R = ()=> (seed = (seed*16807) % 2147483647)/2147483647;
  const ball = new THREE.SphereGeometry(1, 8, 6), fine = new THREE.SphereGeometry(1, 12, 9);
  const wool = '#e9e2d0', black = '#1d1a1b', muzzle = '#2b2627', dark = '#0b0909', lidC = '#564b4c', lashC = '#d8cabf', inner = '#4a3638';
  // 毛の房: 空間に散らした点のうち、いちばん近い点の近くほど盛り上がる
  const hash = (a, b, c)=>{ let n = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1442695041); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0)/4294967296; };
  const tuft = (x, y, z, size)=>{ const X = x/size, Y = y/size, Z = z/size, ix = Math.floor(X), iy = Math.floor(Y), iz = Math.floor(Z); let best = 9;
    for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) for(let k=-1;k<=1;k++){ const a = ix+i, b = iy+j, c = iz+k, d = (a + hash(a, b, c) - X)**2 + (b + hash(b, c, a) - Y)**2 + (c + hash(c, a, b) - Z)**2; if(d < best) best = d; }
    return Math.sqrt(Math.max(0, 1 - best*1.25)); };
  const fluff = (rx, ry, rz, color, depth)=>{ const g = new THREE.SphereGeometry(1, 20, 14), P = g.attributes.position, col = [], base = new THREE.Color(color), c = new THREE.Color();
    for(let i=0;i<P.count;i++){ const v = new THREE.Vector3(P.getX(i)*rx, P.getY(i)*ry, P.getZ(i)*rz), b = tuft(v.x, v.y, v.z, .04), n = v.clone().normalize(); v.addScaledVector(n, depth*(b - .5)); P.setXYZ(i, v.x, v.y, v.z); c.copy(base).multiplyScalar(.8 + .24*b); col.push(c.r, c.g, c.b); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; };
  // 輪郭の点 [z, 半幅, 上, 下] をつないで筒を作る。e が大きいほど断面が角ばる（背中が平らになる）
  const loft = (prof, opt)=>{ const NZ = opt.nz, M = opt.m, pos = [], col = [], idx = [], base = new THREE.Color(opt.color), c = new THREE.Color();
    const at = z =>{ let i = 0; while(i < prof.length - 2 && z > prof[i+1][0]) i++; const a = prof[i], b = prof[i+1], u = Math.max(0, Math.min(1, (z - a[0])/(b[0] - a[0]))); return [1, 2, 3].map(k => a[k] + (b[k] - a[k])*u); };
    const surf = (z, th)=>{ const [w, top, bot] = at(z), cs = Math.cos(th), sn = Math.sin(th), e = sn >= 0 ? opt.eTop : opt.eBot;
      return new THREE.Vector3(Math.sign(cs)*Math.pow(Math.abs(cs), 2/e)*w, (opt.y || 0) + Math.sign(sn)*Math.pow(Math.abs(sn), 2/e)*(sn >= 0 ? top : bot) - Math.max(0, z)*(opt.tilt || 0), z); };
    const z0 = prof[0][0], z1 = prof[prof.length-1][0];
    const len = [0]; for(let k=1;k<prof.length;k++) len.push(len[k-1] + Math.hypot(prof[k][0] - prof[k-1][0], prof[k][1] - prof[k-1][1]));   // 輪郭に沿って等間隔にする（端の毛が筋にならない）
    const zAt = t =>{ const d = t*len[len.length-1]; let k = 0; while(k < len.length - 2 && d > len[k+1]) k++; return prof[k][0] + (prof[k+1][0] - prof[k][0])*((d - len[k])/(len[k+1] - len[k] || 1)); };
    for(let i=0;i<=NZ;i++) for(let j=0;j<=M;j++){ const z = opt.fuzz ? zAt(i/NZ) : z0 + (z1 - z0)*i/NZ, th = -Math.PI/2 + j/M*6.28318, p = surf(z, th);
      c.copy(base);
      if(opt.fuzz){ const bump = tuft(p.x, p.y, p.z, .058)*.8 + tuft(p.x + 3, p.y, p.z, .028)*.3, out = new THREE.Vector3(p.x, p.y - (opt.y || 0), 0).normalize();   // 細かく縮れた毛
        const top = Math.max(0, out.y); p.addScaledVector(out, opt.fuzz*(bump - .5)*(1 - .4*top*top)); c.multiplyScalar(.76 + .28*Math.min(1, bump)); }
      pos.push(p.x, p.y, p.z); col.push(c.r, c.g, c.b); }
    for(let i=0;i<NZ;i++) for(let j=0;j<M;j++){ const a = i*(M+1) + j, d = a + M + 1; idx.push(a, a+1, d, a+1, d+1, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); g.userData.surf = surf; return g; };
  // 胴: 背中が平らな箱形の体に、短い首
  const trunk = loft([[-.56,.03,.06,.07], [-.53,.19,.19,.19], [-.45,.27,.235,.27], [-.26,.30,.245,.28], [0,.31,.245,.30], [.22,.30,.245,.295], [.37,.26,.24,.26], [.46,.18,.2,.19], [.51,.03,.07,.06]], {nz:72, m:72, y:.66, eTop:3.6, eBot:2.4, fuzz:.042, color:wool});
  const neck = loft([[-.16,.13,.14,.15], [0,.14,.14,.14], [.13,.11,.12,.12], [.18,.02,.03,.03]], {nz:18, m:32, eTop:2.2, eBot:2.2, fuzz:.03, color:wool});
  neck.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(0, .77, .45), new THREE.Quaternion().setFromEuler(new THREE.Euler(-.72, 0, 0)), new THREE.Vector3(1, 1, 1)));
  const bodyG = _bsMergeColored([trunk, neck, fluff(.085, .14, .08, wool, .03).applyMatrix4(new THREE.Matrix4().makeTranslation(0, .66, -.54))]);
  // 頭: 黒い顔。額から鼻先へ、ゆるく下がる長い顔
  const face = loft([[-.12,.03,.04,.04], [-.09,.105,.11,.1], [0,.128,.125,.125], [.08,.103,.1,.112], [.16,.078,.076,.095], [.235,.068,.062,.08], [.275,.05,.042,.056], [.292,.012,.012,.016]], {nz:36, m:32, eTop:2.5, eBot:2.2, tilt:.34, color:black});
  const F = face.userData.surf, V = (p)=> [p.x, p.y, p.z], parts = [];
  const place = (z, th, lift)=>{ const p = F(z, th), q = F(z, th + .06), r = F(z + .012, th), n = new THREE.Vector3().crossVectors(q.sub(p), r.sub(p)).normalize(); if(n.x*p.x + n.y*(p.y + z*.34) < 0) n.negate(); const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n)); return {p:p.addScaledVector(n, lift), r:[e.x, e.y, e.z]}; };
  for(const s of [-1, 1]){
    const side = th => s > 0 ? th : Math.PI - th;
    const eye = place(.06, side(.42), .001);
    parts.push([fine, lidC, V(eye.p), [.042,.03,.014], eye.r]);                         // 閉じたまぶた
    const arc = []; for(let k=0;k<=10;k++){ const u = k/10; arc.push(place(.022 + u*.078, side(.44 - .2*Math.sin(u*Math.PI)), .015).p); }   // まつ毛の線（下向きの弧）
    const curve = new THREE.CatmullRomCurve3(arc); parts.push([new THREE.TubeGeometry(curve, 16, .0055, 6), lashC, [0,0,0]]);
    for(const u of [.2, .5, .8]){ const q = curve.getPointAt(u); parts.push([ball, lashC, [q.x + s*.004, q.y - .012, q.z], [.0035,.013,.0035]]); }
    const nose = place(.272, side(.62), -.002); parts.push([ball, dark, V(nose.p), [.008,.018,.006], nose.r]);
    parts.push([fine, black, [s*.175, .035, -.035], [.1,.026,.052], [0, s*.25, -s*.2]], [fine, inner, [s*.18, .033, -.008], [.072,.016,.022], [0, s*.25, -s*.2]]);   // 横にたれた耳
  }
  const tip = F(.278, -Math.PI/2);
  parts.push([fine, muzzle, [0, F(.255, Math.PI/2).y - .055, .25], [.062,.046,.038]], [ball, dark, [0, tip.y + .022, .283], [.004,.02,.004]], [ball, dark, [0, tip.y + .004, .278], [.032,.004,.006]]);
  for(let i=0;i<22;i++){ const a = -1.35 + R()*2.7, r = .025 + R()*.016; parts.push([ball, wool, [Math.sin(a)*.11, .092 + Math.cos(a)*.03, -.045 + R()*.08], [r, r*.85, r]]); }   // 頭の上の毛
  // 睡眠帽
  const cur = new THREE.CatmullRomCurve3([[0,.12,-.01],[0,.27,-.03],[.09,.36,-.07],[.23,.32,-.11],[.31,.19,-.12],[.33,.05,-.11]].map(p => new THREE.Vector3(...p))), N = 30, M = 18;
  const pos = [], col = [], idx = [], blue = new THREE.Color('#48639e'), white = new THREE.Color('#e6e3da');
  for(let i=0;i<=N;i++){ const u = i/N, p = cur.getPointAt(u), T = cur.getTangentAt(u), a = new THREE.Vector3(0,0,1).cross(T).normalize(), b = new THREE.Vector3().crossVectors(T, a).normalize(), c = Math.floor(i/3) % 2 ? white : blue;
    for(let j=0;j<=M;j++){ const t = j/M*6.28318, r = (.13*Math.pow(1 - u, .85) + .022)*(1 + .05*Math.sin(t*5 + i*.9)), q = p.clone().addScaledVector(a, Math.cos(t)*r).addScaledVector(b, Math.sin(t)*r); pos.push(q.x, q.y, q.z); col.push(c.r, c.g, c.b); } }
  for(let i=0;i<N;i++) for(let j=0;j<M;j++){ const a = i*(M+1) + j, d = a + M + 1; idx.push(a, a+1, d, a+1, d+1, d); }
  const cap = new THREE.BufferGeometry(); cap.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cap.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); cap.setIndex(idx); cap.computeVertexNormals();
  const brim = _bsMerge([[new THREE.TorusGeometry(.122, .026, 8, 26), '#e6e3da', [0,.122,-.01], [1,1,.9], [Math.PI/2 - .14, 0, 0]], [fine, '#e6e3da', [.335,.0,-.11], [.056,.056,.056]]]);
  const headG = _bsMergeColored([face, _bsMerge(parts)]);
  // 脚: 付け根は毛、ひざから下は黒くて細い。先にひづめ
  const cyl = (a, b, len)=> new THREE.CylinderGeometry(a, b, len, 10);
  const leg = _bsMergeColored([fluff(.082, .15, .095, wool, .03), _bsMerge([[cyl(.055,.036,.2), black, [0,-.14,0]], [ball, black, [0,-.235,.004], [.04,.045,.042]], [cyl(.03,.028,.15), black, [0,-.31,0]],
    [cyl(.032,.047,.05), '#35302c', [0,-.395,.008]], [ball, dark, [0,-.4,.052], [.004,.024,.006]]])]);
  return _bsK = {body:bodyG, head:headG, cap, brim, leg, mat:new THREE.MeshLambertMaterial({vertexColors:true}), capMat:new THREE.MeshLambertMaterial({vertexColors:true, side:THREE.DoubleSide})};
}
// 頂点の色を持つ形を、そのまま1つにまとめる
function _bsMergeColored(list){
  const pos = [], nor = [], col = [];
  for(const geo of list){ const g = geo.index ? geo.toNonIndexed() : geo; for(const [name, out] of [['position', pos], ['normal', nor], ['color', col]]){ const a = g.attributes[name].array; for(let i=0;i<a.length;i++) out.push(a[i]); } }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return out;
}
function buildBedSheep(){
  const K = bsKit(), g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const mesh = (geo, mat)=>{ const m = new THREE.Mesh(geo, mat || K.mat); m.castShadow = true; return m; };
  body.add(mesh(K.body));
  const head = new THREE.Group(); head.position.set(0, .92, .6); head.add(mesh(K.head), mesh(K.cap, K.capMat), mesh(K.brim)); body.add(head);
  const legs = [[-.17,.29],[.17,.29],[-.17,-.33],[.17,-.33]].map(([x, z])=>{ const m = mesh(K.leg); m.position.set(x, .425, z); g.add(m); return m; });
  return {g, body, head, legs};
}
`;
const a = h.indexOf('function bsKit(){'), b = h.indexOf('function makeBedSheep(x, z){');
if(a < 0 || b <= a) throw new Error('bsKit range');
h = h.slice(0, a) + kit + h.slice(b);
rep("m.position.y = .42 - .3*c.lie;", "m.position.y = .425 - .3*c.lie;");
fs.writeFileSync(f, h);
