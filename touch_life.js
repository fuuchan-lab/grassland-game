// ---------- スマホ（縦画面）用の操作と画面 ----------
// 設定で「スマホ（縦画面）用」を選ぶと、画面に操作ボタンが出る（保存キー grass_ui = 'phone' | 'pc'。PC 用は今までどおり）。
//  左下: 十字の代わりのスティック（歩く。大きく倒すとダッシュ） / 右側のどこかをなぞる: 見回す
//  右下: 攻撃・ジャンプ・調べる(F)・必殺技(R) / 右上: バッグ・地図・一時停止・音 / 左: G（馬・焚き火）・T（剣と弓） / 下のスロットは、タップして持ち替え
// キーボードのキーやマウスのボタンと同じイベントを作って送るだけなので、ゲーム本体は PC のときと同じ処理で動く。
(function(){
  const UI_KEY = 'grass_ui';
  const coarse = (()=>{ try{ return matchMedia('(pointer:coarse)').matches; }catch(e){ return false; } })();
  let mode = 'pc'; try{ const s = localStorage.getItem(UI_KEY); mode = s === 'phone' || s === 'pc' ? s : (coarse ? 'phone' : 'pc'); }catch(e){ mode = coarse ? 'phone' : 'pc'; }

  const root = document.createElement('div'); root.id = 'touch';
  root.innerHTML = `
    <div id="tjoy"><i id="tknob"></i></div>
    <button class="tb big" id="tatk" data-m="atk">⚔</button>
    <button class="tb" id="tjump" data-k="Space">⤒</button>
    <button class="tb" id="tuse" data-k="KeyF">F</button>
    <button class="tb" id="tspe" data-k="KeyR">R</button>
    <button class="tb sm" id="tbag" data-k="KeyB">🎒</button>
    <button class="tb sm" id="tmap" data-k="KeyM">🗺</button>
    <button class="tb sm" id="tpause" data-k="Escape">⏸</button>
    <button class="tb sm" id="tsnd" data-k="KeyN">🔊</button>
    <button class="tb sm" id="tg" data-k="KeyG">G</button>
    <button class="tb sm" id="tt" data-k="KeyT">T</button>`;
  document.body.appendChild(root);

  const KEYS = {Space:' ', KeyF:'f', KeyR:'r', KeyB:'b', KeyM:'m', Escape:'Escape', KeyN:'n', KeyG:'g', KeyT:'t', Digit1:'1', Digit2:'2', Digit3:'3', Digit4:'4', Digit5:'5', Digit6:'6', KeyW:'w', KeyA:'a', KeyS:'s', KeyD:'d', ShiftLeft:'Shift'};
  const send = (type, code, extra)=> window.dispatchEvent(new KeyboardEvent(type, Object.assign({key:KEYS[code] || code, code, bubbles:true, cancelable:true}, extra)));
  const tap = code=>{ send('keydown', code); setTimeout(()=> send('keyup', code), 70); };
  const mouseBtn = (type, button)=> window.dispatchEvent(new MouseEvent(type, {button, bubbles:true, cancelable:true}));

  // ---- ボタン ----
  const stop = e=>{ e.stopPropagation(); e.preventDefault(); };
  root.querySelectorAll('button').forEach(b=>{
    const code = b.dataset.k;
    if(b.dataset.m === 'atk'){                                          // 攻撃: 押している間だけ（弓は引いて離す）
      b.addEventListener('touchstart', e=>{ stop(e); b.classList.add('on'); mouseBtn('mousedown', 0); }, {passive:false});
      const up = e=>{ stop(e); b.classList.remove('on'); mouseBtn('mouseup', 0); };
      b.addEventListener('touchend', up, {passive:false}); b.addEventListener('touchcancel', up, {passive:false});
    } else if(code === 'Space'){                                        // ジャンプ・水中で浮上は、押している間
      b.addEventListener('touchstart', e=>{ stop(e); b.classList.add('on'); send('keydown', code); }, {passive:false});
      const up = e=>{ stop(e); b.classList.remove('on'); send('keyup', code); };
      b.addEventListener('touchend', up, {passive:false}); b.addEventListener('touchcancel', up, {passive:false});
    } else {
      b.addEventListener('touchstart', e=>{ stop(e); b.classList.add('on'); tap(code); }, {passive:false});
      const up = e=>{ stop(e); b.classList.remove('on'); };
      b.addEventListener('touchend', up, {passive:false}); b.addEventListener('touchcancel', up, {passive:false});
    }
    b.addEventListener('click', e=>{ e.stopPropagation(); });           // マウスでも試せるように
    if(!('ontouchstart' in window)) b.addEventListener('mousedown', e=>{ e.stopPropagation(); if(b.dataset.m === 'atk') mouseBtn('mousedown', 0); else if(code) tap(code); });
  });

  // ---- 移動スティック（左下）と、見回す（そのほかの場所）----
  const joy = root.querySelector('#tjoy'), knob = root.querySelector('#tknob');
  const held = {KeyW:false, KeyA:false, KeyS:false, KeyD:false, ShiftLeft:false};
  const setKey = (code, on)=>{ if(held[code] === on) return; held[code] = on; send(on ? 'keydown' : 'keyup', code, code === 'ShiftLeft' ? {shiftKey:on} : undefined); };
  const releaseAll = ()=>{ for(const k in held) setKey(k, false); knob.style.transform = ''; };
  let jid = null, jc = null, lid = null, lx = 0, ly = 0;
  const R = 52;
  function joyMove(t){
    let dx = t.clientX - jc.x, dy = t.clientY - jc.y; const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d/R);
    knob.style.transform = `translate(${dx/d*Math.min(d, R)}px,${dy/d*Math.min(d, R)}px)`;
    const th = .3;                                                       // 中心付近は反応しない
    const nx = dx/R, ny = dy/R;
    setKey('KeyW', ny < -th); setKey('KeyS', ny > th); setKey('KeyA', nx < -th); setKey('KeyD', nx > th);
    setKey('ShiftLeft', k >= .98 && d > R*1.25);                          // 大きく倒すとダッシュ
  }
  const onLookPad = t=> !t.target.closest || !t.target.closest('.tb, #tjoy, #hotbar');
  window.addEventListener('touchstart', e=>{
    if(mode !== 'phone' || !visible()) return;
    for(const t of e.changedTouches){
      const r = joy.getBoundingClientRect();
      if(jid === null && t.target.closest && t.target.closest('#tjoy')){ jid = t.identifier; jc = {x:r.left + r.width/2, y:r.top + r.height/2}; joyMove(t); e.preventDefault(); }
      else if(lid === null && onLookPad(t)){ lid = t.identifier; lx = t.clientX; ly = t.clientY; e.preventDefault(); }
    }
  }, {passive:false, capture:true});
  window.addEventListener('touchmove', e=>{
    if(mode !== 'phone') return;
    for(const t of e.changedTouches){
      if(t.identifier === jid){ joyMove(t); e.preventDefault(); }
      else if(t.identifier === lid){
        const dx = t.clientX - lx, dy = t.clientY - ly; lx = t.clientX; ly = t.clientY;
        player.yaw -= dx*.0065;
        player.pitch = Math.max(-1.25, Math.min(1.25, player.pitch - dy*.0045)); mouse.y = -player.pitch;   // 見上げ・見下ろし（ゲーム本体は mouse.y から向きを決める）
        e.preventDefault();
      }
    }
  }, {passive:false, capture:true});
  const end = e=>{
    for(const t of e.changedTouches){
      if(t.identifier === jid){ jid = null; releaseAll(); }
      if(t.identifier === lid) lid = null;
    }
  };
  window.addEventListener('touchend', end, true); window.addEventListener('touchcancel', end, true);
  // 画面下のスロット（ゲーム本体の #hotbar）を、タップで選べるようにする（キーの 1〜6 と同じ）
  document.addEventListener('touchstart', e=>{
    if(mode !== 'phone') return; const c = e.target.closest && e.target.closest('#hotbar > div'); if(!c) return;
    const i = Array.prototype.indexOf.call(c.parentNode.children, c); if(i >= 0 && i < 6){ e.preventDefault(); e.stopPropagation(); tap('Digit' + (i + 1)); }
  }, {passive:false, capture:true});
  // スマホで指で触ったあとに届く、疑似のマウス操作（視点が勝手に回る・攻撃してしまう）を、ゲーム本体に渡さない
  for(const ty of ['mousemove', 'mousedown', 'mouseup']) window.addEventListener(ty, e=>{
    if(mode === 'phone' && e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) e.stopImmediatePropagation();
  }, true);

  // ---- 表示の切り替え ----
  const shown = id=>{ const el = document.getElementById(id); return !!el && getComputedStyle(el).display !== 'none'; };
  function visible(){                                                  // 遊んでいる最中だけ（タイトル・バッグ・地図・キャラクター作成・設定では隠す）
    const ov = document.getElementById('overlay'); if(!ov || ov.style.display !== 'none' || shown('creator') || shown('designer') || shown('setpanel')) return false;
    try{ if(bagOpen) return false; }catch(e){}                           // バッグと地図は、どちらも bagOpen が立つ
    return true;
  }
  function refresh(){ root.style.display = mode === 'phone' && visible() ? 'block' : 'none'; }
  setInterval(refresh, 250);
  function fov(){ try{ camera.fov = mode === 'phone' && innerWidth < innerHeight ? 88 : 70; camera.updateProjectionMatrix(); }catch(e){} }   // 縦長の画面は、横の見える幅が狭くなるので、視野を広げる
  function apply(m){
    if(m) mode = m === 'phone' ? 'phone' : 'pc';
    try{ localStorage.setItem(UI_KEY, mode); }catch(e){}
    document.body.classList.toggle('ui-phone', mode === 'phone');
    if(mode !== 'phone') releaseAll();
    refresh(); fov();
  }
  addEventListener('resize', ()=> setTimeout(fov, 0));
  addEventListener('orientationchange', ()=> setTimeout(fov, 200));
  window.touchUi = {get mode(){ return mode; }, apply};
  apply();
})();
