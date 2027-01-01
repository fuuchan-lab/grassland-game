// ===== 巫女に捧げるレアな品（patch186 が差し込む）=====
// ・翡翠: ウミガメの卵を守るか、夜の浜辺の光る所を掘る
// ・フクロウの羽: イービルオウルを倒すと必ず手に入る ・鬼の角: 鬼を倒すと2割 ・真珠: 海に潜って貝（アコヤガイ）を F キーで開けると5%
// 見た目は実物を調べて合わせた: アコヤガイは平たい半円形で、ちょうつがい側がまっすぐ。外は地味な灰褐色で層がうろこ状に重なり、内側は強い真珠光沢。
//   フクロウの風切羽は幅広で先が丸く、茶色に濃い横縞。鬼の角は根もとが太く、ゆるく反って先がとがる。※ 貝は見つけやすいように実物より大きくしてある
inv.owlFeather = 0; inv.oniHorn = 0; inv.pearl = 0;
const RARE_IDS = ['owlFeather', 'oniHorn', 'pearl'], RARE_NAME = {owlFeather:'フクロウの羽', oniHorn:'鬼の角', pearl:'真珠'}, HORN_CHANCE = .2, PEARL_CHANCE = .05, CLAM_BACK = 600;
const rareSlotId = i=> RARE_IDS[i - 34];                                      // バッグの枠 34〜36
function gainRare(id, pos){
  inv[id]++; renderGear(); if(bagOpen) renderBag(); Snd.sfx('pick');
  if(pos) popText(pos, `${RARE_NAME[id]}を手に入れた！`, '#fff0b0');
}
const _rareIc = {};
function rareIcon(id){
  if(_rareIc[id]) return _rareIc[id];
  const cv = document.createElement('canvas'); cv.width = cv.height = 96; const c = cv.getContext('2d');
  if(id === 'pearl'){
    const g = c.createRadialGradient(36, 34, 3, 48, 50, 30); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, '#f6f0f4'); g.addColorStop(.75, '#d8d0e0'); g.addColorStop(1, '#a89cb4');
    c.fillStyle = g; c.beginPath(); c.arc(48, 50, 28, 0, 6.283); c.fill(); c.strokeStyle = 'rgba(180,230,220,.6)'; c.lineWidth = 3; c.beginPath(); c.arc(48, 50, 22, .3, 1.9); c.stroke();
  } else if(id === 'owlFeather'){
    c.translate(48, 48); c.rotate(.7);
    c.fillStyle = '#9a7650'; c.beginPath(); c.moveTo(0, -40); c.bezierCurveTo(22, -32, 20, 10, 5, 28); c.lineTo(-5, 28); c.bezierCurveTo(-20, 10, -18, -32, 0, -40); c.fill(); c.save(); c.clip();
    c.fillStyle = '#4e341f'; for(let y=-34;y<26;y+=12){ c.beginPath(); c.moveTo(-24, y + 7); c.quadraticCurveTo(0, y - 3, 24, y + 7); c.lineTo(24, y + 12); c.quadraticCurveTo(0, y + 2, -24, y + 12); c.fill(); } c.restore();
    c.strokeStyle = '#efe4cc'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -34); c.quadraticCurveTo(2, 8, 0, 42); c.stroke();
  } else {
    const g = c.createLinearGradient(20, 84, 74, 14); g.addColorStop(0, '#8a6a48'); g.addColorStop(.45, '#d8c49a'); g.addColorStop(1, '#fbf4e0');
    c.fillStyle = g; c.beginPath(); c.moveTo(16, 78); c.bezierCurveTo(30, 46, 50, 24, 82, 10); c.bezierCurveTo(70, 36, 60, 64, 46, 86); c.quadraticCurveTo(30, 90, 16, 78); c.fill();
    c.strokeStyle = 'rgba(90,60,36,.6)'; c.lineWidth = 2; for(const [x0, y0, x1, y1] of [[20,72,50,82],[25,63,54,72],[31,54,57,61],[39,45,61,50]]){ c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1)/2, (y0 + y1)/2 + 5, x1, y1); c.stroke(); }
  }
  return _rareIc[id] = cv.toDataURL();
}
function rareBagSlot(i){ const id = rareSlotId(i); return inv[id] > 0 ? `<img src="${rareIcon(id)}" alt="${RARE_NAME[id]}"><span class="cnt">${inv[id]}</span>` : ''; }
function rareBagDetail(i){ const id = rareSlotId(i); return inv[id] > 0 ? `<h3>${RARE_NAME[id]} <small style="font-size:13px;opacity:.8">×${inv[id]}</small></h3>` : ''; }

