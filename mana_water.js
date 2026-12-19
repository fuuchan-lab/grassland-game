// ===== 水のマナ（patch38 が index.html に差し込む）=====
// 川や海の水面の上に、青い水の粒子がふわふわ漂う。昼も見える（夜はより明るい）。触れると水のマナ+1。
// 火のマナは逆に、川や海の上には現れない（patch38 が火のマナ側を変更）。
const WM_N = 90;
const wmPos = new Float32Array(WM_N*3), wmSeed = new Float32Array(WM_N), wmOff = new Float32Array(WM_N), wmVel = new Float32Array(WM_N*2), wmOn = new Uint8Array(WM_N);
const wmU = {uTime:{value:0}, uNight:{value:0}};
inv.wmana = 0;
const wmGeo = new THREE.BufferGeometry(); wmGeo.setAttribute('position', new THREE.BufferAttribute(wmPos, 3)); wmGeo.setAttribute('aSeed', new THREE.BufferAttribute(wmSeed, 1));
const wmMat = new THREE.ShaderMaterial({
  uniforms:wmU, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
  vertexShader:`attribute float aSeed; uniform float uTime; varying float vTw;
    void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*mv;
      vTw = .65 + .35*sin(uTime*(2.0 + aSeed*3.0) + aSeed*40.);                                                   // 水のようにゆっくりきらめく
      gl_PointSize = clamp((.5 + aSeed*.4)*480.0/max(-mv.z, 1.0), 3.0, 46.0); }`,
  fragmentShader:`uniform float uNight; varying float vTw;
    void main(){ float d = length(gl_PointCoord - .5)*2.0; float a = pow(max(0.,1.-d), 1.7); float core = pow(max(0.,1.-d*1.5), 3.0);
      vec3 c = mix(vec3(.12,.55,1.0), vec3(.8,.97,1.0), core);                                                     // 青い水、中心は白に近い水色
      gl_FragColor = vec4(c*(.7+1.0*a), (a*.85 + core*.4)*vTw*(.55 + .45*uNight)); }`
});
const wmPts = new THREE.Points(wmGeo, wmMat); wmPts.frustumCulled = false; scene.add(wmPts);
let wmInit = false, wmRR = 0;
const wmIsWater = (x, z)=> heightAt(x, z) < WATER - .12 && !(typeof caveWaterHide === 'function' && caveWaterHide(x, z));
function wmSpawn(i, anywhere){
  for(let k=0;k<18;k++){
    const a = Math.random()*6.283, r = Math.sqrt(anywhere ? Math.random() : .4 + Math.random()*.6)*40, x = player.pos.x + Math.cos(a)*r, z = player.pos.z + Math.sin(a)*r;
    if(!wmIsWater(x, z)) continue;
    wmOff[i] = .35 + Math.random()*1.5; wmSeed[i] = Math.random(); wmVel[i*2] = (Math.random() - .5)*.5; wmVel[i*2+1] = (Math.random() - .5)*.5;
    wmPos[i*3] = x; wmPos[i*3+2] = z; wmPos[i*3+1] = WATER + wmOff[i]; wmOn[i] = 1; return true;
  }
  wmOn[i] = 0; wmPos[i*3+1] = -9999; return false;
}
function updateWaterMana(dt, t){
  wmU.uNight.value = smooth(.6, .12, DAY); wmU.uTime.value = t;
  if(!wmInit){ for(let i=0;i<WM_N;i++) wmSpawn(i, true); wmInit = true; }
  const can = playing && !bagOpen && !pstat.dead, footY = player.pos.y - EYE;
  for(let i=0;i<WM_N;i++){
    if(!wmOn[i]){ if(((wmRR + i) & 15) === 0) wmSpawn(i, false); continue; }
    const s = wmSeed[i]*40;
    wmPos[i*3] += (wmVel[i*2] + Math.sin(t*.7 + s)*.4)*dt; wmPos[i*3+2] += (wmVel[i*2+1] + Math.cos(t*.6 + s*1.3)*.4)*dt;
    wmPos[i*3+1] = WATER + wmOff[i] + Math.sin(t*1.0 + s*2)*.22;
    const dx = wmPos[i*3] - player.pos.x, dz = wmPos[i*3+2] - player.pos.z, dd = Math.hypot(dx, dz);
    if(can && dd < 1.5 && wmPos[i*3+1] > footY - .3 && wmPos[i*3+1] < footY + 2.1 + (ride.horse ? 1 : 0)){
      inv.wmana++; renderGear(); if(bagOpen) renderBag();
      const p = new THREE.Vector3(wmPos[i*3], wmPos[i*3+1], wmPos[i*3+2]); burst(p, 0x4ac8ff, 12, 2.6); Snd.sfx('pick');
      wmSpawn(i, false); continue;
    }
    if(dd > 46) wmSpawn(i, false);
  }
  wmRR++;
  for(let k=0;k<10;k++){ const i = (wmRR*10 + k) % WM_N; if(wmOn[i] && !wmIsWater(wmPos[i*3], wmPos[i*3+2])) wmSpawn(i, false); }          // 岸へ流れたら、水の上へつくりなおす
  wmGeo.attributes.position.needsUpdate = true; wmGeo.attributes.aSeed.needsUpdate = true;
}
