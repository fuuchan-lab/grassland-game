  // 刃: 両刃。中ほどに少し厚みを残し、左右の刃先へ向かって薄くなる断面（面を分けて光を拾う）。先は細く尖る
  const L1 = .42, L2 = .84, Y = [0, .14, .28, L1, .49, .56, .63, .69, .75, .8];
  const wAt = y=> y <= L1 ? .047 - .003*y/L1 : .044*(1 - Math.pow((y - L1)/(L2 - L1), 1.7)), tAt = y=> .0048*(y <= L1 ? 1 : 1 - .6*(y - L1)/(L2 - L1));
  const ring = y=>{ const w = wAt(y), t = tAt(y), m = Math.min(.011, w*.4); return [[w,0], [w*.7,t*.5], [m,t], [-m,t], [-w*.7,t*.5], [-w,0], [-w*.7,-t*.5], [-m,-t], [m,-t], [w*.7,-t*.5]].map(p=> [p[0], y, p[1]]); };
  const tri = geo=>{ const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(geo, 3)); q.computeVertexNormals(); return q; };
  const bp = [], ep = [], tip = [0, L2, 0];                                  // ep: 研いだ刃先の面（鏡のように光る）
  for(let i=0;i<Y.length;i++){ const a = ring(Y[i]), b = i + 1 < Y.length ? ring(Y[i + 1]) : null;
    for(let k=0;k<10;k++){ const n = (k + 1)%10, o = k === 0 || k === 4 || k === 5 || k === 9 ? ep : bp; if(b) o.push(...a[k], ...a[n], ...b[n], ...a[k], ...b[n], ...b[k]); else o.push(...a[k], ...a[n], ...tip); } }
  const hone = new THREE.MeshStandardMaterial({color:0xffffff, metalness:1, roughness:.07, envMap:swordEnv, envMapIntensity:1.9, emissive:0x1a2028});
  steel.roughness = .16; steel.envMapIntensity = 1.45;
  for(const [geo, mat] of [[bp, steel], [ep, hone]]){ const m = new THREE.Mesh(tri(geo), mat); m.position.y = .02; g.add(m); }
  // きらり: 振ると刃元から切っ先へ光が走る。構えている間も、ときどき光る
  const gcv = document.createElement('canvas'); gcv.width = gcv.height = 64; const gx = gcv.getContext('2d');
  const rg = gx.createRadialGradient(32,32,0,32,32,14); rg.addColorStop(0,'rgba(255,255,255,1)'); rg.addColorStop(1,'rgba(190,225,255,0)'); gx.fillStyle = rg; gx.fillRect(0,0,64,64);
  gx.fillStyle = 'rgba(255,255,255,.9)'; for(const [dx, dy] of [[31,1.6],[1.6,31]]){ gx.beginPath(); gx.moveTo(32-dx,32); gx.lineTo(32,32-dy); gx.lineTo(32+dx,32); gx.lineTo(32,32+dy); gx.fill(); }
  const glint = new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(gcv), transparent:true, opacity:0, depthWrite:false, blending:THREE.AdditiveBlending}));
  glint.scale.setScalar(.14); glint.frustumCulled = false;
  glint.onBeforeRender = ()=>{ const p = _bl.pp, swing = p > .3 && p < .72, u = swing ? (p - .3)/.42 : (performance.now()/1000 % 3.6)/.5;
    const a = u < 1 ? Math.sin(Math.PI*u) : 0; glint.material.opacity = swing ? a : a*.75; if(a > 0){ const y = .08 + .74*u; glint.position.set(wAt(Math.min(y, .8))*.8, y + .02, .004); } };
  g.add(glint);
  for(const sg of [-1,1]){                                             // 樋（中央の溝）
    const f = [], P = y=> [y < .62 ? .006 : .006*(.66 - y)/.04, y, sg*(tAt(y) + .0003)], ys = [.06, .28, L1, .56, .62, .66];
    for(let i=0;i+1<ys.length;i++){ const a = P(ys[i]), b = P(ys[i + 1]), al = [-a[0], a[1], a[2]], bl = [-b[0], b[1], b[2]]; if(sg > 0) f.push(...al, ...a, ...b, ...al, ...b, ...bl); else f.push(...a, ...al, ...bl, ...a, ...bl, ...b); }
    const m = new THREE.Mesh(tri(f), groove); m.position.y = .02; g.add(m);
  }
