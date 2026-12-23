// ===== 農民の植え付けと菅笠（patch77）=====
// ※ 前のほうのコードから呼ばれるので、関数宣言と var だけで書く
var _kasaM;
function _faHat(g, bones){                                                 // 和風の菅笠（浅い円錐。放射状の菅と、同心の縫い目、あご紐）
  const b = bones.J_Bip_C_Head; if(!b) return;
  if(!_kasaM){
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const c = cv.getContext('2d');
    c.fillStyle = '#d5bb7c'; c.fillRect(0, 0, 512, 128);
    for(let x=0;x<512;x+=4){ const v = Math.random(); c.fillStyle = v < .33 ? '#b99a58' : v < .66 ? '#e6d29a' : '#cbae6c'; c.fillRect(x, 0, 2 + Math.random()*2, 128); }
    c.fillStyle = 'rgba(92,66,30,.75)'; for(const y of [22, 50, 80, 106]){ for(let x=0;x<512;x+=9) c.fillRect(x, y, 6, 2); }
    c.fillStyle = '#8c6a36'; c.fillRect(0, 0, 512, 6);                     // 縁の竹（v=0 が下端側）
    const tx = new THREE.CanvasTexture(cv); tx.anisotropy = 4;
    _kasaM = {straw:new THREE.MeshLambertMaterial({map:tx, emissive:0x241a08, side:THREE.DoubleSide}), rim:new THREE.MeshLambertMaterial({color:0x8c6a36}), cord:new THREE.MeshLambertMaterial({color:0x9a2f28})};
  }
  const hat = new THREE.Group(), pts = [[.325,-.028],[.3,-.012],[.23,.024],[.155,.062],[.085,.103],[.035,.138],[.001,.152]].map(p=> new THREE.Vector2(p[0], p[1]));
  hat.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 40), _kasaM.straw));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.325, .007, 6, 40), _kasaM.rim); rim.rotation.x = Math.PI/2; rim.position.y = -.028; hat.add(rim);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 6), _kasaM.rim); knob.position.y = .156; hat.add(knob);
  const rod = (p, q)=>{ const d = new THREE.Vector3().subVectors(q, p), m = new THREE.Mesh(new THREE.CylinderGeometry(.0045, .0045, d.length(), 5), _kasaM.cord); m.position.copy(p).add(q).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), d.normalize()); hat.add(m); };
  for(const s of [-1,1]){ rod(new THREE.Vector3(s*.11, .035, .02), new THREE.Vector3(s*.082, -.14, .045)); rod(new THREE.Vector3(s*.082, -.14, .045), new THREE.Vector3(0, -.232, .068)); }      // あご紐
  g.updateMatrixWorld(true);
  const p = b.getWorldPosition(new THREE.Vector3()), q = b.getWorldQuaternion(new THREE.Quaternion()), s = b.getWorldScale(new THREE.Vector3());
  hat.position.copy(b.worldToLocal(p.add(new THREE.Vector3(0, .175, 0)))); hat.quaternion.copy(q.invert()); hat.scale.set(1/s.x, 1/s.y, 1/s.z); b.add(hat);
}
function _faAlive(o){ return o.role === 'farmer' && !o.dead && !o.gone; }
function _faRegrow(f, p, i, wait){ p.need = false; p.gr = 0; p.rt = wait; _sfGrow.push({f, p, i}); }
function _faHarvested(f, p, i){                                            // 収穫した場所は、農民が植えに来るまで空く（農民のいない村は、しばらくすると自然に実る）
  if(villagers.some(o=> o.v === f.v && _faAlive(o))) p.need = true;
  else _faRegrow(f, p, i, 200 + Math.random()*120);
}
function _faTick(dt){
  for(const f of _fields){
    if(!f.plants.some(p=> p.need)) continue;
    if(!villagers.some(o=> o.v === f.v && _faAlive(o))) f.plants.forEach((p, i)=>{ if(p.need) _faRegrow(f, p, i, 200 + Math.random()*120); });
  }
  for(const o of villagers){
    if(!_faAlive(o)) continue;
    let best = null, bd = 1e9;
    if(o.mode === 'day' && !(o.scared > 0)) for(const f of _fields){ if(f.v !== o.v) continue; for(let i=0;i<f.plants.length;i++){ const p = f.plants[i]; if(!p.need) continue; const d = Math.hypot(p.x - o.x, p.z - o.z); if(d < bd){ bd = d; best = {f, p, i}; } } }
    o.job = !!best;
    if(!best){ o.planting = false; o.pt = 0; continue; }
    if(bd < .95){                                                          // かがんで、苗を植える
      o.moving = false; o.wait = Math.max(o.wait, .5); o.planting = true; o.pt = (o.pt || 0) + dt;
      o.yaw = Math.atan2(best.p.x - o.x, best.p.z - o.z);
      if(o.pt > 1.6){ const {f, p, i} = best; _sfSet(f.im, i, p, p.sc*.15); _faRegrow(f, p, i, 0); o.pt = 0; o.planting = false; if(Math.hypot(player.pos.x - o.x, player.pos.z - o.z) < 14) Snd.sfx('pick', .5); }
    } else {                                                               // 植える場所の少し手前まで歩く
      o.planting = false; o.pt = 0; o.wait = 0; o.moving = true;
      o.tx = best.p.x - (best.p.x - o.x)/bd*.45; o.tz = best.p.z - (best.p.z - o.z)/bd*.45;
    }
  }
}
function _faPose(o){                                                       // 腰を深くかがめ、両手を足元へ
  const k = Math.sin(performance.now()*.008)*.06;
  _vset(o, 'J_Bip_C_Spine', .6 + k, 0, 0); _vset(o, 'J_Bip_C_Chest', .45, 0, 0); o.g.updateMatrixWorld(true);
  for(const [s, x] of [['L', .1], ['R', -.1]]){ _vaim(o, `J_Bip_${s}_UpperArm`, `J_Bip_${s}_LowerArm`, x, -1, .35); _vaim(o, `J_Bip_${s}_LowerArm`, `J_Bip_${s}_Hand`, -x*.5, -1, .3 + k); }
  o._bent = true;
}
