// ---------- ニホンジカの形（作者の別のゲーム「スナッグ・マスター」の beasts.js から移した）----------
// 本州の夏毛: 赤茶の地に白い鹿の子模様、背に黒い筋、尻は黒くふちどられた白。雄は首の毛がやや濃く、角は細めの四尖。向きは +x が前、単位は m。
const DeerModel = (()=>{
  let T = 0;
  const V = (x, y, z)=> new THREE.Vector3(x, y, z), clamp = (x, a, b)=> Math.max(a, Math.min(b, x)), rnd = (a, b)=> a + Math.random()*(b - a);
  function canvasTex(w, h, draw, rx, ry){ const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx || 1, ry || 1); t.anisotropy = 8; return t; }
  const mix = (a, b, k) => a + (b - a) * k;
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
    // mode: stand / graze / walk / run、rate: 1秒あたりの歩数の輪、stand: 立ち上がり具合
    A.pose = function(mode, dt, rate){ const A = this, o = A.o;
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
    A.pose('stand', .01, 0); return A;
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
  const nap = canvasTex(1024, 512, c => { c.fillStyle = '#000'; c.fillRect(0, 0, 1024, 512); for (let i = 0; i < 15000; i++) { const x = Math.random() * 1024, y = Math.random() * 512, r = rnd(2, 3.6), q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); } }, 1, 1);   // 短い毛の並び
  // ニホンジカ(本州)の夏毛: 小柄で丸みのある体。赤茶の地に白い鹿の子模様、背に黒い筋、尻は黒くふちどられた白。雄は首の毛がやや濃く、角は細めの四尖
  function deer(kind) {
    const stag = kind === 'stag', fawn = kind === 'fawn';
    const B = stag ? [.49, .29, .16] : [.57, .335, .175], GR = stag ? [.35, .22, .135] : [.52, .325, .19], PALE = [.84, .74, .6], WH = [.95, .92, .86], LEG = stag ? [.52, .37, .245] : [.63, .44, .28], DK = [.2, .155, .125];
    const at = (c, a, b, k) => c.setRGB(mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
    const map = canvasTex(1024, 512, c => {
      c.scale(2, 2); bands(c, stag ? [[0, '#2c1a10'], [.035, '#4a2915'], [.08, '#794722'], [.5, '#945a2e'], [.72, '#a27045'], [.86, '#d3b893'], [1, '#eee2cd']] : [[0, '#3a2112'], [.03, '#6a3a19'], [.075, '#96582a'], [.45, '#ab6734'], [.68, '#b9804d'], [.82, '#e4cba7'], [1, '#f8efdd']]);
      hairs(c, ['rgba(50,28,12,.3)', 'rgba(222,160,100,.24)', 'rgba(95,55,25,.28)'], 7000, 7);
      const edge = y => { const k = Math.abs(y - 128) / 128; return Math.max(26, 104 * (1 - ((k - .6) / .52) ** 2)); };      // 尻の白い毛の広がり(後ろから見てハート形)
      const spot = (x, y, a, b) => { if (x < edge(y) + 16) return; for (let i = 0; i < 30; i++) { c.strokeStyle = `rgba(255,248,232,${rnd(.45, .95)})`; c.lineWidth = rnd(.8, 1.5); const u = rnd(-1, 1), v = rnd(-1, 1) * Math.sqrt(1 - u * u); c.beginPath(); c.moveTo(x + u * a + 1.5, y + v * b); c.lineTo(x + u * a - 1.6, y + v * b + (y < 128 ? .5 : -.5)); c.stroke(); } };   // 毛の一本ずつが白い、丸い斑
      for (const m of [0, 1]) { const Y = y => m ? 256 - y : y; for (const [y0, x0] of [[11, 60], [20, 68]]) for (let x = x0; x < 456; x += 18) spot(x + rnd(-1.5, 1.5), Y(y0 + rnd(-.8, .8)), 5.4, 2.1);      // 背の筋にそって並ぶ斑
        for (let j = 0; j < 5; j++) for (let x = 84 + (j % 2) * 14; x < 424 - j * 12; x += 28) if (Math.random() < .93) spot(x + rnd(-5, 5), Y(32 + j * 11.5 + Math.sin(x * .022) * 3.5 + rnd(-2.5, 2.5)), rnd(5, 7.4), rnd(2.3, 3.3)); }
      const q = c.createLinearGradient(345, 0, 440, 0), z = stag ? '100,62,38' : '145,85,45'; q.addColorStop(0, `rgba(${z},0)`); q.addColorStop(1, `rgba(${z},1)`); c.fillStyle = q; c.fillRect(340, 0, 172, 92); c.fillRect(340, 164, 172, 92); c.globalAlpha = .88; c.fillRect(340, 92, 172, 72); c.globalAlpha = 1;   // 胸は首の色へつなぐ
      for (let y = 0; y < 256; y++) { const e = edge(y); c.fillStyle = '#2a1a11'; c.fillRect(0, y, e + 7, 1.2); c.fillStyle = '#f4ecde'; c.fillRect(0, y, e - 4, 1.2); }
      for (let i = 0; i < 5200; i++) { const y = Math.random() * 256, e = edge(y), rimmed = i % 4 === 0, x = rimmed ? e + rnd(-5, 9) : Math.random() * (e - 1); c.strokeStyle = rimmed ? 'rgba(38,22,14,.75)' : ['#fffdf7', '#f3eadb', '#ffffff'][i % 3]; c.lineWidth = rnd(.8, 1.7); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + rnd(-2, 2)); c.stroke(); }   // 白い毛と、黒いふち
    }, 1, 1);
    const skin = new THREE.MeshPhongMaterial({ map, shininess: 8, specular: 0x141210 }), fuzz = new THREE.MeshPhongMaterial({ map, alphaMap: nap, vertexColors: true, alphaTest: .4, shininess: 8, specular: 0x141210 });
    const k = stag ? 1.18 : .92;
    const A = build({ size: fawn ? .5 : stag ? .9 : .78, coat: skin, hoof: .03, reach: .5, hop: .16,
      torso: [[-.53, .84, .06, .055], [-.49, .85, .15, .135], [-.37, .85, .205, .18], [-.16, .825, .195, .178], [.06, .8, .212, .182], [.25, .8, .222, .172], [.37, .825, .19, .142], [.455, .855, .125, .098], [.49, .87, .06, .05]],
      neck: { x: .4, y: .865, graze: -1.9, S: [...(stag ? [[-.1, -.05, .07, .06], [-.055, -.035, .15, .115]] : [[-.075, -.04, .06, .05], [-.04, -.03, .138, .11]]), [.03, .04, stag ? .145 : .132, stag ? .106 : .096], [.105, .14, .096 * k, .073 * k], [.16, .235, .078 * k, .063 * k], [.2, .33, .066, .056], [.215, .375, .05, .045]] },
      head: { at: [.205, .35], graze: .5, eye: [.053, .041, .0525, .0166], nose: [.237, -.041, .0225], S: [[-.08, .012, .045, .042], [-.042, .027, .07, .061], [.01, .031, .077, .069], [.06, .018, .069, .062], [.105, -.004, .054, .047], [.15, -.022, .043, .038], [.19, -.034, .037, .0345], [.222, -.043, .0325, .0325], [.24, -.047, .0215, .0245]] },
      ear: { at: [-.042, .066, .054], out: 1.0, back: .2, S: [[0, 0, .02, .022], [0, .035, .018, .038], [0, .078, .014, .049], [0, .12, .01, .042], [0, .152, .007, .023], [0, .168, .003, .008]] },
      front: { x: .34, y: .8, z: .085, knee: [.0, -.4], up: [[0, .08, .115, .05], [0, -.06, .085, .052], [-.005, -.2, .05, .038], [0, -.32, .033, .03], [.002, -.385, .034, .031], [.002, -.425, .022, .02]], low: [[0, .05, .022, .02], [0, .02, .033, .031], [0, -.01, .0345, .032], [0, -.07, .025, .022], [0, -.18, .0185, .017], [0, -.29, .019, .018], [.008, -.35, .026, .023], [.03, -.395, .021, .023]] },
      hind: { x: -.36, y: .84, z: .09, knee: [-.1, -.42], up: [[0, .08, .14, .06], [.03, -.08, .13, .068], [.02, -.22, .08, .048], [-.05, -.34, .043, .033], [-.09, -.405, .036, .028], [-.105, -.44, .02, .018]], low: [[-.004, .035, .018, .016], [-.002, .01, .032, .027], [-.001, -.015, .0335, .0275], [.01, -.07, .027, .022], [.035, -.2, .02, .018], [.055, -.32, .02, .018], [.063, -.37, .026, .023], [.083, -.415, .021, .023]] },
      tail: { at: [-.52, .92], raise: -1.5, S: [[0, 0, .028, .028], [-.045, -.04, .032, .036], [-.062, -.1, .023, .028], [-.066, -.145, .008, .01]] },
      paint: {
        neck: (c, u, h) => stag ? at(c, GR, [.38, .31, .24], clamp(-h * .5, 0, .35)) : (at(c, B, GR, .35 * sm(.2, .6, u)), at(c, [c.r, c.g, c.b], PALE, sm(.1, .9, -h) * .8 * sm(.38, .72, u))),
        head: (c, u, h, w) => { at(c, B, GR, sm(.35, 1, h) * .7); const q = [c.r, c.g, c.b]; at(c, q, PALE, clamp(sm(.05, .8, -h) * .95 + sm(.62, .74, u) * .25 * (1 - h), 0, 1)); if (u > .83) { const z = [c.r, c.g, c.b]; at(c, z, h > .25 ? DK : WH, sm(.83, .9, u) * .9); } },
        ear: (c, u, h, w) => h < -.1 ? at(c, [.78, .67, .54], GR, Math.abs(w) > .9 || u > .84 ? .85 : .15 + .25 * u) : at(c, B, DK, sm(.45, 1, u) * .75),
        leg: (c, u) => at(c, B, LEG, sm(.35, .9, u)), low: (c, u) => at(c, LEG, DK, sm(.75, 1, u) * .8), tail: (c, u, h) => at(c, WH, DK, h > .9 && u < .75 ? .7 : 0) } });
    const { trunk, neck, head, ears, legs } = A, first = g => g.children.find(o => o.geometry && o.geometry.attributes.uv), own = f => { const g = (c, u, v) => { const h = Math.cos(v * 6.28318), w = Math.sin(v * 6.28318); f(col1, u, h, w); c[0] = col1.r; c[1] = col1.g; c[2] = col1.b; }; g.short = true; return g; }, col1 = new THREE.Color(), P = A.o.paint;
    const body = c => { c[0] = c[1] = c[2] = 1; }; body.short = true; shag(first(trunk), .014, 1, 1, body, 4, fuzz);
    const mane = own(P.neck); mane.short = !stag; mane.long = (u, v) => stag ? (1 - Math.cos(v * 6.28318) * .55) * clamp(u * 5 + .5, 0, 1) * (1 - .35 * u) : .8; shag(first(neck), stag ? .034 : .013, stag ? 5 : 6, 9, mane, stag ? 7 : 4);
    const face = own(P.head); face.long = (u, v) => clamp((.66 - u) * 3, 0, 1); shag(first(head), stag ? .012 : .009, 5, 8, face, 4);
    for (const L of legs) { const f = own(P.leg); f.long = u => clamp((.8 - u) * 3, 0, 1); shag(first(L.up), .013, 4, 6, f, 4); }
    for (const e of ears) { const m = e.children[0], f = own((c, u, h, w) => at(c, [.8, .7, .57], GR, .1 + .5 * u)); f.long = (u, v) => Math.cos(v * 6.28318) < -.45 ? clamp((.75 - u) * 2, 0, 1) : 0; shag(m, .026, 2, 3, f, 4).rotation.copy(m.rotation); }
    // 顔: 目のまわりの淡い毛と黒いふち、白い下あご、鼻の穴、口の線
    const pale = new THREE.MeshPhongMaterial({ color: stag ? 0xa98660 : 0xcda074, shininess: 4 }), rim = new THREE.MeshPhongMaterial({ color: 0x17100c, shininess: 50 });
    for (const s of [-1, 1]) {
      const a = mesh(head, ball, pale, .05, .0425, s * .0478); a.scale.set(.031, .0255, .0125); a.rotation.y = -s * .3; const b = mesh(head, ball, rim, .0525, .0412, s * .0527); b.scale.set(.0245, .0168, .011); b.rotation.y = -s * .3;
      const n = mesh(head, ball, rim, .2525, -.039, s * .0125); n.scale.set(.006, .006, .0045);
    }
    mesh(head, loft([[.085, -.036, .02, .026], [.145, -.051, .019, .025], [.198, -.064, .016, .023], [.223, -.067, .008, .014]], 4, 12, flat(.86, .81, .73)), fur); mesh(head, loft([[.145, -.049, .0035, .031], [.198, -.06, .0035, .029], [.229, -.063, .003, .02]], 3, 10, flat(.1, .075, .065)), fur);
    for (const L of legs) if (!L.front) { const m = mesh(L.low, ball, new THREE.MeshPhongMaterial({ color: 0xe9d9bd, shininess: 4 }), .006, -.055, L.s * .0205); m.scale.set(.0135, .03, .0075); }   // 後ろあしの外側の、白っぽい毛のかたまり
    if (stag) {                                                               // 枝角: 根元は太くざらつき、先は白くみがかれている。片側4本
      const pos = [], col = [], idx = [], c = new THREE.Color();
      const horn = (pts, r0, r1, c0) => { const q = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), n = 20, m = 8, g = new THREE.TubeGeometry(q, n, 1, m), p = g.attributes.position, o = V(0, 0, 0), base = pos.length / 3; for (let i = 0; i <= n; i++) { q.getPointAt(i / n, o); const t = i / n, r = mix(r0, r1, t ** .8) * (i === n ? .25 : 1); for (let j = 0; j <= m; j++) { const e = i * (m + 1) + j, k = r * (1 + .13 * Math.sin(j * 2.36 + i * .25) * (1 - t)); pos.push(o.x + (p.getX(e) - o.x) * k, o.y + (p.getY(e) - o.y) * k, o.z + (p.getZ(e) - o.z) * k); const w = mix(c0, 1, t ** 1.6), d = .9 + .1 * Math.sin(j * 2.36); c.setRGB(mix(.24, .74, w) * d, mix(.16, .64, w) * d, mix(.105, .5, w) * d); col.push(c.r, c.g, c.b); } } for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + base); };
      for (const s of [-1, 1]) {
        const M = [[-.03, .085, s * .034], [-.06, .15, s * .075], [-.13, .25, s * .165], [-.19, .37, s * .255], [-.19, .51, s * .305], [-.13, .64, s * .3], [-.07, .72, s * .275]]; horn(M, .024, .006, 0);
        horn([[-.045, .115, s * .05], [.02, .165, s * .075], [.075, .235, s * .09], [.095, .31, s * .09]], .0145, .0035, .15); horn([[-.15, .29, s * .195], [-.08, .36, s * .235], [-.03, .45, s * .25], [-.02, .52, s * .245]], .0135, .0035, .25); horn([[-.185, .48, s * .298], [-.235, .57, s * .315], [-.26, .67, s * .3]], .0115, .003, .4);
        horn([[-.03, .078, s * .032], [-.036, .092, s * .039]], .032, .029, 0);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); mesh(head, g, new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 30, specular: 0x2a2620 }), -.008, .022, 0).scale.setScalar(.74);
    }
    A.pose('stand', .01, 0); return A;
  }
  // 形は種類ごとに1回だけ作り、写して使う（毛の絵を描き直さない）
  const made = {}, PARTS = ['body', 'trunk', 'neck', 'head', 'tail'];
  function make(kind){
    let A0 = made[kind];
    if(!A0){ A0 = made[kind] = deer(kind); for(const k of PARTS) A0[k].userData.pid = k;
      A0.ears.forEach((e, i)=> e.userData.pid = 'ear' + i); A0.legs.forEach((L, i)=>{ L.up.userData.pid = 'up' + i; L.low.userData.pid = 'low' + i; });
      A0.g.traverse(o=>{ if(o.isMesh && (o.material.alphaTest > 0)) o.userData.shag = true; }); }
    const g = A0.g.clone(true), P = {}; g.traverse(o=>{ if(o.userData.pid) P[o.userData.pid] = o; });
    const A = {g, o:A0.o, pose:A0.pose, reach:A0.reach, ph:rnd(0, 6), down:0, up:0, ears:[P.ear0, P.ear1], legs:A0.legs.map((L, i)=>({up:P['up' + i], low:P['low' + i], front:L.front, s:L.s})), shags:[]};
    for(const k of PARTS) A[k] = P[k];
    g.traverse(o=>{ if(o.userData.shag) A.shags.push(o); if(o.isMesh) o.castShadow = !o.userData.shag; }); g.visible = true;
    return A;
  }
  return {make, time:t=> T = t};
})();
