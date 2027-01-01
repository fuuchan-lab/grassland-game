// ---------- 端末に合わせた画質（patch151 が、描画の用意の前に差し込む）----------
//  6段階。3 が、これまでの画質。「自動」は実際の速さを測って上げ下げする（スマホは 3 まで、PC は 5 まで）。
//  pr:画素の細かさの上限  sh:影の細かさ(0=なし)  se:影を何コマに1回描くか  fog:見える距離  ob:生き物を描く距離  grass:草の量
const _GQL = [
  {pr:.65, sh:0,    se:1, fog:.6,  ob:.45, grass:.35},
  {pr:.8,  sh:1024, se:3, fog:.75, ob:.6, grass:.55},
  {pr:1,   sh:1024, se:2, fog:.9,  ob:.8, grass:.8},
  {pr:1.25,sh:2048, se:1, fog:1,   ob:1, grass:1},
  {pr:1.6, sh:2048, se:1, fog:1,   ob:1, grass:1},
  {pr:2,   sh:4096, se:1, fog:1,   ob:1, grass:1}];
const _GQFIX = {low:1, mid:3, high:5};
const _gqPhone = matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches;
const _gq = {mode:'auto', lv:3, max:_gqPhone ? 3 : 5, sum:0, n:0, last:0, good:0, upAt:-1e9, from:-1, base:0, hold:false, skip:0, frame:0, gpu:'', cur:_GQL[3]};
{ let m = null; try{ m = localStorage.getItem('grass_quality'); }catch(e){} if(m in _GQFIX) _gq.mode = m; }
// 拡大（指のピンチ・ブラウザの拡大）しているときは、拡大した分だけ細かく描く。1画面の画素数は約800万まで
const _gqDpr0 = devicePixelRatio || 1;
function _gqPinch(){ return window.visualViewport ? visualViewport.scale || 1 : 1; }
function _gqPR(L){
  const vs = _gqPinch(), z = Math.max(1, devicePixelRatio/_gqDpr0*vs), base = Math.min(devicePixelRatio, L.pr);
  if(z < 1.02) return base;
  return Math.max(base, Math.min(devicePixelRatio*vs, Math.max(L.pr, 1.25)*z, Math.sqrt(8e6/Math.max(1, innerWidth*innerHeight))));
}
{ let tm = 0; const re = ()=>{ clearTimeout(tm); tm = setTimeout(()=>{ if(typeof renderer === 'undefined') return; const p = _gqPR(_gq.cur); if(Math.abs(p - renderer.getPixelRatio()) > .02){ renderer.setPixelRatio(p); _gq.sum = _gq.n = 0; _gq.skip = 30; } }, 250); };
  addEventListener('resize', re); if(window.visualViewport) visualViewport.addEventListener('resize', re); }
function _gqApply(lv){
  _gq.lv = lv; const L = _gq.cur = _GQL[lv];
  renderer.setPixelRatio(_gqPR(L));
  sun.castShadow = L.sh > 0;
  if(L.sh && sun.shadow.mapSize.x !== L.sh){ const s = Math.min(L.sh, renderer.capabilities.maxTextureSize); sun.shadow.mapSize.set(s, s); if(sun.shadow.map){ sun.shadow.map.dispose(); sun.shadow.map = null; } }
  renderer.shadowMap.autoUpdate = L.se === 1; renderer.shadowMap.needsUpdate = true;
  _gq.sum = _gq.n = _gq.good = 0; _gq.skip = 30;                               // 切り替えた直後の引っかかりは、測らない
}
function _gqInit(){
  try{ const g = renderer.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); _gq.gpu = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); }catch(e){}
  const soft = /swiftshader|llvmpipe|software|basic render/i.test(_gq.gpu), strong = !_gqPhone && /nvidia|geforce|quadro|\brtx\b|\bgtx\b|radeon (rx|pro)|\barc\b|apple m\d/i.test(_gq.gpu);
  let s = null; try{ s = localStorage.getItem('grass_qauto'); }catch(e){}
  _gqApply(_gq.mode !== 'auto' ? _GQFIX[_gq.mode] : /^[0-5]$/.test(s || '') ? Math.min(+s, _gq.max) : soft ? 1 : strong ? 5 : 3);      // 前に落ち着いた段階か、GPU の種類から始める
}
function _gqGo(lv){ _gqApply(lv); try{ localStorage.setItem('grass_qauto', String(lv)); }catch(e){} }
function qualitySet(mode){
  _gq.mode = mode in _GQFIX ? mode : 'auto'; _gq.hold = false; _gq.from = -1; _gq.max = _gqPhone ? 3 : 5;
  try{ localStorage.setItem('grass_quality', _gq.mode); }catch(e){} _gqApply(_gq.mode === 'auto' ? Math.min(_gq.lv, _gq.max) : _GQFIX[_gq.mode]);
}
function _gqTick(on){                                                       // 毎コマ呼ぶ
  _gq.frame++; if(_gq.cur.se > 1 && _gq.frame % _gq.cur.se === 0) renderer.shadowMap.needsUpdate = true;
  const now = performance.now(), ms = now - _gq.last; _gq.last = now;
  if(_gq.mode !== 'auto' || !on || document.hidden || ms > 400 || _gqPinch() > 1.05){ _gq.sum = _gq.n = 0; return; }
  if(_gq.skip > 0){ _gq.skip--; return; }
  _gq.sum += ms; _gq.n++; if(_gq.sum < 2000) return;
  const avg = _gq.sum/_gq.n; _gq.sum = _gq.n = 0;
  if(avg > 24 && !_gq.hold){                                                // 約42fps を下回った
    if(now - _gq.upAt < 25000 && _gq.lv > 0) _gq.max = _gq.lv - 1;             // 上げてすぐ重くなったら、もう上げない
    if(_gq.from < 0){ _gq.from = _gq.lv; _gq.base = avg; }
    if(_gq.lv > 0) _gqGo(_gq.lv - 1);
    else if(avg > _gq.base*.92 && _gq.from > 0){ _gq.hold = true; _gqGo(_gq.from); }        // 下げても速くならない（省電力で30fpsに固定など）。画質を戻して、そのままにする
  } else if(avg <= 24){
    _gq.from = -1; _gq.good = avg < 18.5 ? _gq.good + 1 : 0;
    if(_gq.good >= 6 && _gq.lv < _gq.max){ _gq.upAt = now; _gqGo(_gq.lv + 1); }  // 12秒つづけて余裕がある
  }
}
