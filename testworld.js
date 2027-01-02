// ===== テストワールド（testworld.html にだけ入る。ゲーム本体の index.html には入らない）=====
// 武器と生物を自由に試すための場。操作する側は襲われない（ダメージを受けない）。
// 生物は「スポーンエッグ」で出す。画面左のパネルのエッグを押すか、X キーで、正面7mの地面に出る。
const TW = {sel:0, n:1, hidden:false, ready:false};
function _twSkel(x, z){
  const {g, P} = buildSkeleton(); scene.add(g);
  const s = {g, P, name:'骸骨', kind:'skel', hp:7, maxHp:7, weapon:'sword', atk:MOB_BASE_ATK.skel + WEAPONS.sword.atk, dead:false, deadT:0, x, z, y:heightAt(x,z), h:rndS(0,6.28), state:'rise', t:0, atkCd:1.2, atkT:-1, flash:0, kb:null, baseScale:1, wph:rndS(0,6), aggro:false, tx:x, tz:z, tt:0, ruin:{x, z}};
  g.position.set(x, s.y - 1.9, z); skeletons.push(s); burst(new THREE.Vector3(x, s.y + .1, z), 0x5a4630, 16, 2.5); Snd.sfx('rise'); return s;
}
let _twN = 0;
function _twVillager(x, z){                                                                                  // 集落のない場所に、飾りの集落をひとつ作ってそこの村人にする
  const v = {id:'tw' + (++_twN), x, z, r:20, houses:[{type:'minka', x, z, s:1, yaw:0, y:heightAt(x, z)}], paths:[{ax:x - 4, az:z, bx:x + 4, bz:z}], _well:true, _ex:true, _fires:true};
  const o = makeVillager(v, 0); o.nt1 = -1; o.nt2 = -2; o.rolled = true; o.stayOut = true; o.mode = 'day'; o.sub = null; o.g.visible = true; return o;
}
function _twSamurai(x, z){
  const v = {id:'tw' + (++_twN), x, z, r:20, houses:[{type:'kawara', x, z, s:1, yaw:0, y:heightAt(x, z), id:'twh' + _twN}], paths:[{ax:x - 4, az:z, bx:x + 4, bz:z}], _well:true, _ex:true, _fires:true};
  const o = makeVillager(v, 100, {idx:100, house:v.houses[0], samurai:true, female:false}); o.g.visible = true; return o;
}
const _twCaveHas = caveObjs.has.bind(caveObjs); caveObjs.has = id => String(id).startsWith('tw') || _twCaveHas(id);
function _twGoblin(x, z){                                                                                      // ゴブリンは洞窟に属すので、ここだけの仮の洞窟（短い一本道）を作る
  const a = rndS(0, 6.283), ix = Math.sin(a), iz = Math.cos(a), c = {id:'tw' + (++_twN), ex:x - ix*18, ez:z - iz*18, ix, iz, A:0, lam:20, ph:0, L:40, hw:3, fl:heightAt(x, z), bx:1e9, bz:1e9, BR:1, X:[], Z:[]};
  for(let i=0;i<21;i++){ const p = cavePath(c, -10 + 2*i); c.X.push(p.x); c.Z.push(p.z); }
  return makeGoblin(c, 18);
}
// 役目のある村人（農民・鍛冶屋）。作るあいだだけ役目を指定する
function _twRole(x, z, role){ const orig = _vlRole; _vlRole = ()=> role; try{ return _twVillager(x, z); } finally { _vlRole = orig; } }
const _twFields = [];
function _twFarmer(x, z){                                                                                     // 農民は、となりに畑をひとつ付けて出す（植えなおしと収穫を試せる）
  const o = _twRole(x, z, 'farmer'), rx = Math.cos(player.yaw), rz = -Math.sin(player.yaw);
  if(!_twFields.some(f=> Math.hypot(f.x - x, f.z - z) < 14)){
    const fx = x + rx*6, fz = z + rz*6;
    if(heightAt(fx, fz) > WATER + .4) _twFields.push(_sfMakeField(o.v, fx, fz, player.yaw, 'corn', 7.2, 5.2, Math.random));
  } else { const f = _twFields.find(f=> Math.hypot(f.x - x, f.z - z) < 14); o.v = f.v; }
  return o;
}
const _twSmith = (x, z)=> _twRole(x, z, 'smith');
function twStock(){
  Object.assign(inv, {book:true, iron:20, gold:9999, apple:50, carrot:50, meat:20, potion:9, hide:20, rod:1, rod2:1});
  for(const id of ['rod', 'rod2']) if(!inv.slots.includes(id)){ const i = inv.slots.indexOf(null); if(i >= 0) inv.slots[i] = id; }   // 空いている枠に竿を入れる
  renderGear(); if(bagOpen) renderBag();
}
const _twSlotId = fsSlotId;                                                                  // 本編では竿は1本だけ。ここでは2本持つので、素朴な竿の欄を別に足す
fsSlotId = i => i === 27 && inv.rod && inv.rod2 ? 'rod' : _twSlotId(i);
const TW_EGGS = [
  {name:'スライム', c:'#7be07f', mk:(x, z)=> makeSlime(x, z)},
  {name:'骸骨', c:'#e6dcc0', mk:_twSkel},
  {name:'イノシシ', c:'#7a5636', mk:(x, z)=> makeBoar(x, z)},
  {name:'クマ', c:'#2a2630', mk:(x, z)=> makeBear(x, z)},
  {name:'マタンゴ', c:'#6b3a5c', mk:(x, z)=> makeMatango(x, z)},
  ...['ugui','oikawa','funa'].map(sp=>({name:{ugui:'ウグイ',oikawa:'オイカワ',funa:'フナ'}[sp] + '（水上）', c:'#9ab8b0', mk:(x, z)=>{ if(heightAt(x, z) > WATER - .5) return null; addRFishSchool(x, z, sp, 6, 'tw'); return rfish[rfish.length-1]; }, water:true})),
  {name:'村人', c:'#e0b890', mk:_twVillager},
  {name:'ゴブリン', c:'#6a9a3a', mk:_twGoblin},
  {name:'イービルオウル', c:'#7a5a40', mk:(x, z)=> makeOwl(x, z, null)},
  {name:'侍', c:'#2a3a5e', mk:_twSamurai},
  {name:'農民（畑つき）', c:'#6d7a3a', mk:_twFarmer},
  {name:'鍛冶屋', c:'#2e5aa6', mk:_twSmith},
  {name:'ウサギ', c:'#f2e8e0', mk:(x, z)=> makeRabbit(x, z)},
  {name:'花のモンスター', c:'#e85aa0', mk:(x, z)=> makeFlower(x, z)},
  {name:'タランチュラ', c:'#4a3a52', mk:(x, z)=> makeSpider(x, z)},
  {name:'ザリガニ', c:'#d04a2a', mk:(x, z)=> makeCray(x, z)},
  {name:'馬', c:'#a06a3a', mk:(x, z)=> makeHorse(x, z, null)},
  {name:'魔女', c:'#7a40b0', mk:(x, z)=> makeWitch(x, z)},
  {name:'ジャイアントクラブ', c:'#c83a22', mk:(x, z)=> makeCrab(x, z)},
  {name:'フライングレイ', c:'#5a6a8a', mk:(x, z)=> makeRay(x, z)},
  {name:'イルカ（水上）', c:'#8aa8c0', mk:(x, z)=> heightAt(x, z) < WATER - .9 ? makeDolphin(x, z, false) : null, water:true},
  {name:'ピンクイルカ（水上）', c:'#f0a0b8', mk:(x, z)=> heightAt(x, z) < WATER - .9 ? makeDolphin(x, z, true) : null, water:true},
  {name:'人魚（水上）', c:'#c86ad0', mk:(x, z)=> heightAt(x, z) < WATER - .9 ? makeMermaid(x, z) : null, water:true},
  {name:'赤鬼', c:'#c4301f', mk:(x, z)=> makeOni(x, z, null, false)},
  {name:'茶鬼', c:'#8a5a30', mk:(x, z)=> makeOni(x, z, null, true)},
];
for(const sp of Object.keys(SEA_NAME)) TW_EGGS.push({name:SEA_NAME[sp] + '（水上）', c:'#4aa6d8', mk:(x, z)=> heightAt(x, z) < WATER - .6 ? makeSea(sp, x, z) : null, water:true});
// 場所の移動: 水辺の演出や地形をすぐ確かめられるようにする
const TW_PLACES = [['start', 'はじめの場所'], ['sea', '海辺'], ['river', '川辺'], ['pond', '池'], ['forest', '森'], ['ruin', '遺跡'], ['village', '村'], ['cedar', '針葉樹の森'], ['shrine', '神社']];
function _twFind(ok){ for(let r=0;r<1600;r+=8) for(let a=0;a<6.28;a+=.15){ const x = SPAWN.x + Math.cos(a)*r, z = SPAWN.z + Math.sin(a)*r; if(ok(x, z)) return {x, z}; } return null; }
function twGo(k){
  let p = null, look = null;
  if(k === 'start') p = START;
  else if(k === 'sea'){ p = _twFind((x, z)=> seaD(x, z) > -30 && seaD(x, z) < 10 && heightAt(x, z) > WATER + .25 && heightAt(x, z) < WATER + .8); if(p) look = {x:p.x + SEA_DIR.x*20, z:p.z + SEA_DIR.z*20}; }
  else if(k === 'river'){ for(let s=0;s<200 && !p;s+=6) for(let off=RIVER_W*.4;off<RIVER_W && !p;off+=1){ const q = riverPt(s, off); if(heightAt(q.x, q.z) > WATER + .1){ p = q; look = riverPt(s + 14); } } }
  else if(k === 'pond'){ for(let r=POND.r*.5;r<POND.r*2.2 && !p;r+=1){ const x = POND.x + r, z = POND.z; if(heightAt(x, z) > WATER + .15){ p = {x:x + 1, z}; look = POND; } } }
  else if(k === 'forest') p = _twFind((x, z)=> forestAt(x, z) > .7 && seaD(x, z) < -80);
  else if(k === 'cedar'){ const g = cedarStart(); if(g){ p = {x:g.x + g.r*.7, z:g.z}; look = g; } }
  else if(k === 'shrine'){ const g = cedarStart(); if(g){ p = {x:g.x + Math.sin(g.yaw)*42, z:g.z + Math.cos(g.yaw)*42}; look = g; } }
  else if(k === 'ruin'){ p = {x:RUIN.x + 16, z:RUIN.z + 16}; look = RUIN; }
  else if(k === 'village'){ for(let r=0;r<=2400 && !p;r+=200) for(let a=0;a<6.28 && !p;a+=.5){ const v = villagesNear(SPAWN.x + Math.cos(a)*r, SPAWN.z + Math.sin(a)*r)[0]; if(v){ p = {x:v.x + v.r*.6, z:v.z + v.r*.6}; look = v; } } }
  if(!p) return toast('見つかりませんでした');
  if(ride.horse) return toast('乗り物から降りてから移動してください');
  player.pos.set(p.x, Math.max(heightAt(p.x, p.z), WATER) + EYE, p.z); player.vy = 0;
  if(look) player.yaw = Math.atan2(-(look.x - p.x), -(look.z - p.z));
}
function twSpawn(){
  const e = TW_EGGS[TW.sel]; let made = 0, lastName = e.name;
  for(let i=0;i<TW.n;i++){
    const d = 7 + (i ? rndS(-1.5, 3) : 0), sd = i ? rndS(-3, 3) : 0, fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
    const x = player.pos.x + fx*d + fz*sd, z = player.pos.z + fz*d - fx*sd;
    const m = e.mk(x, z); if(m){ m.tw = true; made++; }
  }
  if(made) Snd.sfx('pick', .6); else popText(new THREE.Vector3(player.pos.x, player.pos.y, player.pos.z), e.water ? '水の上に向けて使う' : '出せませんでした', '#ffb0a0');
}
function twClear(){
  for(const L of [slimes, skeletons, boars, bears, matangos, rabbits, flowers, spiders, crayfish, goblins, onis, seaMobs, crabs, dolphins, witches, owls, mmAll()]){ for(const m of L){ if(m.g) scene.remove(m.g); m.gone = true; } L.length = 0; }
  for(const o of villagers) if(o.tw){ scene.remove(o.g); o.gone = true; }
  for(const f of _twFields){ scene.remove(f.grp); const k = _fields.indexOf(f); if(k >= 0) _fields.splice(k, 1); _sfGrow = _sfGrow.filter(q=> q.f !== f); }
  _twFields.length = 0; for(const q of spores) scene.remove(q.pts); spores.length = 0; removeRFish('tw');
  for(let i=horses.length-1;i>=0;i--){ const h = horses[i]; if(h.tw && h !== ride.horse){ scene.remove(h.g); h.gone = true; horses.splice(i, 1); } }
}
function twWeapon(k){
  if(k === 'fist'){ inv.equipped = false; inv.bowEq = false; }
  else if(k === 'bow'){ inv.bow = true; inv.bowEq = true; inv.equipped = false; }
  else { inv.kind = k; inv.equipped = true; inv.bowEq = false; bowCancel(); pstat.spCd = 0; }
  renderGear();
}
function twBuildUI(){
  const st = document.createElement('style');
  st.textContent = '#twp{margin-top:10px;background:rgba(14,18,26,.55);color:#eef;border:1px solid #567;border-radius:8px;padding:8px;font:12px/1.4 sans-serif;user-select:none}'
    + '#twp h4{margin:6px 0 4px;font-size:12px;color:#9cf}#twp .row{display:flex;flex-wrap:wrap;gap:4px}#twp button{background:#2a3446;color:#eef;border:1px solid #567;border-radius:5px;padding:3px 6px;cursor:pointer;font-size:12px}'
    + '#twp button.on{background:#3d6a9a;border-color:#9cf}#twp .egg{display:flex;flex-direction:column;align-items:center;width:62px;padding:4px 2px}#twp .egg i{display:block;width:22px;height:28px;border-radius:50% 50% 50% 50%/62% 62% 38% 38%;box-shadow:inset -4px -4px 0 rgba(0,0,0,.2),inset 3px 3px 0 rgba(255,255,255,.35);margin-bottom:3px}'
    + '#twp .egg span{font-size:10px;text-align:center;line-height:1.1}#twp small{color:#9ab;display:block;margin-top:6px}'
    // 道具の欄は画面より長いので、欄の中でスクロールする。幅の狭い画面では、バッグの下に並べる
    + '#twp{box-sizing:border-box;max-height:94vh;overflow-y:auto;overscroll-behavior:contain}@media (max-width:700px){#bag.open{flex-direction:column}#bag .panel{max-height:50vh;flex:none}#twp{width:96vw;max-height:44vh;flex:none}}';
  document.head.appendChild(st);
  const p = document.createElement('div'); p.id = 'twp';
  p.innerHTML = '<b>🧪 テストワールド</b><small>あなたは襲われず、生物はあなたに気づきません</small><h4>武器</h4><div class="row" id="twW"><button data-w="fist">素手</button><button data-w="sword">剣</button><button data-w="katana">刀</button><button data-w="bow">弓</button></div>'
    + '<h4>スポーンエッグ（押すと正面に出る）</h4><div class="row" id="twE"></div><h4>個数</h4><div class="row" id="twN"><button data-n="1" class="on">1</button><button data-n="3">3</button><button data-n="5">5</button><button data-n="10">10</button></div>'
    + '<h4>場所の移動</h4><div class="row" id="twP"></div>'
    + '<h4>持ち物</h4><div class="row"><button id="twStk">持ち物を補充（本・鉄20・リンゴ50など）</button><button id="twBook">本を手放す（遺跡で再入手を試す）</button></div>'
    + '<h4>魔女の声</h4><div class="row"><button data-l="spot">出会い</button><button data-l="cast">詠唱</button><button data-l="aha">アハハッ</button><button data-l="hurt">被ダメ</button><button data-l="death">最期</button></div>'
    + '<h4>そのほか</h4><div class="row"><button id="twClr">生物を全部消す</button><button id="twDay">昼</button><button id="twNight">夜</button></div>'
    + '<small>バッグを閉じていても、X: 選んだエッグを出す／Z・C: エッグ切替／T: 剣と弓の持ちかえ</small>';
  const E = p.querySelector('#twE');
  TW_EGGS.forEach((e, i)=>{ const b = document.createElement('button'); b.className = 'egg' + (i === TW.sel ? ' on' : ''); b.innerHTML = '<i style="background:' + e.c + '"></i><span>' + e.name + '</span>'; b.onclick = ()=>{ TW.sel = i; twMark(); twSpawn(); toggleBag(false); }; E.appendChild(b); });
  const PL = p.querySelector('#twP'); TW_PLACES.forEach(([k, n])=>{ const b = document.createElement('button'); b.textContent = n; b.onclick = ()=> twGo(k); PL.appendChild(b); });
  p.querySelectorAll('#twW button').forEach(b=> b.onclick = ()=> twWeapon(b.dataset.w));
  p.querySelectorAll('#twN button').forEach(b=> b.onclick = ()=>{ TW.n = +b.dataset.n; p.querySelectorAll('#twN button').forEach(x=> x.classList.toggle('on', x === b)); });
  p.querySelector('#twStk').onclick = twStock; p.querySelector('#twBook').onclick = ()=>{ inv.book = false; inv.bookM = inv.bookW = 0; renderBag(); };
  p.querySelectorAll('[data-l]').forEach(b=> b.onclick = ()=> witchLaugh(b.dataset.l, 1));
  p.querySelector('#twClr').onclick = twClear; p.querySelector('#twDay').onclick = ()=>{ tod = .5; }; p.querySelector('#twNight').onclick = ()=>{ tod = .85; };
  for(const ev of ['mousedown', 'mouseup', 'click', 'pointerdown', 'contextmenu', 'wheel', 'dblclick']) p.addEventListener(ev, e=> e.stopPropagation());
  bagEl.appendChild(p); TW.panel = p;
}
function twMark(){ TW.panel.querySelectorAll('#twE button').forEach((b, i)=> b.classList.toggle('on', i === TW.sel)); }
addEventListener('keydown', e=>{
  if(!TW.ready) return;
  if(e.code === 'KeyX' && playing && !bagOpen) twSpawn();
  else if(e.code === 'KeyZ'){ TW.sel = (TW.sel + TW_EGGS.length - 1) % TW_EGGS.length; twMark(); popText(player.pos.clone(), TW_EGGS[TW.sel].name, '#cfe'); }
  else if(e.code === 'KeyC'){ TW.sel = (TW.sel + 1) % TW_EGGS.length; twMark(); popText(player.pos.clone(), TW_EGGS[TW.sel].name, '#cfe'); }
});
hurtPlayer = function(){};                                                                                   // 襲われても痛くない
setInterval(()=>{
  if(!playing) return;
  if(!TW.ready){ TW.ready = true; twBuildUI(); inv.sword = inv.katana = inv.bow = true; inv.kind = 'sword'; inv.equipped = true; twStock(); }
  pstat.hp = pstat.maxHp; pstat.dead = false; pstat.inv = Math.max(pstat.inv, .3); inv.arrow = Math.max(inv.arrow, 99);
  const sweep = (L)=>{ for(let i=L.length-1;i>=0;i--){ const m = L[i]; if(!m.tw && !m.dead){ if(m.g) scene.remove(m.g); m.gone = true; L.splice(i, 1); } } };      // ふだんの湧きは消す（出した生物だけを試す）
  for(const L of [slimes, skeletons, boars, bears, matangos, rabbits, flowers, spiders, crayfish, goblins, onis, seaMobs, crabs, dolphins, witches, owls, mmAll()]) sweep(L);
  for(const o of villagers) if(!o.tw && !o.gone){ scene.remove(o.g); o.gone = true; }
  mmState().sp = 9;                                                                                            // 人魚の群れは自然には出さない（作るのが重く、消すと作り直すため）
}, 400);

