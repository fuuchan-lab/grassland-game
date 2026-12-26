// ===== 海の生き物: ウミガメ・アジ・タイ・ヒラメ・サバ（patch10 が index.html に差し込む）=====
// デザインは図鑑・水産資料を参考にした:
//  ウミガメ(アオウミガメ): 丸みのある赤茶〜オリーブ色の甲羅、鳥の翼のような大きな前ヒレ、腹は淡い黄色
//  アジ: 背が青緑・腹が銀白、体側に黄みがかった側線（ゼイゴ）、尾は深い二股
//  タイ: 淡い桃〜赤の体に瑠璃色の小さな斑点、背びれが長い、尾びれの後ろの縁が黒い
//  ヒラメ: 平たい体で、両目が体の左側（上面）に寄る。大きな口、褐色にまだらの斑点
//  サバ: 細長い紡錘形、背が青緑で黒い波状の縞、腹は銀白、背びれが2つに分かれ小さな離れびれが並ぶ
const seaMobs = [];
const SEA_SCORE = {turtle:30, aji:8, tai:12, hirame:12, saba:8};
const SEA_NAME = {turtle:'ウミガメ', aji:'アジ', tai:'タイ', hirame:'ヒラメ', saba:'サバ'};
const _mix = (a, b, t)=> [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t];
const _sst = (a, b, x)=>{ const t = Math.min(1, Math.max(0, (x-a)/(b-a))); return t*t*(3-2*t); };
const _hs = (a, b)=>{ const s = Math.sin(a*127.1 + b*311.7)*43758.5453; return s - Math.floor(s); };
const seaBodyMat = new THREE.MeshPhongMaterial({vertexColors:true, shininess:70, specular:0x8a9aa8, side:THREE.DoubleSide});
const seaFinMat = new THREE.MeshPhongMaterial({vertexColors:true, transparent:true, opacity:.88, shininess:20, side:THREE.DoubleSide, depthWrite:false});
const seaEyeMat = new THREE.MeshPhongMaterial({color:0x060606, shininess:120, specular:0xffffff}), seaEyeRing = new THREE.MeshPhongMaterial({color:0xe9e4c8, shininess:30});
// 断面を並べて作る魚の胴（secs: [z, 背側の高さ, 腹側の高さ, 半幅]。尾 → 鼻先の順）。UV は u=体の前後, v=胴まわり
function seaLoft(secs, segs, zT, L){
  const pos = [], uv = [], idx = [], n = secs.length;
  for(let i=0;i<n;i++){ const [z, tp, bt, hw] = secs[i];
    for(let j=0;j<=segs;j++){ const a = j/segs*Math.PI*2, s = Math.sin(a), c = Math.cos(a); pos.push(hw*c, (s >= 0 ? tp : bt)*s, z); uv.push((z - zT)/L, j/segs); } }
  for(let i=0;i<n-1;i++) for(let j=0;j<segs;j++){ const a = i*(segs+1) + j, b = a + segs + 1; idx.push(a, b, a+1, a+1, b, b+1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// 魚の泳ぎ: 頭はほぼ動かず、尾に向かって振れ幅が大きくなる進行波（S字）で胴・ひれ全体をくねらせる
// 体のうねり。e = 振幅の包絡線 [定数, s, s²]（s: 鼻0→尾1）、k = 波の数。uBend は旋回・急発進で体をC字に曲げる量、uRip はひれのはためき
const SEA_GAIT = {
  aji:{e:[.2,-.825,1.625], k:6.6, amp:[.045,.05], burst:[1.2,2.6], coast:[.25,.6]},        // アジ型: 体の前半はほぼ動かさず、後ろ1/3と尾を強く振る（頭はわずかに反対へ振れる）
  saba:{e:[.2,-.825,1.625], k:6.6, amp:[.04,.055], burst:[1.8,3.5], coast:[.15,.4]},       // サバはほぼ泳ぎ続ける
  tai:{e:[.1,.15,.75], k:6.0, amp:[.045,.045], burst:[.5,1.1], coast:[.7,1.8]},            // タイ: ひとかき、すーっと滑る
  hirame:{e:[.15,.45,.4], k:7.5, amp:[.035,.04], burst:[.6,1.3], coast:[.8,1.8]},          // ヒラメ: 体を上下に波打たせ、まわりのひれもはためかせる
};
function seaWaveMat(base, flat, L, gait){
  const m = base.clone(), u = m.userData, e = gait ? gait.e : [.05,0,.95];
  u.uPh = {value:0}; u.uAmp = {value:.1}; u.uL = {value:L}; u.uE = {value:new THREE.Vector3(e[0], e[1], e[2])}; u.uK = {value:gait ? gait.k : 5.4}; u.uBend = {value:0}; u.uRip = {value:0}; u.uFl = {value:0};
  m.onBeforeCompile = sh=>{ for(const k of ['uPh','uAmp','uL','uE','uK','uBend','uRip','uFl']) sh.uniforms[k] = u[k];
    sh.vertexShader = 'uniform float uPh, uAmp, uL, uK, uBend, uRip, uFl; uniform vec3 uE;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      'vec3 transformed = vec3(position); float _s = clamp((uL*.5 - position.z)/uL, 0., 1.); float _e = uE.x + uE.y*_s + uE.z*_s*_s; transformed.' + (flat ? 'y' : 'x') + ' += sin(_s*uK - uPh)*_e*uAmp*uL; transformed.x += uBend*_s*_s*uL; transformed.y += sin(_s*22. - uFl)*uRip*abs(position.x);'); };
  m.customProgramCacheKey = ()=> 'seawave2' + (flat ? 'y' : 'x');
  return m;
}
// 体の輪郭: [t(尾0→鼻1), 背の高さ, 腹の高さ, 半幅]（体長Lに対する割合）
const SEA_BODY = {
  aji:    [[0,.016,.016,.008],[.08,.022,.022,.012],[.16,.036,.035,.02],[.26,.062,.056,.038],[.38,.095,.084,.056],[.5,.116,.1,.066],[.62,.118,.102,.068],[.72,.108,.095,.064],[.82,.088,.078,.054],[.9,.062,.055,.038],[.96,.033,.033,.022],[1,.006,.008,.005]],
  tai:    [[0,.03,.028,.012],[.08,.045,.042,.018],[.16,.075,.072,.03],[.26,.135,.12,.052],[.38,.19,.165,.07],[.5,.222,.185,.078],[.62,.232,.188,.08],[.72,.225,.18,.079],[.8,.205,.155,.074],[.87,.172,.118,.064],[.93,.122,.08,.048],[.97,.062,.048,.03],[1,.012,.016,.01]],
  saba:   [[0,.014,.014,.007],[.08,.018,.018,.01],[.16,.028,.028,.017],[.26,.05,.045,.033],[.38,.075,.07,.05],[.5,.09,.085,.06],[.6,.093,.088,.063],[.7,.088,.083,.06],[.8,.073,.068,.05],[.9,.048,.046,.034],[.96,.025,.025,.019],[1,.003,.006,.004]],
  hirame: [[0,.006,.006,.03],[.08,.014,.012,.075],[.2,.024,.02,.16],[.35,.034,.028,.25],[.5,.04,.032,.29],[.65,.042,.032,.29],[.78,.04,.03,.26],[.88,.034,.028,.2],[.95,.024,.022,.12],[1,.008,.008,.03]]
};
const _lerpSec = (arr, t)=>{ for(let i=0;i<arr.length-1;i++) if(t <= arr[i+1][0]){ const u = (t-arr[i][0])/(arr[i+1][0]-arr[i][0]); return [1,2,3].map(k=> arr[i][k] + (arr[i+1][k]-arr[i][k])*u); } return arr[arr.length-1].slice(1); };
const _dk = (k, f)=> [k[0]*f, k[1]*f, k[2]*f];
const _vn = (x, y)=>{ const ix = Math.floor(x), iy = Math.floor(y), u = x-ix, v = y-iy, su = u*u*(3-2*u), sv = v*v*(3-2*v); return (_hs(ix,iy)*(1-su) + _hs(ix+1,iy)*su)*(1-sv) + (_hs(ix,iy+1)*(1-su) + _hs(ix+1,iy+1)*su)*sv; };
// うろこ: 後ろ側のふちが影になる重なり。 n=体長方向の列数, m=胴まわりの数。戻り値 0..1
const _scl = (t, v, n, m)=>{ const r = Math.floor(t*n), q = v*m + (r & 1)*.5, fx = t*n - r, fy = q - Math.floor(q) - .5; return _sst(.62, 1.05, Math.hypot(1 - fx, fy*1.7)); };
// ---- 体の模様（テクスチャ）: u=体の前後(尾0→鼻1), v=胴まわり(.25が背, .75が腹) ----
const SEA_SPEC = {
  // マアジ: 背は暗い青緑、腹は銀白。えらぶたの上端に黒い斑。前で背側へ弓なりになる側線と、後半の硬いうろこ(ゼイゴ)
  aji: {L:.36, col:(s,c,t,v)=>{
    let k = _mix([.93,.95,.96], [.62,.72,.66], _sst(-.3,.15,s)); k = _mix(k, [.3,.47,.36], _sst(.12,.42,s)); k = _mix(k, [.09,.22,.22], _sst(.48,.85,s));
    k = _mix(k, [.82,.76,.45], .28*Math.exp(-Math.pow((s-.12)/.16,2)));                                                     // 体側の黄みの光沢
    const ll = .02 + .36*_sst(.46,.74,t); if(t < .76 && Math.abs(c) > .5){ const d = Math.abs(s-ll);
      if(t < .5 && d < .11){ const p = (t*46) % 1; k = _mix(k, [.78,.68,.34], .85); if(p < .2 || d > .085) k = _dk(k, .55); else if(p > .7) k = _mix(k, [1,.95,.7], .5); } else if(d < .025) k = _mix(k, [.5,.42,.2], .8); }
    k = _dk(k, 1 - .1*_scl(t, v, 90, 80)*(t < .76 ? 1 : 0));
    const gx = .765 + .035*s*s; if(Math.abs(t-gx) < .006 && s < .6) k = _dk(k, .62);                                         // えらぶたのふち
    if(t > .765) k = _mix(k, [.88,.9,.88], .25*(1 - _sst(0,.45,s)));
    if(Math.hypot((t-.772)/.022, (s-.45)/.14) < 1 && Math.abs(c) > .5) k = [.04,.05,.07];                                    // えら蓋の黒斑
    if(t > .9 && Math.abs(s + .12 - (t-.9)*2) < .03) k = _dk(k,.4);                                                          // 口の切れ目
    return k; }},
  // マサバ: 背は青緑に黒い虫食い状の波模様。腹には模様がなく銀白
  saba: {L:.42, col:(s,c,t,v)=>{
    let k = _mix([.95,.95,.93], [.75,.8,.78], _sst(-.35,.05,s)); k = _mix(k, [.13,.45,.47], _sst(.04,.3,s)); k = _mix(k, [.05,.2,.33], _sst(.55,.95,s));
    k = _mix(k, [.66,.58,.72], .22*Math.exp(-Math.pow((s+.02)/.14,2)));
    if(s > .08){ const w = Math.sin(t*92 + 2.4*Math.sin(s*9 + t*14) + 2*_vn(t*22, v*30)); if(w > .25) k = _mix(k, [.02,.06,.09], _sst(.25,.6,w)*_sst(.08,.22,s)*(t > .86 ? .35 : .92)); }
    k = _dk(k, 1 - .05*_scl(t, v, 130, 110));
    const gx = .755 + .04*s*s; if(Math.abs(t-gx) < .005) k = _dk(k, .6);
    if(t > .76 && s < .25) k = _mix(k, [.9,.9,.86], .4);
    if(t > .9 && Math.abs(s + .1 - (t-.9)*1.8) < .03) k = _dk(k,.45);
    return k; }},
  // マダイ: 紫褐色を帯びた淡いピンク。体の上側に瑠璃色の小さな点。目の上は青紫
  tai: {L:.5, col:(s,c,t,v)=>{
    let k = _mix([.98,.88,.86], [.93,.6,.58], _sst(-.55,0,s)); k = _mix(k, [.85,.37,.37], _sst(0,.45,s)); k = _mix(k, [.55,.22,.28], _sst(.6,1,s));
    k = _mix(k, [.97,.78,.6], .25*Math.exp(-Math.pow((s+.05)/.25,2)));
    if(t < .8){ const e = _scl(t, v, 46, 46); k = _dk(k, 1 - .2*e); if(e < .05) k = _mix(k, [1,.86,.84], .12); }
    if(s > -.05 && t > .14 && t < .8){ const cx = t*30, cy = v*56, ix = Math.floor(cx), iy = Math.floor(cy); if(_hs(ix*1.7, iy*3.1) > .76){ const d = Math.hypot(cx-ix-.3-.4*_hs(ix,iy), cy-iy-.3-.4*_hs(iy,ix)); if(d < .3) k = _mix(k, [.2,.55,1], 1 - _sst(.2,.3,d)); } }
    const gx = .735 + .05*s*s; if(Math.abs(t-gx) < .006) k = _dk(k, .68);
    if(t > .76) k = _mix(k, [.92,.55,.52], .3*(1 - _sst(.4,.8,s)));
    if(Math.abs(c) > .25 && Math.hypot((t-.855)/.045, (s-.62)/.16) < 1) k = _mix(k, [.3,.32,.85], .7);                        // 目の上の青紫
    if(t > .91 && Math.abs(s + .2 - (t-.91)*1.6) < .035) k = _dk(k,.5);
    return k; }},
  // ヒラメ: 目のある左側は暗褐色で、黒い丸い斑と白い点が散る。裏は白。側線は胸びれの上で半円を描く
  hirame: {L:.6, col:(s,c,t,v)=>{
    if(s < -.02){ const n = _vn(t*30, v*60); return _dk([.96,.95,.91], .95 + .05*n); }
    let k = _mix([.27,.19,.11], [.5,.38,.23], _vn(t*13, v*30)*.7 + _vn(t*47, v*95)*.3);
    const spot = (nx, ny, seed, prob, r)=>{ const cx = t*nx, cy = v*ny, ix = Math.floor(cx), iy = Math.floor(cy); if(_hs(ix+seed, iy*1.3) < 1-prob) return 9; return Math.hypot(cx-ix-.35-.3*_hs(ix,iy+seed), cy-iy-.35-.3*_hs(iy,ix+seed))/r; };
    const d1 = spot(11, 26, 3, .45, .34); if(d1 < 1) k = _mix(k, [.09,.06,.04], .85*(1 - _sst(.55,1,d1))); else if(d1 < 1.3) k = _mix(k, [.62,.5,.32], .5);
    if(spot(27, 66, 11, .3, .22) < 1) k = [.88,.85,.72];
    k = _dk(k, 1 - .08*_scl(t, v, 100, 130));
    const bump = t > .56 && t < .76 ? .42*Math.sqrt(Math.max(0, 1 - Math.pow((t-.66)/.1, 2))) : 0; if(t < .76 && Math.abs(c - bump) < .014) k = _mix(k, [.8,.7,.5], .7);
    if(Math.abs(t - (.76 - .05*c*c)) < .006) k = _dk(k, .6);
    return k; }}
};
// ---- ひれの膜と条（すじ）----
function seaFinTex(o){
  const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d'), im = x.createImageData(N, N), D = im.data;
  for(let py=0;py<N;py++) for(let px=0;px<N;px++){
    const u = (px+.5)/N, v = 1 - (py+.5)/N, ray = Math.abs(((u*o.rays) % 1) - .5)*2;                                          // ray=1 が条の中心
    let k = o.base, a = o.alpha || .62; const line = _sst(.66, .96, ray); k = _mix(k, o.ray, line); a = a + (.98-a)*line;
    if(o.edge && v > 1 - o.edgeW){ const e = _sst(1 - o.edgeW, 1 - o.edgeW*.4, v); k = _mix(k, o.edge, e); a = Math.max(a, .95*e); }
    if(o.spot && _hs(Math.floor(u*24), Math.floor(v*14)) > .8 && _vn(u*40, v*40) > .5) k = _dk(k, .45);
    if(o.notch && v > 1 - o.notch*(1 - line)*Math.min(1, (1-ray)*1.6)) a = 0;                                                 // とげの間の膜は切れ込む
    const i = (py*N+px)*4; D[i] = k[0]*255; D[i+1] = k[1]*255; D[i+2] = k[2]*255; D[i+3] = a*255;
  }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; return t;
}
const SEA_FINS = {
  aji:    {soft:{base:[.72,.74,.56], ray:[.42,.46,.32], rays:14}, spiny:{base:[.5,.58,.48], ray:[.16,.22,.18], rays:7, notch:.3}, tail:{base:[.9,.77,.24], ray:[.6,.48,.12], rays:18, alpha:.82, edge:[.35,.33,.18], edgeW:.12}},
  saba:   {soft:{base:[.55,.62,.58], ray:[.24,.3,.3], rays:12}, spiny:{base:[.34,.44,.46], ray:[.07,.11,.14], rays:8, notch:.28}, tail:{base:[.36,.44,.42], ray:[.1,.15,.17], rays:20, alpha:.82, edge:[.08,.1,.12], edgeW:.14}},
  tai:    {soft:{base:[.95,.52,.48], ray:[.72,.2,.22], rays:14}, spiny:{base:[.93,.5,.48], ray:[.62,.14,.18], rays:11, notch:.34}, tail:{base:[.94,.42,.38], ray:[.66,.16,.18], rays:20, alpha:.85, edge:[.05,.03,.05], edgeW:.17}},
  hirame: {soft:{base:[.5,.38,.23], ray:[.27,.19,.11], rays:64, alpha:.85, spot:true}, spiny:{base:[.5,.38,.23], ray:[.27,.19,.11], rays:8}, tail:{base:[.46,.34,.2], ray:[.22,.15,.08], rays:17, alpha:.9, spot:true}}
};
const _seaMats = {};
function seaMatsFor(sp){
  if(_seaMats[sp]) return _seaMats[sp];
  const S = SEA_SPEC[sp], W = 512, H = 512, cv = document.createElement('canvas'), bv = document.createElement('canvas'); cv.width = bv.width = W; cv.height = bv.height = H;
  const x = cv.getContext('2d'), y = bv.getContext('2d'), im = x.createImageData(W, H), bm = y.createImageData(W, H);
  for(let py=0;py<H;py++){ const v = 1 - (py+.5)/H, a = v*Math.PI*2, s = Math.sin(a), c = Math.cos(a);
    for(let px=0;px<W;px++){ const t = (px+.5)/W, k = S.col(s, c, t, v), i = (py*W+px)*4;
      im.data[i] = k[0]*255; im.data[i+1] = k[1]*255; im.data[i+2] = k[2]*255; im.data[i+3] = 255;
      const bb = 160 - 90*(t < .76 ? _scl(t, v, sp === 'tai' ? 46 : 100, sp === 'tai' ? 46 : 100) : 0); bm.data[i] = bm.data[i+1] = bm.data[i+2] = bb; bm.data[i+3] = 255; } }
  x.putImageData(im, 0, 0); y.putImageData(bm, 0, 0);
  const tex = new THREE.CanvasTexture(cv), btex = new THREE.CanvasTexture(bv); tex.anisotropy = btex.anisotropy = 4; tex.wrapT = btex.wrapT = THREE.RepeatWrapping;
  const body = new THREE.MeshPhongMaterial({map:tex, bumpMap:btex, bumpScale:sp === 'tai' ? .004 : .0016, shininess:sp === 'hirame' ? 24 : 85, specular:sp === 'hirame' ? 0x333322 : sp === 'tai' ? 0x886666 : 0x8fa4b4, side:THREE.DoubleSide});
  const fin = o=> new THREE.MeshPhongMaterial({map:seaFinTex(o), transparent:true, alphaTest:.05, shininess:30, side:THREE.DoubleSide, depthWrite:false});
  return _seaMats[sp] = {body, soft:fin(SEA_FINS[sp].soft), spiny:fin(SEA_FINS[sp].spiny), tail:fin(SEA_FINS[sp].tail)};
}
// 付け根の点列と先端の点列を結ぶひれ（条は付け根から先端へ走る）
function seaFin(base, tip, mat){
  const pos = [], uv = [], idx = [], n = base.length;
  for(let i=0;i<n;i++){ pos.push(...base[i], ...tip[i]); uv.push(i/(n-1), 0, i/(n-1), 1); }
  for(let i=0;i<n-1;i++){ const o = i*2; idx.push(o, o+1, o+2, o+2, o+1, o+3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.renderOrder = 1; return m;
}
const _eyeMats = {};
const _eyeMat = (hex, sh)=> _eyeMats[hex] || (_eyeMats[hex] = new THREE.MeshPhongMaterial({color:hex, shininess:sh || 90, specular:0xffffff}));
function buildSeaFish(sp){
  const S = SEA_SPEC[sp], L = S.L, g = new THREE.Group(), flat = sp === 'hirame', rear = new THREE.Group(), B = SEA_BODY[sp], M = seaMatsFor(sp);
  const zT = -L/2, ZZ = t=> zT + L*t;
  const G = SEA_GAIT[sp], BM = seaWaveMat(M.body, flat, L, G), SF = seaWaveMat(M.soft, flat, L, G), SP = seaWaveMat(M.spiny, flat, L, G), TF = seaWaveMat(M.tail, flat, L, G), extra = [];
  const mk = ts => ts.map(t=>{ const q = _lerpSec(B, t); return [ZZ(t), q[0]*L, q[1]*L, q[2]*L]; });
  const fT = [.45,.5,.55,.6,.66,.72,.76,.8,.84,.88,.91,.94,.97,.99,1], bT = [0,.04,.08,.12,.16,.22,.28,.34,.4,.45];
  g.add(new THREE.Mesh(seaLoft(mk(fT), 32, zT, L), BM)); rear.add(new THREE.Mesh(seaLoft(mk(bT), 32, zT, L), BM)); g.add(rear);
  const top = t=> _lerpSec(B, t)[0]*L, bot = t=> -_lerpSec(B, t)[1]*L, hw = t=> _lerpSec(B, t)[2]*L;
  const seq = (n, fn)=>{ const a = []; for(let i=0;i<=n;i++) a.push(fn(i/n)); return a; };
  const dorsal = (t0, t1, h, lean, mat, n, par)=> (par || g).add(seaFin(seq(n, u=> [0, top(t0+(t1-t0)*u)*.93, ZZ(t0+(t1-t0)*u)]), seq(n, u=>{ const t = t0+(t1-t0)*u, q = h(u)*L; return [0, top(t)*.93 + q, ZZ(t) - q*lean]; }), mat));
  const anal = (t0, t1, h, lean, mat, n)=> g.add(seaFin(seq(n, u=> [0, bot(t0+(t1-t0)*u)*.93, ZZ(t0+(t1-t0)*u)]), seq(n, u=>{ const t = t0+(t1-t0)*u, q = h(u)*L; return [0, bot(t)*.93 - q, ZZ(t) - q*lean]; }), mat));
  // 胸びれ: 付け根は短く、後ろ下へのびる
  const pect = (t, sg, len, drop, wid, ys)=>{ const x0 = sg*hw(t)*.96, y0 = bot(t)*ys, z0 = ZZ(t);
    g.add(seaFin(seq(5, u=> [x0, y0 + L*wid*(.5-u), z0 - L*.012*u]), seq(5, u=>{ const l = len*L*(1 - .55*u*u); return [x0 + sg*l*.22, y0 + L*wid*(.5-u) - l*drop*(.4 + u), z0 - l*.95]; }), SF)); };
  if(!flat){
    const T = {aji:{h:.2, l:.25, f:.3}, saba:{h:.19, l:.24, f:.22}, tai:{h:.2, l:.23, f:.52}}[sp];          // 尾びれ: 二股
    rear.add(seaFin(seq(12, u=> [0, top(.03)*.9*(2*u-1), ZZ(.035)]), seq(12, u=>{ const a = 2*u-1; return [0, T.h*L*a*(.85 + .15*Math.abs(a)), zT - T.l*L*(T.f + (1-T.f)*Math.pow(Math.abs(a), 1.25))]; }), TF));
    if(sp === 'aji'){
      dorsal(.68, .53, u=> .095*(u < .15 ? .4 + u*4 : 1.1 - u*.85), .55, SP, 8);
      dorsal(.51, .1, u=> .02 + .05*Math.pow(1-u, 3), .8, SF, 14); anal(.42, .1, u=> .018 + .045*Math.pow(1-u, 3), .8, SF, 12);
      for(const sg of [-1,1]){ pect(.745, sg, .27, .28, .05, .12); pect(.7, sg, .1, .7, .025, .8); }
      const sc = new THREE.ConeGeometry(.006, .022, 4).rotateX(-Math.PI/2), scm = new THREE.MeshPhongMaterial({color:0xb59c4a, shininess:80, specular:0xfff0b0});
      const scw = seaWaveMat(scm, false, L, G); extra.push(scw);                                        // とげも体と一緒にうねる
      for(const sg of [-1,1]) for(let i=0;i<12;i++){ const t = .08 + i*.035, k = .6 + .4*Math.sin(i/11*3.1); rear.add(new THREE.Mesh(sc.clone().scale(k, k, k).translate(sg*(hw(t) + .001), top(t)*.02, ZZ(t)), scw)); }   // ゼイゴのとげ
    } else if(sp === 'saba'){
      dorsal(.68, .52, u=> .105*(u < .12 ? .5 + u*4 : 1.1 - u*.95), .45, SP, 8);
      dorsal(.36, .27, u=> .045*(1 - .65*u), .9, SF, 6); anal(.31, .23, u=> .042*(1 - .65*u), .9, SF, 6);
      for(let i=0;i<5;i++){ const t = .225 - i*.036; dorsal(t, t - .02, u=> .026*(1-u), 1.3, SP, 2, rear); if(i < 5) rear.add(seaFin(seq(2, u=> [0, bot(t-.02*u)*.93, ZZ(t-.02*u)]), seq(2, u=> [0, bot(t-.02*u)*.93 - .026*L*(1-u), ZZ(t-.02*u) - .03*L*(1-u)]), SP)); }   // 小離鰭
      for(const sg of [-1,1]){ pect(.73, sg, .13, .25, .04, .05); pect(.68, sg, .085, .7, .022, .8); }
    } else {
      dorsal(.74, .42, u=> (.075 + .022*Math.sin(u*2.6))*(u < .1 ? .5 + u*5 : 1), .6, SP, 12);                                // 背びれ: とげの部分
      dorsal(.42, .17, u=> .078*(1 - .6*u*u), .9, SF, 8);
      anal(.36, .28, u=> .075 - .01*u, .7, SP, 4); anal(.28, .16, u=> .07*(1 - .55*u), 1, SF, 6);
      for(const sg of [-1,1]){ pect(.72, sg, .3, .36, .07, .12); pect(.66, sg, .17, .65, .04, .78); }
    }
  } else {
    for(const sg of [-1,1]) g.add(seaFin(seq(36, u=> [sg*hw(.04 + .9*u)*.95, 0, ZZ(.04 + .9*u)]), seq(36, u=>{ const t = .04 + .9*u, w = .085*L*Math.pow(Math.sin(Math.PI*(.06 + .88*u)), .55); return [sg*(hw(t) + w), 0, ZZ(t) - w*.45]; }), SF));      // 縁側を囲む背びれ・しりびれ
    rear.add(seaFin(seq(10, u=> [hw(.02)*(2*u-1)*.9, 0, ZZ(.02)]), seq(10, u=>{ const a = 2*u-1; return [a*L*.1, 0, zT - L*.15*(1 - .4*Math.pow(Math.abs(a), 1.3))]; }), TF));     // 尾びれ: 丸く中央がやや尖る
    const py = top(.7) + .002; g.add(seaFin(seq(4, u=> [hw(.7)*.45 - L*.01*u, py, ZZ(.73 - .05*u)]), seq(4, u=> [hw(.7)*.62 + L*.03*(.5-u), py + L*.012, ZZ(.6 - .02*u)]), SF));       // 胸びれ
  }
  // 目と口
  const ball = (par, mat, r, x, y, z, sx, sy, sz)=>{ const m = new THREE.Mesh(SKSPH, mat); m.scale.set(r*(sx||1), r*(sy||1), r*(sz||1)); m.position.set(x, y, z); par.add(m); return m; };
  if(flat){
    for(const [x, t] of [[.035, .9], [.075, .8]]){ const y = top(t)*.86;
      ball(g, _eyeMat(0x6a5030, 30), .024, x, y, ZZ(t), 1, .6, 1); ball(g, _eyeMat(0xd8c27a), .016, x, y + .009, ZZ(t), 1, .8, 1); ball(g, seaEyeMat, .01, x, y + .018, ZZ(t), 1.2, .6, .9); ball(g, _eyeMat(0xffffff), .0028, x - .004, y + .024, ZZ(t) + .004); }
    const mouth = _eyeMat(0x2a140e, 20), tooth = _eyeMat(0xf4efe0);
    const path = seq(8, u=> [hw(.99 - .17*u)*(.55 + .42*u), .002, ZZ(.995 - .17*u)]);                                          // 大きな口: 目より後ろまで裂ける
    for(let i=0;i<path.length-1;i++){ const a = new THREE.Vector3(...path[i]), b = new THREE.Vector3(...path[i+1]), m = ball(g, mouth, 1, 0, 0, 0); m.position.copy(a).add(b).multiplyScalar(.5); m.scale.set(.006, .005, a.distanceTo(b)*.62); m.lookAt(b);
      const f = new THREE.Mesh(new THREE.ConeGeometry(.0035, .016, 4), tooth); f.position.copy(a); f.position.y -= .006; f.rotation.x = Math.PI; g.add(f); }
  } else {
    const et = sp === 'tai' ? .855 : sp === 'saba' ? .885 : .89, er = L*(sp === 'tai' ? .036 : sp === 'saba' ? .038 : .046), ey = top(et)*(sp === 'tai' ? .2 : .14);
    for(const sg of [-1,1]){ const x = sg*hw(et)*.9;
      ball(g, _eyeMat(sp === 'saba' ? 0xdfe0b4 : sp === 'tai' ? 0xd8b060 : 0xdde4e6), er, x, ey, ZZ(et), .46, 1, 1);
      ball(g, seaEyeMat, er*.6, x + sg*er*.3, ey, ZZ(et) + er*.08, .42, 1, 1);
      ball(g, _eyeMat(0xffffff), er*.17, x + sg*er*.58, ey + er*.3, ZZ(et) + er*.3); }
    ball(g, _eyeMat(sp === 'tai' ? 0xd06a66 : 0x5a6a68, 40), 1, 0, -top(.99)*.1, ZZ(.985), hw(.975)*.75, L*.008, L*.022);      // くちびる
    ball(g, _eyeMat(0x2a1612, 10), 1, 0, -top(.99)*.28, ZZ(.984), hw(.975)*.6, L*.004, L*.019);
  }
  g.traverse(o=>{ if(o.isMesh){ o.castShadow = false; o.frustumCulled = false; } });
  return {g, rear, L, mats:[BM, SF, SP, TF].concat(extra), fin:SF};
}

// ---- ウミガメ（参考: アオウミガメ・タイマイのイラスト。茶色い大きな甲板に黒い放射状の筋、クリーム色の縁取り、頭とヒレは黒褐色にクリーム色のモザイク）----
function voroCanvas(W, H, seeds, ax, ay, wrap, shade){
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), im = c.createImageData(W, H), D = im.data;
  for(let py=0;py<H;py++) for(let px=0;px<W;px++){
    const u = (px + .5)/W, v = 1 - (py + .5)/H; let d1 = 9, d2 = 9, s1 = null;
    for(const s of seeds){ for(let ox=wrap?-1:0; ox<=(wrap?1:0); ox++) for(let oy=wrap?-1:0; oy<=(wrap?1:0); oy++){
      const dx = (u - s.u - ox)*ax, dy = (v - s.v - oy)*ay, d = Math.sqrt(dx*dx + dy*dy);
      if(d < d1){ d2 = d1; d1 = d; s1 = s; s1.dx = dx; s1.dy = dy; } else if(d < d2) d2 = d; } }
    const k = shade(s1, d1, d2 - d1, s1.dx, s1.dy), i = (py*W + px)*4; D[i] = k[0]*255; D[i+1] = k[1]*255; D[i+2] = k[2]*255; D[i+3] = 255;
  }
  c.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const shellTex = (()=>{
  const seeds = [];
  for(let i=0;i<5;i++) seeds.push({u:.5, v:.16 + i*.15, t:0, ph:rndS(0,6.3), sh:rndS(0,1)});                                      // 中央の椎甲板
  for(const sg of [-1,1]) for(let i=0;i<4;i++) seeds.push({u:.5 + sg*.19, v:.27 + i*.145, t:1, ph:rndS(0,6.3), sh:rndS(0,1)});     // 左右の肋甲板
  for(let i=0;i<26;i++){ const a = i/26*6.2832; seeds.push({u:.5 + Math.cos(a)*.455, v:.5 + Math.sin(a)*.47, t:2, ph:rndS(0,6.3), sh:rndS(0,1)}); }   // ふちの縁甲板
  const cream = [.9,.8,.55];
  return voroCanvas(256, 320, seeds, .8, 1.04, false, (s, d1, edge, dx, dy)=>{
    const bw = s.t === 2 ? .008 : .013; let base, k;
    const ang = Math.atan2(dy, dx), streak = Math.pow(.5 + .5*Math.sin(ang*(s.t === 2 ? 5 : 9) + s.ph), 2.2), t = Math.min(1, d1/(s.t === 2 ? .07 : .13));
    if(s.t === 2) k = _mix(_mix([.62,.4,.2],[.45,.28,.13], s.sh), [.2,.11,.05], streak*t*.55);
    else k = _mix(_mix([.74,.47,.2],[.56,.33,.14], s.sh), [.16,.08,.035], Math.min(1, streak*t*.95 + (t > .8 ? .15 : 0)));
    if(edge < bw*2.2){ const m = 1 - Math.min(1, Math.max(0, (edge - bw*.6)/(bw*1.6))); k = _mix(k, cream, m); }
    return k;
  });
})();
const mosaicTex = (()=>{
  const seeds = []; for(let i=0;i<30;i++) seeds.push({u:rndS(0,1), v:rndS(0,1), sh:rndS(0,1), ph:0});
  return voroCanvas(128, 128, seeds, 1, 1, true, (s, d1, edge)=>{ let k = _mix([.17,.1,.06],[.33,.2,.1], s.sh); k = _mix(k,[.45,.3,.15], Math.max(0, .5 - d1*6)*.3); const bw = .014; if(edge < bw*2){ k = _mix(k,[.88,.78,.52], 1 - Math.min(1, Math.max(0, (edge - bw*.5)/(bw*1.5)))); } return k; });
})();
function paddleGeo(len, w){                                                                          // ヒレ: 付け根が太く、先がとがる薄い板（前縁はふくらみ、後縁はゆるくへこむ）
  const s = new THREE.Shape(); s.moveTo(0, w*.5); s.bezierCurveTo(len*.3, w*.68, len*.78, w*.34, len, 0); s.bezierCurveTo(len*.76, -w*.14, len*.42, -w*.3, 0, -w*.46); s.lineTo(0, w*.5);
  const g = new THREE.ExtrudeGeometry(s, {depth:.016, bevelEnabled:true, bevelThickness:.009, bevelSize:.009, bevelSegments:2, curveSegments:16}).translate(0,0,-.008).rotateX(Math.PI/2);
  const uv = g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i, uv.getX(i)*4.5, uv.getY(i)*4.5);
  return g;
}
function buildTurtle(){
  const g = new THREE.Group(), B = new THREE.Group(), P = {B, ff:[], rf:[]}; g.add(B);
  const M = (hex, sh=30)=> new THREE.MeshPhongMaterial({color:hex, shininess:sh});
  const shell = new THREE.MeshPhongMaterial({map:shellTex, color:0xcfc6b4, shininess:22, specular:0x1c1812});
  const mos = new THREE.MeshPhongMaterial({map:mosaicTex, shininess:25, specular:0x403020}), mosD = new THREE.MeshPhongMaterial({map:mosaicTex, shininess:25, specular:0x403020, side:THREE.DoubleSide});
  const cream = M(0xe6d6a0, 14), creamDk = M(0xb99c66, 14), beak = M(0x5b3a1c, 40), dark = new THREE.MeshPhongMaterial({color:0x050505, shininess:120, specular:0xffffff}), rimM = M(0x6a4824, 20);
  const el = (par, mat, rx,ry,rz, x,y,z)=>{ const m = new THREE.Mesh(SKSPH, mat); m.scale.set(rx,ry,rz); m.position.set(x,y,z); par.add(m); return m; };
  // 甲羅: 低く平たいハート形（前が広く丸く、後ろへ向けてとがる）。ふちには縁甲板のぎざぎざ
  const sg0 = new THREE.SphereGeometry(1,56,30,0,Math.PI*2,0,Math.PI*.5), pa = sg0.attributes.position, uv = sg0.attributes.uv;
  for(let i=0;i<pa.count;i++){ let x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i); uv.setXY(i, .5 + x*.5, .5 + z*.5);
    const wz = z < 0 ? 1 - .62*Math.pow(-z, 1.25) : 1 - .22*Math.pow(z, 2.2);                        // 幅の変化: 前1/3が最も広い
    x *= wz; if(z < 0) z *= 1.04;
    const rim = Math.max(0, 1 - y/.2); if(rim > 0){ const a = Math.atan2(z, x), k = 1 + .02*rim*Math.sin(a*30) + (z < -.55 ? .03*rim*Math.sin(a*60) : 0); x *= k; z *= k; }
    y *= 1 - .08*Math.pow(Math.abs(z), 2);                                                            // 前後のふちはやや低く
    pa.setXYZ(i, x, y, z); }
  sg0.computeVertexNormals();
  const car = new THREE.Mesh(sg0, shell); car.scale.set(.44,.27,.6); car.position.y = .085; B.add(car);
  const pl = el(B, cream, .36,.06,.52, 0,.04,-.01);                                                  // クリーム色の腹甲
  const N = new THREE.Group(); N.position.set(0,.085,.55); B.add(N); P.N = N;                         // 首と頭（甲羅の前の切れ込みから出る）
  el(N, creamDk, .095,.085,.14, 0,0,.04); el(N, mos, .09,.06,.13, 0,.018,.04);
  const H = new THREE.Group(); H.position.set(0,.01,.17); N.add(H); P.H = H;
  el(H, mos, .1,.082,.115, 0,.006,.02); el(H, mos, .085,.03,.1, 0,.05,.03);                           // 頭と額
  el(H, mos, .062,.05,.075, 0,-.012,.115); el(H, beak, .045,.032,.045, 0,-.022,.168);                  // 吻とくちばし
  const hook = el(H, beak, .026,.02,.03, 0,-.04,.195); hook.rotation.x = .5;                          // 先が少し下へ曲がる
  el(H, cream, .052,.022,.09, 0,-.05,.1);                                                             // 下あご
  for(const sg of [-1,1]){ el(H, cream, .026,.024,.026, sg*.088,.03,.07); el(H, dark, .017,.017,.017, sg*.098,.032,.074); el(H, mos, .03,.02,.04, sg*.092,.056,.07); }
  for(const sg of [-1,1]){                                                                            // 前ヒレ: 体と同じくらいの長さの大きなパドル。後ろへそり、先が下がる
    const F = new THREE.Group(); F.position.set(sg*.32, .055, .24); B.add(F);
    const S = new THREE.Group(); S.rotation.y = sg*.62; S.rotation.z = -sg*.24; F.add(S);
    const m = new THREE.Mesh(paddleGeo(.66, .24), mosD); if(sg < 0) m.scale.x = -1; S.add(m);
    P.ff.push({F, sg});
  }
  for(const sg of [-1,1]){                                                                            // 後ろヒレ: 短い舵
    const F = new THREE.Group(); F.position.set(sg*.18, .05, -.37); B.add(F);
    const S = new THREE.Group(); S.rotation.y = sg*1.15; S.rotation.z = -sg*.12; F.add(S);
    const m = new THREE.Mesh(paddleGeo(.3, .17), mosD); if(sg < 0) m.scale.x = -1; S.add(m);
    P.rf.push({F, sg});
  }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(.04,.16,8).rotateX(-Math.PI/2).translate(0,0,-.08), mos); tail.position.set(0,.045,-.6); B.add(tail);
  g.traverse(o=>{ if(o.isMesh){ o.castShadow = false; o.frustumCulled = false; } });
  return {g, P};
}
// ---- 出現・行動 ----
const SEA_RAD = {turtle:.6, aji:.32, tai:.36, saba:.34, hirame:.4};
const SCHOOLERS = {aji:1, saba:1};                                                                  // アジとサバは最大10匹の群れ
let seaSchoolId = 0;
function seaOK(sp, x, z){
  const hb = heightAt(x,z), dep = WATER - hb, sd = seaD(x,z);
  if(sp === 'turtle') return sd > -SAND_W + 6 && hb < WATER + 4 && dep > -4.2 && dep < 16;              // 沖〜浜（陸に上がる）
  if(sp === 'hirame') return sd > -4 && dep > .5;                                             // 砂の海底（浅瀬から深場まで）
  return sd > -2 && dep > 1.3;
}
function makeSea(sp, x, z){
  const turtle = sp === 'turtle', o = turtle ? buildTurtle() : buildSeaFish(sp), sc = turtle ? rndS(.85,1.2) : sp === 'hirame' ? rndS(1.7,2.2) : sp === 'tai' ? rndS(1.7,2.5) : rndS(.85,1.25);      // ヒラメは大きい（体長 約1m〜1.3m）
  scene.add(o.g);
  const c = {sea:true, kind:'sea', sp, name:SEA_NAME[sp], hp:turtle ? 10 : 3, maxHp:turtle ? 10 : 3, dead:false, deadT:0, x, z, y:WATER - .5, h:rndS(0,6.28), baseScale:sc, rad:SEA_RAD[sp], cy:turtle ? .15*sc : sp === 'hirame' ? .03 : .06, g:o.g, mesh:o.g, rear:o.rear, P:o.P, mats:o.mats, fin:o.fin, bend:0, cs:0, csSide:1, wasFlee:false, burst:true, bt:0, beat:1, fl:rndS(0,6.3),
             v:0, tx:x, tz:z, tt:0, fleeT:0, ph:rndS(0,6.3), lvl:rndS(.2,1.1), rest:0, flash:0, onLand:false, kb:null, leader:null, school:0, ox:0, oz:0, oy:0, lift:0, turn:0};
  o.g.scale.setScalar(sc); o.g.position.set(x, c.y, z); seaMobs.push(c); return c;
}
let seaSpawnT = 0;
const turtle2 = sp=> sp === 'turtle';
function spawnSeaNear(nfNow){
  const px = player.pos.x, pz = player.pos.z;
  if(seaD(px,pz) < -260) return;                                                                    // 海から遠いときは出ない
  const r0 = Math.random(), sp = r0 < .12 ? 'turtle' : r0 < .38 ? 'aji' : r0 < .6 ? 'saba' : r0 < .8 ? 'tai' : 'hirame';
  const n = SCHOOLERS[sp] ? 3 + Math.floor(Math.random()*8) : 1;                                    // 群れは3〜10匹
  if(n > 1 && nfNow + n > 112) return;
  const beachT = sp === 'turtle' && Math.random() < .4;                                            // ウミガメの一部は浜辺で日なたぼっこ
  const deep = !beachT && Math.random() < .4;                                                      // 4割は沖の深いところに現れる
  for(let i=0;i<80;i++){
    const a = Math.random() < .6 ? Math.atan2(SEA_DIR.z, SEA_DIR.x) + rndS(-1.3,1.3) : rndS(0,6.283), r = rndS(8,130), bx = px + Math.cos(a)*r, bz = pz + Math.sin(a)*r;     // 海のほうを中心に配置
    const push = deep && i < 50 ? rndS(70,190) - seaD(bx,bz) : 0, x = bx + SEA_DIR.x*push, z = bz + SEA_DIR.z*push;
    if(Math.hypot(x-px, z-pz) > 175 || !seaOK(sp,x,z) || (sp === 'turtle' && (beachT ? (heightAt(x,z) < WATER + .3 || seaD(x,z) > 2) : (WATER - heightAt(x,z) < 1.2 || seaD(x,z) < 3))) || seaMobs.some(m=>!m.dead && Math.hypot(m.x-x, m.z-z) < 3)) continue;
    const lead = makeSea(sp,x,z);
    if(deep){ lead.deep = true; lead.lvl = rndS(.65,1); }                                           // 深場の魚は底の近くを泳ぐ
    const sink = m=>{ const hb = heightAt(m.x, m.z); if(!turtle2(sp)) m.y = sp === 'hirame' ? hb + .03 : Math.max(hb + .5, WATER - .5 - m.lvl*Math.max(0, WATER - hb - 1.4)); else if(m.deep) m.y = hb + .9; m.g.position.y = m.y; };
    if(n === 1){ sink(lead); return lead; }
    lead.school = ++seaSchoolId; if(!deep) lead.lvl = rndS(.2,.9);
    for(let k=1;k<n;k++){
      let mx = x + rndS(-2.2,2.2), mz = z + rndS(-2.2,2.2); if(!seaOK(sp,mx,mz)){ mx = x; mz = z; }
      const m = makeSea(sp, mx, mz); m.leader = lead; m.school = lead.school; m.baseScale = lead.baseScale*rndS(.9,1.1); m.g.scale.setScalar(m.baseScale); m.h = lead.h + rndS(-.2,.2);
      m.ox = rndS(-2.4,.4); m.oz = rndS(-1.8,1.8); m.oy = rndS(-.35,.35); m.lvl = lead.lvl; m.deep = lead.deep; sink(m);
    }
    sink(lead); return lead;
  }
}
function updateSea(c, dt, t){
  const turtle = c.sp === 'turtle', hira = c.sp === 'hirame', sc = c.baseScale;
  if(c.dead){
    c.deadT += dt;
    if(turtle){ c.g.rotation.z += (Math.PI - c.g.rotation.z)*Math.min(1, dt*4); c.g.position.set(c.x, c.y + .1, c.z); }
    else { c.y += (WATER - .03 - c.y)*Math.min(1, dt*.9); c.g.rotation.z += (Math.PI - c.g.rotation.z)*Math.min(1, dt*3); c.g.position.set(c.x, c.y + .015*Math.sin(t*1.6 + c.ph), c.z); }
    if(c.deadT > 4){ const k = Math.max(0, 1 - (c.deadT-4)/1.2); c.g.scale.setScalar(sc*k); if(k <= 0){ scene.remove(c.g); c.gone = true; } }
    return;
  }
  let L = c.leader;                                                                                   // 群れの先頭がいなくなったら、仲間の誰かが先頭になる
  if(L && (L.dead || L.gone)){ const nx = seaMobs.find(m=> !m.dead && !m.gone && m.school === c.school && m !== L && (!m.leader || m.leader === L)); c.leader = (nx && nx !== c) ? nx : null; if(nx) for(const m of seaMobs) if(m.leader === L) m.leader = (m === nx) ? null : nx; L = c.leader; }
  const dx = player.pos.x-c.x, dz = player.pos.z-c.z, d = Math.hypot(dx,dz);
  c.fleeT -= dt; c.tt -= dt; c.rest -= dt;
  const flee = c.fleeT > 0 || (!turtle && !hira && d < 5 && !pstat.dead) || (L && L.fleeT > 0);
  const FL = SEA_SPEC[c.sp] ? SEA_SPEC[c.sp].L*sc : 1;
  let vx, vz, followDist = 0;
  if(L){                                                                                              // 群れ: 先頭のななめ後ろに並んで泳ぐ
    const sh = Math.sin(L.h), ch = Math.cos(L.h), tx = L.x + sh*c.ox + ch*c.oz, tz = L.z + ch*c.ox - sh*c.oz;
    vx = tx - c.x; vz = tz - c.z; followDist = Math.hypot(vx,vz); const vl = followDist||1; vx /= vl; vz /= vl;
    if(followDist < .6){ vx = Math.sin(L.h); vz = Math.cos(L.h); }
    for(const m of seaMobs){ if(m === c || m.school !== c.school || m.dead) continue; const ax = c.x-m.x, az = c.z-m.z, ad = Math.hypot(ax,az); if(ad < .55 && ad > .01){ vx += ax/ad*.8; vz += az/ad*.8; } }
  } else {
    if(c.tt <= 0 || Math.hypot(c.tx-c.x, c.tz-c.z) < 1.2){
      if(Math.random() < (turtle ? (c.onLand ? .5 : .2) : hira ? .65 : c.sp === 'tai' ? .3 : .08)){ c.rest = hira ? rndS(5,14) : turtle && c.onLand ? rndS(6,16) : rndS(2,6); c.tt = c.rest; }
      else for(let i=0;i<20;i++){ const toShore = turtle && !c.onLand && Math.random() < .35, a = toShore ? Math.atan2(-SEA_DIR.z, -SEA_DIR.x) + rndS(-.6,.6) : rndS(0,6.283), r = toShore ? rndS(14,40) : c.school ? rndS(8,24) : turtle ? rndS(6,24) : rndS(4,16), x = c.x + Math.cos(a)*r, z = c.z + Math.sin(a)*r;
        const wantWater = turtle && (c.onLand ? Math.random() < .55 : Math.random() < .6);                                   // ウミガメはふだん沖を泳ぐ。浜に上がっても、やがて水へ戻る
        if(seaOK(c.sp,x,z) && (toShore ? heightAt(x,z) > WATER + .1 : (!wantWater || WATER - heightAt(x,z) > 1.1))){ c.tx = x; c.tz = z; c.tt = rndS(6,14); break; } }
    }
    vx = c.tx-c.x; vz = c.tz-c.z; const vl = Math.hypot(vx,vz)||1; vx /= vl; vz /= vl;
  }
  if(flee){ vx = -dx/(d||1) + vx*.25; vz = -dz/(d||1) + vz*.25; }                                      // おどろくと散る（群れ全体がいっせいに逃げる）
  let diff = Math.atan2(vx,vz) - c.h; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
  const gait = SEA_GAIT[c.sp];
  if(gait && flee && !c.wasFlee){ c.cs = .2; c.csSide = diff >= 0 ? 1 : -1; }                          // 急発進(C-start): 一瞬で体をC字に曲げ、尾で水を蹴って逃げる
  c.wasFlee = flee; const starting = c.cs > 0; if(starting){ c.cs -= dt; if(c.cs <= 0) c.v = Math.max(c.v, Math.min(4.5, Math.max(1.6, FL*7))); }
  const maxTurn = (starting ? 9 : flee ? 3.6 : turtle ? .9 : 1.5)*dt, tn = Math.max(-maxTurn, Math.min(maxTurn, diff)); c.h += tn; c.turn += (Math.max(-1, Math.min(1, tn/(1.5*dt))) - c.turn)*Math.min(1, dt*4);
  const base = turtle ? (c.onLand ? .4 : .75) : hira ? .5 : c.sp === 'tai' ? FL*1.3 : FL*2.6;      // アジ・サバは体長の約2.6倍/秒で回遊、タイはゆったり
  let vt = c.rest > 0 ? (turtle ? .05 : hira ? 0 : .08) : base*(Math.abs(diff) > 1 ? .5 : 1);
  if(L && !flee && c.rest <= 0) vt = Math.max(.1, Math.min(base*2.2, L.v + (followDist - .4)*1.1)); if(L && L.rest > 0 && !flee) vt = Math.min(vt, followDist*1.2);
  if(flee) vt = turtle ? 1.6 : base*(L || c.school ? 3.4 : 3);
  if(turtle && !c.onLand) vt *= .75 + .5*Math.max(0, Math.cos(c.ph));                               // はばたきの力強い下ろしで前へ進み、戻すあいだは滑る
  if(turtle && c.onLand) vt *= .4 + .9*Math.abs(Math.sin(c.ph*.5));                                  // 陸ではヒレで体を押して、ぐっ…ぐっ…と這う
  if(gait){ c.bt -= dt; if(c.bt <= 0){ c.burst = !c.burst; const r = c.burst ? gait.burst : gait.coast; c.bt = rndS(r[0], r[1]); }   // 尾を振って加速し、止めて滑る
    if(!flee && c.rest <= 0) vt *= c.burst ? 1.3 : .6; }
  c.v += (vt - c.v)*Math.min(1, dt*(flee ? 4 : gait && !c.burst ? .9 : 1.8));
  if(c.kb){ c.kb.t -= dt; c.x += c.kb.x*dt; c.z += c.kb.z*dt; if(c.kb.t <= 0) c.kb = null; }
  const nx2 = c.x + Math.sin(c.h)*c.v*dt, nz2 = c.z + Math.cos(c.h)*c.v*dt;
  if(seaOK(c.sp, nx2, nz2)){ c.x = nx2; c.z = nz2; } else { c.h += 2.3; c.tt = 0; c.v *= .4; }
  const hb = heightAt(c.x, c.z); let wy;
  if(turtle){ c.onLand = hb > WATER - .12; wy = c.onLand ? hb + .02 : Math.max(hb + .2, WATER - .28 - .3*(.5 + .5*Math.sin(t*.1 + c.ph*3)) + .26*Math.pow(Math.max(0, Math.sin(t*.16 + c.ph*5)), 8));
    if(c.deep && !c.onLand && WATER - hb > 3 && Math.sin(t*.07 + c.ph*5) < .75) wy = hb + .9 + .4*Math.sin(t*.2 + c.ph); }   // 深場のカメは底の近くで過ごし、ときどき息つぎに上がる   // ふだんは少し沈んで泳ぎ、ときどき水面で息つぎ
  else if(hira){ c.lift += ((c.rest > 0 || c.v < .12 ? 0 : .45) - c.lift)*Math.min(1, dt*.8); wy = hb + .03 + c.lift + (c.lift > .05 ? .05*Math.sin(t*2 + c.ph) : 0); }      // ふだんは海底にぴったり張りつき、泳ぐときだけふわっと離底
  else if(c.sp === 'tai') wy = Math.max(hb + .5, WATER - .6 - c.lvl*Math.max(WATER - hb - 1.2, 1.2)*(.75 + .5*Math.sin(t*.15 + c.ph)));       // 深い海では深い層まで潜る
  else wy = Math.max(hb + .4, WATER - .4 - c.lvl*Math.max(WATER - hb - 1.2, 1.2)*(.8 + .4*Math.sin(t*.2 + c.ph*.3)) + c.oy);
  const py = c.y; c.y += (wy - c.y)*Math.min(1, dt*(turtle && c.onLand ? 8 : 1.5));
  c.flash = Math.max(0, c.flash - dt);
  const pit = -Math.atan2(c.y-py, Math.max(.02, c.v*dt))*.4;
  c.g.position.set(c.x, c.y, c.z); c.g.rotation.set(turtle ? 0 : Math.max(-.5, Math.min(.5, pit)), c.h, turtle ? 0 : -c.turn*.22*Math.min(1, c.v/Math.max(.3, FL)), 'YXZ');       // 旋回で体を傾ける
  if(turtle){
    const mv = Math.min(1, c.v/.75), fr = c.onLand ? .8 : (c.rest > 0 ? .18 : .4 + .35*mv) + (flee ? .5 : 0);
    c.ph += dt*6.2832*fr; const s = Math.sin(c.ph), stroke = s + .22*Math.sin(2*c.ph), amp = c.onLand ? .35 : .5 + .25*mv;
    for(const f of c.P.ff){
      if(c.onLand){ const q = Math.sin(c.ph*.5 + (f.sg > 0 ? 0 : Math.PI)); f.F.rotation.z = f.sg*(.12 + .12*q); f.F.rotation.y = f.sg*(-.1) + q*.6*f.sg*-1; f.F.rotation.x = -.2 + .15*q; }   // 左右が交互に地面をかく
      else { f.F.rotation.z = f.sg*(-.05 + stroke*amp); f.F.rotation.y = f.sg*(.18*Math.cos(c.ph)); f.F.rotation.x = .18*Math.sin(c.ph - .7); }                                       // 大きな翼のようなはばたき（上→下→後ろへ）
    }
    for(const f of c.P.rf){ f.F.rotation.y = f.sg*(.25) - c.turn*.5*f.sg*-1 + Math.sin(c.ph*.5)*.08; f.F.rotation.z = f.sg*Math.sin(c.ph*.5 + 1)*.12; }                                   // 後ろヒレは舵（旋回の向きへ傾ける）
    c.P.B.rotation.z = -.07*s*mv + (c.onLand ? .1*Math.sin(c.ph*.5) : 0); c.P.B.rotation.x = .03*Math.sin(2*c.ph) + (c.onLand ? .05 : 0); c.P.B.position.y = .018*s*mv;
    const breath = Math.pow(Math.max(0, Math.sin(t*.16 + c.ph*5)), 8);
    c.P.H.rotation.y = Math.sin(t*.7 + c.ph)*.15 + c.turn*.25; c.P.N.rotation.x = (c.onLand ? -.1 : .04) - .35*breath - .05*s*mv;
  } else {
    const sBL = c.v/Math.max(.2, FL), still = c.rest > 0 && !flee, on = flee || still || c.burst;
    c.beat += ((on ? 1 : .08) - c.beat)*Math.min(1, dt*9);                                              // 滑っている間は尾を止める
    const amp = (still ? (hira ? .004 : .012) : gait.amp[0] + gait.amp[1]*Math.min(1, sBL/2.2) + (flee ? .025 : 0))*c.beat;
    c.ph += dt*6.28*(still ? .7 : (1.2 + 1.4*sBL)*(.25 + .75*c.beat)); c.fl += dt*(still ? 7 : 10);
    c.bend += ((starting ? c.csSide*.3 : c.turn*.1) - c.bend)*Math.min(1, dt*(starting ? 30 : 8));      // 曲がる向きへ体をしならせる
    for(const m of c.mats){ const u = m.userData; u.uPh.value = c.ph; u.uAmp.value = starting ? .01 : amp; u.uBend.value = c.bend; u.uFl.value = c.fl; }
    c.fin.userData.uRip.value = hira ? (still ? .05 : .22) : still || !c.burst ? .16 : .05;              // 胸びれ・ヒラメの縁のひれをはためかせる
  }
}
function seaHitBurst(c, big){ const p = centerOf(c); burst(p, c.y < WATER + .1 ? 0xdff4ff : 0xe6dcc0, big ? 18 : 8, 2.4); }
function damageSea(c, dmg){
  const turtle = c.sp === 'turtle';
  if(turtle) dmg = Math.round(dmg*.65*10)/10;                                                         // 甲羅: ダメージを35%カット
  c.hp = Math.max(0, +(c.hp - dmg).toFixed(1)); c.barT = 4; c.flash = .15;
  popText(centerOf(c), `-${dmg}`, turtle ? '#ffd9a0' : '#ffffff'); Snd.sfx('hit'); if(c.y < WATER + .15) Snd.sfx('splash', .5);
  c.fleeT = turtle ? 4 : 3.5; if(c.school) for(const m of seaMobs) if(m.school === c.school) m.fleeT = 3.5;       // 群れはいっせいに逃げる
  seaHitBurst(c, false);
  const ddx = c.x-player.pos.x, ddz = c.z-player.pos.z, dd = Math.hypot(ddx,ddz)||1; c.kb = {x:ddx/dd*2.4, z:ddz/dd*2.4, t:.25};
  if(c.hp <= 0) killSea(c);
}
function killSea(c){
  c.dead = true; c.deadT = 0; const turtle = c.sp === 'turtle', inW = c.y < WATER + .1;
  seaHitBurst(c, true); Snd.sfx(inW ? 'splash' : 'hit');
  const n = 1 + Math.floor(Math.random()*2);
  for(let i=0;i<n;i++){
    if(turtle) dropItem('meat', c.x, inW ? WATER : c.y + .5, c.z, inW);
    else dropItem('fish', c.x, inW ? WATER : c.y + .3, c.z, inW);
  }
  const pts = SEA_SCORE[c.sp]; popText(centerOf(c), `${c.name}を倒した！ +${pts}`, '#ffe27a'); addScore(pts);
}
function updateSeaAll(dt, t, active){
  for(const c of seaMobs){
    if(c.gone) continue;
    if(c.dead) updateSea(c, dt, t);
    else if(Math.hypot(c.x-player.pos.x, c.z-player.pos.z) > 185){ scene.remove(c.g); c.gone = true; }
    else if(active) updateSea(c, dt, t);
  }
  if(active) for(const arr of [rabbits, flowers]) for(const m of arr){                                 // 砂浜には花のモンスターもうさぎもいない（遠くで浜に入ったものは消える）
    if(!m.dead && !m.gone && seaD(m.x, m.z) > -SAND_W + 4 && Math.hypot(m.x-player.pos.x, m.z-player.pos.z) > 35){ scene.remove(m.g); m.gone = true; } }
  for(let i=seaMobs.length-1;i>=0;i--) if(seaMobs[i].gone) seaMobs.splice(i,1);
  if(!active) return;
  seaSpawnT -= dt; let nf = 0, nt = 0;
  for(const c of seaMobs){ if(c.dead) continue; if(c.sp === 'turtle') nt++; else nf++; }
  if(seaSpawnT <= 0 && (nf < 104 || nt < 6)){ spawnSeaNear(nf); seaSpawnT = (nf < 20) ? .15 : .4; }
}
