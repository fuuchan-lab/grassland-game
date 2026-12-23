// ===== アイテムスロット（6枠・数字キーで持ち替え）=====
// ※ renderGear などがこの行より前に呼ぶので、関数宣言と var だけで書く
var _hbEl, _hbCam, _hbRig, _hbShown;           // 初期値は書かない（この行より前に使われるため）
setTimeout(()=> renderGear(), 600);                   // アイコンが描けるようになってから枠を描き直す
function hbName(id){ return {sword:'剣', katana:'刀', bow:'弓', meat:'干し肉', fish:'魚肉', potion:'回復薬', apple:'リンゴ', carrot:'ニンジン', corn:'トウモロコシ', camp:'焚き火'}[id] || ''; }
function hbOrder(){ return ['sword','katana','bow','meat','fish','potion','apple','carrot','corn','camp']; }
function hbIsFood(id){ return ['meat','fish','potion','apple','carrot','corn'].indexOf(id) >= 0; }
function hbIsWeapon(id){ return id === 'sword' || id === 'katana' || id === 'bow'; }
function hbCount(id){ return hbIsWeapon(id) ? (inv[id] ? 1 : 0) : (inv[id] || 0); }
function heldItem(){ const id = inv.slots && inv.slots[inv.hand]; return id && hbCount(id) > 0 ? id : null; }
// 手に入れたものは空いている枠へ自動で入る。装備の切り替え（T キー・バッグ）にも手の枠を合わせる
function hbSync(){
  if(!inv.slots) return;
  for(const id of hbOrder()){
    const have = hbCount(id) > 0;
    if(have && !inv.seen[id] && inv.slots.indexOf(id) < 0){
      let i = inv.slots.indexOf(null); if(i < 0) i = inv.slots.findIndex(s=> hbCount(s) <= 0);
      if(i >= 0) inv.slots[i] = id;
    }
    inv.seen[id] = have ? 1 : 0;
  }
  const w = inv.bowEq ? 'bow' : inv.equipped ? (inv.kind === 'katana' ? 'katana' : 'sword') : null;
  if(w) inv.hand = inv.slots.indexOf(w);
  else if(hbIsWeapon(inv.slots[inv.hand])) inv.hand = -1;
}
function hbHold(n){
  const id = inv.slots[n]; inv.hand = n;
  bowCancel();
  if(id && hbCount(id) > 0 && hbIsWeapon(id)){
    if(id === 'bow'){ inv.bowEq = true; inv.equipped = false; }
    else { inv.kind = id; inv.equipped = true; inv.bowEq = false; pstat.spCd = Math.min(pstat.spCd, WEAPONS[id].sp.cd); }
  } else { inv.equipped = false; inv.bowEq = false; }
  renderGear(); if(bagOpen) renderBag();
  if(id === 'camp' && hbCount(id) > 0) toast('焚き火を持った。G キーで置ける');
  else if(hbIsFood(id) && hbCount(id) > 0) toast(`${hbName(id)}を持った。もう一度 ${n + 1} キーで${id === 'potion' ? '飲む' : '食べる'}`);
}
function hbKey(n){
  const id = inv.slots[n];
  if(inv.hand === n && id && hbIsFood(id) && hbCount(id) > 0){ eat(id); return; }
  hbHold(n);
}
function hbRender(){
  if(!inv.slots) return;
  if(!_hbEl){
    _hbEl = document.createElement('div'); _hbEl.id = 'hotbar';
    _hbEl.style.cssText = 'position:fixed;left:50%;bottom:12px;transform:translateX(-50%);display:flex;gap:6px;z-index:5;pointer-events:none;font:600 11px system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px #000';
    document.body.appendChild(_hbEl);
  }
  let html = '';
  for(let i=0;i<6;i++){
    const id = inv.slots[i], n = id ? hbCount(id) : 0, on = i === inv.hand;
    html += `<div style="position:relative;width:56px;height:56px;border-radius:9px;background:rgba(12,18,14,${on ? .72 : .46});border:2px solid ${on ? '#ffd24a' : 'rgba(255,255,255,.4)'};box-shadow:${on ? '0 0 10px rgba(255,210,74,.7)' : 'none'}">
      <span style="position:absolute;left:4px;top:1px">${i + 1}</span>
      ${id ? `<span style="position:absolute;left:8px;top:8px;width:36px;height:36px;opacity:${n > 0 ? 1 : .25}">${icoImg(id, 36)}</span>` : ''}
      ${id && !hbIsWeapon(id) ? `<span style="position:absolute;right:4px;bottom:1px;font-size:12px">${n}</span>` : ''}</div>`;
  }
  _hbEl.innerHTML = html;
}
addEventListener('keydown', e=>{
  const m = /^(?:Digit|Numpad)([1-6])$/.exec(e.code);
  if(!m || e.repeat || !playing || bagOpen || talkOpen || mapOpen || pstat.dead) return;
  hbKey(+m[1] - 1);
});
// バッグ: 選んでいる物を入れる枠を決めるボタンと、焚き火の枠
function hbBagExtra(){
  const map = {0:'sword', 1:'meat', 2:'fish', 3:'potion', 7:'bow', 9:'apple', 10:'carrot', 11:'corn', 12:'katana', 15:'camp'}, id = map[selSlot];
  if(!id || hbCount(id) <= 0) return;
  let html = '<div style="margin-top:10px;font-size:13px">スロットに入れる ';
  for(let i=0;i<6;i++) html += `<button data-hb="${i}" style="margin:2px;min-width:30px;${inv.slots[i] === id ? 'outline:2px solid #ffd24a' : ''}">${i + 1}</button>`;
  detailEl.insertAdjacentHTML('beforeend', html + '</div>');
  detailEl.querySelectorAll('[data-hb]').forEach(b=> b.onclick = ()=>{
    const n = +b.dataset.hb, old = inv.slots.indexOf(id), was = heldItem();
    if(old >= 0) inv.slots[old] = inv.slots[n];                       // 入れ替え
    inv.slots[n] = id;
    if(was) inv.hand = inv.slots.indexOf(was);
    renderGear(); renderBag();
  });
}
function hbCraftRow(){
  const up = document.getElementById('upg'); if(!up) return;
  up.insertAdjacentHTML('beforeend', `<div class="urow"><span>${icoImg('camp',26)}焚き火を作る <small>木の棒${STICK_NEED}本（棒${inv.stick}・所持 ${inv.camp}）持って G で置く</small></span><button id="craftCamp" ${inv.stick >= STICK_NEED ? '' : 'disabled'}>作る</button></div>`);
  document.getElementById('craftCamp').onclick = ()=>{ if(inv.stick < STICK_NEED) return; inv.stick -= STICK_NEED; inv.camp++; Snd.sfx('coin'); toast('焚き火を作った！ スロットで持って G キーで置ける'); renderGear(); renderBag(); };
}
function hbCampModel(){
  const g = new THREE.Group();
  for(let i=0;i<6;i++){ const a = i/6*6.283, m = new THREE.Mesh(new THREE.CylinderGeometry(.075,.09,1.0,8), logMat); m.position.set(Math.cos(a)*.2, .46, Math.sin(a)*.2); m.rotation.set(Math.sin(a)*.5, 0, -Math.cos(a)*.5); g.add(m); }
  for(let i=0;i<8;i++){ const a = i/8*6.283, s = new THREE.Mesh(new THREE.DodecahedronGeometry(.17, 0), stoneMatC); s.position.set(Math.cos(a)*.55, .08, Math.sin(a)*.55); s.scale.y = .7; g.add(s); }
  return g;
}
// 手に持っている食べ物・焚き火のモデル（大きさをそろえる）
function hbModel(id){
  const B = {meat:()=>buildMeat(), fish:()=>buildFish(), potion:()=>buildPotion(), apple:()=>buildAppleObj(), carrot:()=>_sfCarrotItem(), corn:()=>_sfCornItem(), camp:()=>hbCampModel()}[id];
  const o = B(), pv = new THREE.Group(), wrap = new THREE.Group(); pv.add(o); pv.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(pv), c = new THREE.Vector3(), s = new THREE.Vector3(); box.getCenter(c); box.getSize(s);
  const k = 1/Math.max(s.x, s.y, s.z, .001); pv.scale.setScalar(k); pv.position.set(-c.x*k, -c.y*k, -c.z*k); wrap.add(pv);
  wrap.traverse(m=>{ m.frustumCulled = false; });
  return wrap;
}
function hbHandUpdate(R){
  const id = heldItem(), want = id && !hbIsWeapon(id) && !pstat.dead ? id : null;
  if(!_hbCam){
    _hbCam = new THREE.Group(); camera.add(_hbCam); _hbCam.position.set(.34, -.3, -.7); _hbCam.rotation.set(.25, -.5, .1);
    _hbRig = new THREE.Group(); R.sword.parent.add(_hbRig);
  }
  if(want !== _hbShown){
    _hbShown = want;
    for(const h of [_hbCam, _hbRig]) while(h.children.length) h.remove(h.children[0]);
    if(want){
      const a = hbModel(want); a.scale.setScalar(want === 'camp' ? .28 : .2); _hbCam.add(a);
      const b = hbModel(want); b.scale.setScalar(want === 'camp' ? .42 : .26); _hbRig.add(b);
    }
  }
  _hbCam.visible = !!want && viewMode === 0 && !bagOpen;
  _hbRig.visible = !!want; _hbRig.position.copy(R.sword.position);
}
