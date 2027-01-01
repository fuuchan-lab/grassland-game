// ---------- スマホ・アプリ用: 自動セーブと「戻る」ボタン（patch192 が index.html に差し込む）----------
// F5 のないスマホでは、これまでセーブできなかった。一時停止したときと、別のアプリに移った・閉じたときに保存する。
// 「戻る」は、開いている画面を閉じる → 一時停止 → （タイトルで）終了、の順。Android アプリ（android/）も、同じページを開くのでこのまま効く。
const _appPhone = ()=>{ let s = null; try{ s = localStorage.getItem('grass_ui'); }catch(e){} return s === 'phone' || (s !== 'pc' && matchMedia('(pointer:coarse)').matches); };
let _appTold = false;
function appSave(){
  if(!t0 || pstat.dead || !_appPhone()) return;
  let old = null; try{ old = JSON.parse(localStorage.getItem(SAVE_KEY)); }catch(e){}
  if(old && old.seed !== SEED){                                         // QR などで来た別の世界では、もとの世界のセーブを上書きしない
    if(!_appTold){ _appTold = true; toast('別の世界のセーブがあるので、この世界は自動でセーブしません'); } return; }
  saveGame();
}
document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState === 'hidden' && playing) appSave(); });
function appBackArm(){ if(_appPhone() && !(history.state && history.state.reimei)) try{ history.pushState({reimei:1}, ''); }catch(e){} }
addEventListener('popstate', ()=>{
  const box = document.getElementById('histbox');
  if(box){ box.remove(); return; }
  if(!playing || !_appPhone()) return;
  if(mapOpen){ toggleMap(false); appBackArm(); } else if(bagOpen){ toggleBag(false); appBackArm(); } else setPlaying(false);
});
