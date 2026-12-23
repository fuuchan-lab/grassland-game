// ===== F5: セーブして終了（patch72 が index.html に差し込む）=====
// 保存するのは、世界の番号・現在地・向き・時刻・持ち物・体力・スコア・強化ポイント・開けた宝箱。
function saveGame(){
  const data = {v:1, seed:SEED, x:player.pos.x, y:player.pos.y - EYE, z:player.pos.z, yaw:player.yaw, pitch:player.pitch, tod,
    inv:JSON.parse(JSON.stringify(inv)), hp:pstat.hp, maxHp:pstat.maxHp, pts:score.pts, up:up.pts, chests:[...ruinState.keys()]};
  try{ localStorage.setItem(SAVE_KEY, JSON.stringify(data)); return true; }catch(e){ return false; }
}
function loadGame(){
  const d = SAVE; if(!d) return;
  Object.assign(inv, d.inv); pstat.maxHp = d.maxHp; pstat.hp = Math.max(1, d.hp); score.pts = d.pts; up.pts = d.up; tod = d.tod;
  player.pos.set(d.x, Math.max(d.y, heightAt(d.x, d.z)) + EYE, d.z); player.yaw = d.yaw; player.pitch = d.pitch;
  renderHp(); renderGear(); renderScore();
  document.getElementById('msg').textContent = 'つづきから';
  const b = document.createElement('button'); b.id = 'newgame'; b.textContent = 'はじめから（セーブを消す）';
  b.style.cssText = 'display:block;margin:8px auto 0;padding:6px 14px;font-size:13px;cursor:pointer;border-radius:8px;border:1px solid #8886;background:transparent;color:inherit';
  b.addEventListener('click', e=>{ e.stopPropagation(); try{ localStorage.removeItem(SAVE_KEY); }catch(_){} location.hash = ''; location.reload(); });
  document.getElementById('msg').after(b);
}
addEventListener('keydown', e=>{
  if(e.code !== 'F5' && e.key !== 'F5') return;
  e.preventDefault(); if(e.repeat) return;
  if(pstat.dead){ location.hash = ''; location.reload(); return; }
  if(!saveGame()){ toast('セーブできませんでした（ブラウザの保存領域を確認してください）'); return; }
  try{ sessionStorage.setItem('grass_saved', '1'); }catch(_){}
  location.reload();                                                      // タイトル画面に戻る（終了）。次に開くと「つづきから」
});
loadGame();
try{ if(sessionStorage.getItem('grass_saved')){ sessionStorage.removeItem('grass_saved'); document.querySelector('#overlay .lead').textContent = 'セーブして終了しました。このまま閉じても大丈夫です。'; } }catch(_){}
