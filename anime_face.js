// ===== アニメ・VTuber調の顔（patch184 が差し込む）=====
// 虹彩のグラデーション、ひとつながりの太い上まつげ（目じりにはね）、ほおの赤み。村人（VRM）とプレイヤーの両方で使う。
// 黒目: 上は深く、下は明るく光る。貼ってある画像（目の色）は変えずに、目の中心からの高さで色を足す
function _anIris(mt, cy, ry){
  const prev = mt.onBeforeCompile, key = mt.customProgramCacheKey ? mt.customProgramCacheKey() : '', id = cy.toFixed(4) + '_' + ry.toFixed(4);
  mt.onBeforeCompile = s=>{ if(prev) prev.call(mt, s);
    s.vertexShader = 'varying float vIrisT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vIrisT = (position.y - (' + cy.toFixed(5) + '))/' + ry.toFixed(5) + ';');
    s.fragmentShader = 'varying float vIrisT;\n' + s.fragmentShader.replace('#include <tonemapping_fragment>',
      '{ float t = clamp(vIrisT, -1., 1.); gl_FragColor.rgb *= mix(1.55, .42, smoothstep(-.75, .6, t)); float c = smoothstep(-.95, -.6, t)*(1. - smoothstep(-.55, -.15, t)); gl_FragColor.rgb += gl_FragColor.rgb*c*.7 + vec3(.07, .045, .02)*c; }\n#include <tonemapping_fragment>'); };
  mt.customProgramCacheKey = ()=> key + 'iris' + id;
  mt.needsUpdate = true;
}
// 上まぶたの線: まつげの点列（目の内側→外側）から、外へ行くほど太い帯と、目じりのはねを三角形にする。down は目を閉じる量
function _anLash(out, pts, sg, fem, down){
  const n = pts.length; if(n < 3) return;
  const th = i=>{ const t = i/(n - 1); return (fem ? .0026 : .0016)*(.3 + .7*Math.sin(Math.min(1, t*1.15)*Math.PI*.55)); };
  const tri = (a, b, c)=> out.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  const lo = i=> [pts[i][0], pts[i][1] - .0006, pts[i][2] + .0016], hi = i=> [pts[i][0], pts[i][1] + th(i)*(1 - .6*down), pts[i][2] + .0022];
  for(let i=0;i+1<n;i++){ tri(lo(i), lo(i+1), hi(i)); tri(hi(i), lo(i+1), hi(i+1)); }
  const k = fem ? 1 : .55, up = .0062*k*(1 - 1.7*down);
  const e = pts[n-1], m = pts[n-2], w = pts[n-3];
  tri(hi(n-2), lo(n-1), [e[0] + sg*.0062*k, e[1] + up, e[2] + .001]);                    // 目じりの大きなはね
  if(fem){ tri(hi(n-3), hi(n-2), [m[0] + sg*.0036, m[1] + th(n-2) + up*.62, m[2] + .003]); tri(hi(n-4 >= 0 ? n-4 : 0), hi(n-3), [w[0] + sg*.002, w[1] + th(n-3) + up*.4, w[2] + .0032]); }
}
// ほおの赤み: 顔の表面に沿わせた、ふちのぼけた小さな面。face は顔の頂点 [x,y,z]（頭の骨の座標）
let _anBlushT = null;
function _anBlush(face, eyes){
  if(!_anBlushT){ const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,112,112,.55)'); g.addColorStop(.55, 'rgba(255,120,120,.28)'); g.addColorStop(1, 'rgba(255,128,128,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    _anBlushT = new THREE.CanvasTexture(cv); }
  const pos = [], uv = [], idx = [], N = 6;
  const zAt = (x, y)=>{ let z = -9, d = 9; for(const v of face){ const dd = (v[0]-x)*(v[0]-x) + (v[1]-y)*(v[1]-y); if(v[2] < .02) continue; if(dd < 4e-5) z = Math.max(z, v[2]); if(z < -8 && dd < d){ d = dd; } } if(z > -8) return z; for(const v of face) if(v[2] >= .02 && (v[0]-x)*(v[0]-x) + (v[1]-y)*(v[1]-y) <= d + 2e-5) z = Math.max(z, v[2]); return z; };
  for(const e of eyes){ if(!e) continue;
    const cx = e.cx*1.22, cy = e.cy - e.hh - .0125, rx = .0155, ry = .0085, base = pos.length/3;
    for(let j=0;j<=N;j++) for(let i=0;i<=N;i++){ const x = cx + (i/N*2 - 1)*rx, y = cy + (j/N*2 - 1)*ry; pos.push(x, y, zAt(x, y) + .0009); uv.push(i/N, j/N); }
    for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const a = base + j*(N+1) + i; idx.push(a, a+1, a+N+1, a+N+1, a+1, a+N+2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.MeshBasicMaterial({map:_anBlushT, transparent:true, depthWrite:false, side:THREE.DoubleSide, polygonOffset:true, polygonOffsetFactor:-4, polygonOffsetUnits:-4});
  return {geo:g, mat:m};
}
// 顔の凹凸: 目の高さがへこんで見えないように前へ出し、口元は少し引いて、鼻先だけ小さく残す。e は目の中心と奥行き
function _anDepth(e, x, y, z){
  if(!e) return z;
  const w = Math.max(0, Math.min(1, (z - e.z + .045)/.03)); if(!w) return z;
  const g = t=> t < 1 ? (1 - t*t)*(1 - t*t) : 0, fx = 1 - Math.max(0, Math.min(1, (Math.abs(x) - .045)/.04));
  return z + w*(.0085*g(Math.abs(y - e.cy)/.05)*fx - .0042*g(Math.abs(y - e.cy + .05)/.024)*g(Math.abs(x)/.04) + .0028*g(Math.hypot(x/.011, (y - e.cy + .027)/.012)));
}
// 口: ふだんは閉じた一本線（右の端が少し上がる）。開くと、上がほぼまっすぐで下が丸い形。pts は顔の肌の点 [x,y,z]、ly は口の高さ
function _anMouthZ(pts, ly){
  const near = pts.filter(p=> p[2] > .025 && Math.abs(p[0]) < .05 && Math.abs(p[1] - ly) < .045);
  return (x, y)=>{ let w = 0, z = 0; for(const p of near){ const d = (p[0]-x)*(p[0]-x) + (p[1]-y)*(p[1]-y) + 4e-6, k = 1/(d*d*d); w += k; z += p[2]*k; } return w ? z/w : .08; };
}
function _anMouth(ly, zAt, open){
  const N = 16, hw = .0265, parts = [];
  const strip = (color, lift, top, bot, half, rows)=>{ const pos = [], idx = [], R = rows || 1;
    for(let k=0;k<=N;k++){ const u = k/N*2 - 1, x = u*half, t = top(u), b = bot(u); for(let j=0;j<=R;j++){ const y = t + (b - t)*j/R; pos.push(x, y, zAt(x, y) + lift); } }
    for(let k=0;k<N;k++) for(let j=0;j<R;j++){ const a = k*(R+1) + j; idx.push(a, a+1, a+R+1, a+R+1, a+1, a+R+2); }
    parts.push({pos, idx, color}); };
  const thick = (u, t)=> t*(1 - u*u*.75);
  if(open){
    const top = u=> ly + .0058 + .0007*u + .0006*u*u, low = u=> top(u) - .0222*Math.pow(Math.max(0, 1 - u*u), .62);
    strip(0x8e2a34, .0022, top, low, hw, 8);
    strip(0xf2848c, .0027, u=> low(u*.62) + .0062*Math.max(0, 1 - u*u), u=> low(u*.62) + .0004, hw*.62, 3);
    strip(0x5a2028, .0031, u=> top(u) + thick(u, .0009), u=> top(u) - thick(u, .0007), hw);
    strip(0x8a3a3c, .0031, u=> low(u) + thick(u, .0007), u=> low(u) - thick(u, .0004), hw);
  }else{
    const line = u=> ly + .0022*u*u - .0006 + .0022*Math.pow(Math.max(0, u), 3);
    strip(0x5a2028, .0026, u=> line(u) + thick(u, .0009) + .00015, u=> line(u) - thick(u, .0008) - .00015, hw);
  }
  return parts;
}
// 口の開け閉め（村人・巫女）: ふだんは閉じ、手を振るあいだは開き、話すあいだは開け閉めする
function _anMouthSet(o, wave){
  let M = o._mouth;
  if(!M){ M = o._mouth = {open:[], shut:[], on:false}; o.g.traverse(n=>{ if(!n.isMesh || !n.material) return; if(n.material.name === 'anOpen') M.open.push(n); else if(n.material.name === 'anShut') M.shut.push(n); }); }
  const on = !!wave || (!!o.talking && Math.sin(performance.now()*.019 + (o.ph || 0)) > -.25);
  for(const m of M.open) m.visible = on; for(const m of M.shut) m.visible = !on;
}
function _anMouthMat(c){ const col = new THREE.Color(c); return new THREE.MeshLambertMaterial({color:col, emissive:col.clone().multiplyScalar(.35), side:THREE.DoubleSide, polygonOffset:true, polygonOffsetFactor:-4, polygonOffsetUnits:-4}); }
