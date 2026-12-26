// ===== 炎の表現（patch104 が index.html に差し込む。焚き火・燃えている生物・寺院の灯明で使う）=====
// 参考: 下から上へ流れるノイズで形をゆらし、温度で色を付け（白黄→橙→赤）、面はいつもカメラに向ける。火の粉は粒で足す
//   https://codepen.io/timseverien/pen/BYJMRJ  /  https://github.com/Housz/ThreeVolumetricFire
var _fx = null;                                                        // 形と材質は一度だけ作って使い回す
function _fireArt(){
  if(_fx) return _fx;
  const uT = {value:0};
  const flame = new THREE.ShaderMaterial({uniforms:{uT}, transparent:true, depthWrite:false, side:THREE.DoubleSide,
    blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor,          // 昼の空の前でも白く飛ばない重ね方
    vertexShader:`uniform float uT; varying vec2 vUv; varying float vPh;
      void main(){ vUv = uv; vec3 c = (modelMatrix*vec4(0.,0.,0.,1.)).xyz; vPh = fract(c.x*.37 + c.z*.71 + c.y*.19)*20.;
        float sx = length(modelMatrix[0].xyz), sy = length(modelMatrix[1].xyz); vec3 v = cameraPosition - c, r = normalize(vec3(v.z, 0., -v.x) + vec3(1e-5,0.,0.));
        gl_Position = projectionMatrix*viewMatrix*vec4(c + r*position.x*sx + vec3(0., position.y*sy, 0.), 1.); }`,
    fragmentShader:`uniform float uT; varying vec2 vUv; varying float vPh;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ return .55*n(p) + .3*n(p*2.03) + .15*n(p*4.01); }
      void main(){ float t = uT + vPh, y = vUv.y, x = vUv.x - .5;
        float a1 = fbm(vec2(x*4.5, y*3.2 - t*2.4)), a2 = fbm(vec2(x*9. + 7., y*6.5 - t*4.1));
        x += (a1 - .5)*.42*y + (a2 - .5)*.14*y;
        float w = .38*sqrt(clamp(y*4.5, 0., 1.))*(1. - y*.8);                                              // しずく形
        float heat = (1. - abs(x)/max(w, .001))*(1.2 - y) + (a1 - .5)*1.3*(.25 + y) + (a2 - .5)*.7*y;
        float a = smoothstep(.04, .42, heat)*smoothstep(0., .07, y)*smoothstep(1., .7, y);
        vec3 col = mix(vec3(.6,.05,0.), vec3(1.,.34,.02), smoothstep(.08,.4,heat));
        col = mix(col, vec3(1.,.74,.14), smoothstep(.4,.7,heat)); col = mix(col, vec3(1.,.97,.78), smoothstep(.72,1.,heat));
        gl_FragColor = vec4(col*a*1.12, a*.86); }`});
  const ember = new THREE.ShaderMaterial({uniforms:{uT}, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
    vertexShader:`uniform float uT; varying float vA;
      void main(){ float s = position.x, u = fract(uT*(.45 + position.y*.5) + s); vA = (1. - u)*smoothstep(0., .1, u);
        vec3 p = vec3(sin(s*40. + u*6.)*(.1 + u*.3), u*1.8, cos(s*23. + u*5.)*(.1 + u*.3));
        vec4 mv = modelViewMatrix*vec4(p, 1.); gl_Position = projectionMatrix*mv; gl_PointSize = clamp(22./-mv.z, 1., 6.); }`,
    fragmentShader:`varying float vA; void main(){ if(length(gl_PointCoord - .5) > .5) discard; gl_FragColor = vec4(1., .55, .15, vA); }`});
  const eg = new THREE.BufferGeometry(), p = []; for(let i=0;i<22;i++) p.push(Math.random(), Math.random(), 0); eg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  _fx = {uT, flame, ember, quad:new THREE.PlaneGeometry(1,1).translate(0,.5,0), eg};
  return _fx;
}
const _fxTick = ()=>{ _fx.uT.value = performance.now()/1000 % 1000; };
// 幅 w・高さ h の炎（足もとが原点）。sparks で火の粉つき
function makeFire(w, h, sparks){
  const A = _fireArt(), g = new THREE.Group();
  for(const [dx, k] of [[0, 1], [.13, .7], [-.14, .62]]){ const m = new THREE.Mesh(A.quad, A.flame); m.position.set(dx*w, 0, dx*w*.6); m.scale.set(w*k, h*k, 1); m.frustumCulled = false; m.onBeforeRender = _fxTick; g.add(m); }
  if(sparks){ const s = new THREE.Points(A.eg, A.ember); s.position.y = h*.3; s.frustumCulled = false; s.onBeforeRender = _fxTick; g.add(s); }
  return g;
}
