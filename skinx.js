// ===== スキンの追加（patch77）: 頭に合う帽子とヘッドホン・靴下・ジャケット・スカート丈 =====
// ※ 前のほうのコードから呼ばれるので、関数宣言と var だけで書く（var に初期値は付けない）
var _xl;
function xLook(){ return Object.assign({sockColor:'#f4f4f2', sockLen:0, jacket:'#2b3a55', shirt:'#f4f4f2', jackSkirt:true, skirtLen:100}, _xl || {}); }
function xSet(k, v){ _xl = xLook(); _xl[k] = v; saveAvatar(); for(const id in skinRigs) applyOutfit(skinRigs[id]); refreshAvatarUI(); }

// ---- 頭の大きさ: 顔と髪の頂点から、高さごとの幅と奥行きを測る ----
function headFit(rig){
  if(rig._hf !== undefined) return rig._hf;
  const D = rig.D, m = rig.root.children.find(c=>c.isSkinnedMesh); if(!D || !m) return null;
  const P = m.geometry.attributes.position, idx = m.geometry.index.array;
  const verts = re=>{ const s = new Set(); D.mats.forEach((mt, i)=>{ if(!re.test(mt.n) || /PONY/i.test(mt.n)) return; const g = D.groups[i]; for(let q=g[0]; q<g[0]+g[1]; q++) s.add(idx[q]); }); return Array.from(s); };
  const hair = verts(/HAIR/), face = verts(/Face_00_SKIN/), iris = verts(/EyeIris/);
  if(!hair.length || !face.length || !iris.length) return rig._hf = null;
  let eye = 0; for(const v of iris) eye += P.getY(v); eye /= iris.length;
  let top = -9; for(const v of hair) top = Math.max(top, P.getY(v));
  const pct = (a, p)=> a.length ? a.sort((x, y)=> x - y)[Math.min(a.length - 1, Math.floor(a.length*p))] : 0;
  const at = (list, y)=>{ const x = [], z = []; for(const v of list) if(Math.abs(P.getY(v) - y) < .014){ x.push(Math.abs(P.getX(v))); z.push(P.getZ(v)); } return {w:pct(x, .92), z0:pct(z.slice(), .05), z1:pct(z, .95)}; };
  const base = eye + .06, h = at(hair, base), f = at(face, base), z0 = Math.min(h.z0, f.z0), z1 = Math.max(h.z1, f.z1);
  const earY = eye - .004, fw = at(face, earY).w, hw = at(hair, earY).w;
  const H = [0, 0, 0]; for(let b = rig.by.head; b && b !== rig.root; b = b.parent){ H[0] += b.position.x; H[1] += b.position.y; H[2] += b.position.z; }
  return rig._hf = {base, top, earY, w:Math.max(h.w, f.w), d:(z1 - z0)/2, zc:(z0 + z1)/2, ear:Math.max(fw, Math.min(hw, fw + .022)), H};
}
// 帽子をかぶっているあいだ、帽子の内側より外へ出る髪を内側へ収める（ポニーテールはそのまま）
function xHairUnderHat(rig){
  const F = headFit(rig); if(!F) return;
  if(!rig._hatU){
    const U = rig._hatU = {uHatOn:{value:0}, uHatC:{value:new THREE.Vector3(0, F.base, F.zc)}, uHatR:{value:new THREE.Vector3(F.w*1.03, F.top - F.base + .006, F.d*1.03)}};
    rig.D.mats.forEach((mt, i)=>{ if(!/HAIR/i.test(mt.n) || /PONY/i.test(mt.n)) return; const mat = rig.mats[i];
      mat.onBeforeCompile = sh=>{ Object.assign(sh.uniforms, U);
        sh.vertexShader = 'uniform float uHatOn; uniform vec3 uHatC; uniform vec3 uHatR;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
          if(uHatOn > .5 && transformed.y > uHatC.y - .006){ vec3 hd = (transformed - uHatC)/uHatR; float hl = length(vec3(hd.x, max(hd.y, 0.), hd.z)); if(hl > .94) transformed = uHatC + (transformed - uHatC)*(.94/hl); }`); };
      mat.needsUpdate = true; });
  }
  rig._hatU.uHatOn.value = accHat ? 1 : 0;
}

// ---- 靴下: 体の肌の面をほんの少しふくらませて重ね、長さより上は描かない ----
function xSocks(rig){
  const L = xLook(), main = rig.root.children.find(c=>c.isSkinnedMesh); if(!main) return;
  if(!rig._sock){
    if(!(L.sockLen > 0)) return;
    const D = rig.D, gi = D.mats.findIndex(mt=>/_Body_/.test(mt.n)); if(gi < 0) return;
    const g0 = main.geometry, I = g0.index.array, P = g0.attributes.position, gr = D.groups[gi], ix = [];
    for(let q=gr[0]; q<gr[0]+gr[1]; q+=3) if(Math.min(P.getY(I[q]), P.getY(I[q+1]), P.getY(I[q+2])) < .78) ix.push(I[q], I[q+1], I[q+2]);
    const g = new THREE.BufferGeometry(); for(const a of ['position', 'normal', 'skinIndex', 'skinWeight']) g.setAttribute(a, g0.attributes[a]); g.setIndex(ix);
    const U = {uSockTop:{value:0}}, mat = new THREE.MeshLambertMaterial({skinning:true, side:THREE.DoubleSide});
    mat.onBeforeCompile = sh=>{ Object.assign(sh.uniforms, U);
      sh.vertexShader = 'varying float vSockY;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vSockY = position.y; transformed += normalize(normal)*.0028;');
      sh.fragmentShader = 'uniform float uSockTop; varying float vSockY;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n if(vSockY > uSockTop) discard;\n').replace('#include <color_fragment>', '#include <color_fragment>\n if(vSockY > uSockTop - .014) diffuseColor.rgb *= .86;'); };
    const s = new THREE.SkinnedMesh(g, mat); s.frustumCulled = false; rig.root.add(s); s.bind(main.skeleton, main.matrixWorld); rig._sock = {m:s, U};
  }
  const s = rig._sock; s.m.visible = L.sockLen > 0; s.U.uSockTop.value = .09 + .58*L.sockLen/100;
  s.m.material.color.set(L.sockColor); s.m.material.emissive.set(L.sockColor).multiplyScalar(.2);
}

// ---- スカート丈（制服）: ウエストの位置はそのままで、丈だけを伸び縮みさせる ----
function xSkirtLen(rig){
  if(!rig.D.nb) return; const k = xLook().skirtLen/100;
  for(const name of ['blazer', 'sailorW', 'sailorB', 'jacket']){
    const p = rig.pieces[name]; if(!p) continue; const gi = Object.keys(p.mats).indexOf('TARTAN'); if(gi < 0) continue;
    const g = p.mesh.geometry, P = g.attributes.position;
    if(!p._sk0){ if(k === 1) continue; const gr = g.groups[gi], set = new Set(); for(let q=gr.start; q<gr.start+gr.count; q++) set.add(g.index.array[q]);
      let top = -9, low = 9, zc = 0; const v = Array.from(set); for(const i of v){ top = Math.max(top, P.getY(i)); low = Math.min(low, P.getY(i)); zc += P.getZ(i); }
      p._sk0 = {v, top, low, zc:zc/v.length, p0:v.map(i=> [P.getX(i), P.getY(i), P.getZ(i)]), k:1}; }
    const S = p._sk0; if(S.k === k) continue; S.k = k;
    S.v.forEach((i, j)=>{ const [x, y, z] = S.p0[j], f = (S.top - y)/(S.top - S.low), w = 1 + Math.max(0, k - 1)*.28*f; P.setXYZ(i, x*w, S.top - (S.top - y)*k, S.zc + (z - S.zc)*w); });
    P.needsUpdate = true; if(typeof _sk !== 'undefined') _sk.st.delete(p);
  }
}

// ---- ジャケット: 中のシャツ（ブレザーの型紙）の上に、前を開けた上着を重ねて羽織る ----
function xJacket(rig){
  const p = rig.pieces.jacket; if(!p) return; const L = xLook(), fem = !!rig.D.nb, on = p.mesh.visible;
  if(!rig._jk){
    if(!on) return;
    const g0 = p.mesh.geometry, P = g0.attributes.position, keys = Object.keys(p.mats), ix = []; let top = -9, zc = 0, n = 0;
    g0.groups.forEach((gr, i)=>{ if(!/BLAZER/.test(keys[i])) return; for(let q=gr.start; q<gr.start+gr.count; q++){ const v = g0.index.array[q]; ix.push(v); top = Math.max(top, P.getY(v)); zc += P.getZ(v); n++; } });
    const g = new THREE.BufferGeometry(); for(const a of ['position', 'normal', 'skinIndex', 'skinWeight']) g.setAttribute(a, g0.attributes[a]); g.setIndex(ix);
    const U = {uTop:{value:top}, uZc:{value:zc/n}}, mat = new THREE.MeshLambertMaterial({skinning:true, side:THREE.DoubleSide});
    mat.onBeforeCompile = sh=>{ Object.assign(sh.uniforms, U);
      sh.vertexShader = 'varying vec3 vJk;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vJk = position; transformed += normalize(normal)*.011; transformed.y -= max(0., 1.02 - position.y)*.45;');
      sh.fragmentShader = 'uniform float uTop; uniform float uZc; varying vec3 vJk;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        float jo = .04 + max(0., uTop - vJk.y)*.075;
        if(vJk.z > uZc){ if(abs(vJk.x) < jo) discard; if(abs(vJk.x) < jo + .016) diffuseColor.rgb *= .68; }`); };
    const s = new THREE.SkinnedMesh(g, mat); s.frustumCulled = false; rig.root.add(s); s.bind(p.mesh.skeleton, p.mesh.matrixWorld); rig._jk = s;
    // 中の型紙も、前の開き以外は上着の色にする（重なりのすき間から違う色がのぞかないように）
    const C = rig._jkC = {uJc:{value:new THREE.Color()}};
    for(const k in p.mats){ if(!/BLAZER/.test(k)) continue; const m = p.mats[k];
      m.onBeforeCompile = sh=>{ Object.assign(sh.uniforms, U, C);
        sh.vertexShader = 'varying vec3 vJk;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vJk = position;');
        sh.fragmentShader = 'uniform float uTop; uniform float uZc; uniform vec3 uJc; varying vec3 vJk;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n if(!(vJk.z > uZc && abs(vJk.x) < .056 + max(0., uTop - vJk.y)*.075)){ diffuseColor.rgb = uJc; totalEmissiveRadiance = uJc*.2; }'); };
      m.needsUpdate = true; }
  }
  rig._jk.visible = on; if(!on) return;
  rig._jk.material.color.set(L.jacket); rig._jk.material.emissive.set(L.jacket).multiplyScalar(.2); rig._jkC.uJc.value.set(L.jacket);
  const skirt = fem && L.jackSkirt;
  for(const k in p.mats){ const m = p.mats[k];
    if(/BLAZER/.test(k)){ if(m.map){ m.map = m.emissiveMap = null; m.needsUpdate = true; } m.color.set(L.shirt); m.emissive.set(L.shirt); m.emissiveIntensity = .2; }
    else if(k === 'TARTAN'){ m.visible = skirt; if(skirt && design && design.blazer) setTex(m, DPAINT.tartan(design.blazer)); } }
  if(fem && !skirt) rig.D.mats.forEach((mt, i)=>{ if(/_Bottoms_/.test(mt.n)) rig.mats[i].visible = true; });
}
function xApply(rig){
  if(!rig || !rig.pieces || !rig.D) return;
  xSkirtLen(rig); xJacket(rig); xSocks(rig); xHairUnderHat(rig);
}

