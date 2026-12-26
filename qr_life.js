// タイトル画面の「ワールド番号」の左に、このワールドへ入れるURLのQRコードを出す（qr_lib.js が先に読み込まれていること）
(function(){
  const cv = document.getElementById('seedqr'); if(!cv) return;
  try{
    const url = location.href.split('#')[0] + '#seed=' + SEED;
    const q = _qrcode(0, 'M'); q.addData(url); q.make();
    const n = q.getModuleCount(), quiet = 2, px = 4, size = (n + quiet*2)*px;
    cv.width = cv.height = size;
    const c = cv.getContext('2d');
    c.fillStyle = '#fff'; c.fillRect(0, 0, size, size);
    c.fillStyle = '#111';
    for(let r = 0; r < n; r++) for(let k = 0; k < n; k++) if(q.isDark(r, k)) c.fillRect((k + quiet)*px, (r + quiet)*px, px, px);
    cv.title = url;
  }catch(e){ cv.style.display = 'none'; }
})();
