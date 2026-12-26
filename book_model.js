// ===== 本の3Dモデル（patch105 が index.html に差し込む）: 革の表紙・背の隆起・紙の小口・金具・留め帯 =====
var _bk = null;
const _BK_LOOK = {book:{leather:'#5a2f17', gold:'#d9b25a', emblem:'thrones'}, bookM:{leather:'#173a55', gold:'#bfd8e0', emblem:'mermaid'}, bookW:{leather:'#2f4222', gold:'#c9b96a', emblem:'mana'}};
function _bkTex(w, h, fn){ const cv = document.createElement('canvas'); cv.width = w; cv.height = h; fn(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; return t; }
function _bkArt(kind){
  _bk || (_bk = {mats:{}});
  if(_bk.mats[kind]) return _bk.mats[kind];
  const L = _BK_LOOK[kind];
  const grain = (c, w, h)=>{ c.fillStyle = L.leather; c.fillRect(0,0,w,h);                                   // 革のしぼ・すれ・しみ
    for(let i=0;i<2600;i++){ c.fillStyle = `rgba(${Math.random()<.5?'0,0,0':'255,230,200'},${rndS(.03,.14)})`; c.beginPath(); c.arc(rndS(0,w), rndS(0,h), rndS(.6,2.2), 0, 6.3); c.fill(); }
    for(let i=0;i<30;i++){ const x = rndS(0,w), y = rndS(0,h), r = rndS(8,40), g = c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0, `rgba(${Math.random()<.5?'0,0,0':'200,170,130'},.16)`); g.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x-r,y-r,r*2,r*2); }
    if(kind === 'bookW') for(let i=0;i<500;i++){ c.fillStyle = `rgba(110,160,60,${rndS(.15,.6)})`; const e = Math.random() < .5; c.beginPath(); c.arc(e ? rndS(0,w*.28) : rndS(0,w), e ? rndS(0,h) : rndS(h*.8,h), rndS(1,4), 0, 6.3); c.fill(); } };
  const cover = _bkTex(256, 340, (c, w, h)=>{ grain(c, w, h);
    c.strokeStyle = L.gold; c.lineWidth = 5; c.strokeRect(20,20,w-40,h-40); c.lineWidth = 2; c.strokeRect(32,32,w-64,h-64);       // 箔押しの枠と紋
    c.lineWidth = 6; c.fillStyle = L.gold; c.translate(w/2, h/2); c.beginPath(); c.arc(0,0,66,0,6.3); c.stroke();
    if(L.emblem === 'thrones'){ for(let k=0;k<3;k++){ const a = -1.571 + k*2.094; c.beginPath(); c.arc(Math.cos(a)*30, Math.sin(a)*30, 22, 0, 6.3); c.stroke(); } }
    else if(L.emblem === 'mermaid'){ c.beginPath(); c.moveTo(-6,-46); c.bezierCurveTo(38,-18,24,18,4,28); c.bezierCurveTo(22,28,34,38,40,52); c.bezierCurveTo(18,44,8,44,0,36); c.bezierCurveTo(-8,44,-20,46,-38,52); c.bezierCurveTo(-30,34,-18,28,-6,28); c.bezierCurveTo(12,8,8,-20,-6,-46); c.fill(); }
    else { c.beginPath(); c.moveTo(-18,-40); c.bezierCurveTo(-2,-8,6,2,6,14); c.arc(-18,14,24,0,3.1416); c.bezierCurveTo(-42,2,-34,-8,-18,-40); c.fill(); c.beginPath(); c.moveTo(24,-30); c.bezierCurveTo(34,-6,50,2,44,26); c.bezierCurveTo(40,42,12,44,10,24); c.bezierCurveTo(12,14,18,18,20,10); c.bezierCurveTo(16,-6,22,-14,24,-30); c.fill(); } });
  const spine = _bkTex(128, 128, grain);
  const paper = _bkTex(128, 64, (c, w, h)=>{ c.fillStyle = kind === 'bookM' ? '#cfc7a8' : '#e4d5ab'; c.fillRect(0,0,w,h);        // 重なった紙の小口
    for(let y=1;y<h;y+=2){ c.fillStyle = `rgba(110,80,40,${rndS(.12,.5)})`; c.fillRect(0, y + rndS(-.5,.5), w, 1); }
    for(let i=0;i<24;i++){ c.fillStyle = `rgba(120,85,40,${rndS(.08,.25)})`; c.beginPath(); c.arc(rndS(0,w), rndS(0,h), rndS(3,12), 0, 6.3); c.fill(); } });
  const P = o=> new THREE.MeshPhongMaterial(o);
  return _bk.mats[kind] = {cover:P({map:cover, bumpMap:cover, bumpScale:.012, shininess:18, specular:0x332a20}), leather:P({map:spine, bumpMap:spine, bumpScale:.012, shininess:18, specular:0x332a20}),
    paper:P({map:paper, shininess:4}), metal:P({color:new THREE.Color(L.gold), shininess:80, specular:0xffffff, emissive:0x1a1408})};
}
// 平らに置いた本（幅 .46 × 奥行き .62 × 厚さ約 .17。表紙が上、背は -x 側）
function buildBook(kind){
  const M = _bkArt(kind), G = _bk.geo || (_bk.geo = {box:new THREE.BoxGeometry(1,1,1), spine:new THREE.CylinderGeometry(1,1,1,16,1,false,Math.PI,Math.PI), band:new THREE.TorusGeometry(1,.14,6,14,Math.PI), stud:new THREE.SphereGeometry(1,10,6,0,6.3,0,1.57)});
  const g = new THREE.Group();
  const put = (geo, mat, x, y, z, sx, sy, sz)=>{ const m = new THREE.Mesh(geo, mat); m.position.set(x,y,z); m.scale.set(sx,sy,sz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  put(G.box, [M.leather, M.leather, M.cover, M.leather, M.leather, M.leather], 0, .075, 0, .46, .028, .62);       // 表表紙
  put(G.box, M.leather, 0, -.075, 0, .46, .028, .62);                                                          // 裏表紙
  put(G.box, M.paper, -.008, 0, 0, .43, .122, .585);                                                           // 紙の束
  put(G.spine, M.leather, -.222, 0, 0, .06, .62, .089).rotation.x = Math.PI/2;                                   // 丸い背
  for(const z of [-.21,-.07,.07,.21]){ const b = put(G.band, M.leather, -.222, 0, z, .062, .09, .07); b.rotation.z = Math.PI/2; }      // 背の綴じ紐の隆起
  for(const x of [-.19,.2]) for(const z of [-.28,.28]) for(const y of [.092,-.092]){ put(G.box, M.metal, x, y - Math.sign(y)*.002, z, .065, .007, .065); put(G.stud, M.metal, x, y, z, .013, y > 0 ? .012 : -.012, .013); }   // 四隅の金具と鋲
  put(G.box, M.leather, .15, .094, 0, .17, .012, .075); put(G.box, M.leather, .238, 0, 0, .014, .19, .075); put(G.box, M.metal, .2, .103, 0, .05, .014, .09);   // 留め帯と留め金
  return g;
}
// バッグに出すアイコン: 3Dモデルをそのまま撮って作る（はじめて使うときに一度だけ）
const _bkIcons = {};
function _bookIcon(kind){
  kind = kind || (inv.book ? 'book' : inv.bookM ? 'bookM' : 'bookW');
  if(_bkIcons[kind]) return _bkIcons[kind];
  const r = new THREE.WebGLRenderer({alpha:true, antialias:true, preserveDrawingBuffer:true}); r.setSize(160, 160);
  const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xfff4e0, 0x554433, .85)); const d = new THREE.DirectionalLight(0xffffff, .8); d.position.set(-1, 2, 1.5); sc.add(d);
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 10); cam.position.set(.55, 1.15, .85); cam.lookAt(0, 0, 0);
  for(const k of Object.keys(_BK_LOOK)){ const b = buildBook(k); b.rotation.y = .12; sc.add(b); r.render(sc, cam); _bkIcons[k] = r.domElement.toDataURL(); sc.remove(b); }
  r.dispose(); r.forceContextLoss();
  return _bkIcons[kind];
}