// ---- 帽子（頭に合わせて、深くかぶる）----
function buildHatMesh(kind, hm){
  const g = new THREE.Group(), F = hm.fit, R = F.w*1.05, Rz = F.d*1.05, base = F.base, Ry = F.top - F.base + .012;
  const M = (c, o)=> new THREE.MeshLambertMaterial(Object.assign({color:c, side:THREE.DoubleSide}, o || {}));
  const add = (geo, mat, x, y, z)=>{ const mesh = new THREE.Mesh(geo, mat); mesh.position.set(x, y, z); g.add(mesh); return mesh; };
  const dome = (mat)=>{ add(new THREE.SphereGeometry(1, 32, 16, 0, 6.2832, 0, 1.5708), mat, 0, 0, 0).scale.set(R, Ry, Rz); };
  if(kind === 'cap'){                                                    // 野球帽: 6枚はぎの帽体＋前だけのつば＋てっぺんのボタン
    const col = M(0x2a4a8c), dk = M(0x1c3568); dome(col);
    for(let i=0;i<6;i++){ const pts = []; for(let k=0;k<=12;k++){ const t = k/12*Math.PI/2, a = i*Math.PI/3; pts.push(new THREE.Vector3(Math.sin(a)*Math.cos(t)*R*1.004, Math.sin(t)*Ry*1.004, Math.cos(a)*Math.cos(t)*Rz*1.004)); } add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, .0016, 4), dk, 0, 0, 0); }
    add(new THREE.SphereGeometry(.012, 8, 6), col, 0, Ry, 0);
    const visor = add(new THREE.CylinderGeometry(1, 1, .007, 28, 1, false, -Math.PI/2, Math.PI), dk, 0, .002, 0); visor.scale.set(R*1.01, 1, Rz + .07); visor.rotation.x = .1;
    add(new THREE.CylinderGeometry(1, 1, .018, 32, 1, true), dk, 0, .007, 0).scale.set(R*1.006, 1, Rz*1.006);
  } else if(kind === 'hat'){                                             // フェドラ: つば・くぼんだ山・リボン
    const P = [[1.48,.014],[1.42,.002],[1.2,-.004],[1.05,0],[1.01,.012],[1,.05],[.96,.095],[.88,.13],[.74,.146],[.5,.132],[.26,.124],[0,.116]].map(a=> new THREE.Vector2(a[0], a[1]));
    const sy = Math.max(.8, (Ry + .016)/.132);
    add(new THREE.LatheGeometry(P, 36), M(0x4b4036), 0, 0, 0).scale.set(R, sy, Rz);
    add(new THREE.CylinderGeometry(1, 1, .032, 36, 1, true), M(0x8a1a2c), 0, .03*sy, 0).scale.set(R*1.02, 1, Rz*1.02);
  } else if(kind === 'santa'){                                           // サンタ帽: 先がたれ下がる赤い帽子＋白いふちと玉
    const red = M(0xc4161c); dome(red);
    const SEG = 24, RING = 16, pos = [], idx = [], spine = t=> [R*1.25*t*t, Ry*.55 + .19*t - .22*t*t, -.01 - .08*t*t];
    for(let i=0;i<=SEG;i++){ const t = i/SEG, p0 = spine(t), r = .016 + .74*Math.pow(1 - t, 1.3);
      for(let j=0;j<=RING;j++){ const a = j/RING*Math.PI*2; pos.push(p0[0] + R*r*Math.cos(a), p0[1] + R*r*.3*Math.sin(a), p0[2] + Rz*r*Math.sin(a)); } }
    for(let i=0;i<SEG;i++) for(let j=0;j<RING;j++){ const a = i*(RING+1) + j, b = a + RING + 1; idx.push(a, b, a+1, a+1, b, b+1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); add(geo, red, 0, 0, 0);
    const trim = add(new THREE.TorusGeometry(1, .16, 10, 36), M(0xf4f4f0), 0, .006, 0); trim.rotation.x = Math.PI/2; trim.scale.set(R*1.02, Rz*1.02, .14);
    const tip = spine(1); add(new THREE.SphereGeometry(.036, 14, 10), M(0xf8f8f4), tip[0] + .008, tip[1] - .012, tip[2]);
  }
  g.position.set(-hm.H[0], base - hm.H[1], F.zc - hm.H[2]); return g;
}
function applyHat(rig){
  if(!rig || !rig.by || !rig.by.head) return;
  if(rig.hatObj){ rig.by.head.remove(rig.hatObj); rig.hatObj = null; }
  if(!accHat) return; const F = headFit(rig); if(!F) return;
  rig.hatObj = buildHatMesh(accHat, {fit:F, H:F.H}); rig.by.head.add(rig.hatObj);
}

