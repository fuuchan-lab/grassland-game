// ===== 地図（M キー）（patch52 が差し込む）=====
// 自分のまわりの地形（海・砂浜・草原・丘・山）と集落を上から見た地図。上が北（−z）。ホイール・＋－で拡大縮小。
let mapOpen = false, _mapEl = null, _mapCv = null, _mapCx = null, _mapTer = null, _mapMeta = null, _mapSpan = 800, _mapT = 0;
const _MAP_SPANS = [200, 400, 800, 1600, 3200];
function _mapBuild(){
  _mapEl = document.createElement('div');
  _mapEl.style.cssText = 'position:fixed;inset:0;z-index:60;display:none;background:rgba(10,14,10,.72);align-items:center;justify-content:center;font:14px/1.5 sans-serif;color:#f4efdc;user-select:none';
  _mapEl.innerHTML = '<div style="position:relative;padding:14px 16px 12px;background:rgba(32,26,14,.96);border:2px solid #b8893a;border-radius:14px;box-shadow:0 8px 40px rgba(0,0,0,.6)">'
    + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:14px;flex-wrap:wrap"><b style="color:#ffd27a;font-size:16px">🗺 地図</b><span id="mapInfo" style="opacity:.85;font-size:12px;max-width:min(80vmin,640px)"></span>'
    + '<span><button id="mapZi" style="margin-right:4px">＋</button><button id="mapZo" style="margin-right:12px">－</button><button id="mapX">閉じる (M)</button></span></div>'
    + '<canvas id="mapCv" width="640" height="640" style="display:block;border-radius:6px;background:#2a3a2a;width:min(80vmin,640px);height:min(80vmin,640px)"></canvas></div>';
  document.body.appendChild(_mapEl);
  _mapCv = _mapEl.querySelector('#mapCv'); _mapCx = _mapCv.getContext('2d');
  for(const b of _mapEl.querySelectorAll('button')) b.style.cssText = 'padding:3px 10px;font:14px sans-serif;border-radius:6px;border:1px solid #b8893a;background:#4a3418;color:#fff3d6;cursor:pointer';
  _mapEl.querySelector('#mapX').onclick = ()=> toggleMap(false);
  _mapEl.querySelector('#mapZi').onclick = ()=> _mapZoom(-1); _mapEl.querySelector('#mapZo').onclick = ()=> _mapZoom(1);
  _mapEl.addEventListener('wheel', e=>{ e.preventDefault(); _mapZoom(e.deltaY > 0 ? 1 : -1); }, {passive:false});
  _mapEl.addEventListener('mousedown', e=>{ if(e.target === _mapEl) toggleMap(false); });
}
function _mapZoom(d){ let i = _MAP_SPANS.indexOf(_mapSpan); i = Math.max(0, Math.min(_MAP_SPANS.length - 1, i + d)); _mapSpan = _MAP_SPANS[i]; _mapTer = null; _mapDraw(); }
function _mapTerrain(cx, cz){
  const N = 160, span = _mapSpan, cell = span/N, img = _mapCx.createImageData(N, N), H = new Float32Array((N + 1)*(N + 1));
  for(let j=0;j<=N;j++) for(let i=0;i<=N;i++) H[j*(N + 1) + i] = heightAt(cx - span/2 + i*cell, cz - span/2 + j*cell);
  for(let j=0;j<N;j++) for(let i=0;i<N;i++){
    const x = cx - span/2 + (i + .5)*cell, z = cz - span/2 + (j + .5)*cell, gy = H[j*(N + 1) + i], sh = (H[j*(N + 1) + i] - H[(j + 1)*(N + 1) + i + 1])*.5/Math.max(.6, cell*.08);
    let r, g, b; const sd = seaD(x, z);
    if(sd > 0 && gy <= WATER - .8){ const d = Math.min(1, (WATER - gy)/18); r = 40 - d*22; g = 110 - d*48; b = 170 - d*52; }
    else if(gy <= WATER + .3){ r = 70; g = 140; b = 190; }
    else if(sd > -SAND_W + 6 && gy < 12){ r = 224; g = 208; b = 150; }
    else if(gy > 62){ r = 236; g = 238; b = 240; }
    else if(gy > 40){ const k = (gy - 40)/22; r = 120 + k*110; g = 120 + k*112; b = 118 + k*112; }
    else { const m = hillMask(x, z); r = 108 - m*40; g = 168 - m*52; b = 82 - m*28; }
    const f = Math.max(.62, Math.min(1.35, 1 + sh*.12)); const o = (j*N + i)*4; img.data[o] = Math.min(255, r*f); img.data[o + 1] = Math.min(255, g*f); img.data[o + 2] = Math.min(255, b*f); img.data[o + 3] = 255;
  }
  const cv = document.createElement('canvas'); cv.width = cv.height = N; cv.getContext('2d').putImageData(img, 0, 0); _mapTer = cv; _mapMeta = {x:cx, z:cz, span};
}
function _mapDraw(){
  if(!_mapCx) return; const W = 640, span = _mapSpan, px = player.pos.x, pz = player.pos.z;
  if(!_mapTer || _mapMeta.span !== span || Math.hypot(px - _mapMeta.x, pz - _mapMeta.z) > span*.2) _mapTerrain(px, pz);
  const c = _mapCx, m = _mapMeta, sc = W/span, X = x=> W/2 + (x - px)*sc, Z = z=> W/2 + (z - pz)*sc;
  c.fillStyle = '#1c2a22'; c.fillRect(0, 0, W, W);
  c.imageSmoothingEnabled = true; c.drawImage(_mapTer, X(m.x - m.span/2), Z(m.z - m.span/2), m.span*sc, m.span*sc);
  // 格子と距離
  c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = 1; const gs = span >= 1600 ? 400 : span >= 800 ? 100 : span >= 400 ? 50 : 25;
  c.font = '11px sans-serif'; c.fillStyle = 'rgba(255,255,255,.55)';
  for(let gx = Math.ceil((px - span/2)/gs)*gs; gx < px + span/2; gx += gs){ c.beginPath(); c.moveTo(X(gx), 0); c.lineTo(X(gx), W); c.stroke(); }
  for(let gz = Math.ceil((pz - span/2)/gs)*gs; gz < pz + span/2; gz += gs){ c.beginPath(); c.moveTo(0, Z(gz)); c.lineTo(W, Z(gz)); c.stroke(); }
  // 集落
  const CS = typeof CELL === 'number' ? CELL : 220, i0 = Math.floor((px - span/2)/CS) - 1, i1 = Math.floor((px + span/2)/CS) + 1, j0 = Math.floor((pz - span/2)/CS) - 1, j1 = Math.floor((pz + span/2)/CS) + 1; let nv = 0;
  if(typeof cellVillage === 'function' && RUINS_ON) for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){
    const v = cellVillage(i, j); if(!v) continue; nv++;
    const sx = X(v.x), sz = Z(v.z), rr = Math.max(7, v.r*sc);
    c.fillStyle = 'rgba(255,214,120,.16)'; c.strokeStyle = 'rgba(255,214,120,.8)'; c.lineWidth = 1.5; c.beginPath(); c.arc(sx, sz, rr, 0, 6.283); c.fill(); c.stroke();
    for(const h of v.houses){ const hx = X(h.x), hz = Z(h.z); c.fillStyle = h.type === 'kawara' ? '#3b4a68' : '#a9824a'; const s = h.type === 'kawara' ? Math.max(3, 8*sc) : Math.max(2, 5*sc); c.fillRect(hx - s, hz - s, s*2, s*2); }
    if(span <= 1600){ c.fillStyle = '#ffe9b0'; c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.fillText('村', sx, sz - rr - 4); c.textAlign = 'left'; }
  }
  // 自分（向きの矢印）
  const yaw = player.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), cx = W/2, cz = W/2;
  c.save(); c.translate(cx, cz); c.rotate(Math.atan2(fx, -fz)); c.fillStyle = '#ff4a3a'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -13); c.lineTo(9, 10); c.lineTo(0, 5); c.lineTo(-9, 10); c.closePath(); c.fill(); c.stroke(); c.restore();
  // 方角と縮尺
  c.fillStyle = '#fff'; c.font = 'bold 15px sans-serif'; c.textAlign = 'center'; c.fillText('N', W/2, 18); c.fillText('S', W/2, W - 7); c.fillText('W', 12, W/2 + 5); c.fillText('E', W - 12, W/2 + 5); c.textAlign = 'left';
  const bar = gs*sc; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(10, W - 34, bar + 20, 24); c.fillStyle = '#fff'; c.fillRect(20, W - 18, bar, 3); c.font = '12px sans-serif'; c.fillText(gs + ' m', 20, W - 22);
  c.strokeStyle = '#b8893a'; c.lineWidth = 3; c.strokeRect(1.5, 1.5, W - 3, W - 3);
  const gy = player.pos.y - EYE; _mapEl.querySelector('#mapInfo').textContent = `現在地 x:${Math.round(px)}  z:${Math.round(pz)}  標高 ${gy.toFixed(1)}m　／　集落 ${nv}　／　表示幅 ${span} m（ホイール・＋－で拡大縮小）`;
}
function toggleMap(open){
  if(talkOpen) return; if(pstat.dead) return;
  if(!_mapEl) _mapBuild();
  if(open === undefined) open = !mapOpen;
  if(open && (!playing || bagOpen)) return;
  mapOpen = open; _mapEl.style.display = open ? 'flex' : 'none'; bagOpen = open; for(const k in keys) keys[k] = false;
  if(open){ _mapTer = null; _mapDraw(); }
}
