// ---------- 設定画面（タイトル画面・一時停止の画面の「⚙ 設定」から開く）----------
//  アカウント（ログイン・アカウントの切り替え・ログアウト） / 言語（日本語・English） / 画面（PC の横画面・スマホの縦画面）
(function(){
  const panel = document.createElement('div'); panel.id = 'setpanel';
  panel.innerHTML = `<div class="sbox">
    <h2>⚙ 設定</h2>
    <section><h3>アカウント</h3><div id="setacct"></div>
      <p class="snote">Google でログインすると、次のことができます</p>
      <ul class="snote slist"><li>セーブとアバターがドライブに残り、端末の故障や機種変更のあとも引き継げます</li><li>スマホと PC など、別の端末で続きから遊べます</li><li>人物モデルなどの大きなデータの予備もドライブに置き、速いときだけ読み込みに使います</li><li>ゲームから見えるのは、ゲームが作ったファイルだけです</li></ul></section>
    <section><h3>言語</h3><div class="sbtns" id="setlang"><button data-l="ja">日本語</button><button data-l="en">English</button></div>
      <p class="snote">日本語・English を切り替えます。辞書にない文章（村人の会話など）は日本語のままです</p></section>
    <section><h3>画面</h3><div class="sbtns" id="setui"><button data-u="pc">🖥 横画面のPC用</button><button data-u="phone">📱 縦画面のスマホ用</button></div>
      <p class="snote">スマホは、画面の左下の円をなぞると歩き、右側をなぞると見回します</p><p class="snote">この設定は、この端末に保存されます</p></section>
    <section><h3>画質</h3><div class="sbtns" id="setq"><button data-q="auto">自動</button><button data-q="low">軽い</button><button data-q="mid">標準</button><button data-q="high">高画質</button></div>
      <p class="snote">自動は、端末の速さに合わせて影や細かさを調整します</p></section>
    <button id="setclose">閉じる</button>
  </div>`;
  document.body.appendChild(panel);

  // タイトル画面に「⚙ 設定」ボタンを足す
  const open = document.createElement('button'); open.id = 'setbtn'; open.textContent = '⚙ 設定';
  if(window.cloudApi) cloudApi.pill(open, '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" fill-rule="evenodd" d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.7 7.7 0 0 0-1.7-1L15 3.2h-4l-.4 2.7a7.7 7.7 0 0 0-1.7 1l-2.5-1-2 3.5L6.5 11a7.6 7.6 0 0 0 0 2l-2.100 1.6 2 3.5 2.5-1c.5.4 1.100.7 1.7 1l.4 2.7h4l.4-2.7c.6-.3 1.2-.6 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z"/></svg>', '設定');
  const bar = document.getElementById('cloudbar'); const line = document.createElement('div'); line.id = 'cloudline';   // Google・保存・設定のボタンを横に並べる（保存の状態は、その下の行）
  if(bar){ bar.before(line); line.append(bar, open); }
  for(const el of [line, open, panel]) for(const ev of ['click', 'pointerdown', 'mousedown', 'keydown']) el.addEventListener(ev, e=> e.stopPropagation());

  const acct = document.getElementById('setacct');
  const btn = (label, fn)=>{ const b = document.createElement('button'); b.textContent = label; b.addEventListener('click', e=>{ e.stopPropagation(); fn(); }); return b; };
  function render(){
    const c = window.cloudApi && cloudApi.info();
    acct.textContent = '';
    const p = document.createElement('p'); p.className = 'snote';
    const row = document.createElement('div'); row.className = 'sbtns';
    if(!c){ p.textContent = 'ログインしてください'; }
    else if(c.loggedIn){
      p.textContent = (c.name || 'Google アカウント') + (c.email && c.email !== c.name ? ' <' + c.email + '>' : '') + ' でログイン中';
      const a = cloudApi.acctButton(); a.addEventListener('click', e=>{ e.stopPropagation(); cloudApi.askLogout(); });
      row.append(a, btn('アカウントを切り替える', ()=> cloudApi.login('select_account')));
    } else {
      p.textContent = 'ログインしていません。ログインすると、アバターとセーブを Google ドライブに保存できます。';
      row.append(btn('☁ Google でログインして保存', ()=> cloudApi.login('select_account')));
    }
    acct.append(p, row);
    if(c && c.msg){ const m = document.createElement('p'); m.className = 'snote' + (c.err ? ' err' : ''); m.textContent = c.msg; acct.append(m); }
    for(const b of document.querySelectorAll('#setlang button')) b.classList.toggle('on', b.dataset.l === (window.I18N ? I18N.lang : 'ja'));
    for(const b of document.querySelectorAll('#setq button')) b.classList.toggle('on', b.dataset.q === _gq.mode);
    for(const b of document.querySelectorAll('#setui button')) b.classList.toggle('on', b.dataset.u === (window.touchUi ? touchUi.mode : 'pc'));
  }
  document.querySelectorAll('#setlang button').forEach(b=> b.addEventListener('click', ()=>{ I18N.set(b.dataset.l); render(); }));
  document.querySelectorAll('#setui button').forEach(b=> b.addEventListener('click', ()=>{ touchUi.apply(b.dataset.u); render(); }));
  document.querySelectorAll('#setq button').forEach(b=> b.addEventListener('click', ()=>{ qualitySet(b.dataset.q); render(); }));
  const show = v=>{ panel.style.display = v ? 'flex' : 'none'; if(v) render(); };
  open.addEventListener('click', ()=> show(true));
  document.getElementById('setclose').addEventListener('click', ()=> show(false));
  panel.addEventListener('click', e=>{ if(e.target === panel) show(false); });
  if(window.cloudApi){ const prev = cloudApi.onChange; cloudApi.onChange = ()=>{ if(prev) prev(); if(panel.style.display === 'flex') render(); }; }
  show(false);
  window.settingsUi = {show};
})();