// ---- 操作欄 ----
function xRefreshUI(){
  const L = xLook(), fem = skinId === 'female', o = outfitFor(fem), $ = id=> document.getElementById(id); if(!$('sockcol')) return;
  $('sockcol').value = L.sockColor; $('socklen').value = L.sockLen;
  $('jackrow').style.display = o === 'jacket' ? '' : 'none'; $('jackcol').value = L.jacket; $('shirtcol').value = L.shirt;
  $('jackbtm').style.display = fem ? '' : 'none'; for(const b of $('jackbtm').children) b.classList.toggle('on', (b.dataset.sk === '1') === !!L.jackSkirt);
  $('skirtrow').style.display = fem && (o === 'blazer' || o === 'sailorW' || o === 'sailorB' || (o === 'jacket' && L.jackSkirt)) ? '' : 'none'; $('skirtlen').value = L.skirtLen;
}
{
  const $ = id=> document.getElementById(id);
  const on = (id, key, num)=>{ const el = $(id); el.addEventListener('click', e=> e.stopPropagation()); el.addEventListener('input', e=>{ e.stopPropagation(); xSet(key, num ? +el.value : el.value); }); };
  on('sockcol', 'sockColor'); on('socklen', 'sockLen', true); on('jackcol', 'jacket'); on('shirtcol', 'shirt'); on('skirtlen', 'skirtLen', true);
  for(const b of $('jackbtm').children) b.addEventListener('click', e=>{ e.stopPropagation(); xSet('jackSkirt', b.dataset.sk === '1'); });
  xRefreshUI();
}
