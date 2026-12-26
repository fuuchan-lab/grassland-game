// ---------- 食べ物（干し肉・魚肉）----------（patch115 が元の簡単な形と置き換える）
// 干し肉: 薄く裂いた牛肉を干した、縁がぎざぎざでねじれた黒赤色の切れ端。繊維の筋、あめ色の脂、こしょうの粒。
// 魚肉: 皮つきの切り身。背側が厚く腹側が薄い。身には白い「く」の字の筋と血合い、裏と背の縁は銀色の皮。
function _foodCanvas(w, h, draw){ const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), (a, b)=> a + Math.random()*(b - a)); const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; return t; }
const meatTex = _foodCanvas(512, 128, (c, r)=>{
  c.fillStyle = '#4e1d14'; c.fillRect(0,0,512,128);
  for(let i=0;i<60;i++){ c.fillStyle = `rgba(${Math.random() < .55 ? '30,8,4' : '130,44,26'},${r(.2,.45)})`; c.beginPath(); c.ellipse(r(0,512), r(0,128), r(10,50), r(5,18), r(-.15,.15), 0, 6.3); c.fill(); }
  for(let i=0;i<900;i++){ const x = r(-20,512), y = r(0,128), L = r(14,70); c.strokeStyle = Math.random() < .6 ? `rgba(${r(120,180)|0},${r(48,80)|0},${r(30,48)|0},${r(.2,.6)})` : `rgba(20,6,3,${r(.25,.6)})`; c.lineWidth = r(.6,2); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + L*.5, y + r(-4,4), x + L, y + r(-3,3)); c.stroke(); }
  for(let i=0;i<22;i++){ const x = r(0,490), y = r(8,120); c.strokeStyle = `rgba(206,140,82,${r(.35,.7)})`; c.lineWidth = r(1.5,4); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 12, y + r(-7,7), x + 24, y + r(-7,7), x + r(28,60), y + r(-5,5)); c.stroke(); }
  for(let i=0;i<130;i++){ c.fillStyle = Math.random() < .7 ? '#120a06' : 'rgba(226,200,160,.75)'; c.beginPath(); c.arc(r(0,512), r(0,128), r(.7,2.2), 0, 6.3); c.fill(); }
});
const fishTex = _foodCanvas(512, 192, (c, r)=>{                           // 上の面（下の端が背側の皮）
  const g = c.createLinearGradient(0,0,0,192); g.addColorStop(0, '#f6b39a'); g.addColorStop(.45, '#f08a6a'); g.addColorStop(1, '#e4704f'); c.fillStyle = g; c.fillRect(0,0,512,192);
  for(let x=-40;x<540;x+=r(30,38)){                                       // 筋節: 白い「く」の字
    c.strokeStyle = 'rgba(255,238,226,.9)'; c.lineWidth = r(2.6,4.6); c.beginPath(); c.moveTo(x - 6, -4); c.quadraticCurveTo(x + 40, 40, x + 46, 74); c.quadraticCurveTo(x + 30, 96, x - 4, 112); c.quadraticCurveTo(x + 24, 150, x + 34, 196); c.stroke();
    c.strokeStyle = 'rgba(190,70,45,.28)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 4, -4); c.quadraticCurveTo(x + 50, 40, x + 56, 74); c.quadraticCurveTo(x + 40, 96, x + 6, 112); c.quadraticCurveTo(x + 34, 150, x + 44, 196); c.stroke();
  }
  for(let i=0;i<34;i++){ c.fillStyle = `rgba(128,42,34,${r(.25,.5)})`; c.beginPath(); c.ellipse(i*16 + r(-6,6), 114 + r(-4,4), r(9,16), r(3,7), 0, 0, 6.3); c.fill(); }   // 血合い
  for(let i=0;i<700;i++){ c.fillStyle = `rgba(255,${r(170,230)|0},${r(150,210)|0},${r(.06,.25)})`; c.fillRect(r(0,512), r(0,192), r(1,5), r(1,3)); }
  const s = c.createLinearGradient(0,168,0,192); s.addColorStop(0, 'rgba(225,230,232,0)'); s.addColorStop(.3, '#d9dee0'); s.addColorStop(1, '#5d6a72'); c.fillStyle = s; c.fillRect(0,168,512,24);
});
const fishSkinTex = _foodCanvas(512, 192, (c, r)=>{                       // 皮: 銀色で、背側は青黒い
  const g = c.createLinearGradient(0,0,0,192); g.addColorStop(0, '#e9e6dc'); g.addColorStop(.55, '#aeb8bd'); g.addColorStop(1, '#3f4f58'); c.fillStyle = g; c.fillRect(0,0,512,192);
  c.lineWidth = 1.2; for(let y=0;y<200;y+=9) for(let x=(y/9 % 2)*6;x<520;x+=12){ c.strokeStyle = 'rgba(40,50,58,.4)'; c.beginPath(); c.arc(x, y, 7, -1.2, 1.2); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x - 2, y, 7, -.9, .9); c.stroke(); }
  for(let i=0;i<120;i++){ c.fillStyle = `rgba(30,36,42,${r(.2,.55)})`; c.beginPath(); c.arc(r(0,512), r(110,192), r(1,3.4), 0, 6.3); c.fill(); }
});
const meatMat = new THREE.MeshPhongMaterial({map:meatTex, bumpMap:meatTex, bumpScale:.006, color:0xc4aaa2, shininess:24, specular:0x34201a, emissive:0x120503, side:THREE.DoubleSide});
const fishMat = new THREE.MeshPhongMaterial({color:0xffc4b4, map:fishTex, bumpMap:fishTex, bumpScale:.003, shininess:70, specular:0x4a3030, emissive:0x240a04, side:THREE.DoubleSide});
const fishSkinMat = new THREE.MeshPhongMaterial({map:fishSkinTex, shininess:120, specular:0xaaaaaa, emissive:0x2c3438, side:THREE.DoubleSide});
function _foodSlab(nu, nv, top, bot){                                      // 上の面・下の面・まわりの壁（u: 長さ方向、v: -1〜1 の幅方向）
  const make = (rows, cols, fn)=>{
    const pos = [], uv = [], idx = [];
    for(let i=0;i<=rows;i++) for(let j=0;j<=cols;j++){ const q = fn(i/rows, j/cols); pos.push(q.p[0], q.p[1], q.p[2]); uv.push(q.u, q.v); }
    for(let i=0;i<rows;i++) for(let j=0;j<cols;j++){ const a = i*(cols + 1) + j, b = a + cols + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const face = f => make(nu, nv, (a, b)=> ({p:f(a, b*2 - 1), u:a, v:1 - b}));
  const wall = (n, at)=> make(n, 1, (a, b)=>{ const [u, v] = at(a); return {p:b < .5 ? bot(u, v) : top(u, v), u:a, v:b}; });
  return {top:face(top), bot:face(bot), back:wall(nu, a=> [a, 1]), belly:wall(nu, a=> [a, -1]), head:wall(nv, a=> [0, a*2 - 1]), tail:wall(nv, a=> [1, a*2 - 1])};
}
let _meatGeo = null, _fishGeo = null;
function _meatStrip(L, W, seed){                                           // 干し肉の一切れ
  const n = (a, b)=> Math.sin(a*12.9 + b*7.7 + seed)*.5 + Math.sin(a*27.1 - b*3.3 + seed*2.3)*.3 + Math.sin(a*61 + seed*5)*.2;
  const P = (u, v, side)=>{
    const end = Math.min(1, Math.min(u, 1 - u)*9 + .45), w = W*end*(1 + .28*n(u*.9, v > 0 ? 1.7 : 4.1)*Math.abs(v));
    const x = (u - .5)*L + .012*Math.sin(v*5 + seed)*(Math.abs(u - .5) > .42 ? 1 : .15), z = v*w + .018*Math.sin(u*5.5 + seed);
    const wr = .0045*Math.sin(v*9 + 3*n(u, .3)) + .003*n(u*3, v*2), th = .011*(1 - Math.pow(Math.abs(v), 4)*.75)*(1 + .35*n(u*2, v));
    const tw = (u - .5)*1.1 + .25*Math.sin(u*7 + seed), y = wr + side*th + .012*Math.sin(u*8 + seed*1.7) + v*w*Math.sin(tw)*.55;
    return [x, y, z];
  };
  return _foodSlab(36, 10, (u, v)=> P(u, v, 1), (u, v)=> P(u, v, -1));
}
function buildMeat(){                                                      // 干し肉: ねじれた薄い切れ端を2枚重ねたもの
  if(!_meatGeo) _meatGeo = [_meatStrip(.38, .055, 1.3), _meatStrip(.31, .042, 4.6)];
  const g = new THREE.Group();
  _meatGeo.forEach((S, i)=>{ const s = new THREE.Group(); for(const k in S) s.add(new THREE.Mesh(S[k], meatMat)); if(i){ s.position.set(.015, .032, .018); s.rotation.set(.12, .5, .05); } g.add(s); });
  const wrap = new THREE.Group(); wrap.add(g); wrap.userData.food = 'meat'; return wrap;
}
function buildFish(){                                                      // 魚肉: 皮つきの切り身
  if(!_fishGeo){
    const half = u => .098*(1 - .68*Math.pow(u, 1.6))*Math.min(1, .55 + u*5)*Math.min(1, .3 + (1 - u)*7);
    const xz = (u, v)=> [(u - .5)*.4 + .022*(1 - v*v)*(u < .08 ? -1 : 0) + .012*v*(u - .5), (v*half(u)) + .016*Math.sin(u*3.1)];
    const top = (u, v)=>{ const [x, z] = xz(u, v), back = (v + 1)/2, th = .014 + .05*Math.pow(back, .8)*(1 - .55*u); return [x, th*Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), 6)), .5) + .006 + .0016*Math.sin(u*68 + Math.abs(v - .2)*9), z]; };
    const bot = (u, v)=>{ const [x, z] = xz(u, v); return [x, -.008*(1 - v*v), z]; };
    _fishGeo = _foodSlab(34, 14, top, bot);
  }
  const g = new THREE.Group(); for(const k in _fishGeo) g.add(new THREE.Mesh(_fishGeo[k], k === 'bot' || k === 'back' ? fishSkinMat : fishMat));
  const wrap = new THREE.Group(); wrap.add(g); wrap.userData.food = 'fish'; return wrap;
}
