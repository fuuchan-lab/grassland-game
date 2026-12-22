// ===== 水辺（patch67 が index.html に差し込む）: 打ち寄せる波・流れる川・川辺の葦とガマ・波の音 =====
const WAVE_T = 7.5;                                                    // 波が打ち寄せる周期（秒）
// --- 浜に沿った帯を作り、その上を波頭と泡が岸へ走る ---
const surfMat = new THREE.ShaderMaterial({
  transparent:true, depthWrite:false, side:THREE.DoubleSide, fog:true,
  uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {uTime:{value:0}, uDay:{value:1}}]),
  vertexShader: `attribute float aD, aU; uniform float uTime; varying float vD, vU, vA, vB;
    #include <fog_pars_vertex>
    float crest(float t){ float p = fract(t); return mix(19., -3.2, pow(p, 1.25)); }
    void main(){ vD = aD; vU = aU; float t = uTime/${WAVE_T.toFixed(2)} + .06*sin(aU*.045) + .03*sin(aU*.13 + 2.);
      vA = crest(t); vB = crest(t + .5);
      vec3 p = position; float h = max(0., 1. - abs(aD - vA)/2.2), g = max(0., 1. - abs(aD - vB)/2.2);
      p.y += (h*h*smoothstep(-2., 6., vA)*.55 + g*g*smoothstep(-2., 6., vB)*.4)*(1. - smoothstep(12., 19., aD));
      vec4 mvPosition = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`,
  fragmentShader: `uniform float uTime, uDay; varying float vD, vU, vA, vB;
    #include <fog_pars_fragment>
    float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)))*43758.5453); }
    float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hs(i), hs(i+vec2(1,0)), f.x), mix(hs(i+vec2(0,1)), hs(i+vec2(1,1)), f.x), f.y); }
    float wave(float c, float n){
      float x = vD - c;                                                  // 正: 波頭より沖側
      float head = smoothstep(-.9, -.1, x)*(1. - smoothstep(.8, 2.6 + n*1.5, x));
      float trail = smoothstep(0., .5, x)*(1. - smoothstep(1., 6., x))*smoothstep(.52, .75, ns(vec2(vU*1.6, vD*1.9 - uTime*.4)));
      float fade = smoothstep(-3.3, -2., c)*(1. - smoothstep(12., 19., c));
      return (head*1.3 + trail*.75)*fade;
    }
    void main(){
      float n = ns(vec2(vU*.7, uTime*.6));
      float a = clamp(wave(vA, n) + wave(vB, n)*.75, 0., 1.);
      a += (1. - smoothstep(.2, 1.4, abs(vD - .2)))*(.35 + .25*sin(uTime*.84))*smoothstep(.35, .7, ns(vec2(vU*1.4, vD*2. + uTime*.3)));      // 波打ちぎわに残る泡
      a = clamp(a, 0., 1.)*(.72 + .28*ns(vec2(vU*3.1, vD*3.3 + uTime)));
      a *= 1. - smoothstep(16., 21., vD);
      if(a < .02) discard;
      gl_FragColor = vec4(vec3(.93, .97, 1.)*(.25 + .75*uDay), a*.97);
      #include <fog_fragment>
    }`
});
const SURF = {mesh:null, x:1e9, z:1e9};
function buildSurf(px, pz){
  const perp = {x:-SEA_DIR.z, z:SEA_DIR.x}, along = px*SEA_DIR.x + pz*SEA_DIR.z, lat = px*perp.x + pz*perp.z, U = 3, NU = 101, D = [-4,-3,-2.2,-1.5,-.8,0,.8,1.6,2.4,3.2,4,5,6,7,8,9,10,11.5,13,15,17,19,21];
  const at = (u, s)=>({x:perp.x*u + SEA_DIR.x*s, z:perp.z*u + SEA_DIR.z*s});
  const pos = [], ad = [], au = [], idx = [], ok = [];
  const base = Math.round(lat/U)*U, s0 = along - seaD(px, pz);
  for(let i=0;i<NU;i++){
    const u = base + (i - (NU-1)/2)*U; let shore = null, prev = null;
    for(let s = s0 - 45; s <= s0 + 45; s += 1.5){ const q = at(u, s), h = heightAt(q.x, q.z) - WATER; if(prev !== null && prev > 0 && h <= 0){ shore = s - 1.5 + 1.5*prev/(prev - h); if(seaD(q.x, q.z) > -40) break; } prev = h; }
    ok.push(shore !== null);
    for(const d of D){ const q = at(u, (shore === null ? s0 : shore) + d), y = Math.max(WATER, heightAt(q.x, q.z)) + .05; pos.push(q.x, y, q.z); ad.push(d); au.push(u); }
  }
  const W = D.length;
  for(let i=0;i<NU-1;i++){ if(!ok[i] || !ok[i+1]) continue; for(let j=0;j<W-1;j++){ const a = i*W + j, b = a + W; idx.push(a, b, a+1, a+1, b, b+1); } }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(ad, 1)); g.setAttribute('aU', new THREE.Float32BufferAttribute(au, 1)); g.setIndex(idx);
  if(SURF.mesh){ scene.remove(SURF.mesh); SURF.mesh.geometry.dispose(); }
  SURF.mesh = new THREE.Mesh(g, surfMat); SURF.mesh.frustumCulled = false; SURF.mesh.renderOrder = 3; scene.add(SURF.mesh); SURF.x = px; SURF.z = pz;
}
function surfTick(){
  surfMat.uniforms.uTime.value = performance.now()*.001; surfMat.uniforms.uDay.value = DAY;
  const x = player.pos.x, z = player.pos.z, near = Math.abs(seaD(x, z)) < 200;
  if(near && Math.hypot(x - SURF.x, z - SURF.z) > 30) buildSurf(x, z);
  if(SURF.mesh) SURF.mesh.visible = near && waterMesh.visible;
}
// --- 川の流れ: 水面の模様と流れる泡の筋を、川の向き（下流＝海の方）へ動かす ---
function initRiverFlow(){
  const u = waterMat.uniforms;
  u.uDir = {value:new THREE.Vector2(SEA_DIR.x, SEA_DIR.z)}; u.uR = {value:new THREE.Vector3(R0, RA, RB)}; u.uRF = {value:new THREE.Vector4(RF1, RF2, RP1, RP2)}; u.uCoast = {value:SEA_COAST};
  waterMat.fragmentShader = 'uniform vec2 uDir; uniform vec3 uR; uniform vec4 uRF; uniform float uCoast;\n'
    + 'float fh(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1)))*43758.5453); }\n'
    + 'float fn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(fh(i), fh(i+vec2(1,0)), f.x), mix(fh(i+vec2(0,1)), fh(i+vec2(1,1)), f.x), f.y); }\n'
    + waterMat.fragmentShader
      .replace('vec3 V = normalize(cameraPosition - vWorld);', `
      float rs = dot(uDir, uv), rl = dot(vec2(-uDir.y, uDir.x), uv) - (uR.x + uR.y*sin(rs*uRF.x + uRF.z) + uR.z*sin(rs*uRF.y + uRF.w));
      float river = (1. - smoothstep(${(RIVER_W*.5).toFixed(1)}, ${(RIVER_W*.75).toFixed(1)}, abs(rl)))*(1. - smoothstep(uCoast - 60., uCoast - 5., rs));
      float foam = 0.;
      if(river > 0.){
        float mid = 1. - clamp(abs(rl)/${(RIVER_W*.6).toFixed(1)}, 0., 1.), sp = rs - uTime*(1.6 + 1.2*mid);        // 中ほどほど速い
        vec3 fa = texture2D(tNormal, vec2(rl*.11, sp*.05)).xyz*2.-1., fb = texture2D(tNormal, vec2(rl*.23 + .4, (rs - uTime*2.9)*.11)).xyz*2.-1.;
        vec2 tn = vec2((fa.x+fb.x)*.3, (fa.y+fb.y)*.3), dirN = vec2(-uDir.y, uDir.x)*tn.x + uDir*tn.y;
        n = normalize(mix(n, vec3(dirN.x, 1., dirN.y), river));
        foam = river*smoothstep(.66, .86, fn(vec2(rl*1.3, sp*.22)))*smoothstep(.35, .75, fn(vec2(rl*.5 + 7., sp*.6)));
      }
      vec3 V = normalize(cameraPosition - vWorld);`)
      .replace('gl_FragColor = col;', 'col.rgb = mix(col.rgb, vec3(.8,.9,.95)*light, foam*.55); col.a = max(col.a, foam*.6);\n      gl_FragColor = col;');
  waterMat.needsUpdate = true;
}
initRiverFlow();
// --- 葦（アシ）とガマ: 川と池の浅い岸辺に生える ---
function _reedMerge(parts){
  const pos = [], nor = [], col = [];
  for(const [geo, c] of parts){ const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = g.attributes.normal, C = new THREE.Color(c);
    for(let i=0;i<p.count;i++){ pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(C.r, C.g, C.b); } }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return out;
}
function _reedBlade(h, w, bend, ry, ox, oz){                              // 細長い葉: 上ほど細く、外へしなる
  const g = new THREE.PlaneGeometry(w, h, 1, 5), p = g.attributes.position;
  for(let i=0;i<p.count;i++){ const t = (p.getY(i) + h/2)/h; p.setX(i, p.getX(i)*(1 - t*.92)); p.setZ(i, bend*t*t); p.setY(i, h*t*(1 - .12*t*t*Math.min(1, Math.abs(bend)*2))); }
  g.computeVertexNormals(); g.rotateY(ry); g.translate(ox, 0, oz); return g;
}
const REED_GEO = (()=>{                                                    // 葦: 節のある細い茎に細い葉、先に赤茶色のふさふさした穂
  const parts = [];
  for(let k=0;k<6;k++){
    const a = k*2.4, r = .06 + .05*k, x = Math.cos(a)*r, z = Math.sin(a)*r, h = 1.7 + (k*37 % 10)*.09;
    parts.push([new THREE.CylinderGeometry(.008, .014, h, 5).translate(x, h/2, z), 0x9aa055]);
    for(let j=0;j<3;j++) parts.push([_reedBlade(.7 - j*.08, .05, .34, a + j*2.1, 0, 0).rotateX(0).translate(x, h*(.18 + j*.22), z), j % 2 ? 0x6f9a3a : 0x86ad48]);
    if(k % 3 !== 2) for(let j=0;j<9;j++){ const t = j/8, s = new THREE.ConeGeometry(.022*(1 - t*.5), .16, 4); s.rotateZ(.35 + .5*t); s.rotateY(j*2.4); s.translate(x + Math.cos(j*2.4)*.035*(1-t), h - .02 + t*.26, z - Math.sin(j*2.4)*.035*(1-t)); parts.push([s, j % 2 ? 0x8a5f55 : 0xa8806a]); }
  }
  return _reedMerge(parts);
})();
const CATTAIL_GEO = (()=>{                                                 // ガマ: まっすぐな茎に茶色いソーセージ形の穂、その上に細い雄花の穂
  const parts = [];
  for(let k=0;k<5;k++){
    const a = k*2.5 + .7, r = .05 + .06*k, x = Math.cos(a)*r, z = Math.sin(a)*r, h = 1.25 + (k*53 % 10)*.055;
    if(k < 3){
      parts.push([new THREE.CylinderGeometry(.01, .015, h, 6).translate(x, h/2, z), 0x7f9a48]);
      parts.push([new THREE.CylinderGeometry(.036, .036, .24, 9).translate(x, h + .12, z), 0x5e3618]);
      parts.push([new THREE.SphereGeometry(.036, 9, 4, 0, 6.3, 0, 1.57).translate(x, h + .24, z), 0x6b3f1e]);
      parts.push([new THREE.SphereGeometry(.036, 9, 4, 0, 6.3, 1.57, 1.57).translate(x, h, z), 0x4e2c12]);
      parts.push([new THREE.CylinderGeometry(.003, .011, .2, 5).translate(x, h + .36, z), 0xb89a58]);
    }
    for(let j=0;j<3;j++) parts.push([_reedBlade(h*(.85 + .12*j), .055, .12 + .1*j, a*1.7 + j*2.1, x, z), j % 2 ? 0x4f8a38 : 0x62993e]);
  }
  return _reedMerge(parts);
})();
const reedU = {value:0};
const reedMat = new THREE.MeshLambertMaterial({vertexColors:true, side:THREE.DoubleSide, emissive:0x10140a});
reedMat.onBeforeCompile = s=>{ s.uniforms.uSway = reedU;
  s.vertexShader = 'uniform float uSway;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    float ph = uSway*1.6 + instanceMatrix[3].x*.31 + instanceMatrix[3].z*.23;
    transformed.x += sin(ph)*.05*position.y*position.y; transformed.z += cos(ph*.83)*.035*position.y*position.y;`); };
function buildChunkReeds(cx, cz){
  const x0 = cx*CHUNK, z0 = cz*CHUNK, A = [], B = [], hf = (a, b)=>{ const v = Math.sin(a*12.9898 + b*78.233)*43758.5453; return v - Math.floor(v); };
  for(let i=0;i<CHUNK;i+=1.3) for(let j=0;j<CHUNK;j+=1.3){
    const x = x0 + i + hf(x0+i, z0+j)*1.1, z = z0 + j + hf(z0+j, x0+i)*1.1;
    const clump = Math.sin(x*.19 + Math.sin(z*.11)*2)*Math.sin(z*.17 + Math.cos(x*.13)*2); if(clump < .12) continue;     // ところどころに群れて生える
    if(seaD(x, z) > -45) continue;
    if(!(riverLat(x, z) < RIVER_W*1.05) && !pondsNear(x, z).some(p=> pondD(p, x, z) < p.r*1.15)) continue;
    const d = WATER - heightAt(x, z); if(d < -.22 || d > .55) continue;
    if(hf(x, z) > .62) continue;
    const cat = Math.sin(x*.047 + 3)*Math.sin(z*.053 + 1) > 0;
    (cat ? B : A).push({x, z, y:heightAt(x, z) - .05, ry:hf(z, x)*6.28, s:.8 + hf(x+7, z)*.45});
  }
  const out = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
  for(const [geo, list] of [[REED_GEO, A], [CATTAIL_GEO, B]]){ if(!list.length) continue;
    const im = new THREE.InstancedMesh(geo, reedMat, list.length);
    list.forEach((t, k)=>{ q.setFromEuler(e.set(0, t.ry, 0)); im.setMatrixAt(k, m.compose(p.set(t.x, t.y, t.z), q, s.setScalar(t.s))); });
    im.frustumCulled = false; out.push(im); }
  return out;
}
function shoreTick(dt, t){ surfTick(); reedU.value = t; }
