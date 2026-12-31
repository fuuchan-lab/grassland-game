// ===== 桃の木と桃（patch185 が差し込む）=====
// ・リンゴの木と同じ確率で、桃の実がなる木がある。右クリックでもぐ・木を殴ると落ちる（リンゴと同じ）。食べると体力+2
// ・鬼は桃の木に近づかない（幹から PEACH_WARD m）
// 見た目は実物を調べて合わせた: 丸い実に縦の浅い溝（縫合線）、先が小さくとがる。クリーム色の地に桃色〜紅の色づき、細かい毛でつやがない。葉は細長く先がとがる（披針形）
// ※ 最初のチャンクはこのモジュールより前に作られるので、木に使う所は関数宣言と window だけで書く
HEAL.peach = 2; FOODNAME.peach = '桃'; inv.peach = 0;
function isPeachTree(x, z){ const h = _hash2(x, z); return h >= .02 && h < .04; }      // リンゴの木（h < .02）と同じ確率で、重ならない
function peachKit(){
  if(window.__pcK) return window.__pcK;
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'), rr = (a, b)=> a + Math.random()*(b - a);
  const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#f6dc9e'); gr.addColorStop(.5, '#f8d2a6'); gr.addColorStop(1, '#f7dfae');
  c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
  for(let i=0;i<150;i++){                                               // 色づき（溝のある側ほど濃い、ふんわりした斑）
    const x = i < 100 ? rr(20, 150) : rr(0, 256), y = rr(20, 230), r = rr(14, 40), a = i < 100 ? rr(.22, .42) : rr(.08, .2);
    for(const ox of [-256, 0, 256]){ const g = c.createRadialGradient(x + ox, y, 0, x + ox, y, r); g.addColorStop(0, `rgba(${rr(208, 236)|0},${rr(58, 104)|0},${rr(96, 128)|0},${a})`); g.addColorStop(1, 'rgba(226,90,112,0)'); c.fillStyle = g; c.fillRect(x + ox - r, y - r, r*2, r*2); }
  }
  for(let i=0;i<2600;i++){ c.fillStyle = `rgba(255,244,232,${rr(.1, .42)})`; c.fillRect(rr(0, 256), rr(0, 256), 1, rr(1, 2.4)); }      // 細かい毛
  for(let i=0;i<220;i++){ c.fillStyle = `rgba(176,44,72,${rr(.15, .4)})`; c.fillRect(rr(0, 256), rr(20, 230), 1.4, 1.4); }
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 4;
  const prof = [[0,-.60],[.05,-.56],[.2,-.53],[.44,-.49],[.68,-.39],[.87,-.23],[.98,-.03],[1,.15],[.95,.31],[.82,.44],[.62,.52],[.4,.53],[.2,.48],[.08,.41],[0,.38]].map(p=> new THREE.Vector2(p[0], p[1]*1.72));
  const geo = new THREE.LatheGeometry(prof, 30), P = geo.attributes.position;
  for(let i=0;i<P.count;i++){ const x = P.getX(i), y = P.getY(i), z = P.getZ(i); let d = Math.atan2(z, x) - 1.15; d = Math.atan2(Math.sin(d), Math.cos(d)); const k = 1 - .11*Math.exp(-d*d/.028) + .025*Math.exp(-d*d/.3); P.setXYZ(i, x*k, y, z*k); }      // 縦の溝
  geo.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({map:tex, emissive:0x2a1210, side:THREE.DoubleSide});
  // 軸と、細長い葉2枚
  const pos = [], col = [], tri = (a, b, d, h)=>{ const cc = new THREE.Color(h); for(const p of [a, b, d]){ pos.push(p[0], p[1], p[2]); col.push(cc.r, cc.g, cc.b); } };
  for(let i=0;i<6;i++){ const a = i/6*Math.PI*2, b = (i + 1)/6*Math.PI*2, p = (an, y, r)=> [Math.cos(an)*r, y, Math.sin(an)*r]; tri(p(a, .6, .06), p(b, .6, .06), p(b, 1.0, .045), 0x6a4a28); tri(p(a, .6, .06), p(b, 1.0, .045), p(a, 1.0, .045), 0x6a4a28); }
  for(const [az, tilt, len] of [[.4, -.2, 1.9], [3.3, -.5, 1.6]]){
    const dx = Math.cos(az), dz = Math.sin(az), at = (f, w)=> [dx*len*f - dz*w, .9 + tilt*len*f*f + .25*Math.sin(f*Math.PI), dz*len*f + dx*w], N = 8;
    for(let i=0;i<N;i++){ const f = i/N, g = (i + 1)/N, w = k=> .2*Math.pow(Math.sin(Math.PI*k), .8)*(1 - k*.35);
      for(const s of [-1, 1]){ const h = s > 0 ? 0x4f8f30 : 0x437d28; tri(at(f, 0), at(g, 0), at(g, s*w(g)), h); tri(at(f, 0), at(g, s*w(g)), at(f, s*w(f)), h); } }
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); sg.computeVertexNormals();
  return (window.__pcK = {geo, mat, stemGeo:sg, stemMat:new THREE.MeshLambertMaterial({vertexColors:true, side:THREE.DoubleSide, emissive:0x0c1606})});
}
function buildPeachObj(){ const K = peachKit(), g = new THREE.Group(); g.add(new THREE.Mesh(K.geo, K.mat), new THREE.Mesh(K.stemGeo, K.stemMat)); g.scale.setScalar(.11); return g; }
function vgPeachSlot(){ return inv.peach > 0 ? `${icoImg('peach')}<span class="cnt">${inv.peach}</span>` : ''; }
