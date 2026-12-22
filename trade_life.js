// ===== 古い本・鉄鉱石・農民（patch69 が _sfShow の前に差し込む）=====
// ---------- 遺跡の本 ----------
const _BOOK = [
  ['この本を拾った者へ', 'わたしは、この遺跡に残って書きつづけた者だ。名は記さない。名は、書けばいずれ「彼女」に拾われる。<br><br>あなたはきっと、夜に鬼が出るのを「そういうもの」だと思っているだろう。かつてのわたしも、そうだった。だが、この世界は自然にこうなったのではない。<b>三者に分けて治められている</b>。'],
  ['一　鬼 ― 体を治める者', '鬼は夜を受け持つ。彼らは村を滅ぼさない。滅ぼせるのに、滅ぼさない。<br><br>戸を叩き、ひとりを喰い、朝が来れば去る。残された者は「今夜を越せた」と胸をなでおろす。恐れは、ほどよく与えられるかぎり、感謝に似る。焚き火を囲んで夜を耐えることを覚えた民は、夜の外へ出ようとは考えなくなる。<br><br>鬼の金棒は刑罰ではない。<b>柵</b>である。'],
  ['二　魔女 ― 心を治める者', '魔女は言葉と記憶を受け持つ。彼女は嘘をつかない。ただ、忘れさせる。<br><br>村の老人に尋ねてみるといい。「昔は鬼など出なかった。いつからだろう」と首をかしげ、そこで話が終わるはずだ。問いは、いつも同じ場所で途切れる。笑い声を聞いた夜のあとには、ことに。<br><br>彼女が奪うのは答えではない。<b>問いつづける力</b>である。'],
  ['三　巨人 ― 地と時を治める者', '巨人を見た者はいない。正しくは、見えていると気づいた者がいない。<br><br>北の稜線を思い出してほしい。あれは肩の形をしていないか。洞窟の奥で、岩がゆっくりと息をしてはいなかったか。彼らは眠りながら治める。寝返りひとつで川は道を変え、国は土に沈む。この遺跡は、前の王国が沈み残した<b>指先</b>だ。'],
  ['三者の約束', '鬼は体を、魔女は心を、巨人は時を取った。互いの取り分には手を出さない。<br><br>昼が平和なのは、人が勝ち取ったからではない。畑を耕し、子を育てる時間が要るからだ。<b>刈り取る者は、まず育てさせる。</b><br><br>それでもわたしは、畑を耕す人々を愚かだとは思わない。腹を満たし、隣人と立ち話をする、その時間だけは、三者にも作れないものだった。'],
  ['最後の頁', '支配は、力だけでは続かない。支配される側が、それを「山」や「夜」や「運」と呼ぶことで続く。名前をつけ直すことが、最初の抵抗だ。<br><br>あなたが剣を持っているなら、忘れないでほしい。鬼を一匹斬っても、夜はまた来る。それでも斬った夜、誰かが朝まで眠れる。<br><br>次の頁は白いままにしておく。<b>あなたが書いてほしい。</b>']];
