// ===== スカートのゆれと、足を通さない布（patch162 が差し込む。計算は GPU の頂点シェーダー）=====
// 女性の制服・ジャケットのスカートと、ワンピースの裾を、移動に合わせてゆらす。
//  ・動いた向きと逆に裾がなびく（ばね）  ・足どりに合わせて裾が波うつ・広がる  ・ジャンプ／落下で裾が浮く
//  ・太もも・すねを先細りの棒とみなし、布が足の内側に入る所は、腰の軸から見て足の外側まで押し出す（足の両脇はなだらかにつなぐ）
const _sk = {px:null, pz:null, x:0, z:0, vx:0, vz:0, y:0, vy:0, ph:0, amp:0, U:{
  uSkOff:{value:new THREE.Vector3()}, uSkA:{value:new THREE.Vector4()},                    // uSkA: 波の位相, 波の強さ, はためきの強さ, 時刻
  uSkC:{value:new THREE.Vector3()}, uSkUp:{value:new THREE.Vector3(0, 1, 0)}, uSkJ:{value:[0,1,2,3,4,5].map(()=> new THREE.Vector3())}}};      // 腰の中心・腰の上向き・股, ひざ, 足首（右・左）
const _SK_VERT = `
  uniform vec3 uSkOff, uSkC, uSkUp, uSkJ[6]; uniform vec4 uSkA; uniform float uSkHem;
  // 腰の軸から d の向きへ伸ばした線が、棒 a→b（太さ ra→rb）を抜ける所までの長さ。線が棒の横を通るときは、離れるほど弱める
  float skOut(vec3 o, vec3 d, float R, vec3 a, vec3 b, float ra, float rb){
    vec3 u = b - a, w = o - a; float uu = dot(u, u), ud = dot(u, d), uw = dot(u, w), dw = dot(d, w), q = max(uu - ud*ud, 1e-5);
    float s = clamp((uw - ud*dw)/q, 0., 1.), t = max(0., dot(a + u*s - o, d)); s = clamp(dot(o + d*t - a, u)/uu, 0., 1.); t = max(0., dot(a + u*s - o, d));
    float h = length(o + d*t - a - u*s), r = mix(ra, rb, s), sn = sqrt(max(.2, 1. - ud*ud/uu));
    float e = t + sqrt(max(0., r*r - h*h))/sn;
    return mix(R, max(R, e), (1. - smoothstep(r, r + .075, h))*step(1e-4, t)); }`;