// 生物にプレイヤーを認識させない: 各生物の更新のあいだだけ、プレイヤーを遠い場所にいることにする（距離で判定する処理がすべて「遠い」になる）
function _twBlind(f, skip, far){
  return function(...a){
    if(skip && skip(...a)) return f.apply(this, a);
    const p = player.pos, x = p.x, z = p.z; p.x = x + (far || 1e6); p.z = z;
    try{ return f.apply(this, a); } finally { p.x = x; p.z = z; const m = a[0]; if(m && m.tw && m.g && !m.gone) m.g.visible = true; for(const o of villagers) if(o.tw && !o.gone && o.mode !== 'inside') o.g.visible = true; }       // 「遠いから描かない」を打ち消す
  };
}
updateOwl = _twBlind(updateOwl); updateSlime = _twBlind(updateSlime); updateSkeleton = _twBlind(updateSkeleton); updateBoar = _twBlind(updateBoar); updateBear = _twBlind(updateBear); updateMatango = _twBlind(updateMatango); updateRabbit = _twBlind(updateRabbit);
updateFlower = _twBlind(updateFlower); updateCray = _twBlind(updateCray); updateGoblin = _twBlind(updateGoblin); updateSea = _twBlind(updateSea);
updateSpider = _twBlind(updateSpider); updateCrab = _twBlind(updateCrab); updateDolphin = _twBlind(updateDolphin, c => c === ride.horse); updateWitch = _twBlind(updateWitch); updateMermaid = _twBlind(updateMermaid); updateOni = _twBlind(updateOni); updateHorse = _twBlind(updateHorse, h => h === ride.horse); updateVillagers = _twBlind(updateVillagers, null, 60);        // 村人は遠すぎると描かれず動作もしないので、60m先にいることにする