let _bookPage = 0;
function _bookIcon(){ return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><path d="M12 8h36a4 4 0 0 1 4 4v44H16a4 4 0 0 1-4-4z" fill="#6b3a24" stroke="#2e170c" stroke-width="2"/><path d="M16 50h36v6H16a3 3 0 0 1 0-6z" fill="#e8d9ae"/><rect x="19" y="10" width="3" height="40" fill="#43220f"/><circle cx="36" cy="28" r="9" fill="none" stroke="#e3b84a" stroke-width="2.5"/><path d="M36 21l6 11H30z" fill="#e3b84a"/></svg>'); }
function _ironIcon(){ return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><path d="M10 40L18 20l18-8 17 12 3 20-18 10-20-4z" fill="#55514e" stroke="#26231f" stroke-width="2"/><path d="M18 20l14 10 4-18z" fill="#7a746e"/><path d="M32 30l24 14-18 10z" fill="#433f3c"/><path d="M22 34l8 3-4 8-7-3zM38 22l9 5-6 6zM36 40l7 2-4 6z" fill="#c4713c"/><path d="M24 35l4 2-2 3zM40 25l3 3-3 1z" fill="#f2b477"/></svg>'); }
function _bookDetail(){
  const p = _BOOK[_bookPage];
  return `<h3>古い本『三つの座』 <small style="font-size:13px;opacity:.8">${_bookPage + 1}/${_BOOK.length}</small></h3><div style="max-height:38vh;overflow:auto;line-height:1.85;background:#efe3c2;color:#3a2a18;border-radius:8px;padding:10px 14px;font-family:'Yu Mincho','MS Mincho',serif"><b>${p[0]}</b><br>${p[1]}</div><button id="bookPrev" ${_bookPage > 0 ? '' : 'disabled'}>前の頁</button> <button id="bookNext" ${_bookPage < _BOOK.length - 1 ? '' : 'disabled'}>次の頁</button>`;
}
function _bookWire(){
  const a = document.getElementById('bookPrev'), b = document.getElementById('bookNext');
  if(a) a.onclick = ()=>{ _bookPage--; renderBag(); }; if(b) b.onclick = ()=>{ _bookPage++; renderBag(); };
}
// ---------- 農民 ----------
function _faFields(v){ return _fields.filter(f=> f.v === v); }
function _farmSpot(o){
  const F = _faFields(o.v); if(!F.length || Math.random() < .2) return _vlSpot(o.v);
  const f = F[o.idx % F.length]; return {x:f.x + (Math.random() - .5)*4, z:f.z + (Math.random() - .5)*3};
}
function _faReplant(f, kind){                                             // 畑を選んだ作物に植えなおす（芽から育つ）
  for(let k=_sfGrow.length-1;k>=0;k--) if(_sfGrow[k].f === f) _sfGrow.splice(k, 1);
  if(f.kind !== kind){
    const carrot = kind === 'carrot', mat = _sfMat(), n = f.plants.length;
    for(const m of [f.im, f.im2]) if(m){ f.grp.remove(m); m.geometry.dispose(); }
    f.im = new THREE.InstancedMesh(carrot ? _sfCarrotGeo(false) : _sfCornGeo(), mat, n); f.im.frustumCulled = false; f.grp.add(f.im);
    f.im2 = null; if(!carrot){ f.im2 = new THREE.InstancedMesh(_sfEarGeo(), mat, n); f.im2.frustumCulled = false; f.grp.add(f.im2); }
    f.kind = kind;
  }
  f.plants.forEach((p, i)=>{ p.ripe = false; p.rt = Math.random()*4; p.gr = 0; _sfSet(f.im, i, p, p.sc*.15); if(f.im2) _sfSet(f.im2, i, p, 0); _sfGrow.push({f, p, i}); });
}
const _FA_TRADES = [
  {id:'faApple', label:'リンゴ10個 → 金貨5枚', ok:()=> (inv.apple || 0) >= 10, run:()=>{ inv.apple -= 10; inv.gold += 5; }},
  {id:'faCarrot', label:'金貨100枚 → ニンジン15本', ok:()=> inv.gold >= 100, run:()=>{ inv.gold -= 100; inv.carrot += 15; }},
  {id:'faMeat', label:'金貨100枚 → 干し肉10個', ok:()=> inv.gold >= 100, run:()=>{ inv.gold -= 100; inv.meat += 10; }}];
function _faShow(o, text){
  const btn = 'margin:10px 10px 0 0;padding:8px 16px;font:15px sans-serif;border-radius:8px;border:1px solid #b8893a;background:#4a3418;color:#fff3d6;cursor:pointer';
  let html = `<div style="color:#ffd27a;font-weight:700;margin-bottom:2px">農民</div><div>${text}</div><div style="margin-top:8px;opacity:.85">金貨 <b style="color:#ffd24a">${inv.gold}</b>　リンゴ <b>${inv.apple || 0}</b>　ニンジン <b>${inv.carrot}</b>　干し肉 <b>${inv.meat}</b></div>`;
  for(const t of _FA_TRADES) html += `<button id="${t.id}" style="${btn}" ${t.ok() ? '' : 'disabled'}>${t.label}</button>`;
  html += `<br><button id="faPlantC" style="${btn}">畑をニンジンに植えなおす</button><button id="faPlantK" style="${btn}">畑をトウモロコシに植えなおす</button><button id="sfClose" style="${btn}">閉じる</button>`;
  _sfEl.innerHTML = html; _sfEl.style.display = 'block';
  for(const t of _FA_TRADES) document.getElementById(t.id).onclick = ()=>{ if(!t.ok()) return; t.run(); renderGear(); Snd.sfx('coin'); _faShow(o, '「まいどあり。またいつでも来とくれ」'); };
  const plant = kind=>{ const F = _faFields(o.v); if(!F.length){ _faShow(o, '「この村には、まだ植える畑がないんだ」'); return; }
    for(const f of F) _faReplant(f, kind); Snd.sfx('pick'); _faShow(o, `「${kind === 'carrot' ? 'ニンジン' : 'トウモロコシ'}を植えなおしたよ。一分もすれば食べごろだ」`); };
  document.getElementById('faPlantC').onclick = ()=> plant('carrot'); document.getElementById('faPlantK').onclick = ()=> plant('corn');
  document.getElementById('sfClose').onclick = closeTalk;
}
function _faHat(g, bones){                                                 // 麦わら帽子
  const b = bones.J_Bip_C_Head; if(!b) return;
  const straw = new THREE.MeshLambertMaterial({color:0xd8b866, emissive:0x2e2410, side:THREE.DoubleSide}), hat = new THREE.Group();
  const brim = new THREE.Mesh(new THREE.ConeGeometry(.27, .11, 20, 1, true), straw); brim.position.y = .02; hat.add(brim);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(.085, .11, .09, 16), straw); top.position.y = .065; hat.add(top);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(.108, .114, .025, 16, 1, true), new THREE.MeshLambertMaterial({color:0x8a3a24, side:THREE.DoubleSide})); band.position.y = .045; hat.add(band);
  g.updateMatrixWorld(true);
  const p = b.getWorldPosition(new THREE.Vector3()), q = b.getWorldQuaternion(new THREE.Quaternion()), s = b.getWorldScale(new THREE.Vector3());
  hat.position.copy(b.worldToLocal(p.add(new THREE.Vector3(0, .19, 0)))); hat.quaternion.copy(q.invert()); hat.scale.set(1/s.x, 1/s.y, 1/s.z); b.add(hat);
}