function _skShader(m){                                                    // スカートの布だけに足す。ゆれは骨の動きの前、足よけは骨の動きの後
  if(m.userData.sk) return; m.userData.sk = {value:.6};
  m.onBeforeCompile = sh=>{ Object.assign(sh.uniforms, _sk.U, {uSkHem:m.userData.sk});
    sh.vertexShader = _SK_VERT + '\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float skK = clamp((.98 - position.y)/max(.1, .98 - uSkHem), 0., 1.), skW = skK*skK*(1.6 - .6*skK);
      if(skK > 0.){ float th = atan(position.x, position.z); vec2 rd = normalize(position.xz + 1e-5);
        float rad = skW*(.022*sin(uSkA.x*2. + th*2.)*uSkA.y + sin(uSkA.w*5. + th*3.)*.004*uSkA.z);
        transformed.xz += skW*uSkOff.xz + rd*rad;
        transformed.y += skW*(uSkOff.y + .018*sin(uSkA.x*2. + th*3. + 1.)*uSkA.y - abs(uSkOff.x + uSkOff.z)*.18); }`)
    .replace('#include <skinning_vertex>', `#include <skinning_vertex>
      { float up = dot(transformed - uSkC, uSkUp), k = smoothstep(.06, -.03, up);
        vec3 o = uSkC + uSkUp*up, d = transformed - o; float R = length(d); d /= max(R, 1e-4);
        float n = max(max(skOut(o, d, R, uSkJ[0], uSkJ[1], .098, .07), skOut(o, d, R, uSkJ[3], uSkJ[4], .098, .07)), max(skOut(o, d, R, uSkJ[1], uSkJ[2], .07, .055), skOut(o, d, R, uSkJ[4], uSkJ[5], .07, .055)));
        transformed += d*(n - R)*k; }`); };
  m.needsUpdate = true;
}
const _skM = new THREE.Matrix4(), _skQ = new THREE.Matrix4();
function _skJoints(){                                                      // 描く直前に、足の関節の位置をスカートから見た座標で渡す
  const by = playerRig.by, J = _sk.U.uSkJ.value; _skM.copy(playerRig.root.matrixWorld).invert();
  ['R', 'L'].forEach((s, i)=>{ const a = J[i*3], b = J[i*3+1], c = J[i*3+2], sh = by['shin' + s];
    a.setFromMatrixPosition(by['thigh' + s].matrixWorld).applyMatrix4(_skM); b.setFromMatrixPosition(sh.matrixWorld).applyMatrix4(_skM); c.set(0, -.4, 0).applyMatrix4(sh.matrixWorld).applyMatrix4(_skM); });
  _sk.U.uSkC.value.copy(J[0]).add(J[3]).multiplyScalar(.5); _sk.U.uSkUp.value.setFromMatrixColumn(_skQ.multiplyMatrices(_skM, by.hips.matrixWorld), 1).normalize();
}
function _skPrep(piece){                                                  // 裾の高さを測り、スカートの材質にゆれと足よけを付ける
  const g = piece.mesh.geometry, P = g.attributes.position; let low = 9;
  Object.keys(piece.mats).forEach((k, i)=>{ if(!/TARTAN|DRESS/.test(k)) return; const gr = g.groups[i]; for(let q=gr.start; q<gr.start+gr.count; q++) low = Math.min(low, P.getY(g.index.array[q])); });
  for(const k in piece.mats) if(/TARTAN|DRESS/.test(k)){ _skShader(piece.mats[k]); piece.mats[k].userData.sk.value = low; }
  piece.mesh.onBeforeRender = _skJoints; piece.skHem = low;
}
function updateSkirtSway(dt){
  const rig = playerRig; if(!rig || !rig.pieces || !rig.D || !rig.D.nb || dt <= 0 || !rig.root.visible) return;
  const p = rig.pieces[outfitId]; if(!p || !p.mesh.visible || outfitId === 'hoodie') return;
  if(p.skHem === undefined) _skPrep(p);
  dt = Math.min(dt, .05);
  const px = player.pos.x, pz = player.pos.z; if(_sk.px === null){ _sk.px = px; _sk.pz = pz; }
  let vx = (px - _sk.px)/dt, vz = (pz - _sk.pz)/dt; _sk.px = px; _sk.pz = pz;
  const sp0 = Math.hypot(vx, vz); if(sp0 > 14){ vx *= 14/sp0; vz *= 14/sp0; }
  const th = rig.root.rotation.y, c = Math.cos(th), s = Math.sin(th), lx = vx*c - vz*s, lz = vx*s + vz*c;       // 世界の速度 → モデルの向きから見た速度
  const spd = Math.hypot(lx, lz), ground = player.onGround ? 1 : 0;
  _sk.amp += (Math.min(1, spd/3.2)*ground - _sk.amp)*Math.min(1, dt*8);
  _sk.ph += dt*spd*2.0;
  const tx = Math.max(-.12, Math.min(.12, -lx*.02)), tz = Math.max(-.12, Math.min(.12, -lz*.02)), ty = Math.max(-.1, Math.min(.12, -player.vy*.012));
  const K = 130, C = 8.5;
  _sk.vx += (-K*(_sk.x - tx) - C*_sk.vx)*dt; _sk.x += _sk.vx*dt; _sk.vz += (-K*(_sk.z - tz) - C*_sk.vz)*dt; _sk.z += _sk.vz*dt; _sk.vy += (-K*(_sk.y - ty) - C*_sk.vy)*dt; _sk.y += _sk.vy*dt;
  _sk.U.uSkOff.value.set(_sk.x, _sk.y, _sk.z); _sk.U.uSkA.value.set(_sk.ph % 6.2832, _sk.amp, _sk.amp + Math.abs(_sk.vx) + Math.abs(_sk.vz), performance.now()*.001 % 1256.637);
}