// --- アコヤガイ: 海の底（深さ1.8〜12m）に点々といる ---
const clams = new Map(), _clamOpened = new Map(); let _clamT = 0, _clamKit = null;
function _clamValve(flip){                                                     // 片側の殻。ちょうつがいは z=0 の直線、先は +z
  const N = 20, M = 6, pos = [], col = [], idx = [], ring = new THREE.Color();
  for(let side=0;side<2;side++){                                               // 0: 外側, 1: 内側（真珠層）
    const base = pos.length/3;
    for(let j=0;j<=M;j++){ const f = j/M; for(let i=0;i<=N;i++){ const a = i/N*Math.PI, w = 1 + .06*Math.sin(a*11)*f*f;
      pos.push(Math.cos(a)*.2*f*w, flip*((1 - f*f)*.07 - side*.012*(1 - f)), Math.sin(a)*.24*f*w);
      if(side) ring.setHSL((.55 + .35*Math.sin(a*2 + f*5) + 1) % 1, .3, .78 - .12*f*f); else ring.setRGB(.34, .29, .23).multiplyScalar((j % 2 ? 1.25 : .85)*(1 + .2*Math.sin(i*2.7 + j)));
      col.push(ring.r, ring.g, ring.b); } }
    for(let j=0;j<M;j++) for(let i=0;i<N;i++){ const a = base + j*(N + 1) + i, b = a + N + 1; idx.push(a, b, a+1, a+1, b, b+1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function buildClam(){
  if(!_clamKit) _clamKit = {low:_clamValve(-.6), top:_clamValve(1), mat:new THREE.MeshPhongMaterial({vertexColors:true, side:THREE.DoubleSide, shininess:60, specular:0x556066, emissive:0x141210})};
  const g = new THREE.Group(), low = new THREE.Mesh(_clamKit.low, _clamKit.mat), lid = new THREE.Mesh(_clamKit.top, _clamKit.mat); low.position.y = .045; lid.position.y = .055; lid.rotation.x = -.16; g.add(low, lid); g.userData.lid = lid; return g;
}
function updateClams(dt){
  _clamT -= dt; if(_clamT > 0) return; _clamT = .7;
  const px = player.pos.x, pz = player.pos.z, C = 9, R = 48, now = performance.now()/1000;
  for(const [k, c] of clams) if(Math.hypot(c.x - px, c.z - pz) > 60){ scene.remove(c.g); clams.delete(k); }
  for(let i=Math.floor((px - R)/C);i<=Math.floor((px + R)/C);i++) for(let j=Math.floor((pz - R)/C);j<=Math.floor((pz + R)/C);j++){
    const key = i + ',' + j; if(clams.has(key) || envH(i, j, 61) > .4) continue;
    if(now - (_clamOpened.get(key) || -1e9) < CLAM_BACK) continue;
    const x = (i + envH(i, j, 62))*C, z = (j + envH(i, j, 63))*C, y = heightAt(x, z), dep = WATER - y; if(dep < 1.8 || dep > 12 || seaD(x, z) < 2 || caveWaterHide(x, z)) continue;
    const g = buildClam(); g.position.set(x, y, z); g.rotation.y = envH(i, j, 64)*6.283; g.scale.setScalar(1 + envH(i, j, 65)*.4); scene.add(g); clams.set(key, {x, y, z, g, open:false});
  }
}
function tryClam(){                                                            // F キー: 手の届く貝を開ける
  if(!playing || bagOpen || pstat.dead) return false;
  let best = null, key = null, bd = 2.4;
  for(const [k, c] of clams){ if(c.open) continue; const d = Math.hypot(c.x - player.pos.x, c.z - player.pos.z); if(d < bd && player.pos.y - c.y < 2.8 && player.pos.y > c.y - .5){ bd = d; best = c; key = k; } }
  if(!best) return false;
  best.open = true; _clamOpened.set(key, performance.now()/1000); best.g.userData.lid.rotation.x = -1.25; Snd.sfx('squish', .6);
  const top = new THREE.Vector3(best.x, best.y + .5, best.z);
  if(Math.random() < PEARL_CHANCE){
    const p = new THREE.Mesh(new THREE.SphereGeometry(.045, 12, 10), new THREE.MeshPhongMaterial({color:0xf8f2f6, emissive:0x55505a, shininess:120, specular:0xffffff})); p.position.set(0, .075, .1); best.g.add(p);
    burst(top, 0xffffff, 14, 2); gainRare('pearl', top);
  } else popText(top, '中は空だった', '#cfe8ff');
  setTimeout(()=>{ scene.remove(best.g); clams.delete(key); }, 2500);
  return true;
}

// --- 翡翠: 夜の浜辺に、まれに光る所がある。F キーで掘ると手に入る ---
RARE_NAME.jade = '翡翠';
const JADE_CHANCE = .08, JADE_BACK = 1200, jadeSpots = new Map(), _jadeDug = new Map(); let _jadeT = 0, _jadeTex = null;
function _jadeGlow(){
  if(!_jadeTex){ const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(235,255,240,1)'); g.addColorStop(.25, 'rgba(110,240,170,.8)'); g.addColorStop(1, 'rgba(40,200,130,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); _jadeTex = new THREE.CanvasTexture(cv); }
  return new THREE.Sprite(new THREE.SpriteMaterial({map:_jadeTex, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, fog:false}));
}
const _jadeNight = ()=> tod > .77 || tod < .23;
function updateJade(dt){
  const now = performance.now()/1000;
  for(const s of jadeSpots.values()){ const k = 1 + .22*Math.sin(now*3 + s.x); s.sp.scale.set(.55*k, .55*k, 1); }
  _jadeT -= dt; if(_jadeT > 0) return; _jadeT = .8;
  const px = player.pos.x, pz = player.pos.z, C = 18, R = 60, night = _jadeNight();
  for(const [k, s] of jadeSpots) if(!night || Math.hypot(s.x - px, s.z - pz) > 75){ scene.remove(s.sp); s.sp.material.dispose(); jadeSpots.delete(k); }
  if(!night) return;
  for(let i=Math.floor((px - R)/C);i<=Math.floor((px + R)/C);i++) for(let j=Math.floor((pz - R)/C);j<=Math.floor((pz + R)/C);j++){
    const key = i + ',' + j; if(jadeSpots.has(key) || envH(i, j, 71) > JADE_CHANCE || now - (_jadeDug.get(key) || -1e9) < JADE_BACK) continue;
    for(let n=0;n<6;n++){                                                      // マスの中で砂浜の所を探す
      const x = (i + envH(i, j, 72 + n))*C, z = (j + envH(i, j, 80 + n))*C, sd = seaD(x, z), y = heightAt(x, z);
      if(sd < -SAND_W + 3 || sd > -1 || y < WATER + .15) continue;
      const sp = _jadeGlow(); sp.position.set(x, y + .12, z); scene.add(sp); jadeSpots.set(key, {x, y, z, sp}); break;
    }
  }
}
function tryJade(){                                                            // F キー: 光る所を掘る
  if(!playing || bagOpen || pstat.dead || !_jadeNight()) return false;
  for(const [k, s] of jadeSpots){
    if(Math.hypot(s.x - player.pos.x, s.z - player.pos.z) > 2.2 || Math.abs(player.pos.y - EYE - s.y) > 1.6) continue;
    _jadeDug.set(k, performance.now()/1000); scene.remove(s.sp); s.sp.material.dispose(); jadeSpots.delete(k);
    const top = new THREE.Vector3(s.x, s.y + .5, s.z); burst(new THREE.Vector3(s.x, s.y + .15, s.z), 0xd9c58e, 22, 2.6); gainRare('jade', top);
    return true;
  }
  return false;
}
