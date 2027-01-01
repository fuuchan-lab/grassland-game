// ---------- クマ・イノシシ・ウサギの姿（patch194 が index.html に差し込む）----------
// スナッグ・マスターの beasts.js と同じ姿。動き・体力・当たり判定は、これまでの updateBear / updateBoar / updateRabbit のまま。
// しくみ: それぞれの update は、見えない骨（P の Object3D）を動かす。そのあとで lkBear / lkBoar / lkRabbit が、体の向きや歩みを読んで、見える体の姿勢を決める。
// 形・毛並みは1種類につき1回だけ作り、2頭目からは使い回す。乱数は専用のものを使うので、世界の形には影響しない。
const _look = (()=>{
  const mix = (a, b, k)=> a + (b - a)*k, clamp = (x, a, b)=> Math.max(a, Math.min(b, x)), V = (x, y, z)=> new THREE.Vector3(x, y, z), rnd = (a, b)=> a + Math.random()*(b - a);
  let T = 0, seed = 20270101;
  const own = f=>{ const r = Math.random; Math.random = ()=> (seed = seed*16807 % 2147483647)/2147483647; try{ return f(); }finally{ Math.random = r; } };
  const canvasTex = (w, h, draw)=>{ const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
  const HARE = {
    brown: { B: [.5, .38, .25], W: [.86, .8, .7], TIP: [.1, .08, .07], back: [[0, '#6b4f34'], [.5, '#8b6a48'], [1, '#d9cbb2']], hair: ['rgba(40,26,14,.35)', 'rgba(225,195,150,.3)'] },
    white: { B: [.9, .885, .86], W: [.97, .96, .94], TIP: [.13, .11, .1], back: [[0, '#dcd8d0'], [.5, '#ebe8e2'], [1, '#faf8f4']], hair: ['rgba(150,140,128,.28)', 'rgba(255,255,255,.5)'] },
    black: { B: [.105, .1, .105], W: [.2, .185, .18], TIP: [.05, .05, .055], back: [[0, '#151416'], [.5, '#1f1d1f'], [1, '#363230']], hair: ['rgba(0,0,0,.45)', 'rgba(120,112,110,.25)'] } };
  const make = ()=>{
  // なめらかな管: S は [x, y, 縦の半径, 横の半径] の並び(縦の面の中を通る)。細かく補間して両端を閉じる
  function loft(S, step, M, paint) {
    const C = [], n = S.length - 1, at = (i, k) => S[clamp(i, 0, n)][k];
    for (let i = 0; i < n; i++) for (let j = 0; j < step; j++) { const t = j / step; C.push([0, 1, 2, 3].map(k => { const a = at(i - 1, k), b = at(i, k), c = at(i + 1, k), d = at(i + 2, k); return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); })); }
    C.push(S[n].slice());
    const first = C[0], last = C[C.length - 1]; C.unshift([first[0], first[1], .001, .001]); C.push([last[0], last[1], .001, .001]);
    const pos = [], uv = [], col = [], idx = [], N = C.length - 1, c = new THREE.Color();
    C.forEach(([x, y, rv, rw], i) => {
      const p = C[Math.max(i - 1, 0)], q = C[Math.min(i + 1, N)], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, tx = (q[0] - p[0]) / d, ty = (q[1] - p[1]) / d;
      for (let j = 0; j <= M; j++) { const a = j / M * 6.28318, h = Math.cos(a) * Math.max(rv, .001), w = Math.sin(a) * Math.max(rw, .001); pos.push(x - ty * h, y + tx * h, w); uv.push(i / N, j / M); if (paint) { paint(c, i / N, Math.cos(a), Math.sin(a)); col.push(c.r, c.g, c.b); } }
    });
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); if (paint) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    const P = g.attributes.normal; for (let i = 0; i <= N; i++) { const a = i * (M + 1), b = a + M, v = V(P.getX(a) + P.getX(b), P.getY(a) + P.getY(b), P.getZ(a) + P.getZ(b)).normalize(); P.setXYZ(a, v.x, v.y, v.z); P.setXYZ(b, v.x, v.y, v.z); }   // 継ぎ目をならす
    return g;
  }
  const fur = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 8, specular: 0x1c1a16 });
  const eyeM = new THREE.MeshPhongMaterial({ color: 0x120c08, shininess: 160, specular: 0xffffff, emissive: 0x000000 }), darkM = new THREE.MeshPhongMaterial({ color: 0x1b1715, shininess: 60 });
  const ball = new THREE.SphereGeometry(1, 14, 10);
  const mesh = (p, g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
  // 毛並みの絵: 胴に巻く。横が 尻→胸、縦は 0/1 が背中、中央が腹
  const coat = draw => new THREE.MeshPhongMaterial({ map: canvasTex(512, 256, draw, 1, 1), shininess: 8, specular: 0x1c1a16 });
  const hairs = (c, tones, n, len) => { for (let i = 0; i < n; i++) { const x = Math.random() * 512, y = Math.random() * 256; c.strokeStyle = tones[i % tones.length]; c.lineWidth = rnd(.6, 1.5); c.beginPath(); c.moveTo(x, y); c.lineTo(x - rnd(.4, 1) * len, y + (y < 128 ? 1 : -1) * rnd(.1, .5) * len); c.stroke(); } };
  const bands = (c, stops) => { const g = c.createLinearGradient(0, 0, 0, 256); for (const [k, rgb] of stops) { g.addColorStop(k / 2, rgb); g.addColorStop(1 - k / 2, rgb); } c.fillStyle = g; c.fillRect(0, 0, 512, 256); };   // k: 0 背中 〜 1 腹

  // 4本足の動物を組み立てる
  function build(o) {
    const g = new THREE.Group(), body = new THREE.Group(), paint = o.paint; g.add(body);
    const hipX = o.hind.x, trunk = new THREE.Group(); trunk.position.set(hipX, o.hind.y, 0); body.add(trunk);                // 立ち上がる時は、腰を中心に回す
    mesh(trunk, loft(o.torso, 5, 22), o.coat, -hipX, -o.hind.y);
    const neck = new THREE.Group(); neck.position.set(o.neck.x - hipX, o.neck.y - o.hind.y, 0); trunk.add(neck);
    mesh(neck, loft(o.neck.S, 4, 16, paint.neck), fur);
    const head = new THREE.Group(); head.position.set(...o.head.at, 0); neck.add(head); mesh(head, loft(o.head.S, 4, 18, paint.head), fur);
    const [ex, ey, ez, er] = o.head.eye; for (const s of [-1, 1]) mesh(head, ball, eyeM, ex, ey, s * ez).scale.setScalar(er);
    const [nx, ny, nr] = o.head.nose; mesh(head, ball, darkM, nx, ny, 0).scale.set(nr * .8, nr * .75, nr);
    const ears = [-1, 1].map(s => { const e = new THREE.Group(), [x, y, z] = o.ear.at; e.position.set(x, y, s * z); e.rotation.set(s * o.ear.out, 0, o.ear.back); head.add(e); mesh(e, loft(o.ear.S, 3, 10, paint.ear), fur).rotation.y = s * .5; return e; });
    const legs = []; for (const [k, L] of [['front', o.front], ['hind', o.hind]]) for (const s of [-1, 1]) {
      const up = new THREE.Group(), low = new THREE.Group(), par = k === 'front' ? trunk : body;
      up.position.set(k === 'front' ? L.x - hipX : L.x, k === 'front' ? L.y - o.hind.y : L.y, s * L.z); par.add(up); mesh(up, loft(L.up, 4, 12, paint.leg), fur);
      low.position.set(L.knee[0], L.knee[1], 0); up.add(low); mesh(low, loft(L.low, 4, 10, paint.low || paint.leg), fur);
      const end = L.low[L.low.length - 1]; if (o.hoof) for (const q of [-1, 1]) { const h = mesh(low, new THREE.ConeGeometry(o.hoof, o.hoof * 2.2, 8), darkM, end[0] + o.hoof * .4, end[1] + o.hoof * .2, q * o.hoof * .5); h.rotation.z = .35; h.scale.z = .6; }
      legs.push({ up, low, front: k === 'front', s });
    }
    const tail = new THREE.Group(); tail.position.set(...o.tail.at, 0); tail.position.x -= hipX; tail.position.y -= o.hind.y; trunk.add(tail); mesh(tail, loft(o.tail.S, 4, 12, paint.tail), fur);
    if (o.extra) o.extra({ head, neck, trunk, tail });
    g.scale.setScalar(o.size || 1); g.visible = false;
    const A = { g, body, trunk, neck, head, ears, legs, tail, ph: rnd(0, 6), down: 0, up: 0, o, reach: o.reach || .5, mouth: o.head.nose };
    rig(A, o); return A;
  }
  const flat = (r, g, b) => c => c.setRGB(r, g, b);

  // 毛足: 面を少しずつふくらませた層を重ね、外の層ほど細い毛先だけを残す。輪かくが毛羽立って見える
  const tuft = canvasTex(256, 256, c => { c.clearRect(0, 0, 256, 256); for (let i = 0; i < 1500; i++) { const x = Math.random() * 256, y = Math.random() * 256, r = rnd(2.6, 5.2); for (const dx of [0, 256, -256]) for (const dy of [0, 256, -256]) { if (x + dx < -8 || x + dx > 264 || y + dy < -8 || y + dy > 264) continue; const q = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); q.addColorStop(0, 'rgba(255,255,255,.85)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); } } }, 1, 1);
  tuft.wrapS = tuft.wrapT = THREE.RepeatWrapping;
  const shagM = new THREE.MeshPhongMaterial({ map: tuft, vertexColors: true, alphaTest: .42, shininess: 14, specular: 0x0e1014 });
  function shag(o, len, ru, rv, tint, n = 7, M = shagM) {
    const G = o.geometry, P = G.attributes.position, N = G.attributes.normal, U = G.attributes.uv, C = P.count, pos = [], nor = [], uv = [], col = [], idx = [], c = [0, 0, 0];
    for (let k = 1; k <= n; k++) {
      const h = k / n, e = len * h; for (let i = 0; i < C; i++) {
        const u = U.getX(i), v = U.getY(i), L = typeof e === 'number' ? e * (tint.long ? tint.long(u, v) : 1) : 0; tint(c, u, v);
        pos.push(P.getX(i) + N.getX(i) * L - L * h * .5, P.getY(i) + N.getY(i) * L - L * h * .45, P.getZ(i) + N.getZ(i) * L); nor.push(N.getX(i), N.getY(i), N.getZ(i)); uv.push(u * ru, v * rv);
        const s = tint.short ? .86 + .2 * h : .55 + .75 * h; col.push(c[0] * s, c[1] * s, c[2] * s, L < e * .12 || u < .001 && n < 8 ? 0 : 1.1 - .5 * h);
      }
      for (let i = 0; i < G.index.count; i++) idx.push(G.index.getX(i) + (k - 1) * C);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx);
    return mesh(o.parent, g, M, o.position.x, o.position.y, o.position.z);
  }
  function bear() {
    const K = [.05, .049, .054], TIP = [.125, .125, .14], MZ = [.235, .19, .16], LIP = [.13, .105, .095], set = (c, a, b, k) => c.setRGB(mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k));
    const skin = coat(c => { bands(c, [[0, '#121115'], [1, '#0c0b0e']]); hairs(c, ['rgba(60,60,70,.45)', 'rgba(4,4,6,.6)'], 4200, 15); });
    const black = flat(...K), A = build({ size: 1.16, coat: skin, reach: .4, hop: .1,
      torso: [[-.64, .68, .12, .12], [-.6, .7, .22, .21], [-.44, .715, .285, .275], [-.2, .69, .285, .285], [.06, .675, .28, .27], [.28, .695, .275, .25], [.44, .725, .23, .205], [.54, .75, .14, .13]],
      neck: { x: .42, y: .74, graze: -.75, S: [[-.1, -.01, .22, .2], [.04, .04, .205, .185], [.15, .085, .17, .16], [.24, .11, .11, .11]] },
      head: { at: [.21, .115], graze: -.05, eye: [.168, .05, .066, .0125], nose: [.326, -.016, .027], S: [[-.11, .01, .09, .1], [-.05, .025, .135, .145], [.03, .03, .143, .148], [.1, .022, .122, .124], [.155, .004, .09, .088], [.21, -.018, .066, .061], [.27, -.028, .055, .051], [.32, -.034, .043, .04]] },
      ear: { at: [-.005, .115, .118], out: .62, back: .12, S: [[0, -.01, .024, .04], [0, .03, .024, .054], [0, .07, .02, .05], [0, .096, .012, .03], [0, .106, .005, .012]] },
      front: { x: .33, y: .64, z: .135, knee: [-.015, -.33], up: [[0, .13, .15, .09], [.01, 0, .145, .105], [.005, -.14, .115, .092], [-.01, -.26, .09, .08], [-.015, -.33, .082, .075], [-.015, -.37, .055, .05]], low: [[0, .05, .05, .046], [0, .01, .083, .076], [0, -.09, .077, .072], [.01, -.2, .071, .072], [.04, -.255, .055, .076], [.1, -.272, .036, .07], [.14, -.278, .02, .05]] },
      hind: { x: -.42, y: .66, z: .145, knee: [-.035, -.36], up: [[-.01, .13, .18, .1], [.02, 0, .2, .125], [.03, -.14, .155, .112], [0, -.27, .1, .086], [-.03, -.35, .082, .074], [-.04, -.4, .05, .046]], low: [[0, .05, .05, .046], [0, .01, .081, .074], [.005, -.1, .068, .066], [.02, -.19, .064, .068], [.065, -.236, .05, .073], [.13, -.25, .034, .068], [.17, -.256, .02, .05]] },
      tail: { at: [-.66, .74], S: [[0, 0, .05, .05], [-.05, -.04, .035, .035], [-.07, -.07, .01, .01]] },
      paint: { neck: black, head: (c, u, up) => set(c, K, MZ, clamp((u - .66 + up * .03) * 8, 0, 1)), ear: (c, u) => c.setRGB(.05, .048, .052), leg: black, tail: black } });
    const { trunk, neck, head, ears, legs } = A, dark = c => { c[0] = TIP[0]; c[1] = TIP[1]; c[2] = TIP[2]; }, long = f => { const g = c => dark(c); g.long = f; return g; }, first = g => g.children.find(o => o.geometry && o.geometry.attributes.uv);
    shag(first(trunk), .042, 9, 9, long((u, v) => .75 + .6 * u), 8);
    shag(first(neck), .062, 4, 7, long((u, v) => 1 - .4 * u), 9);                                                                              // 首の長い毛
    shag(first(head), .03, 4, 6, long(u => clamp((.72 - u) * 4, 0, 1)), 6);
    for (const e of ears) { const m = e.children[0], s = shag(m, .014, 1.5, 2, dark, 4); s.rotation.copy(m.rotation); }
    for (const L of legs) { shag(first(L.up), .034, 3, 5, long(u => (1 - .35 * u) * clamp((.97 - u) * 8, 0, 1)), 6); shag(L.low.children[0], .022, 3, 4, long(u => clamp(1.5 - u * 1.6, .13, 1) * clamp((u - .04) * 9, 0, 1)), 5); }
    // 顔: 下あご、くちびるの線、鼻の穴、目のふち
    const jaw = mesh(head, loft([[.1, -.062, .03, .05], [.18, -.073, .027, .044], [.25, -.077, .02, .034], [.295, -.074, .01, .02]], 4, 12, flat(...LIP)), fur); jaw.name = 'jaw';
    const rim = new THREE.MeshPhongMaterial({ color: 0x0a0808, shininess: 30 }), iris = new THREE.MeshPhongMaterial({ color: 0x4a2a14, shininess: 140, specular: 0x999999 });
    for (const s of [-1, 1]) {
      const r = mesh(head, ball, rim, .163, .05, s * .0655); r.scale.set(.016, .0135, .0135); r.rotation.y = -s * .7;
      const i = mesh(head, ball, iris, .1735, .0505, s * .0705); i.scale.setScalar(.0085);
      mesh(head, ball, rim, .3465, -.02, s * .0125).scale.set(.005, .005, .006);
      const cheek = mesh(head, loft([[-.02, -.03, .05, .03], [.03, -.03, .075, .045], [.09, -.025, .05, .032]], 3, 10, black), fur, 0, 0, s * .1); shag(cheek, .034, 2, 3, dark, 6);
    }
    // 爪: 1本の足に5本
    const claw = new THREE.MeshPhongMaterial({ color: 0xb9ab92, shininess: 60 }), cone = new THREE.ConeGeometry(.0085, .05, 7); cone.rotateZ(-2.1);
    for (const L of legs) for (let i = 0; i < 5; i++) { const m = mesh(L.low, cone, claw, (L.front ? .158 : .188) - (i - 2) ** 2 * .005, L.front ? -.282 : -.26, (i - 2) * .024); m.rotation.y = -(i - 2) * .13; }
    // 胸の三日月: 毛先がぎざぎざの、細いV字。胸と首の毛並みの面に貼り付ける。首を曲げると面の形が変わるので、曲げ具合ごとに貼り直した形を用意して移り変わらせる
    const tex = canvasTex(256, 64, c => { c.clearRect(0, 0, 256, 64); for (let i = 0; i < 1900; i++) { const x = Math.random() * 256, a = x / 128 - 1, w = 21 * (1 - a * a * .75), y = 30 + rnd(-1, 1) * w; c.strokeStyle = ['#cdbb98', '#bfa67c', '#d6c8aa', '#a98a5e'][i % 4]; c.lineWidth = rnd(1, 2.2); c.beginPath(); c.moveTo(x, y); c.lineTo(x + a * 5, y + rnd(4, 10)); c.stroke(); } }, 1, 1);
    const NX = 20, NY = 3, LAYERS = 5, TILT = .6, co = Math.cos(TILT), si = Math.sin(TILT), ray = new THREE.Raycaster(), dir = V(-co, si, 0), skins = [first(trunk), first(neck)], ix = [], uv0 = [], uv = [], idx = []; trunk.parent.remove(trunk); const put = trunk.position.clone(), keep = neck.rotation.clone(); trunk.position.set(0, 0, 0); trunk.rotation.set(0, 0, 0);
    for (let i = 0; i <= NX; i++) for (let j = 0; j <= NY; j++) { uv0.push(i / NX, j / NY); if (i < NX && j < NY) { const k = i * (NY + 1) + j; ix.push(k, k + 1, k + NY + 1, k + 1, k + NY + 2, k + NY + 1); } }
    const wrap = bend => {                                                   // 首を bend だけ曲げた時の面に、斜め前の下から当てて写し取る
      neck.rotation.set(0, 0, bend); trunk.updateMatrixWorld(true); const at = [], out = [], nor = [];
      for (let i = 0; i <= NX; i++) for (let j = 0; j <= NY; j++) { const a = i / NX * 2 - 1, v = -.045 + Math.abs(a) ** 1.5 * .1 + (j / NY * 2 - 1) * .033, o = V(.9 + si * v + co, -.1 + co * v - si, a * .15); ray.set(o, dir); const hit = ray.intersectObjects(skins)[0]; at.push(...(hit ? hit.point : o.addScaledVector(dir, 1)).toArray()); }
      const g0 = new THREE.BufferGeometry(); g0.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g0.setIndex(ix); g0.computeVertexNormals(); const N = g0.attributes.normal, flip = N.getX(NX / 2 * (NY + 1)) < 0 ? -1 : 1;
      for (let k = 0; k < LAYERS; k++) { const h = .4 + .6 * k / (LAYERS - 1), L = .039 * h; for (let i = 0; i < N.count; i++) { const x = N.getX(i) * flip, y = N.getY(i) * flip, z = N.getZ(i) * flip; out.push(at[i * 3] + x * L - L * h * .5, at[i * 3 + 1] + y * L - L * h * .45, at[i * 3 + 2] + z * L); nor.push(x, y, z); } }
      return [new THREE.Float32BufferAttribute(out, 3), new THREE.Float32BufferAttribute(nor, 3)];
    };
    const [flatP, flatN] = wrap(0), g = new THREE.BufferGeometry(); g.setAttribute('position', flatP); g.setAttribute('normal', flatN); g.morphAttributes.position = [wrap(-.38)[0], wrap(-.76)[0]];
    for (let k = 0; k < LAYERS; k++) { uv.push(...uv0); for (const q of ix) idx.push(q + k * uv0.length / 2); } g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    trunk.position.copy(put); neck.rotation.copy(keep); A.body.add(trunk);
    mesh(trunk, g, new THREE.MeshPhongMaterial({ map: tex, alphaTest: .4, shininess: 6, side: THREE.DoubleSide, morphTargets: true })).name = 'moon';
    return A;
  }
  function boar() {
    const young = false, B = [.27, .2, .15], L = [.42, .33, .25], DK = [.13, .1, .085], set = (c, a, b, k) => c.setRGB(mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k));
    const skin = coat(c => {
      bands(c, young ? [[0, '#6a4628'], [1, '#c9a67c']] : [[0, '#2a201a'], [.3, '#4a382b'], [1, '#6b5544']]);
      if (young) { c.fillStyle = 'rgba(240,215,165,.95)'; for (const y of [14, 42, 70]) for (const q of [y, 256 - y]) for (let x = 20; x < 490; x += 6) c.fillRect(x, q - 5 + Math.sin(x * .03) * 2, 7, 10); }   // うり坊の縞
      hairs(c, young ? ['rgba(90,55,30,.3)', 'rgba(250,220,170,.2)'] : ['rgba(15,10,8,.55)', 'rgba(150,120,95,.4)', 'rgba(40,30,24,.5)'], 4200, young ? 7 : 16);
    });
    return build({ size: young ? .42 : 1, coat: skin, hoof: .03, reach: .5, hop: .07,
      torso: [[-.55, .55, .08, .07], [-.5, .56, .17, .14], [-.34, .56, .225, .18], [-.08, .56, .25, .195], [.16, .58, .27, .2], [.34, .6, .25, .185], [.46, .6, .2, .16], [.52, .59, .12, .11]],
      neck: { x: .42, y: .6, graze: -.55, S: [[-.1, .0, .22, .17], [.03, -.01, .2, .155], [.14, -.03, .165, .13], [.2, -.04, .12, .1]] },
      head: { at: [.15, -.03], graze: -.1, eye: [.11, .065, .073, .0115], nose: [.46, -.088, .03], S: [[-.08, .01, .1, .09], [0, .02, .145, .115], [.1, .0, .12, .095], [.22, -.04, .08, .066], [.34, -.07, .057, .05], [.43, -.085, .05, .05], [.455, -.088, .048, .05]] },
      ear: { at: [-.02, .11, .07], out: .45, back: .3, S: [[0, 0, .02, .04], [-.01, .06, .014, .046], [-.02, .12, .008, .03], [-.03, .16, .004, .006]] },
      front: { x: .3, y: .5, z: .1, knee: [0, -.24], up: [[0, .08, .1, .06], [0, -.06, .078, .055], [0, -.16, .05, .04], [0, -.24, .038, .034]], low: [[0, 0, .037, .033], [0, -.08, .026, .024], [0, -.19, .024, .024], [.02, -.25, .026, .028]] },
      hind: { x: -.36, y: .52, z: .1, knee: [-.06, -.26], up: [[0, .06, .14, .07], [.03, -.06, .12, .065], [.01, -.16, .07, .046], [-.06, -.26, .038, .032]], low: [[0, 0, .038, .032], [.01, -.07, .027, .025], [.03, -.19, .024, .024], [.05, -.25, .026, .028]] },
      tail: { at: [-.55, .64], raise: -1.5, S: [[0, 0, .018, .018], [-.04, -.08, .012, .012], [-.05, -.17, .012, .014], [-.055, -.22, .004, .004]] },
      paint: { neck: (c, u, h) => set(c, young ? L : B, DK, h > 0 ? h * .5 : 0), head: (c, u, h) => set(c, young ? L : B, DK, clamp(u * .5 + h * .2, 0, .7)), ear: flat(...(young ? L : DK)), leg: (c, u) => set(c, young ? L : B, DK, .3 + u * .6), tail: flat(...DK) },
      extra: ({ head, trunk }) => {
        mesh(head, new THREE.CylinderGeometry(.047, .05, .02, 16), new THREE.MeshPhongMaterial({ color: 0x5d4740, shininess: 50 }), .468, -.088, 0).rotation.z = Math.PI / 2;
        if (young) return;
        for (const s of [-1, 1]) { const t = mesh(head, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(.33, -.1, s * .045), V(.36, -.075, s * .068), V(.35, -.035, s * .075)]), 8, .007, 6), new THREE.MeshPhongMaterial({ color: 0xece2c8, shininess: 70 })); t.castShadow = false; }   // 牙
        const pos = [], col = []; for (let i = 0; i < 260; i++) { const u = Math.random(), x = -.2 + u * .68, y = .8 + .05 * Math.sin(u * 3) - .02, l = rnd(.05, .1), z = rnd(-.035, .035); pos.push(x + .36, y - .54, z - .004, x + .372, y - .54, z + .004, x + .36 - l * .8, y - .54 + l, z * 1.7); const q = rnd(.06, .22); for (let j = 0; j < 3; j++) col.push(q * 1.1, q * .9, q * .75); }   // 背すじの剛毛
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); mesh(trunk, g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })).name = 'bristle';
      } });
  }
  function hare(tone) {
    const { B, W, TIP, back, hair } = HARE[tone], set = (c, a, b, k) => c.setRGB(mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k));
    const skin = coat(c => { bands(c, back); hairs(c, hair, 3600, 9); });
    return build({ size: 1.05, coat: skin, reach: .8, hop: .16,
      torso: [[-.19, .15, .05, .045], [-.16, .165, .09, .075], [-.06, .17, .1, .083], [.05, .155, .085, .07], [.13, .15, .065, .055], [.17, .155, .035, .032]],
      neck: { x: .13, y: .165, graze: -.5, S: [[-.03, -.01, .055, .048], [.02, .025, .048, .042], [.05, .05, .035, .032]] },
      head: { at: [.04, .055], graze: -.2, eye: [.03, .016, .034, .0105], nose: [.093, -.01, .008], S: [[-.04, .0, .03, .03], [0, .008, .044, .038], [.045, .0, .036, .031], [.085, -.012, .02, .02]] },
      ear: { at: [-.022, .035, .018], out: .16, back: .35, S: [[0, 0, .008, .012], [0, .05, .006, .019], [0, .1, .005, .016], [0, .135, .002, .004]] },
      front: { x: .1, y: .13, z: .03, knee: [0, -.06], up: [[0, .02, .028, .02], [0, -.06, .014, .012]], low: [[0, 0, .013, .011], [0, -.05, .01, .01], [.018, -.065, .007, .011]] },
      hind: { x: -.1, y: .15, z: .05, knee: [-.045, -.1], up: [[0, .01, .066, .032], [.01, -.05, .05, .028], [-.045, -.1, .015, .013]], low: [[0, 0, .014, .012], [.03, -.03, .012, .012], [.08, -.042, .009, .013]] },
      tail: { at: [-.19, .18], S: [[0, 0, .02, .02], [-.03, .01, .028, .026], [-.05, .012, .01, .01]] },
      paint: { neck: (c, u, h) => set(c, B, W, h < -.3 ? .6 : 0), head: (c, u, h) => set(c, B, W, h < -.3 ? .7 : 0), ear: (c, u) => c.setRGB(...(u > .82 ? TIP : B)), leg: (c, u) => set(c, B, W, .15 + u * .2), tail: flat(...(tone === 'black' ? W : [.95, .93, .9])) } });
  }

  return {bear, boar, hare};
  };
  // 姿勢の付け方。1頭ごとに持つ
  function rig(A, o) {
    // mode: stand / graze / walk / run、rate: 1秒あたりの歩数の輪、stand: 立ち上がり具合
    A.pose = (mode, dt, rate) => {
      const run = mode === 'run', go = mode === 'walk' || run; if (go) A.ph += dt * rate * 6.28318;
      const k = Math.min(1, dt * 5); A.down += ((mode === 'graze' ? 1 : 0) - A.down) * k; A.amp = mix(A.amp || 0, go ? 1 : 0, Math.min(1, dt * 7)); A.run = mix(A.run || 0, run ? 1 : 0, k); A.up += ((A.rear ? 1 : 0) - A.up) * Math.min(1, dt * 3);
      for (const L of A.legs) {
        const walk = (L.front ? 0 : 1.9) + (L.s > 0 ? 3.1416 : 0), leap = (L.front ? 0 : 2.5) + (L.s > 0 ? .45 : 0), p = A.ph + mix(walk, leap, A.run), sw = A.amp * A.reach * (1 + .35 * A.run), lift = Math.max(0, Math.cos(p));
        L.up.rotation.z = Math.sin(p) * sw - (L.front ? A.up * 1.0 : 0); L.low.rotation.z = (L.front ? -1 : .8) * lift * A.amp * (.9 + .4 * A.run) + (L.front ? -A.up * .5 : 0);
        if (!L.front) L.up.rotation.z += A.up * .12;
      }
      const t = T + A.ph; A.body.position.y = A.run * A.amp * Math.max(0, Math.sin(A.ph + 1)) * (o.hop || .09) + Math.abs(Math.sin(A.ph)) * .012 * A.amp; A.body.rotation.z = A.run * A.amp * Math.sin(A.ph + .2) * .1;
      A.trunk.rotation.z = A.up * 1.12 + Math.sin(T * 1.3) * .03 * A.up;
      A.neck.rotation.z = mix(Math.sin(t * .6) * .04 + A.amp * Math.sin(A.ph * 2) * .04 - A.run * .25 * (o.hoof ? 1 : .4), o.neck.graze + Math.sin(t * 2.2) * .04, A.down) - A.up * .75;
      A.neck.rotation.y = (A.look || 0) * (1 - A.down); A.head.rotation.z = mix(0, o.head.graze + Math.sin(t * 5) * .05, A.down) + A.run * .18 * (o.hoof ? 1 : .4) - A.up * .15 + (A.nod || 0);
      A.ears.forEach((e, i) => { e.rotation.y = Math.sin(t * .9 + i * 2) ** 9 * .7; }); A.tail.rotation.z = Math.sin(t * 7) ** 5 * .25 * (1 - A.amp) + A.run * (o.tail.raise || 0);
    };
  }
  let makers = null; const proto = {};
  const copy = (key, f)=> own(()=>{                                          // 2頭目からは、形と毛並みを使い回した写し
    makers = makers || make(); const S = proto[key] || (proto[key] = f(makers)), g = S.g.clone(), from = [], to = []; S.g.traverse(o=> from.push(o)); g.traverse(o=> to.push(o)); const m = o=> to[from.indexOf(o)];
    const A = {...S, g, body:m(S.body), trunk:m(S.trunk), neck:m(S.neck), head:m(S.head), tail:m(S.tail), ears:S.ears.map(m), legs:S.legs.map(l=> ({...l, up:m(l.up), low:m(l.low)})), ph:rnd(0, 6)};
    rig(A, S.o); A.moon = g.getObjectByName('moon'); A.jaw = g.getObjectByName('jaw'); A.bristle = g.getObjectByName('bristle');
    A.fine = to.filter(o=> o.isMesh && o.material.alphaTest > 0 && o !== A.moon);                                                     // 遠くでは描かない毛足
    g.traverse(o=>{ if(o.isMesh) o.castShadow = !(o.material.alphaTest > 0); }); return A;
  });
  // 見えない骨: update が動かす
  const bones = (legs, size, A)=> own(()=>{
    const O = ()=> new THREE.Object3D(), g = new THREE.Group(), P = {body:O(), head:O(), jaw:O(), mane:O(), nose:O(), 'ear-1':O(), ear1:O(), legs:legs ? [0,1,2,3].map(()=> ({pv:O(), lo:O()})) : [], hind:[O(), O()], front:[O(), O()], A};
    A.g.visible = true; A.g.rotation.y = -Math.PI/2; A.g.scale.multiplyScalar(size); g.add(A.g); return {g, P};                          // 向きを +x から +z へ
  });
  const tick = (c, mode, dt, t, rate)=>{
    const A = c.P.A, far = Math.hypot(c.x - camera.position.x, c.z - camera.position.z) > 34*c.baseScale; T = t;
    if(A.far !== far){ A.far = far; for(const o of A.fine) o.visible = !far; }
    A.pose(mode, dt, rate);
  };
  const leg = (A, front, sx)=> A.legs.find(l=> l.front === front && l.s === -sx);
  setTimeout(()=>{ api.bear(); api.boar(); }, 1500);                          // 最初の1頭を作る手間（0.1秒ほど）は、はじめの画面のうちに済ませておく
  const api = {
    bear: ()=> bones(true, 1, copy('bear', M=> M.bear())),
    boar: ()=> bones(true, 1.12, copy('boar', M=> M.boar())),
    hare: v=> bones(false, .68, copy('hare' + v.name, M=> M.hare(v.name))),
    lkBear(b, dt, t){
      const A = b.P.A, P = b.P, v = b.v; A.up = b.rear; A.rear = b.rear > .5; A.look = P.head.rotation.y; A.nod = b.foe ? 0 : -.1;
      tick(b, v > 3.5 ? 'run' : v > .25 ? 'walk' : b.sniff > 0 && !b.foe ? 'graze' : 'stand', dt, t, v > 3.5 ? v/2.7 : v/1.15);
      if(b.state === 'attack' && !b.dead){ const s = b.arm ? 1 : -1, L = leg(A, true, s), q = P.legs[b.arm].pv.rotation; L.up.rotation.z = -q.x; L.up.rotation.x = -q.z*s*s; L.low.rotation.z = .35; }      // 前脚でなぎはらう
      else for(const L of A.legs) L.up.rotation.x = 0;
      A.jaw.rotation.z = -P.jaw.rotation.x*.7;
      const k = clamp(-A.neck.rotation.z/.38, 0, 2); A.moon.morphTargetInfluences[0] = k < 1 ? k : 2 - k; A.moon.morphTargetInfluences[1] = Math.max(0, k - 1);      // 月の輪は、首を曲げても毛の面に付いたまま
    },
    lkBoar(b, dt, t){
      const A = b.P.A, v = b.v, root = b.state === 'wander' && b.rootT > 0; A.look = b.P.head.rotation.y; A.nod = root ? 0 : -(b.hx - .2)*.45;
      tick(b, v > 4 ? 'run' : v > .1 && !root ? 'walk' : root ? 'graze' : 'stand', dt, t, v > 4 ? v/2.3 : v/1.1);
      const s = 1 + .55*b.mane; A.bristle.scale.y = s; A.bristle.position.y = -.285*(s - 1);                                            // 威嚇で、背の毛を逆立てる
    },
    lkRabbit(r, dt, t){
      const A = r.P.A, P = r.P, hop = r.hopU >= 0; A.rear = r.state === 'alert'; A.look = 0;
      tick(r, r.state === 'graze' && !hop ? 'graze' : 'stand', dt, t, 0);
      if(hop) A.up *= .6; A.body.rotation.z = hop ? -P.body.rotation.x*.8 : A.body.rotation.z;
      for(const L of A.legs) if(hop){ L.up.rotation.z = -(L.front ? P.front : P.hind)[0].rotation.x; L.low.rotation.z = L.front ? 0 : Math.max(0, L.up.rotation.z)*.5; }
      A.ears.forEach((e, i)=>{ const q = P['ear' + (i ? 1 : -1)].rotation; e.rotation.z = A.o.ear.back - q.x; e.rotation.y = 0; });           // 安心すると耳を倒し、警戒すると立てる
    }
  };
  return api;
})();
