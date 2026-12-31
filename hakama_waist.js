  // 腰まわり: 着物の胴の太さを高さごとに測り、そこへ少しだけ余裕をもたせて巻く（上ほど締まる）
  const slice = y=>{ let a = 0, z0 = 9, z1 = -9; for(let i=0;i<body.length;i+=3){ if(Math.abs(body[i+1] - y) > .045*sc) continue; const x = Math.abs(body[i] - cx); if(x > .22*sc) continue; a = Math.max(a, x); z0 = Math.min(z0, body[i+2]); z1 = Math.max(z1, body[i+2]); }
    return a ? {a, b:(z1 - z0)/2, c:(z0 + z1)/2} : {a:.15*sc, b:.12*sc, c:cz}; };
  const ring = (y, m, fold)=>{ const s = slice(y); return {y, a:s.a + m, b:s.b + m, c:s.c, fold}; };
  const R = [ring(yTop + .01, -.022*sc, 0), ring(yTop - .05*sc, -.01*sc, .006), ring(hips.y + .08*sc, .01, .012), ring(hips.y - .02*sc, .02, .022)];      // 腰の紐の高さは、胴より細く締める
  R.push({y:yCro, a:Math.max(R[3].a, .185*sc), b:Math.max(R[3].b, .13*sc), c:R[3].c, fold:.03});
  if(red){ const last = R[R.length-1], hem = yAnk + .085;      // 緋袴: 切れ込みのない、ひと続きの裾。足元が見える丈
    for(const [t, fa, fb] of [[.33, 1.12, 1.16], [.66, 1.24, 1.34], [1, 1.36, 1.52]]) R.push({y:yCro + (hem - yCro)*t, a:last.a*fa, b:last.b*fb, c:last.c, fold:.03 + t*.04}); }
  else R.push({y:yCro - .11*sc, a:R[4].a*1.04, b:R[4].b*1.02, c:R[4].c, fold:.035});      // 侍の馬乗袴: またの下まで重ねて、すき間をふさぐ
  { // 着物の胴を袴の内側へ収め、紐のすぐ上もくびれさせる（裾が袴の外へ出ない）
    const at = y=>{ let j = 0; while(j < R.length - 2 && y < R[j+1].y) j++; const p = R[j], q = R[j+1], u = Math.max(0, Math.min(1, (p.y - y)/(p.y - q.y || 1))); return {a:p.a + (q.a - p.a)*u, b:p.b + (q.b - p.b)*u, c:p.c + (q.c - p.c)*u}; }, V = new THREE.Vector3(), top = R[0].y, up = .13*sc;
    g.traverse(n=>{ if(!n.isSkinnedMesh || !n.geometry.index) return; const ms = [].concat(n.material), G0 = n.geometry, qs = G0.groups.length ? G0.groups : [{start:0, count:G0.index.count, materialIndex:0}]; if(!qs.some(q=> /Tops/.test((ms[q.materialIndex] || {}).name || ''))) return;
      const G = n.geometry = G0.clone(); G.setAttribute('position', G0.attributes.position.clone());
      const P = G.attributes.position, SI = G.attributes.skinIndex, SW = G.attributes.skinWeight, idx = G.index.array, done = new Set(), inv = new THREE.Matrix4().copy(n.matrixWorld).invert();
      for(const q of qs){ if(!/Tops/.test((ms[q.materialIndex] || {}).name || '')) continue;
        for(let k=q.start;k<q.start+q.count;k++){ const i = idx[k]; if(done.has(i)) continue; done.add(i);
          let bi = 0, bw = -1; for(let j=0;j<4;j++){ const w = SW.array[i*4+j]; if(w > bw){ bw = w; bi = SI.array[i*4+j]; } }
          if(/Arm|Hand|Thumb|Index|Middle|Ring|Little|Shoulder/.test(n.skeleton.bones[bi].name)) continue;
          V.fromBufferAttribute(P, i).applyMatrix4(n.matrixWorld); if(V.y > top + up || Math.abs(V.x - cx) > .26*sc) continue;
          const s = at(Math.min(V.y, top)), ex = (V.x - cx)/s.a, ez = (V.z - s.c)/s.b, r = Math.hypot(ex, ez); if(r <= .9) continue;
          const w = V.y <= top ? 1 : 1 - (V.y - top)/up, m = 1 + (.9/r - 1)*w*w; V.x = cx + (V.x - cx)*m; V.z = s.c + (V.z - s.c)*m;
          V.applyMatrix4(inv); P.setXYZ(i, V.x, V.y, V.z); } }
      P.needsUpdate = true; });
    g.traverse(n=>{ if(n.isMesh && !n.isSkinnedMesh && n.material.color && n.material.color.getHex() === 0x3d4c5e) n.visible = false; });      // 男性の太い帯は、袴の下になるので出さない
  }
  const band = (rings, m, rep)=>{ const N = 48, pos = [], uv = [], idx = [];
    rings.forEach((r, j)=>{ for(let i=0;i<=N;i++){ const f = i/N*Math.PI*2, sx = Math.sin(f), sz = Math.cos(f), k = 1 + (sz > -.3 ? r.fold*Math.sin(f*14) : 0);
      pos.push(cx + Math.sign(sx)*Math.pow(Math.abs(sx), .82)*(r.a + m)*k, r.y, r.c + Math.sign(sz)*Math.pow(Math.abs(sz), .82)*(r.b + m)*k); uv.push(i/N*(rep || 1), 1 - j/(rings.length - 1)); } });
    for(let j=0;j<rings.length-1;j++) for(let i=0;i<N;i++){ const o = j*(N+1) + i; idx.push(o, o+N+1, o+1, o+1, o+N+1, o+N+2); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); return geo; };
  const put = (geo, m)=>{ const me = new THREE.Mesh(toLocal(geo, hb), m); me.frustumCulled = false; hb.add(me); };
  put(band(R, 0, 2), mat);
  if(!red){
//LEGS
  }
  // 腰の紐: 袴と同じ色。巫女は白い上指糸を見せて前で蝶結び、侍は十文字に結ぶ
  const him = new THREE.MeshLambertMaterial({color:red ? 0xb3211a : 0x232a46, emissive:red ? 0x2a0503 : 0x06080f, side:THREE.DoubleSide}), line = new THREE.MeshLambertMaterial({color:red ? 0xf4f0e8 : 0x10131f, emissive:red ? 0x333028 : 0x000000, side:THREE.DoubleSide});
  const top = R[0], at = y=>({y, a:top.a, b:top.b, c:top.c, fold:0});
  put(band([at(yTop + .03*sc), at(yTop - .028*sc)], .006), him); put(band([at(yTop + .0025), at(yTop - .0025)], .008), line);
  const front = top.c + top.b + .012;
  const box = (w, hh, d, x, y, z, rz, m)=>{ const geo = new THREE.BoxGeometry(w, hh, d); geo.rotateZ(rz); geo.translate(x, y, z); put(geo, m || him); };
  if(red){ box(.045*sc, .04*sc, .022, cx, yTop, front, 0);
    for(const s of [-1,1]){ const loop = new THREE.TorusGeometry(.028*sc, .009*sc, 6, 14); loop.scale(1.35, .62, 1); loop.rotateZ(s*.3); loop.translate(cx + s*.052*sc, yTop + .008*sc, front + .004); put(loop, him);
      const end = new THREE.BoxGeometry(.022*sc, .15*sc, .006); end.translate(0, -.075*sc, 0); end.rotateZ(s*.16); end.translate(cx + s*.01*sc, yTop - .012*sc, front + .01); put(end, him); } }
  else { box(.11*sc, .024*sc, .018, cx, yTop, front, 0); box(.028*sc, .082*sc, .02, cx, yTop - .006*sc, front + .003, 0); box(.026*sc, .022*sc, .026, cx, yTop, front + .006, 0, line); }
  // 白い足袋: 足首から先の肌を、足袋の色に分ける
  { const white = new THREE.MeshLambertMaterial({color:0xf6f5f0, emissive:0x3a3a36, skinning:true}), limit = yAnk + .02, V = new THREE.Vector3(), list = [];
    g.traverse(n=>{ if(n.isSkinnedMesh && n.geometry.index && [].concat(n.material).some(m=> /Body_00_SKIN/.test(m.name || ''))) list.push(n); });
    for(const n of list){ const ms = [].concat(n.material), G0 = n.geometry, qs = G0.groups.length ? G0.groups : [{start:0, count:G0.index.count, materialIndex:0}], idx = G0.index.array.slice(), P = G0.attributes.position, sock = []; n.updateMatrixWorld(true);
      for(const q of qs){ if(!/Body_00_SKIN/.test((ms[q.materialIndex] || {}).name || '')) continue;
        for(let k=q.start;k<q.start+q.count;k+=3){ let low = true; for(let j=0;j<3;j++) if(V.fromBufferAttribute(P, idx[k+j]).applyMatrix4(n.matrixWorld).y > limit){ low = false; break; } if(!low) continue; sock.push(idx[k], idx[k+1], idx[k+2]); idx[k+1] = idx[k+2] = idx[k]; } }
      if(!sock.length) continue;
      const part = index=>{ const geo = new THREE.BufferGeometry(); for(const [k, a] of Object.entries(G0.attributes)) geo.setAttribute(k, a); geo.setIndex(index); return geo; };
      const body = part(new THREE.BufferAttribute(idx, 1)); body.groups = G0.groups; body.morphAttributes = G0.morphAttributes; n.geometry = body;
      const tabi = new THREE.SkinnedMesh(part(sock), white); tabi.frustumCulled = false; tabi.position.copy(n.position); tabi.quaternion.copy(n.quaternion); tabi.scale.copy(n.scale); n.parent.add(tabi); tabi.bind(n.skeleton, n.bindMatrix); } }
  // 背中の腰板（かたい板。少し明るい色）
  const bp = new THREE.BoxGeometry(.19*sc, .1*sc, .015); bp.translate(cx, yTop - .02*sc, top.c - top.b - .018); put(bp, new THREE.MeshLambertMaterial({color:red ? 0xb31d16 : 0x4a5276}));
  if(red) for(const n of ['J_Bip_L_Foot', 'J_Bip_R_Foot']){ const bone = bones[n]; if(!bone) continue; const p = bone.getWorldPosition(new THREE.Vector3());      // 草履と、赤い鼻緒
    const add = (geo, color)=> bone.add(new THREE.Mesh(toLocal(geo, bone), new THREE.MeshLambertMaterial({color, emissive:0x141008})));
    add(new THREE.BoxGeometry(.105*sc, .026, .25*sc).translate(p.x, .013, p.z + .06*sc), 0xc9a86a);
    for(const s of [-1,1]) add(new THREE.BoxGeometry(.012, .012, .085*sc).rotateY(s*.5).translate(p.x + s*.021*sc, .085*sc, p.z + .12*sc), 0xc4231b); }
