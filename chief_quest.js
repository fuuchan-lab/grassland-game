// ===== 村長のクエスト（patch116 が index.html に差し込む）=====
// 村長に話しかけると、その日の依頼が出る（依頼ごとに毎日50%の抽選）。引き受けたら、丸一日は抽選が起こらない。
// 状態は持ち物（inv.cq）に入れて、セーブに残す。
const CQ_P = .5, CQ_CRABS = 15, CQ_POTION_APPLE = 5, CQ_POTION_MANA = 10;
const CQ_INFO = {
  goblin:{name:'ゴブリンの洞窟攻略', ask:'「村の近くの洞窟に、ゴブリンが住みついてしもうた。奥の宝箱を開けてきてくれんか。それが攻略の証じゃ」', pts:300, apple:30, reward:'300ポイント・リンゴ30個'},
  witch:{name:'魔女の討伐', ask:'「この辺りに魔女が現れて、村の者が怯えておる。討ち取ってくれんか」', pts:400, recipe:true, reward:'400ポイント・回復薬のレシピ'},
  crab:{name:'カニの群れ討伐', ask:'「浜からジャイアントクラブの群れが押し寄せてくる。15匹、すべて退治してくれ」', pts:400, reward:'400ポイント'},
  bear:{name:'人食い熊の討伐', ask:'「人を食う大熊が出た。並の熊とは比べものにならん。覚悟のある者だけ引き受けてくれ」', pts:500, armor:true, reward:'500ポイント・鎧'}};
