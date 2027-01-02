// ---------- Google ログイン＋Google ドライブへの保存（アバター・デザイン・ハイスコア）----------
// LeadLog と同じ方式（Google Identity Services のトークン方式、スコープは drive.file）。
// ログインすると、そのアカウントのドライブの「レイメイ紡険譚」フォルダーに isekai-save.json を作り、
// アバターなどが変わるたびに自動で上書きする。別の端末で同じアカウントにログインすれば、同じキャラクターになる。
// ログインしなくても、これまでどおり端末（localStorage）に保存される。
(function(){
  const CLIENT_ID = '863708069436-8tecsivi7koq5hpurr1g5ha1tk7bmmq2.apps.googleusercontent.com';   // 公開されるID（秘密ではない）。「レイメイ紡険譚 Web」専用の OAuth クライアント。「承認済みの JavaScript 生成元」に https://grassland.doitmyself.net が必要
  const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';
  const SCOPE = DRIVE_SCOPE + ' https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email';
  const FOLDER = 'レイメイ紡険譚', OLD_FOLDERS = ['レイメイ紡\u9a13譚', '異世界冒険譚'], FILE = 'isekai-save.json';   // OLD_FOLDERS: 改名・表記修正の前のフォルダー名（新しい順）。中のセーブを引き継ぐ
  const SAVE_KEYS = ['grass_avatar', 'grass_avatar_slots', 'grass_designs', 'grass_skin', 'grass_eye', 'grass_bust', 'grass_best', 'grass_save'];   // ← ゲームの保存キー（変更しない）。grass_save は F5 のセーブ（つづきから）
  const SESS = 'grass_cloud_sess', TS = 'grass_cloud_ts', DIRTY = 'grass_cloud_dirty', ACCT = 'grass_cloud_acct', SENT = 'grass_cloud_sent';   // SENT: 最後に送り始めた時刻。F5 で結果を聞く前に読み直しても、ドライブにあるのが自分の送ったものだと分かる
  const S = {token:null, exp:0, email:null, name:null, picture:null, folder:null, fileId:null, busy:false, msg:'', err:false, last:0, stale:false};
  let applying = false, pushTimer = 0, again = false, rev = 0;                // rev: 保存が変わった回数

  const _get = Storage.prototype.getItem, _set = Storage.prototype.setItem, _rm = Storage.prototype.removeItem;
  const lget = k=>{ try{ return _get.call(localStorage, k); }catch(e){ return null; } };
  const lset = k=>v=>{ try{ _set.call(localStorage, k, v); }catch(e){} };
  const ldel = k=>{ try{ _rm.call(localStorage, k); }catch(e){} };

  // アバターなどの保存が変わったら、ログイン中なら少し待ってクラウドへ送る
  Storage.prototype.setItem = function(k, v){
    const watch = this === localStorage && SAVE_KEYS.indexOf(k) >= 0 && !applying, old = watch ? _get.call(this, k) : null;
    _set.call(this, k, v);
    if(watch && old !== String(v)){ rev++; lset(DIRTY)('1'); if(S.token){ if(k === 'grass_save') flush(); else schedulePush(); } }
  };
  Storage.prototype.removeItem = function(k){                          // 「はじめから」「やられた」でセーブを消したことも、クラウドへ伝える
    const watch = this === localStorage && SAVE_KEYS.indexOf(k) >= 0 && !applying, had = watch && _get.call(this, k) !== null;
    _rm.call(this, k);
    if(had){ rev++; lset(DIRTY)('1'); if(S.token) flush(); }
  };

  const say = (msg, err)=>{ S.msg = msg; S.err = !!err; render(); };
  const hhmm = t=>{ const d = new Date(t); return String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0'); };

  // ---- Google ドライブ ----
  async function api(url, opt){
    if(!S.token || Date.now() > S.exp - 15000){ expire(); throw new Error('auth'); }
    const r = await fetch(url, Object.assign({}, opt, {headers:Object.assign({Authorization:'Bearer ' + S.token}, opt && opt.headers)}));
    if(r.status === 401){ expire(); throw new Error('auth'); }
    if(!r.ok){ const e = new Error('drive ' + r.status); e.status = r.status; throw e; }
    return r;
  }
  const q = s=> encodeURIComponent(s);
  async function findFolder(name){
    const r = await (await api('https://www.googleapis.com/drive/v3/files?fields=files(id)&q=' + q("name='" + name + "' and mimeType='application/vnd.google-apps.folder' and trashed=false"))).json();
    return (r.files && r.files[0]) ? r.files[0].id : null;
  }
  async function ensureFolder(){                                       // 新しい名前で探し、なければ改名前のフォルダーを名前を変えて使う。どちらもないときだけ作る
    if(S.folder) return S.folder;
    let id = await findFolder(FOLDER);
    for(let i = 0; !id && i < OLD_FOLDERS.length; i++) id = await findFolder(OLD_FOLDERS[i]);
    if(id && !(await findFolder(FOLDER))){
      try{ await api('https://www.googleapis.com/drive/v3/files/' + id, {method:'PATCH', headers:{'Content-Type':'application/json'}, body:JSON.stringify({name:FOLDER})}); }
      catch(e){ if(e.message === 'auth') throw e; console.warn('[cloud] rename', e); }   // 名前を変えられなくても、古いフォルダーをそのまま使う（次の機会にまた試す）
    }
    if(!id) id = (await (await api('https://www.googleapis.com/drive/v3/files?fields=id', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({name:FOLDER, mimeType:'application/vnd.google-apps.folder'})})).json()).id;
    return (S.folder = id);
  }
  async function findFile(folder){
    const r = await (await api('https://www.googleapis.com/drive/v3/files?orderBy=modifiedTime%20desc&fields=files(id)&q=' + q("name='" + FILE + "' and '" + folder + "' in parents and trashed=false"))).json();
    return (S.fileId = (r.files && r.files[0]) ? r.files[0].id : null);
  }
  async function readRemote(){
    const folder = await ensureFolder(), id = await findFile(folder); if(!id) return null;
    const d = await (await api('https://www.googleapis.com/drive/v3/files/' + id + '?alt=media')).json();
    return d && d.data && typeof d.savedAt === 'number' ? d : null;
  }
  async function push(keep){
    try{ await push1(keep); }
    catch(e){ if(!e || e.status !== 404) throw e; S.folder = S.fileId = null; await push1(keep); }   // ドライブ側でファイルやフォルダーが消されていたら、探し直して（なければ作って）送る
  }
  async function push1(keep){
    const folder = await ensureFolder(); if(!S.fileId) await findFile(folder);
    const savedAt = Date.now(), data = {}, at = rev; SAVE_KEYS.forEach(k=>{ data[k] = lget(k); });
    const body = JSON.stringify({game:'isekai', version:GAME_VERSION, savedAt, data}); lset(SENT)(String(savedAt));
    if(S.fileId) await api('https://www.googleapis.com/upload/drive/v3/files/' + S.fileId + '?uploadType=media', {method:'PATCH', headers:{'Content-Type':'application/json'}, body, keepalive:!!keep && new Blob([body]).size < 60000});
    else {
      const bd = 'isekai' + savedAt, meta = JSON.stringify({name:FILE, parents:[folder], mimeType:'application/json'});
      const mp = '--' + bd + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + meta + '\r\n--' + bd + '\r\nContent-Type: application/json\r\n\r\n' + body + '\r\n--' + bd + '--';
      const c = await (await api('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', {method:'POST', headers:{'Content-Type':'multipart/related; boundary=' + bd}, body:mp})).json();
      S.fileId = c.id;
    }
    lset(TS)(String(savedAt)); if(rev === at) ldel(DIRTY); S.last = savedAt;      // 送っている間に新しい保存があったら、「未保存」のまま残す
  }

  // ---- 大きなデータの予備の置き場所（asset_life.js から使う）。同じ「レイメイ紡険譚」フォルダーの cache_… というファイル ----
  const drive = {
    key: ()=> S.folder,
    ready: ()=> !!(S.token && S.folder && !S.busy),                    // 同期が済んでフォルダーが分かってから（二重に作らないため）
    async list(){
      const r = await (await api('https://www.googleapis.com/drive/v3/files?pageSize=100&fields=files(id,name,appProperties)&q=' + q("'" + S.folder + "' in parents and trashed=false and appProperties has { key='reimeiCache' and value='1' }"))).json(), o = {};
      for(const f of (r.files || [])) o[f.name.replace(/^cache_/, '')] = {id:f.id, h:f.appProperties.h}; return o;
    },
    async get(id){ return await (await api('https://www.googleapis.com/drive/v3/files/' + id + '?alt=media')).arrayBuffer(); },
    async put(name, h, ab, id){                                        // 同じ名前があれば中身を入れ替える（増え続けない）
      const bd = 'reimei' + Date.now(), meta = {name:'cache_' + name, appProperties:{reimeiCache:'1', h}}; if(!id) meta.parents = [S.folder];
      const body = new Blob(['--' + bd + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify(meta) + '\r\n--' + bd + '\r\nContent-Type: application/octet-stream\r\n\r\n', ab, '\r\n--' + bd + '--']);
      return (await (await api('https://www.googleapis.com/upload/drive/v3/files' + (id ? '/' + id : '') + '?uploadType=multipart&fields=id', {method:id ? 'PATCH' : 'POST', headers:{'Content-Type':'multipart/related; boundary=' + bd}, body})).json()).id;
    }
  };

  // ---- 同期 ----
  const hasLocalData = ()=> ['grass_avatar', 'grass_avatar_slots', 'grass_designs'].some(k=> lget(k) !== null);
  function adopt(remote){                                              // クラウドのデータを端末に書いて、読み込み直す（アバターは起動時に読み込まれるため）
    applying = true;
    try{ for(const k of SAVE_KEYS){
      let v = remote.data[k]; if(k === 'grass_best') v = String(Math.max(+v || 0, +lget(k) || 0));
      if(v === null || v === undefined) ldel(k); else lset(k)(String(v));
    } }finally{ applying = false; }
    lset(TS)(String(remote.savedAt)); ldel(DIRTY);
    say('クラウドのデータを読み込みました。画面を読み込み直します…'); setTimeout(()=> location.reload(), 600);
  }
  async function sync(){
    if(S.busy) return; S.busy = true; say('同期中…');
    try{
      const remote = await readRemote();
      if(remote && String(remote.savedAt) === lget(SENT)){ lset(TS)(lget(SENT)); if(SAVE_KEYS.every(k=> (remote.data[k] ?? null) === lget(k))) ldel(DIRTY); }      // ドライブにあるのは、この端末が送ったもの
      const localTs = +lget(TS) || 0, dirty = lget(DIRTY) === '1';
      if(!remote){ await push(); say('ドライブに保存しました'); }
      else if(remote.savedAt > localTs){
        let useCloud = true;
        if(dirty || (!localTs && hasLocalData())) useCloud = confirm('Google ドライブに、保存済みのデータがあります。\n\nOK：ドライブのデータを使う（この端末のアバターは置き換わります）\nキャンセル：この端末のデータで、ドライブを上書きする');
        if(useCloud){ adopt(remote); return; }
        await push(); say('この端末のデータをドライブに保存しました');
      } else if(dirty){ await push(); say('ドライブに保存しました'); }
      else { S.last = S.last || localTs; say('ドライブと同期済みです'); }
    }catch(e){ fail(e); }
    finally{ S.busy = false; if(again){ again = false; schedulePush(); } render(); if(S.token && S.folder && window.ASSETS) ASSETS.later(); }      // 遊んでいる途中でログインしても、大きなデータの予備をドライブに置く
  }
  function flush(){                                                    // F5 のセーブはこの直後に画面が読み込み直されるので、待たずに送る（keepalive で、読み込み直しても送信が続く）
    clearTimeout(pushTimer); if(!S.token) return;
    if(S.busy){ again = true; return; }                                // 同期中なら、終わってから送る
    S.busy = true; push(true).then(()=> say('ドライブに保存しました')).catch(fail).finally(()=>{ S.busy = false; if(again){ again = false; schedulePush(); } render(); });
  }
  function schedulePush(){
    clearTimeout(pushTimer);
    pushTimer = setTimeout(async ()=>{
      if(!S.token) return; if(S.busy){ again = true; return; }
      S.busy = true;
      try{ await push(); say('ドライブに保存しました'); }catch(e){ fail(e); }
      finally{ S.busy = false; if(again){ again = false; schedulePush(); } render(); }
    }, 3500);
  }
  function fail(e){
    if(e && e.message === 'auth') say('ログインの期限が切れました。もう一度ログインしてください', true);
    else if(navigator.onLine === false || (e && e instanceof TypeError)) say('ネットに繋がっていません。繋がったら、もう一度「今すぐ保存」を押してください', true);
    else if(e && e.status === 403) say('ドライブを使えませんでした（Google ドライブへのアクセスを許可してください）', true);
    else { console.error('[cloud]', e); say('ドライブに保存できませんでした（' + (e && e.message || e) + '）', true); }
  }

  // ---- ログイン ----
  function expire(){ S.token = null; S.stale = true; try{ const s = JSON.parse(lget(SESS) || 'null'); if(s){ s.token = null; lset(SESS)(JSON.stringify(s)); } }catch(e){} }
  const saveSess = ()=> lset(SESS)(JSON.stringify({token:S.token, exp:S.exp, email:S.email, name:S.name, picture:S.picture}));
  function login(prompt){                                              // クリックの直後に呼ぶ（ポップアップが止められないように）
    if(!window.google || !google.accounts || !google.accounts.oauth2){ say('Google のログイン部品を読み込めませんでした。ネットに繋がっているか確認してください', true); loadGis(); return; }
    const client = google.accounts.oauth2.initTokenClient({
      client_id:CLIENT_ID, scope:SCOPE, login_hint:S.email || undefined,
      callback: async resp=>{
        if(!resp || resp.error || !resp.access_token){ say(resp && resp.error === 'access_denied' ? 'ログインがキャンセルされました' : 'ログインできませんでした（' + ((resp && resp.error) || '不明') + '）', true); return; }
        if(google.accounts.oauth2.hasGrantedAllScopes && !google.accounts.oauth2.hasGrantedAllScopes(resp, DRIVE_SCOPE)){ say('Google ドライブへのアクセスが許可されていません。ログインし直して、チェックを入れてください', true); return; }
        S.token = resp.access_token; S.exp = Date.now() + (+resp.expires_in || 3600)*1000; S.stale = false;
        try{ const u = await (await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {headers:{Authorization:'Bearer ' + S.token}})).json(); S.email = u.email || S.email; S.name = u.name || u.email || S.name; S.picture = u.picture || null; }catch(e){}
        const prev = lget(ACCT); if(S.email && prev && prev !== S.email){ ldel(TS); ldel(SENT); lset(DIRTY)('1'); }   // 別のアカウントに切り替えたら、前のアカウントとの同期の記録は使わない（この端末のデータは「未保存」として扱う）
        if(S.email) lset(ACCT)(S.email);
        saveSess();
        S.folder = S.fileId = null; sync();
      },
      error_callback: err=> say(err && err.type === 'popup_closed' ? 'ログインがキャンセルされました' : 'ログインの画面を開けませんでした（ポップアップを許可してください）', true),
    });
    client.requestAccessToken({prompt: prompt || ''});
  }
  function logout(){
    const t = S.token; try{ if(t && window.google && google.accounts.oauth2.revoke) google.accounts.oauth2.revoke(t, ()=>{}); }catch(e){}
    S.token = null; S.email = S.name = S.picture = S.folder = S.fileId = null; S.stale = false; ldel(SESS); clearTimeout(pushTimer);
    say('ログアウトしました（この端末のデータはそのまま残ります）');
  }
  let gisAsked = false;
  function loadGis(){ if(gisAsked && window.google) return; gisAsked = true; const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; document.head.appendChild(s); }

  // ---- ログイン中のボタン（LeadLog と同じ見た目: アカウントの画像＋「Google 接続中」。つながっている間は緑の縁がふわっと光る）----
  const GLOGO = '<svg class="glogo" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  function mark(){                                                     // アカウントの画像。ない・読めないときは Google のロゴ
    const m = document.createElement('span'); m.className = 'gmark'; m.innerHTML = GLOGO;
    if(S.picture && /^https:\/\//.test(S.picture)){ const im = new Image(); im.alt = ''; im.referrerPolicy = 'no-referrer'; im.onload = ()=>{ m.textContent = ''; m.appendChild(im); }; im.src = S.picture; }
    return m;
  }
  const CLOUDI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M19.4 10A7.5 7.5 0 0 0 5.4 8 6 6 0 0 0 6 20h13a5 5 0 0 0 .4-10zM14 13v4h-4v-4H7l5-5 5 5z"/></svg>';
  function pill(b, icon, label){                                       // Google のボタンと同じ、半透過の長丸（アイコン＋文字）
    const x = document.createElement('span'); x.className = 'gtext one'; x.textContent = label; b.type = 'button'; b.className = 'gbtn'; b.textContent = '';
    if(typeof icon === 'string'){ const m = document.createElement('span'); m.className = 'gmark'; m.innerHTML = icon; icon = m; }
    b.append(icon, x); return b;
  }
  function acctButton(){
    const b = document.createElement('button'), x = document.createElement('span'); b.type = 'button'; b.dataset.a = 'acct';
    b.className = 'gbtn' + (navigator.onLine === false ? '' : ' live'); b.title = 'ログアウト';
    x.className = 'gtext'; x.append('Google', document.createElement('br'), '接続中'); b.append(mark(), x); return b;
  }
  let dlg = null;
  function closeDlg(){ if(!dlg) return; const d = dlg; dlg = null; d.remove(); if(d._back && d._back.isConnected) d._back.focus(); }
  function askLogout(){                                                // ボタンを押したら、ログアウトするか聞く
    if(dlg || !S.token) return;
    const d = dlg = document.createElement('div'); d.id = 'gdlg'; d._back = document.activeElement;
    d.innerHTML = '<div class="gcard" role="dialog" aria-modal="true" aria-labelledby="gdlgt"><h2 id="gdlgt">ログアウトしますか？</h2><p class="gmail"></p><p>この端末のデータはそのまま残ります。</p><div class="grow"><button type="button" data-g="no">キャンセル</button><button type="button" data-g="yes">ログアウト</button></div></div>';
    d.querySelector('.gmail').textContent = S.email || '';
    for(const ev of ['pointerdown', 'mousedown', 'keyup']) d.addEventListener(ev, e=> e.stopPropagation());
    d.addEventListener('keydown', e=>{ e.stopPropagation(); const B = d.querySelectorAll('button'); if(e.key === 'Escape') closeDlg(); else if(e.key === 'Tab'){ e.preventDefault(); B[document.activeElement === B[0] ? 1 : 0].focus(); } });
    d.addEventListener('click', e=>{
      e.stopPropagation(); const b = e.target.closest('button');
      if(e.target === d || (b && b.dataset.g === 'no')){ closeDlg(); return; }
      if(!b || b.disabled) return;
      b.disabled = true; const go = ()=>{ if(S.busy){ setTimeout(go, 150); return; } logout(); closeDlg(); }; go();     // 保存の途中なら、終わってからログアウトする
    });
    document.body.appendChild(d); d.querySelector('[data-g=no]').focus();
  }
  addEventListener('online', ()=>{ render(); if(S.token && lget(DIRTY) === '1') schedulePush(); });                       // つながっていない間の保存を送る
  addEventListener('offline', ()=> render());
  let hidAt = 0;
  document.addEventListener('visibilitychange', ()=>{                  // タイトル画面のまま置いていた端末に戻ったら、別の端末で進めた続きがないか確かめる（古い続きから始めて、新しいほうを上書きしないように）
    if(document.visibilityState === 'hidden'){ hidAt = Date.now(); return; }
    if(hidAt && Date.now() - hidAt > 60000 && S.token && !S.busy && !t0 && !creatorOpen) sync();
  });

  // ---- 画面（タイトル画面と、キャラクター作成の画面）----
  function render(){
    if(window.cloudApi && cloudApi.onChange) try{ cloudApi.onChange(); }catch(e){}
    for(const id of ['cloudbar', 'cloudrow']){
      const el = document.getElementById(id); if(!el) continue;
      el.textContent = '';
      const btn = (a, icon, label)=>{ const b = pill(document.createElement('button'), icon, label); b.dataset.a = a; if(S.busy) b.disabled = true; el.appendChild(b); };
      const st = document.createElement('span'); st.className = 'cloudst' + (S.err ? ' err' : '');
      if(S.token){
        el.appendChild(acctButton()); btn('sync', CLOUDI, '今すぐ保存');
        st.textContent = S.msg || (S.last ? '最終保存 ' + hhmm(S.last) : '');
      } else {
        btn('in', GLOGO, 'Google でログインして保存');
        st.textContent = S.msg || (S.stale ? (S.email || '') + ' ログインの期限が切れました。ボタンでログインし直せます' : 'ログインすると、アバターを Google ドライブに保存して、どの端末でも使えます');
      }
      el.appendChild(st);
    }
  }
  function wire(){
    for(const id of ['cloudbar', 'cloudrow']){
      const el = document.getElementById(id); if(!el) continue;
      for(const ev of ['pointerdown', 'mousedown', 'keydown']) el.addEventListener(ev, e=> e.stopPropagation());
      el.addEventListener('click', e=>{
        e.stopPropagation(); const b = e.target.closest('button'); if(!b || b.disabled) return;
        if(b.dataset.a === 'in') login(S.stale ? '' : 'select_account');
        else if(b.dataset.a === 'acct') askLogout();
        else if(b.dataset.a === 'sync'){ if(S.busy) return; clearTimeout(pushTimer); S.busy = true; say('保存中…'); push().then(()=> say('ドライブに保存しました')).catch(fail).finally(()=>{ S.busy = false; if(again){ again = false; schedulePush(); } render(); }); }
      });
    }
  }
  function restore(){                                                  // 前回ログインしていたら、期限内ならそのまま使う
    try{
      const s = JSON.parse(lget(SESS) || 'null'); if(!s) return;
      S.email = s.email || null; S.name = s.name || null; S.picture = s.picture || null;
      if(s.token && s.exp > Date.now() + 60000){
        S.token = s.token; S.exp = s.exp; sync();
        if(s.picture === undefined) fetch('https://www.googleapis.com/oauth2/v3/userinfo', {headers:{Authorization:'Bearer ' + S.token}}).then(r=> r.json()).then(u=>{ if(!S.token) return; S.picture = u.picture || null; saveSess(); render(); }).catch(()=>{});   // v7.3 までにログインした端末には、画像の記録がない
      } else S.stale = true;
    }catch(e){}
  }
  window.cloudApi = {                                                  // 設定画面から使う（アクセストークンは渡さない）
    info: ()=>({loggedIn:!!S.token, stale:S.stale, email:S.email, name:S.name, busy:S.busy, msg:S.msg, err:S.err}),
    login: prompt=> login(prompt || ''), logout, askLogout, acctButton, pill, onChange:null, drive,
  };
  wire(); restore(); render(); loadGis();
})();
