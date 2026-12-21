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
// 断面を並べて作る魚の胴（secs: [z, 背側の高さ, 腹側の高さ, 半幅]。尾 → 鼻先の順）。背と腹で厚みが違う本物の体型にできる
function seaLoft(secs, colFn, segs=18){
  const pos = [], col = [], idx = [], n = secs.length;
  for(let i=0;i<n;i++){ const [z, tp, bt, hw] = secs[i];
    for(let j=0;j<=segs;j++){ const a = j/segs*Math.PI*2, s = Math.sin(a), c = Math.cos(a); pos.push(hw*c, (s >= 0 ? tp : bt)*s, z); const k = colFn(s, c, z, i/(n-1), j); col.push(k[0], k[1], k[2]); } }
  for(let i=0;i<n-1;i++) for(let j=0;j<segs;j++){ const a = i*(segs+1) + j, b = a + segs + 1; idx.push(a, b, a+1, a+1, b, b+1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// 魚の泳ぎ: 頭はほぼ動かず、尾に向かって振れ幅が大きくなる進行波（S字）で胴・ひれ全体をくねらせる
let _finMat = seaFinMat;
function seaWaveMat(base, flat, L){
  const m = base.clone(); m.userData.uPh = {value:0}; m.userData.uAmp = {value:.1}; m.userData.uL = {value:L};
  m.onBeforeCompile = sh=>{ sh.uniforms.uPh = m.userData.uPh; sh.uniforms.uAmp = m.userData.uAmp; sh.uniforms.uL = m.userData.uL;
    sh.vertexShader = 'uniform float uPh; uniform float uAmp; uniform float uL;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      'vec3 transformed = vec3(position); float _s = clamp((uL*.5 - position.z)/uL, 0., 1.); float _e = .05 + .95*_s*_s; float _w = sin(_s*5.4 - uPh)*_e*uAmp*uL; float _t = cos(_s*5.4 - uPh)*_e*uAmp*5.4*(.5); transformed.' + (flat ? 'y' : 'x') + ' += _w;'); };
  m.customProgramCacheKey = ()=> 'seawave' + (flat ? 'y' : 'x');
  return m;
}
function seaFin(pts, cols){
  const pos = [], col = [], idx = [];
  pts.forEach((p, i)=>{ pos.push(p[0], p[1], p[2]); const c = cols[Math.min(i, cols.length-1)]; col.push(c[0], c[1], c[2]); });
  for(let i=1;i<pts.length-1;i++) idx.push(0, i, i+1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, _finMat); m.renderOrder = 1; return m;
}
// 体の輪郭: [t(尾0→鼻1), 背の高さ, 腹の高さ, 半幅]（体長Lに対する割合）
const SEA_BODY = {
  aji:    [[0,.012,.012,.008],[.08,.02,.02,.012],[.16,.03,.03,.02],[.26,.055,.05,.04],[.38,.085,.075,.062],[.5,.1,.09,.075],[.62,.1,.09,.078],[.72,.092,.085,.072],[.82,.075,.07,.058],[.9,.052,.05,.04],[.96,.028,.03,.022],[1,.005,.008,.006]],
  tai:    [[0,.02,.02,.012],[.08,.04,.04,.02],[.16,.07,.07,.035],[.26,.13,.12,.06],[.38,.19,.17,.08],[.5,.22,.19,.088],[.62,.225,.195,.09],[.72,.22,.185,.088],[.8,.21,.16,.082],[.88,.175,.12,.07],[.94,.11,.08,.05],[.98,.05,.04,.03],[1,.012,.015,.01]],
  saba:   [[0,.01,.01,.008],[.08,.018,.018,.012],[.16,.028,.028,.02],[.26,.05,.045,.04],[.38,.075,.07,.06],[.5,.088,.082,.072],[.6,.09,.085,.075],[.7,.085,.08,.07],[.8,.07,.065,.058],[.9,.048,.045,.04],[.96,.025,.025,.02],[1,.004,.006,.005]],
  hirame: [[0,.004,.004,.02],[.08,.012,.01,.07],[.2,.022,.02,.16],[.35,.034,.03,.27],[.5,.04,.034,.32],[.65,.04,.034,.33],[.8,.034,.03,.3],[.9,.028,.024,.22],[.96,.02,.018,.12],[1,.006,.006,.02]]
};
const _lerpSec = (arr, t)=>{ for(let i=0;i<arr.length-1;i++) if(t <= arr[i+1][0]){ const u = (t-arr[i][0])/(arr[i+1][0]-arr[i][0]); return [1,2,3].map(k=> arr[i][k] + (arr[i+1][k]-arr[i][k])*u); } return arr[arr.length-1].slice(1); };
const _dk = (k, f)=> [k[0]*f, k[1]*f, k[2]*f];
// 鱗: 斜めに並ぶうろこの明暗
const _scale = (z, j, L)=>{ const r = Math.floor(z/L*46), q = j + (r % 2)*.5; return .93 + .07*Math.abs(Math.sin(q*1.9)*Math.cos(r*1.3)); };
const SEA_SPEC = {
  // アジ: 背は青緑、腹は銀白。体側の中ほどに黄みの側線と、尾の付け根にとげ状のゼイゴ。えらぶたの上に黒い斑
  aji:    {L:.36, col:(s,c,z,t,j,L)=>{ let k = _mix([.93,.95,.93],[.3,.52,.5], _sst(-.15,.45,s)); if(s > .05 && s < .42) k = _mix(k,[.42,.6,.52],.25);
            if(Math.abs(s-.08) < .1 && Math.abs(c) > .8) k = t < .38 ? [.8,.7,.3] : _mix(k,[.7,.66,.4],.6);
            if(t > .8 && t < .86 && Math.abs(c) > .75 && s > .1 && s < .6) k = [.07,.08,.09];
            if(t > .84 && t < .865) k = _dk(k, .72); if(t > .9) k = _mix(k,[.35,.42,.42],.35*_sst(0,.4,s));
            return _dk(k, _scale(z, j, L)); }},
  // タイ(マダイ): 桃〜赤の体に瑠璃色の小さな点。額が高く盛り上がり、口は小さい
  tai:    {L:.5, col:(s,c,z,t,j,L)=>{ let k = _mix([.99,.86,.84],[.86,.33,.3], _sst(-.35,.55,s)); if(s > -.2){ const h1 = _hs(Math.round(z/L*70), Math.round(Math.atan2(s,c)*6)); if(h1 > .88) k = [.22,.5,.95]; }
            if(t > .86 && t < .875) k = _dk(k,.78); if(t > .88 && s > .45) k = _mix(k,[.7,.2,.22],.35); if(t > .95) k = _mix(k,[.8,.3,.3],.5);
            return _dk(k, _scale(z, j, L)); }},
  // サバ: 背は青緑で黒い波状の縞、腹は銀白で黄みを帯びる。頭はとがり、目は大きい
  saba:   {L:.42, col:(s,c,z,t,j,L)=>{ let k = _mix([.95,.95,.9],[.12,.46,.5], _sst(-.1,.35,s)); if(s > .12){ const w = Math.sin(t*58 + s*9 + Math.sin(c*5)*1.4); if(w > .15) k = _mix(k,[.05,.1,.16],.88*_sst(.12,.4,s)); }
            if(s < -.1) k = _mix(k,[.98,.95,.82],.2); if(t > .84 && t < .86) k = _dk(k,.8); if(t > .88) k = _mix(k,[.1,.28,.34],.35*_sst(0,.4,s));
            return _dk(k, _scale(z, j, L)); }},
  // ヒラメ: 上面(目のある左側)は砂色のまだら、下面は白。ふちを背びれ・しりびれがぐるりと囲む
  hirame: {L:.6, col:(s,c,z,t,j,L)=>{ if(s < 0) return [.94,.93,.88]; const u = Math.round(z/L*22), v = Math.round(c*8); const sp = _hs(u, v); let k = _mix([.5,.4,.27],[.66,.55,.38], _hs(u*2+1, v*2));
            if(sp > .84) k = [.2,.15,.1]; else if(sp > .8) k = [.84,.78,.58]; if(Math.abs(c) > .86) k = _mix(k,[.4,.32,.2],.5);
            return _dk(k, .95 + .05*_hs(Math.round(z/L*60), Math.round(c*14))); }}
};
function buildSeaFish(sp){
  const S = SEA_SPEC[sp], L = S.L, g = new THREE.Group(), flat = sp === 'hirame', rear = new THREE.Group(), B = SEA_BODY[sp];
  const zT = -L/2, zM = zT + L*.45, sc = L, ZZ = t=> zT + L*t;
  const BM = seaWaveMat(seaBodyMat, flat, L), FM = seaWaveMat(seaFinMat, flat, L); _finMat = FM;
  const mk = ts => ts.map(t=>{ const q = _lerpSec(B, t); return [ZZ(t), q[0]*sc, q[1]*sc, q[2]*sc]; });
  const fT = [.45,.52,.6,.68,.76,.82,.88,.93,.97,.995,1], bT = [0,.08,.16,.24,.32,.4,.45];
  g.add(new THREE.Mesh(seaLoft(mk(fT), (s,c,z,t,j)=> S.col(s,c,z,.45+t*.55,j,L)), BM));
  rear.add(new THREE.Mesh(seaLoft(mk(bT), (s,c,z,t,j)=> S.col(s,c,z,t*.45,j,L)), BM));
  g.add(rear);
  const mid = _lerpSec(B, .55), hy = mid[0]*sc, hb = mid[1]*sc, hwm = mid[2]*sc, rz = zT;
  const body = sp === 'tai' ? [.9,.35,.32] : sp === 'hirame' ? [.55,.44,.3] : sp === 'saba' ? [.17,.36,.42] : [.45,.55,.5];
  const fin = sp === 'tai' ? [.9,.38,.34] : sp === 'hirame' ? [.5,.4,.27] : sp === 'saba' ? [.45,.5,.4] : [.85,.78,.42];
  const dark = sp === 'tai' ? [.07,.06,.08] : sp === 'saba' ? [.08,.12,.17] : sp === 'hirame' ? [.3,.24,.15] : [.5,.52,.4];
  const pale = [.95,.9,.85];
  const topY = t=> _lerpSec(B, t)[0]*sc, botY = t=> -_lerpSec(B, t)[1]*sc;
  if(!flat){
    const tl = L*(sp === 'tai' ? .24 : sp === 'saba' ? .24 : .22), th = tl*.95;                      // 尾びれ: 深い二股
    const tzb = ZZ(0), tfin = [[0,0,tzb+.01],[0,th*.55,tzb-tl*.55],[0,th,tzb-tl],[0,th*.3,tzb-tl*.7],[0,0,tzb-tl*.48],[0,-th*.3,tzb-tl*.7],[0,-th,tzb-tl],[0,-th*.55,tzb-tl*.55]];
    rear.add(seaFin(tfin, [fin, fin, sp === 'tai' ? dark : fin, fin, _dk(fin,.9), fin, sp === 'tai' ? dark : fin, fin]));
    const dorsalPts = (t0, t1, hmul, n)=>{ const p = [[0,topY(t0)*.9,ZZ(t0)]]; for(let i=0;i<=n;i++){ const t = t0 + (t1-t0)*i/n, h0 = topY(t); p.push([0,h0 + hmul(i/n),ZZ(t)]); } p.push([0,topY(t1)*.9,ZZ(t1)]); return p; };
    if(sp === 'aji'){
      g.add(seaFin(dorsalPts(.54,.72,u=> L*.075*(1-u*.6)*(u < .1 ? .3+u*7 : 1), 6), [fin]));                                                // 第1背びれ（とげ）
      g.add(seaFin(dorsalPts(.12,.42,u=> L*.04*(1-u*.4), 8), [fin]));                                                                            // 第2背びれ（長い）
      g.add(seaFin([[0,botY(.34),ZZ(.34)],[0,botY(.34)-L*.045,ZZ(.3)],[0,botY(.14)-L*.02,ZZ(.16)],[0,botY(.14),ZZ(.16)]], [fin]));            // しりびれ
    } else if(sp === 'saba'){
      g.add(seaFin(dorsalPts(.52,.68,u=> L*.09*(1-u), 5), [dark]));                                                                              // 第1背びれ（高く尖る）
      g.add(seaFin(dorsalPts(.2,.3,u=> L*.035*(1-u*.5), 4), [dark]));                                                                            // 第2背びれ
      g.add(seaFin([[0,botY(.3),ZZ(.3)],[0,botY(.3)-L*.035,ZZ(.26)],[0,botY(.2),ZZ(.2)]], [fin]));
      for(let i=0;i<5;i++){ const t = .1 - i*.016 + .02, z0 = ZZ(t); rear.add(seaFin([[0,topY(t),z0+.004],[0,topY(t)+L*.028,z0-.012],[0,topY(t),z0-.02]], [dark])); rear.add(seaFin([[0,botY(t),z0+.004],[0,botY(t)-L*.028,z0-.012],[0,botY(t),z0-.02]], [dark])); }   // 小さな離れびれ
    } else {
      g.add(seaFin(dorsalPts(.22,.78,u=> L*(.06 + .04*Math.sin(u*3.1)) , 12), [fin, fin, fin, fin, _dk(fin,.85)]));                              // 長い背びれ
      g.add(seaFin([[0,botY(.32),ZZ(.32)],[0,botY(.32)-L*.07,ZZ(.28)],[0,botY(.18)-L*.03,ZZ(.16)],[0,botY(.16),ZZ(.16)]], [fin]));
    }
    const pecZ = ZZ(.76);                                                                         // 胸びれ・腹びれ
    for(const sg of [-1,1]){
      const hw = _lerpSec(B,.76)[2]*sc, yy = -_lerpSec(B,.76)[1]*sc*.2;
      g.add(seaFin([[sg*hw*.9,yy,pecZ],[sg*(hw+L*.06),yy-L*.02,pecZ-L*.06],[sg*(hw+L*.08),yy-L*.06,pecZ-L*.12],[sg*hw*.9,yy-L*.03,pecZ-L*.06]], [pale, fin, fin, fin]));
      g.add(seaFin([[sg*hw*.3,botY(.68)*.95,ZZ(.68)],[sg*hw*.7,botY(.68)-L*.06,ZZ(.62)],[sg*hw*.2,botY(.64)-L*.02,ZZ(.6)]], [fin]));
    }
  } else {
    const ring = [[0,0,ZZ(.55)]]; const n = 22;                                                    // ひれのふち: 体の輪郭の外側をぐるり
    for(let i=0;i<=n;i++){ const t = i/n; ring.push([_lerpSec(B,t)[2]*sc*1.14, 0, ZZ(t)]); } for(let i=n;i>=0;i--){ const t = i/n; ring.push([-_lerpSec(B,t)[2]*sc*1.14, 0, ZZ(t)]); }
    g.add(seaFin(ring, [fin].concat(ring.slice(1).map((p,i)=> _dk(fin, .8 + .1*Math.sin(i*1.3))))));
    const tl = L*.12; rear.add(seaFin([[0,0,rz+.01],[hwm*.2,0,rz-tl],[0,0,rz-tl*1.15],[-hwm*.2,0,rz-tl]], [fin]));
  }
  // 目・口
  const eye = (x, y, z, r, iris)=>{ const e = new THREE.Mesh(SKSPH, new THREE.MeshPhongMaterial({color:iris, shininess:80, specular:0xffffff})); const up = flat, sx = Math.sign(x||1);                         // 目は体にほとんど埋まり、わずかに盛り上がるだけ
    e.scale.set(up ? r*1.1 : r*.42, up ? r*.4 : r*1.1, r*1.1); e.position.set(up ? x : x - sx*r*.62, up ? y - r*.55 : y, z); g.add(e);
    const p = new THREE.Mesh(SKSPH, seaEyeMat); p.scale.set(up ? r*.7 : r*.2, up ? r*.2 : r*.7, r*.7); p.position.set(up ? x : x - sx*r*.62 + sx*r*.32, up ? y - r*.55 + r*.2 : y, z + r*.12); g.add(p); };
  if(flat){ const q = _lerpSec(B,.9); eye(.07, q[0]*sc*.7, ZZ(.9), .018, 0xd7c77a); eye(.1, q[0]*sc*.7, ZZ(.8), .018, 0xd7c77a);          // 両目が体の左側（上面）に寄る
    const m = new THREE.Mesh(SKSPH, new THREE.MeshPhongMaterial({color:0x35241a})); m.scale.set(.05,.005,.075); m.position.set(0,-.001,ZZ(.97)); g.add(m);
    const tooth = new THREE.Mesh(SKSPH, new THREE.MeshPhongMaterial({color:0xf2eadb})); tooth.scale.set(.03,.004,.04); tooth.position.set(0,-.003,ZZ(.985)); g.add(tooth); }
  else { const et = sp === 'tai' ? .86 : sp === 'saba' ? .89 : .9, q = _lerpSec(B, et), er = sp === 'tai' ? L*.032 : sp === 'saba' ? L*.04 : L*.045;
    for(const sg of [-1,1]) eye(sg*(q[2]*sc*.93), q[0]*sc*.12, ZZ(et), er, sp === 'saba' ? 0xe8e6b0 : sp === 'tai' ? 0xc6a24a : 0xd8d8d8);
    const mq = _lerpSec(B,.985), mouth = new THREE.Mesh(SKSPH, new THREE.MeshPhongMaterial({color:0x2a1a18})); mouth.scale.set(mq[2]*sc*.7, L*.004, L*.03); mouth.position.set(0, -mq[1]*sc*.15, ZZ(.985)); g.add(mouth); }
  g.traverse(o=>{ if(o.isMesh){ o.castShadow = false; o.frustumCulled = false; } });
  _finMat = seaFinMat;
  return {g, rear, L, mats:[BM, FM]};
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
  const car = new THREE.Mesh(sg0, shell); car.scale.set(.43,.17,.6); car.position.y = .06; B.add(car);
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
  if(sp === 'hirame') return sd > -4 && dep > .5 && dep < 9;                                  // 浅い砂の海底
  return sd > -2 && dep > 1.3;
}
function makeSea(sp, x, z){
  const turtle = sp === 'turtle', o = turtle ? buildTurtle() : buildSeaFish(sp), sc = turtle ? rndS(.85,1.2) : sp === 'hirame' ? rndS(1.7,2.2) : sp === 'tai' ? rndS(1.7,2.5) : rndS(.85,1.25);      // ヒラメは大きい（体長 約1m〜1.3m）
  scene.add(o.g);
  const c = {sea:true, kind:'sea', sp, name:SEA_NAME[sp], hp:turtle ? 10 : 3, maxHp:turtle ? 10 : 3, dead:false, deadT:0, x, z, y:WATER - .5, h:rndS(0,6.28), baseScale:sc, rad:SEA_RAD[sp], cy:turtle ? .15*sc : sp === 'hirame' ? .03 : .06, g:o.g, mesh:o.g, rear:o.rear, P:o.P, mats:o.mats,
             v:0, tx:x, tz:z, tt:0, fleeT:0, ph:rndS(0,6.3), lvl:rndS(.2,1.1), rest:0, flash:0, onLand:false, kb:null, leader:null, school:0, ox:0, oz:0, oy:0, lift:0, turn:0};
  o.g.scale.setScalar(sc); o.g.position.set(x, c.y, z); seaMobs.push(c); return c;
}
let seaSpawnT = 0;
function spawnSeaNear(nfNow){
  const px = player.pos.x, pz = player.pos.z;
  if(seaD(px,pz) < -260) return;                                                                    // 海から遠いときは出ない
  const r0 = Math.random(), sp = r0 < .12 ? 'turtle' : r0 < .38 ? 'aji' : r0 < .6 ? 'saba' : r0 < .8 ? 'tai' : 'hirame';
  const n = SCHOOLERS[sp] ? 3 + Math.floor(Math.random()*8) : 1;                                    // 群れは3〜10匹
  if(n > 1 && nfNow + n > 112) return;
  const beachT = sp === 'turtle' && Math.random() < .4;                                            // ウミガメの一部は浜辺で日なたぼっこ
  for(let i=0;i<80;i++){
    const a = Math.random() < .6 ? Math.atan2(SEA_DIR.z, SEA_DIR.x) + rndS(-1.3,1.3) : rndS(0,6.283), r = rndS(8,130), x = px + Math.cos(a)*r, z = pz + Math.sin(a)*r;     // 海のほうを中心に配置
    if(!seaOK(sp,x,z) || (sp === 'turtle' && (beachT ? (heightAt(x,z) < WATER + .3 || seaD(x,z) > 2) : (WATER - heightAt(x,z) < 1.2 || seaD(x,z) < 3))) || seaMobs.some(m=>!m.dead && Math.hypot(m.x-x, m.z-z) < 3)) continue;
    const lead = makeSea(sp,x,z); if(n === 1) return lead;
    lead.school = ++seaSchoolId; lead.lvl = rndS(.2,.9);
    for(let k=1;k<n;k++){
      let mx = x + rndS(-2.2,2.2), mz = z + rndS(-2.2,2.2); if(!seaOK(sp,mx,mz)){ mx = x; mz = z; }
      const m = makeSea(sp, mx, mz); m.leader = lead; m.school = lead.school; m.baseScale = lead.baseScale*rndS(.9,1.1); m.g.scale.setScalar(m.baseScale); m.h = lead.h + rndS(-.2,.2);
      m.ox = rndS(-2.4,.4); m.oz = rndS(-1.8,1.8); m.oy = rndS(-.35,.35); m.lvl = lead.lvl;
    }
    return lead;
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
  const maxTurn = (flee ? 3.6 : turtle ? .9 : 1.5)*dt, tn = Math.max(-maxTurn, Math.min(maxTurn, diff)); c.h += tn; c.turn += (Math.max(-1, Math.min(1, tn/(1.5*dt))) - c.turn)*Math.min(1, dt*4);
  const base = turtle ? (c.onLand ? .4 : .75) : hira ? .5 : c.sp === 'tai' ? FL*1.3 : FL*2.6;      // アジ・サバは体長の約2.6倍/秒で回遊、タイはゆったり
  let vt = c.rest > 0 ? (turtle ? .05 : hira ? 0 : .08) : base*(Math.abs(diff) > 1 ? .5 : 1);
  if(L && !flee && c.rest <= 0) vt = Math.max(.1, Math.min(base*2.2, L.v + (followDist - .4)*1.1)); if(L && L.rest > 0 && !flee) vt = Math.min(vt, followDist*1.2);
  if(flee) vt = turtle ? 1.6 : base*(L || c.school ? 3.4 : 3);
  if(turtle && !c.onLand) vt *= .75 + .5*Math.max(0, Math.cos(c.ph));                               // はばたきの力強い下ろしで前へ進み、戻すあいだは滑る
  if(turtle && c.onLand) vt *= .4 + .9*Math.abs(Math.sin(c.ph*.5));                                  // 陸ではヒレで体を押して、ぐっ…ぐっ…と這う
  c.v += (vt - c.v)*Math.min(1, dt*(flee ? 4 : 1.6));
  if(c.kb){ c.kb.t -= dt; c.x += c.kb.x*dt; c.z += c.kb.z*dt; if(c.kb.t <= 0) c.kb = null; }
  const nx2 = c.x + Math.sin(c.h)*c.v*dt, nz2 = c.z + Math.cos(c.h)*c.v*dt;
  if(seaOK(c.sp, nx2, nz2)){ c.x = nx2; c.z = nz2; } else { c.h += 2.3; c.tt = 0; c.v *= .4; }
  const hb = heightAt(c.x, c.z); let wy;
  if(turtle){ c.onLand = hb > WATER - .12; wy = c.onLand ? hb + .02 : Math.max(hb + .2, WATER - .28 - .3*(.5 + .5*Math.sin(t*.1 + c.ph*3)) + .26*Math.pow(Math.max(0, Math.sin(t*.16 + c.ph*5)), 8)); }   // ふだんは少し沈んで泳ぎ、ときどき水面で息つぎ
  else if(hira){ c.lift += ((c.rest > 0 || c.v < .12 ? 0 : .45) - c.lift)*Math.min(1, dt*.8); wy = hb + .03 + c.lift + (c.lift > .05 ? .05*Math.sin(t*2 + c.ph) : 0); }      // ふだんは海底にぴったり張りつき、泳ぐときだけふわっと離底
  else if(c.sp === 'tai') wy = Math.max(hb + .5, WATER - .6 - c.lvl*Math.min(Math.max(WATER - hb - 1.2, 1.2), 14)*(.75 + .5*Math.sin(t*.15 + c.ph)));       // 深い海では深い層まで潜る
  else wy = Math.max(hb + .4, WATER - .4 - c.lvl*Math.min(Math.max(WATER - hb - 1.2, 1.2), 12)*(.8 + .4*Math.sin(t*.2 + c.ph*.3)) + c.oy);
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
    const sBL = c.v/Math.max(.2, FL), amp = c.rest > 0 ? (hira ? .03 : .06) : .16 + .22*Math.min(1, sBL/2.2);
    c.ph += dt*6.28*(c.rest > 0 ? .8 : 1.2 + 1.5*sBL); if(c.mats) for(const m of c.mats){ m.userData.uPh.value = c.ph; m.userData.uAmp.value = c.sp === 'hirame' ? amp*.32 : amp*.42; }
  }
}
function seaHitBurst(c, big){ const p = centerOf(c); burst(p, c.y < WATER + .1 ? 0xdff4ff : 0xe6dcc0, big ? 18 : 8, 2.4); }
function damageSea(c, dmg){
  const turtle = c.sp === 'turtle';
  if(turtle) dmg = Math.round(dmg*.8*10)/10;                                                         // 甲羅: ダメージを20%カット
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
