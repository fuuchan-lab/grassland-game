// ===== 空と光 =====
// 空: 天頂の濃い青から地平の淡い色へのグラデーション、太陽のまわりの光のにじみ、朝夕は太陽の側の地平が赤く染まる。雲は太陽の側が明るい。
// 光: 日なたは太陽の高さで色が変わる（低いほど赤い）。日かげは青い空の光で照らされるので、少し青くなる。
// ※ updateSky がこの行より前に呼ぶので、関数宣言と var だけで書く
var _skyDome, _skyU;
function skyInit(){
  const C = ()=>({value:new THREE.Color()});
  _skyU = {uZen:C(), uHor:C(), uWarm:C(), uSunC:C(), uCloud:C(), uShade:C(), uSun:{value:new THREE.Vector3(0,1,0)}, uGlow:{value:0}, uVis:{value:1}, uTime:{value:0}};
  const mat = new THREE.ShaderMaterial({uniforms:_skyU, side:THREE.BackSide, depthWrite:false, fog:false,
    vertexShader:`varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader:`
      uniform vec3 uZen, uHor, uWarm, uSunC, uCloud, uShade, uSun; uniform float uGlow, uVis, uTime; varying vec3 vD;
      float hs(vec2 p){ p = fract(p*vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x*p.y); }
      float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(hs(i), hs(i+vec2(1,0)), f.x), mix(hs(i+vec2(0,1)), hs(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float v = 0.0, a = .5; for(int i=0;i<5;i++){ v += a*ns(p); p = mat2(1.6,1.2,-1.2,1.6)*p + 3.1; a *= .5; } return v; }
      void main(){
        vec3 d = normalize(vD); float h = clamp(d.y, 0.0, 1.0);
        vec3 col = mix(uHor, uZen, pow(h, .55));
        float az = max(dot(normalize(d.xz + 1e-5), normalize(uSun.xz + 1e-5)), 0.0);
        col = mix(col, uWarm, uGlow*pow(az, 2.0)*pow(1.0 - h, 3.0));                       // 朝焼け・夕焼けは太陽の側が濃い
        float m = max(dot(d, uSun), 0.0);
        col += uSunC*(pow(m, 8.0)*.12 + pow(m, 80.0)*.3)*uVis;                             // 太陽のまわりのにじみ
        col = mix(col, uSunC*1.25 + .15, smoothstep(.99950, .99972, m)*uVis);               // 太陽
        if(d.y > 0.0){
          vec2 uv = d.xz/(d.y + .16)*1.15 + vec2(uTime*.006, uTime*.0025);
          float n = fbm(uv), cov = smoothstep(.50, .76, n);
          if(cov > 0.0){
            float n2 = fbm(uv + normalize(uSun.xz + 1e-5)*.16);
            float lit = clamp((n - n2)*3.2 + .62 - smoothstep(.66, .9, n)*.35, 0.0, 1.0);   // 太陽の側の縁が明るく、厚いところは暗い
            vec3 c = mix(uShade, uCloud, lit) + uSunC*pow(m, 14.0)*(1.0 - cov)*.6*uVis;
            col = mix(col, c, cov*smoothstep(.0, .16, d.y)*.93);
          }
        }
        col = mix(uHor, col, smoothstep(-.02, .05, d.y));                                   // 地平線は霧の色とつなぐ
        gl_FragColor = vec4(col, 1.0);
      }`});
  _skyDome = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 24), mat); _skyDome.renderOrder = -10; _skyDome.frustumCulled = false; skyG.add(_skyDome);
}
function skyShade(elev, dir){
  if(!_skyDome) skyInit();
  const U = _skyU, glow = Math.max(0, 1 - Math.abs(elev - .04)/.3), set = (c, night, day, dusk, k)=> c.setHex(night).lerp(_tmp.setHex(day), DAY).lerp(_tmp.setHex(dusk), glow*k);
  sunDisc.visible = false; clouds.visible = false; _skyDome.visible = !underwater;
  // 太陽の光の色: 地平に近いほど大気を長く通るので赤く、高いほど白い
  const sunC = U.uSunC.value.setHex(0xff6a24).lerp(_tmp.setHex(0xffb060), smooth(0, .14, elev)).lerp(_tmp.setHex(0xffe2b8), smooth(.1, .4, elev)).lerp(_tmp.setHex(0xfff3e4), smooth(.35, .85, elev));
  if(elev >= 0){ sun.color.copy(sunC); sun.intensity = 1.32*smooth(-.01, .22, elev); }
  else { sun.color.setHex(0x9db2ff); sun.intensity = .55*smooth(0, .3, -elev); }
  // 日かげを照らす空の光（青い）と、地面からの照り返し
  hemi.intensity = .46 + .17*DAY + .2*glow;                   // 朝夕は日なたが弱いぶん、空の明かりを足して暗くなりすぎないように
  hemi.color.setHex(0x6f86c4).lerp(_tmp.setHex(0xa6c8ff), DAY).lerp(_tmp.setHex(0x9a8ec8), glow*.6);
  hemi.groundColor.setHex(0x151a14).lerp(_tmp.setHex(0x61683c), DAY);
  set(U.uZen.value, 0x060b1f, 0x3d7ad0, 0x3f5596, .65);
  set(U.uHor.value, 0x131d3a, 0xb4d8f0, 0xd9a4a0, .7);
  U.uWarm.value.setHex(0xff8a3c);
  set(U.uCloud.value, 0x222a44, 0xfffdf8, 0xffc08a, .85);
  set(U.uShade.value, 0x0e1428, 0xaab9d2, 0x80608c, .8);
  U.uSun.value.copy(dir); U.uGlow.value = glow*.95; U.uVis.value = smooth(-.05, .02, elev); U.uTime.value = performance.now()/1000;
  if(!underwater){ skyColor.copy(U.uHor.value); scene.fog.color.copy(U.uHor.value); }
  // 影: 低い太陽では長く伸びる。影の目盛りをそろえて、歩いてもちらつきにくくする
  const l = elev >= 0 ? dir.clone() : dir.clone().negate(); l.y = Math.max(l.y, .12); l.normalize();
  const r = new THREE.Vector3(0,1,0).cross(l).normalize(), u = l.clone().cross(r), T = 140/2048, p = player.pos.clone();
  const a = p.dot(r), b = p.dot(u); p.addScaledVector(r, Math.round(a/T)*T - a).addScaledVector(u, Math.round(b/T)*T - b);
  sun.target.position.copy(p); sun.position.copy(p).addScaledVector(l, 150);
  if(window.__waterU){ const w = window.__waterU; w.uSky.value.copy(U.uHor.value).lerp(U.uZen.value, .45); if(underwater) w.uSky.value.copy(_sc); w.uSunDir.value.copy(l); w.uSunColor.value.copy(sun.color); w.uSunI.value = Math.min(1.2, sun.intensity); w.uDay.value = DAY; }
}
