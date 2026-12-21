// ===== スカートのゆれ（patch52 が updateBustJiggle の前に差し込む）=====
// 女性のブレザー（タータンのスカート）とワンピースの裾を、移動に合わせてゆらす。
//  ・動いた向きと逆に裾がなびく（ばね）  ・足どりに合わせて裾が波うつ・広がる  ・ジャンプ／落下で裾が浮く
const _sk = {px:null, pz:null, x:0, z:0, vx:0, vz:0, y:0, vy:0, ph:0, amp:0, st:new Map(), dirty:false};
function _skPrep(piece){
  const pos = piece.mesh.geometry.attributes.position, a = pos.array, n = pos.count; let mn = 9;
  for(let i=0;i<n;i++) mn = Math.min(mn, a[i*3+1]);
  const idx = [], w = []; for(let i=0;i<n;i++){ const y = a[i*3+1]; if(y > .98) continue; const k = Math.min(1, (.98 - y)/Math.max(.1, .98 - mn)); if(k < .02) continue; idx.push(i); w.push(k*k*(1.6 - .6*k)); }      // 裾に近いほど大きく動く
  const base = new Float32Array(idx.length*3), th = new Float32Array(idx.length), rd = new Float32Array(idx.length*2);
  idx.forEach((v, j)=>{ const x = a[v*3], y = a[v*3+1], z = a[v*3+2]; base[j*3] = x; base[j*3+1] = y; base[j*3+2] = z; th[j] = Math.atan2(x, z - .0); const r = Math.hypot(x, z) || 1; rd[j*2] = x/r; rd[j*2+1] = z/r; });
  return {idx:Uint32Array.from(idx), w:Float32Array.from(w), base, th, rd, pos, geo:piece.mesh.geometry};
}
function updateSkirtSway(dt){
  const rig = playerRig; if(!rig || !rig.pieces || !rig.D || !rig.D.nb || dt <= 0 || !rig.root.visible) return;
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
  const live = Math.abs(_sk.x) + Math.abs(_sk.z) + Math.abs(_sk.y) + Math.abs(_sk.vx) + Math.abs(_sk.vz) + Math.abs(_sk.vy) + _sk.amp > .003;
  if(!live && !_sk.dirty) return;
  const t = performance.now()*.001;
  for(const k of ['blazer', 'dress', 'sailorW', 'sailorB']){
    const p = rig.pieces[k]; if(!p || !p.mesh.visible) continue;
    let S = _sk.st.get(p); if(!S){ S = _skPrep(p); _sk.st.set(p, S); }
    const a = S.pos.array, n = S.idx.length, am = _sk.amp;
    for(let j=0;j<n;j++){
      const v = S.idx[j]*3, w = S.w[j], th2 = S.th[j];
      const wave = Math.sin(_sk.ph*2 + th2*2)*am, flap = Math.sin(t*5 + th2*3)*.004*(_sk.amp + Math.abs(_sk.vx) + Math.abs(_sk.vz));
      const rad = w*(.022*wave + flap);
      a[v]   = S.base[j*3]   + w*_sk.x + S.rd[j*2]*rad;
      a[v+1] = S.base[j*3+1] + w*_sk.y*1.0 + w*.018*Math.sin(_sk.ph*2 + th2*3 + 1)*am - w*Math.abs(_sk.x + _sk.z)*.18;
      a[v+2] = S.base[j*3+2] + w*_sk.z + S.rd[j*2+1]*rad;
    }
    S.pos.needsUpdate = true;
  }
  _sk.dirty = live;
}
