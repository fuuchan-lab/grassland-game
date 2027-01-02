// ===== イルカの形（スナッグ・マスターのイルカを逆輸入）=====
// 形と色だけを作る。泳ぎ・息つぎ・ジャンプ・なつく・乗るなどの動きは dolphin_life.js のまま（尾の上下は seaWaveMat）。口は閉じている。
// 組み立ては頭を +x にして行い、最後にレイメイの向き（頭が +z、全長 DOL_L）へ直す。形は色ごとに1回だけ作って使い回す。
const _dolGeo = {};
function dolphinShape(pink){
  if(_dolGeo[pink ? 1 : 0]) return _dolGeo[pink ? 1 : 0];
  const V = (x, y, z)=> new THREE.Vector3(x, y, z), clamp = (v, a, b)=> Math.max(a, Math.min(b, v)), ease = (a, b, v)=>{ const t = clamp((v - a)/(b - a), 0, 1); return t*t*(3 - 2*t); };
  // 体の断面: [前後, 太さ, 高さの中心]
  const S = [[1.135,.001,-.03],[1.122,.018,-.03],[1.05,.035,-.03],[.96,.045,-.025],[.9,.09,0],[.78,.145,.015],[.6,.185,.01],[.35,.215,0],[.05,.215,0],[-.25,.182,.005],[-.55,.127,.015],[-.8,.078,.02],[-1,.04,.02],[-1.09,.012,.02]];
  const rgb = a=> new THREE.Color(a[0], a[1], a[2]), hex = h=> new THREE.Color(h), c = new THREE.Color();
  const back = pink ? rgb([.9,.5,.6]) : hex(0x3f4b57), side = pink ? rgb([.96,.67,.72]) : hex(0x75828d), belly = pink ? rgb([1,.86,.86]) : hex(0xd9dedf), lipC = pink ? rgb([.6,.25,.35]) : hex(0x3a454f), lidC = pink ? rgb([.66,.32,.42]) : hex(0x39444e);
  const pos = [], col = [], idx = [], face = [], seams = [];
  const put = (x, y, z)=>{ pos.push(x, y, z); col.push(c.r, c.g, c.b); };
  const cr = (a, b, d, e, t)=> .5*(2*b + (d - a)*t + (2*a - 5*b + 4*d - e)*t*t + (3*b - a - 3*d + e)*t*t*t), N = (S.length - 1)*4;
  const cut = n=>{ const i = Math.min(S.length - 2, Math.floor(n)), t = n - i, q = k=> S[clamp(k, 0, S.length - 1)]; return [0,1,2].map(k=>{ const v = cr(q(i-1)[k], q(i)[k], q(i+1)[k], q(i+2)[k], t); return k === 1 ? Math.max(.001, v) : v; }); };
  const near = x=>{ let a = 0, b = S.length - 1; for(let i=0;i<14;i++){ const m = (a + b)/2; if(cut(m)[0] > x) a = m; else b = m; } return cut(b); };      // x の所の断面
  const skin = (x, a, out)=>{ const [, r, y] = near(x), q = r + out; return V(x, y + Math.cos(a)*q, Math.sin(a)*q*.92); };                               // 体の表面の点。a は真上から測る
  const GAPE = .79, lip = x=> 1.72 - .34*Math.pow(clamp((1 - x)/(1 - GAPE), 0, 1), 2);                                                                   // 口の線
  const tint = (x, a, low)=>{                                                                                                                             // 体の色: 背→わき→腹
    const L = lip(x), m = Math.min(Math.abs(a), 6.2832 - Math.abs(a)), jaw = ease(GAPE - .16, GAPE + .1, x), t = ease(.95, -.55, Math.cos(a));
    c.copy(back).lerp(side, ease(0, .5, t)).lerp(belly, ease(.38, .95, t));
    if(jaw) c.lerp(low ? side.clone().lerp(belly, Math.max(ease(GAPE - .02, GAPE + .14, x), ease(0, .6, m - L))) : back.clone().lerp(side, ease(L - .9, L, m)), jaw);   // 上あごは濃く、下あごは白く
    return c.lerp(back, ease(-.4, -1.02, x));
  };
  // 体: 口の線を境に、上と下の面に分けて張る
  const UP = 22, LOW = 14, rows = Array.from({length:N + 1}, (_, i)=> cut(i/4));
  const sheet = (n, low)=>{ const o = pos.length/3; for(const [x, r, y] of rows) for(let j=0;j<=n;j++){ const L = lip(x), k = j/n, a = low ? L + (6.2832 - 2*L)*k : L*(2*k - 1); tint(x, a, low); put(x, y + Math.cos(a)*r, Math.sin(a)*r*(.92 - .2*ease(-.1, -.95, x))); }
    for(let i=0;i<N;i++) for(let j=0;j<n;j++){ const p = o + i*(n+1) + j, q = p + n + 1; idx.push(p, q, p+1, p+1, q, q+1); } return o; };
  const top = sheet(UP, false), low = sheet(LOW, true);
  rows.forEach((w, i)=> seams.push([top + i*(UP+1) + UP, low + i*(LOW+1)], [top + i*(UP+1), low + i*(LOW+1) + LOW]));
  const part = (g, at, color, k = [1,1,1])=>{ const o = pos.length/3, P = g.attributes.position; c.copy(color); for(let i=0;i<P.count;i++) put(at.x + P.getX(i)*k[0], at.y + P.getY(i)*k[1], at.z + P.getZ(i)*k[2]); for(const n of g.index.array) idx.push(o + n); g.dispose(); };
  // 目: 体の表面に沿った薄い面に描くので、出っ張らない。[半径の割合, 色, 濃さ]
  const up = (x, a)=>{ const p = skin(x, a, 0), n = skin(x, a + .02, 0).sub(p).cross(skin(x + .004, a, 0).sub(p)).normalize(); return n.dot(skin(x, a, .01).sub(p)) < 0 ? n.negate() : n; };
  const decal = (x0, a0, w, h, lift, s, bands)=>{ const o = pos.length/3, R = 20; for(const [q, color, k = 1] of bands) for(let j=0;j<=R;j++){ const f = j/R*6.2832, x = x0 + Math.cos(f)*w*q, a = a0 + Math.sin(f)*h*q, v = skin(x, a, lift*(1 - q*q*.7)); tint(x, a, false).lerp(color, k); face.push([pos.length/3, up(x, a), s]); put(v.x, v.y, v.z*s); }
    for(let i=0;i<bands.length-1;i++) for(let j=0;j<R;j++){ const p = o + i*(R+1) + j, q = p + R + 1; s > 0 ? idx.push(p, p+1, q, p+1, q+1, q) : idx.push(p, q, p+1, p+1, q, q+1); } };
  const ink = hex(0x07090b), ring = hex(0x1b2126), white = hex(0xffffff);
  for(const s of [-1, 1]){
    const curve = new THREE.CatmullRomCurve3(Array.from({length:14}, (_, i)=>{ const x = 1.131 - (1.131 - GAPE)*i/13, v = skin(x, lip(x), .001); v.z *= s; return v; })), tube = new THREE.TubeGeometry(curve, 34, .0022, 5), T = tube.attributes.position;
    for(let i=0;i<=34;i++){ const m = curve.getPointAt(i/34), k = 1 - .9*ease(.7, 1, i/34); for(let j=i*6;j<i*6+6;j++) T.setXYZ(j, m.x + (T.getX(j) - m.x)*k, m.y + (T.getY(j) - m.y)*k, m.z + (T.getZ(j) - m.z)*k); }
    part(tube, V(0, 0, 0), lipC);                                                                                                                          // 口の境目。口角へ向けて細く消える
    decal(.715, 1.27, .034, .165, .003, s, [[0, ink], [.52, ink], [.6, ring], [.7, lidC, .55], [.84, lidC, .2], [1, lidC, 0]]);
    decal(.722, 1.225, .0045, .026, .0045, s, [[0, white], [1, white]]);                                                                                   // 目の光
  }
  part(new THREE.SphereGeometry(1, 12, 8), skin(.62, 0, -.003), hex(0x1d242b), [.014, .006, .024]);                                                        // 噴気孔
  // ひれ: 前のふちと後ろのふちの間を、ふくらみのある断面でつなぐ（根元から先へ薄く。付け根は体の色からぼかす）
  const fin = (lead, trail, thick, map, base, U = 12)=>{
    const o = pos.length/3, i0 = idx.length, R = 16, A = new THREE.SplineCurve(lead.map(p=> new THREE.Vector2(...p))), B = new THREE.SplineCurve(trail.map(p=> new THREE.Vector2(...p)));
    for(let i=0;i<=U;i++){ const f = A.getPoint(i/U), b = B.getPoint(i/U); for(let j=0;j<=R;j++){ const q = j/R*6.2832, k = .5 - Math.cos(q)*.5, e = Math.sin(q)*(1.25 - .75*k)*thick*(1 - .8*i/U), m = map(f.x + (b.x - f.x)*k, f.y + (b.y - f.y)*k, e), [, r, y] = near(m[0]), a = Math.atan2(m[2]/.92, m[1] - y), out = Math.hypot(m[1] - y, m[2]/.92) - r;
      tint(m[0], a, false).lerp(back, base + (1 - base)*ease(-.01, .11, out)); put(...m); } seams.push([o + i*(R+1), o + i*(R+1) + R]); }
    for(let i=0;i<U;i++) for(let j=0;j<R;j++){ const p = o + i*(R+1) + j, q = p + R + 1; idx.push(p, q, p+1, p+1, q, q+1); }
    let vol = 0; const P = k=> V(pos[k*3], pos[k*3+1], pos[k*3+2]); for(let i=i0;i<idx.length;i+=3) vol += P(idx[i]).dot(P(idx[i+1]).cross(P(idx[i+2])));
    if(vol < 0) for(let i=i0;i<idx.length;i+=3){ const k = idx[i+1]; idx[i+1] = idx[i+2]; idx[i+2] = k; }                                                // 左右で裏返らないように、面の表を外へそろえる
  };
  fin([[.2,.14],[.05,.31],[-.09,.4],[-.22,.425]], [[-.22,.12],[-.15,.24],[-.155,.34],[-.22,.425]], .02, (x, y, e)=> [x, y, e], 0);                    // 背びれ
  for(const s of [-1, 1]){
    fin([[.5,.06],[.43,.22],[.29,.36],[.13,.43]], [[.22,.06],[.25,.2],[.21,.32],[.13,.43]], .018, (x, w, e)=> [x, -.1 - w*.32 + e, s*w], .8);          // 胸びれ
    fin([[-.94,0],[-1,.07],[-1.075,.15],[-1.165,.225],[-1.285,.29]], [[-1.125,0],[-1.192,.014],[-1.216,.05],[-1.222,.105],[-1.222,.165],[-1.238,.228],[-1.285,.29]], .021, (x, w, e)=> [x, .02 + e, s*w], 0, 30);   // 尾びれ。真ん中に切れ込み
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal, at = i=> V(n.getX(i), n.getY(i), n.getZ(i));
  for(const [p, q] of seams){ const v = at(p).add(at(q)).normalize(); n.setXYZ(p, v.x, v.y, v.z); n.setXYZ(q, v.x, v.y, v.z); }                            // 継ぎ目をなめらかに
  for(const [i, v, s] of face) n.setXYZ(i, v.x, v.y, v.z*s);                                                                                             // 目は体の面の向きに合わせる
  const K = DOL_L/2.42;                                                                                                                                     // 鼻先 1.135 〜 尾の先 -1.285 を全長 DOL_L に
  g.translate(.075, 0, 0).rotateY(-Math.PI/2).scale(K, K*1.08, K).translate(0, .02, 0);                                                                     // 背中の高さは、乗る位置（ride_life.js）に合わせる
  return _dolGeo[pink ? 1 : 0] = g;
}
function buildDolphin(pink){
  const mat = seaWaveMat(dolBase, true, DOL_L), g = new THREE.Group(), m = new THREE.Mesh(dolphinShape(pink), mat); m.castShadow = false; m.frustumCulled = false; g.add(m);
  return {g, mats:[mat]};
}
