// ===== カニのはさみ: 手のひらと指を、なめらかにつながった一体の形で作る =====
var _clawMat;
function crabLoft(st, col){                                             // st: [z, y, 横の半径, 縦の半径] の列。col(t, 上下) -> [r,g,b]
  const cur = new THREE.CatmullRomCurve3(st.map(s=> new THREE.Vector3(0, s[1], s[0]))), N = 22, M = 18, pos = [], clr = [], uv = [], idx = [], X = new THREE.Vector3(1,0,0);
  for(let i=0;i<=N;i++){
    const t = i/N, f = t*(st.length - 1), k = Math.min(st.length - 2, Math.floor(f)), u = f - k;
    const c = cur.getPoint(t), n = cur.getTangent(t).cross(X).normalize(), end = i === 0 || i === N ? .12 : 1;
    const wx = (st[k][2] + (st[k+1][2] - st[k][2])*u)*end, hy = (st[k][3] + (st[k+1][3] - st[k][3])*u)*end;
    for(let j=0;j<=M;j++){ const q = j/M*6.2832, ca = Math.cos(q), sb = Math.sin(q), v = n.y >= 0 ? sb : -sb;
      pos.push(c.x + ca*wx, c.y + n.y*sb*hy, c.z + n.z*sb*hy); const C = col(t, v); clr.push(C[0], C[1], C[2]); uv.push(j/M*2.5, t*2.5); }
  }
  for(let i=0;i<N;i++) for(let j=0;j<M;j++){ const a = i*(M+1) + j, b = a + M + 1; idx.push(a, a+1, b, a+1, b+1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(clr, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function crabPincer(fore, sc){
  if(!_clawMat) _clawMat = new THREE.MeshPhongMaterial({vertexColors:true, bumpMap:crabLimbB, bumpScale:.05, shininess:60, specular:0x6a4434, side:THREE.DoubleSide});
  const mix = (a, b, k)=> a.map((x, i)=> x + (b[i] - x)*Math.max(0, Math.min(1, k)));
  const red = [.74,.17,.07], dark = [.5,.1,.06], low = [.86,.38,.2], tip = [.95,.83,.66];
  const palmC = (t, v)=> v > 0 ? mix(red, dark, v*.8) : mix(red, low, -v);
  const fingC = (t, v)=> mix(mix(red, low, .35 - v*.5), tip, (t - .32)*2);
  const sz = st=> st.map(s=> s.map(x=> x*sc));
  const add = (par, geo)=>{ const m = new THREE.Mesh(geo, _clawMat); par.add(m); return m; };
  add(fore, crabLoft(sz([[-.01,0,.04,.045],[.05,0,.072,.092],[.13,.008,.092,.132],[.22,.004,.092,.14],[.29,-.012,.08,.12],[.35,-.032,.06,.088],[.385,-.045,.03,.05]]), palmC));
  add(fore, crabLoft(sz([[.27,-.062,.05,.066],[.38,-.084,.043,.05],[.50,-.086,.033,.037],[.61,-.068,.022,.025],[.70,-.028,.004,.004]]), fingC));      // 動かない指
  const jaw = new THREE.Group(); jaw.position.set(0, .05*sc, .32*sc); fore.add(jaw);
  add(jaw, crabLoft(sz([[-.03,-.004,.045,.055],[.07,.036,.045,.05],[.19,.046,.034,.036],[.30,.014,.022,.025],[.38,-.066,.004,.004]]), fingC));       // 動く指
  const tooth = (par, y, z, up, h)=>{ const m = new THREE.Mesh(new THREE.ConeGeometry(.013*sc, h*sc, 6), crabBelly); m.position.set(0, y*sc, z*sc); if(!up) m.rotation.x = Math.PI; par.add(m); };
  tooth(fore, -.036, .43, true, .032); tooth(fore, -.044, .50, true, .04); tooth(fore, -.042, .57, true, .026);      // 根元を指に埋めた歯
  tooth(jaw, -.008, .12, false, .034); tooth(jaw, .006, .19, false, .03); tooth(jaw, -.006, .25, false, .022);
  return jaw;
}