let _cqMobs = [], _cqPrev = null, _cqSpawnT = 0;
function cqState(){
  if(!inv.cq) inv.cq = {clock:0, lock:0, rolls:{}, q:null};
  return inv.cq;
}
function cqCave(v){                                                       // 村の近くの、まだ宝箱が開いていない洞窟
  let best = null, bd = 460;
  for(const c of cavesNear(v.x, v.z)){
    const st = ruinState.get('cc' + c.id); if(st && st.opened) continue;
    const d = Math.hypot(c.ex - v.x, c.ez - v.z); if(d < bd){ bd = d; best = c; }
  }
  return best;
}
const cqCoastal = v => seaD(v.x, v.z) > -(SAND_W + 160);
function cqOffers(v){                                                     // 今日の依頼（村ごと・日ごとに一度だけ抽選して覚える）
  const S = cqState(); if(S.q || S.clock < S.lock) return [];
  const day = Math.floor(S.clock), id = Math.round(v.x) + ',' + Math.round(v.z);
  let R = S.rolls[id];
  if(!R || R.day !== day){ R = S.rolls[id] = {day}; for(const k in CQ_INFO) R[k] = Math.random() < CQ_P; }
  return Object.keys(CQ_INFO).filter(k=> R[k] && (k !== 'goblin' || cqCave(v)) && (k !== 'crab' || cqCoastal(v)));
}
function cqAccept(o, type){
  const S = cqState(); if(S.q) return;
  const v = o.v, q = {type, vx:v.x, vz:v.z, vr:v.r, left:1};
  if(type === 'goblin'){ const c = cqCave(v); if(!c) return; q.cave = c.id; q.ex = c.ex; q.ez = c.ez; }
  if(type === 'crab') q.left = CQ_CRABS;
  S.q = q; S.lock = S.clock + 1; S.rolls = {};
  _cqMobs = []; _cqSpawn(q, type === 'witch' ? null : player.pos);
  Snd.sfx('coin'); toast('クエスト受注「' + CQ_INFO[type].name + '」');
}
function _cqSpot(cx, cz, r0, r1){                                          // 出現場所: 陸の上で、家の中ではないところ
  for(let i=0;i<80;i++){
    const a = Math.random()*6.283, r = r0 + Math.random()*(r1 - r0), x = cx + Math.cos(a)*r, z = cz + Math.sin(a)*r, y = heightAt(x, z);
    if(y < WATER + .4 || y > 34 || houseDist(x, z) < 6 || Math.abs(y - heightAt(cx, cz)) > 9 || Math.hypot(x - player.pos.x, z - player.pos.z) < 8) continue;
    return {x, z};
  }
  return null;
}
function _cqSpawn(q, around){                                              // 依頼の相手を、残りの数だけ呼び出す
  const c = around || {x:q.vx, z:q.vz};
  if(q.type === 'witch'){ const p = _cqSpot(q.vx, q.vz, q.vr + 8, q.vr + 40) || _cqSpot(q.vx, q.vz, 20, q.vr + 70); if(p){ const w = makeWitch(p.x, p.z); w.cq = true; _cqMobs.push(w); } }
  else if(q.type === 'crab'){ for(let i=_cqMobs.length;i<q.left;i++){ const p = _cqSpot(c.x, c.z, 11, 28); if(!p) continue; const m = makeCrab(p.x, p.z); m.cq = true; _cqMobs.push(m); burst(new THREE.Vector3(p.x, heightAt(p.x, p.z) + .5, p.z), 0xe8d8a8, 14, 3); } }
  else if(q.type === 'bear'){ const p = _cqSpot(c.x, c.z, 16, 30); if(!p) return; const b = makeBear(p.x, p.z); _cqManEater(b); b.cq = true; _cqMobs.push(b); mobVoice(p.x, p.z, 'bear', 90); }
}
function _cqManEater(b){                                                   // 人食い熊: 体力・攻撃力は通常の4倍、速く、ひと回り大きい
  b.name = '人食い熊'; b.man = true; b.hp = b.maxHp = BEAR_HP*4; b.atk = BEAR_ATK*4; b.baseScale *= 1.3; b.g.scale.setScalar(b.baseScale); b.foe = 'player'; b.retal = true;
  const tint = new Map();
  b.g.traverse(m=>{ if(!m.isMesh || !m.material || !m.material.color) return; let n = tint.get(m.material); if(!n){ n = m.material.clone(); n.color.multiply(new THREE.Color(1.25, .62, .55)); tint.set(m.material, n); } m.material = n; });
}
function _cqDone(){
  const S = cqState(), q = S.q, I = CQ_INFO[q.type]; S.q = null; _cqMobs = [];
  addScore(I.pts); if(I.apple) inv.apple = (inv.apple || 0) + I.apple; if(I.recipe) inv.potionRecipe = 1;
  if(I.armor){ inv.yoroi = 1; inv.yoroiOn = 1; inv.yoroiDur = YOROI_DUR; armorTick(); }
  renderGear(); if(bagOpen) renderBag(); Snd.sfx('coin');
  burst(new THREE.Vector3(player.pos.x, player.pos.y, player.pos.z), 0xffd24a, 30, 3.5);
  toast('クエスト達成「' + I.name + '」　' + I.reward);
}
function updateChiefQuest(dt, active){
  if(!active) return;
  const S = cqState();
  let d = _cqPrev === null ? 0 : ((tod - _cqPrev) % 1 + 1) % 1; if(d > .5) d = 0; _cqPrev = tod; S.clock += d;
  const q = S.q; if(!q) return;
  if(q.type === 'goblin'){ const st = ruinState.get('cc' + q.cave); if(st && st.opened) _cqDone(); return; }
  for(let i=_cqMobs.length-1;i>=0;i--){ const m = _cqMobs[i];
    if(m.dead){ _cqMobs.splice(i, 1); q.left--; if(q.type === 'crab' && q.left > 0) toast('カニの群れ　残り' + q.left + '匹'); }
    else if(m.gone) _cqMobs.splice(i, 1);                                 // 遠く離れて消えたものは、戻ったら呼び直す
    else if(q.type === 'crab'){ if(Math.hypot(m.x - player.pos.x, m.z - player.pos.z) < 70) m.aggro = 3; }
    else if(q.type === 'bear' && !pstat.dead && Math.hypot(m.x - player.pos.x, m.z - player.pos.z) < 45){ m.retal = true; if(!m.foe) m.foe = 'player'; }
  }
  if(q.left <= 0){ _cqDone(); return; }
  _cqSpawnT -= dt;
  const want = q.type === 'crab' ? q.left : 1;
  if(_cqSpawnT <= 0 && _cqMobs.length < want && Math.hypot(player.pos.x - q.vx, player.pos.z - q.vz) < q.vr + 60){ _cqSpawnT = 4; _cqSpawn(q, q.type === 'witch' ? null : player.pos); }
}
function cqTalkHtml(o, btn){                                               // 村長の会話欄に足す部分
  if(o.role !== 'chief') return '';
  const S = cqState(), q = S.q;
  if(q){ const I = CQ_INFO[q.type]; return `<div style="margin-top:8px;border-top:1px solid #b8893a66;padding-top:8px">受けている依頼: <b style="color:#ffd27a">${I.name}</b>${q.type === 'crab' ? `（残り${q.left}匹）` : ''}　報酬 ${I.reward}</div><button id="cqDrop" style="${btn}">依頼を取り下げる</button>`; }
  return cqOffers(o.v).map(k=>{ const I = CQ_INFO[k]; return `<div style="margin-top:8px;border-top:1px solid #b8893a66;padding-top:8px">${I.ask}<br><span style="opacity:.85">報酬: ${I.reward}</span></div><button class="cqGo" data-q="${k}" style="${btn}">${I.name}を引き受ける</button>`; }).join('');
}
function cqTalkWire(o){
  if(o.role !== 'chief') return;
  _sfEl.style.maxHeight = '84vh'; _sfEl.style.overflowY = 'auto';
  for(const b of _sfEl.querySelectorAll('.cqGo')) b.onclick = ()=>{ closeTalk(); cqAccept(o, b.dataset.q); };
  const d = document.getElementById('cqDrop'); if(d) d.onclick = ()=>{ for(const m of _cqMobs){ if(m.dead || m.gone) continue; if(m.kind === 'witch') _wiFree(m); else { scene.remove(m.g); m.gone = true; } } _cqMobs = []; cqState().q = null; _sfShow(o, '「そうか、無理はせんでくれ」'); };
}
function cqCraftPotion(up, done){                                          // バッグの作成欄: 回復薬（レシピを覚えてから）
  if(!inv.potionRecipe) return;
  const ok = (inv.apple || 0) >= CQ_POTION_APPLE && (inv.wmana || 0) >= CQ_POTION_MANA;
  up.insertAdjacentHTML('beforeend', `<div class="urow"><span>${icoImg('potion',26)}回復薬を作る <small>リンゴ${CQ_POTION_APPLE}個＋水のマナ${CQ_POTION_MANA}（リンゴ${inv.apple || 0}・水のマナ${inv.wmana || 0}・所持 ${inv.potion}）</small></span><button id="craftPotion" ${ok ? '' : 'disabled'}>作る</button></div>`);
  document.getElementById('craftPotion').onclick = ()=>{ if((inv.apple || 0) < CQ_POTION_APPLE || (inv.wmana || 0) < CQ_POTION_MANA) return; inv.apple -= CQ_POTION_APPLE; inv.wmana -= CQ_POTION_MANA; inv.potion++; Snd.sfx('coin'); toast('回復薬を作った'); renderGear(); renderBag(); };
}
