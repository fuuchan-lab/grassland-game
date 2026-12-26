// ===== 鬼（赤鬼）と、村の釣瓶井戸（patch45 が index.html に差し込む）=====
// 見た目の参考（日本の鬼）: 頭に角が2本（牛の角＝丑寅＝鬼門）、ちぢれた髪、大きな牙、鋭い爪と三本指（絵巻）、肌は赤、猪の毛皮の腰布、突起のついた鉄の金棒
//   https://ja.wikipedia.org/wiki/%E9%AC%BC  /  https://daily-drops.com/articles/oni-origin
// 釣瓶井戸の参考: 石や木の井筒（井桁）、両わきの柱と梁・屋根（井戸屋形）、梁に吊るした滑車、綱の両端に付けた木の釣瓶桶（2個で1組）
//   https://online.bunka.go.jp/heritages/detail/234271  /  https://www.hirahaku.jp/hakubutsukan_archive/minzoku/00000065/24.html
const SCORE_ONI = 300, ONI_ATK = 10, ONI_HP = 100;
const onis = [];
// ---- テクスチャ（肌・金棒・虎皮・角）----
const _onCv = (w, h, fn)=>{ const cv = document.createElement('canvas'); cv.width = w; cv.height = h; fn(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
const _onSkinTex = _onCv(256, 256, (c, w, h)=>{                                                       // 赤鬼の肌: まだらな赤み・毛穴・血管・傷
  c.fillStyle = '#bdbdbd'; c.fillRect(0,0,w,h);
  for(let i=0;i<260;i++){ const g = c.createRadialGradient(0,0,0,0,0,1), x = rndS(0,w), y = rndS(0,h), r = rndS(8,34); c.save(); c.translate(x,y); c.scale(r, r*rndS(.6,1.2)); c.rotate(rndS(0,3)); g.addColorStop(0, `rgba(${Math.random()<.5?'70,0,0':'255,200,190'},${rndS(.05,.14)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(0,0,1,0,6.3); c.fill(); c.restore(); }
  for(let i=0;i<1400;i++){ c.fillStyle = `rgba(40,0,0,${rndS(.06,.22)})`; c.beginPath(); c.arc(rndS(0,w), rndS(0,h), rndS(.5,1.4), 0, 6.3); c.fill(); }
  for(let i=0;i<34;i++){ c.strokeStyle = `rgba(70,0,10,${rndS(.05,.12)})`; c.lineWidth = rndS(.8,2.2); let x = rndS(0,w), y = rndS(0,h); c.beginPath(); c.moveTo(x,y); for(let k=0;k<4;k++){ x += rndS(-18,18); y += rndS(8,24); c.lineTo(x,y); } c.stroke(); }
  for(let i=0;i<5;i++){ c.strokeStyle = 'rgba(235,190,180,.12)'; c.lineWidth = 1.6; const x = rndS(10,w-10), y = rndS(10,h-30); c.beginPath(); c.moveTo(x,y); c.lineTo(x + rndS(-8,8), y + rndS(14,30)); c.stroke(); }
});
const _onIronTex = _onCv(256, 256, (c, w, h)=>{                                                       // 金棒の鉄: ざらつき・ひっかき傷・錆・血のしみ
  c.fillStyle = '#5b5b60'; c.fillRect(0,0,w,h);
  for(let i=0;i<5000;i++){ c.fillStyle = `rgba(${Math.random()<.5?'0,0,0':'255,255,255'},${rndS(.03,.12)})`; c.fillRect(rndS(0,w), rndS(0,h), rndS(1,3), rndS(1,3)); }
  for(let i=0;i<70;i++){ c.strokeStyle = `rgba(210,210,215,${rndS(.1,.35)})`; c.lineWidth = rndS(.5,1.2); const x = rndS(0,w), y = rndS(0,h); c.beginPath(); c.moveTo(x,y); c.lineTo(x + rndS(-30,30), y + rndS(-30,30)); c.stroke(); }
  for(let i=0;i<40;i++){ c.fillStyle = `rgba(${rndS(110,150)|0},${rndS(60,80)|0},30,${rndS(.12,.35)})`; c.beginPath(); c.arc(rndS(0,w), rndS(0,h), rndS(2,12), 0, 6.3); c.fill(); }
  for(let i=0;i<12;i++){ c.fillStyle = `rgba(80,10,10,${rndS(.15,.4)})`; c.beginPath(); c.arc(rndS(0,w), rndS(0,h*.6), rndS(3,10), 0, 6.3); c.fill(); }
});
const _onBoar = _onCv(256, 128, (c, w, h)=>{                                                            // 猪の毛皮: こげ茶の剛毛、背すじは黒っぽい
  c.fillStyle = '#5a4230'; c.fillRect(0,0,w,h);
  for(let i=0;i<4200;i++){ const x = rndS(0,w), y = rndS(-8,h), mane = Math.abs(x - w*.25) < 16 || Math.abs(x - w*.75) < 16, k = Math.random();
    c.strokeStyle = k < .4 ? `rgba(20,12,8,${rndS(.35,.8)})` : k < .8 ? `rgba(120,92,64,${rndS(.25,.6)})` : `rgba(200,176,140,${rndS(.2,.5)})`; if(mane && k < .8) c.strokeStyle = 'rgba(16,10,6,.8)';
    c.lineWidth = rndS(.6,1.5); c.beginPath(); c.moveTo(x,y); c.lineTo(x + rndS(-2.5,2.5), y + rndS(6,15)); c.stroke(); }
});
const _onHornTex = _onCv(64, 128, (c, w, h)=>{ c.fillStyle = '#d9cdb0'; c.fillRect(0,0,w,h); for(let i=0;i<40;i++){ c.strokeStyle = `rgba(${Math.random()<.5?'90,70,40':'255,250,235'},${rndS(.08,.28)})`; c.lineWidth = rndS(.6,2); const x = rndS(0,w); c.beginPath(); c.moveTo(x,0); c.lineTo(x + rndS(-3,3), h); c.stroke(); } for(let i=0;i<8;i++){ c.fillStyle = 'rgba(70,50,30,.16)'; c.fillRect(0, rndS(0,h), w, rndS(1,3)); } });
const _onM = {
  skin:new THREE.MeshPhongMaterial({color:0xc4301f, map:_onSkinTex, bumpMap:_onSkinTex, bumpScale:.02, shininess:14, specular:0x442222}),
  skinD:new THREE.MeshPhongMaterial({color:0x7e1a12, map:_onSkinTex, bumpMap:_onSkinTex, bumpScale:.04, shininess:8}),
  mouth:new THREE.MeshLambertMaterial({color:0x2a0606}), gum:new THREE.MeshLambertMaterial({color:0x7a2028}),
  horn:new THREE.MeshPhongMaterial({color:0xf0e6cc, map:_onHornTex, bumpMap:_onHornTex, bumpScale:.06, shininess:45, specular:0x666655}),
  hair:new THREE.MeshPhongMaterial({color:0x14100e, shininess:28, specular:0x444444}),
  eye:new THREE.MeshPhongMaterial({color:0xf2cd3a, emissive:0x5a3a00, shininess:90, specular:0xffffff}), pupil:new THREE.MeshBasicMaterial({color:0x060303}), glint:new THREE.MeshBasicMaterial({color:0xffffff}),
  iron:new THREE.MeshPhongMaterial({color:0xb4b4bc, map:_onIronTex, bumpMap:_onIronTex, bumpScale:.05, shininess:55, specular:0x8a8a90}),
  stud:new THREE.MeshPhongMaterial({color:0xd0d0d8, map:_onIronTex, shininess:80, specular:0xbbbbbb}),
  leather:new THREE.MeshPhongMaterial({color:0x4a3020, shininess:8}),
  boar:new THREE.MeshPhongMaterial({map:_onBoar, bumpMap:_onBoar, bumpScale:.08, side:THREE.DoubleSide, color:0xffffff, shininess:4}),
  tooth:new THREE.MeshPhongMaterial({color:0xf2e8c8, shininess:50, specular:0x777766}),
  nail:new THREE.MeshPhongMaterial({color:0x1a0e0a, shininess:30}),
  rope:new THREE.MeshLambertMaterial({color:0x8a6a3a}),
};
const _OS = new THREE.SphereGeometry(1, 20, 14), _OC = new THREE.CylinderGeometry(1, 1, 1, 14);
function buildOni(){
  // 体型は、鍛え上げたボディビルダー（8頭身ちかい逆三角形・太い首・広い肩・細い腰・長い脚）を参考にする。全高 約2.0（×baseScale）
  const g = new THREE.Group(), body = new THREE.Group(), legRoot = new THREE.Group(); body.position.y = legRoot.position.y = .98; g.add(legRoot); g.add(body);
  const SK = new Set([_onM.skin, _onM.skinD, _onM.iron, _onM.boar]);
  const M = (geo, mat, x, y, z, par, sx=1, sy=1, sz=1)=>{ const o = new THREE.Mesh(geo, mat); o.position.set(x,y,z); o.scale.set(sx,sy,sz); o.castShadow = SK.has(mat); (par || body).add(o); return o; };
  const tap = (rT, rB, len, mat, par, x, y, z)=> M(new THREE.CylinderGeometry(rT, rB, len, 16), mat, x, y, z, par);
  // ---- 腰・猪の毛皮の腰布（大きめに作って縮める）----
  const lc = new THREE.Group(); lc.scale.setScalar(.54); body.add(lc);
  M(_OS,_onM.skin,0,0,0,lc,.34,.2,.27);
  { const geo = new THREE.CylinderGeometry(.36,.5,.55,40,6,true), p = geo.attributes.position; for(let i=0;i<p.count;i++){ const a = Math.atan2(p.getZ(i), p.getX(i)), y = p.getY(i), f = 1 + Math.sin(a*7)*.05*(.5 - y) + Math.sin(a*19 + 1)*.02; p.setX(i, p.getX(i)*f); p.setZ(i, p.getZ(i)*f); if(y < -.2) p.setY(i, y - Math.abs(Math.sin(a*2.5))*.13 - Math.abs(Math.sin(a*13))*.04); } geo.computeVertexNormals(); M(geo, _onM.boar, 0,-.2,0, lc); }   // 裾は皮の形のまま不ぞろい
  for(let k=0;k<90;k++){ const a = k*2.39996, v = (k%9)/9, r = .38 + v*.15, t = M(new THREE.ConeGeometry(.016,.13,4).rotateX(Math.PI), _onM.boar, Math.cos(a)*r, .03 - v*.55, Math.sin(a)*r, lc); t.rotation.set(-Math.sin(a)*.22, 0, Math.cos(a)*.22); }   // 逆立つ剛毛
  const belt = M(new THREE.TorusGeometry(.36,.04,8,30), _onM.rope, 0,.1,0, lc); belt.rotation.x = Math.PI/2; belt.scale.set(1,1.2,1);
  M(_OS,_onM.rope,0,.1,.43,lc,.08,.08,.06); for(const sg of [-1,1]){ const tk = M(new THREE.TorusGeometry(.085,.022,8,14,Math.PI*.8), _onM.tooth, sg*.1,.11,.46, lc); tk.rotation.z = sg > 0 ? -.4 : Math.PI + .4 - Math.PI*.8; }   // 留め具は猪の牙
  for(const sg of [-1,1]) M(new THREE.CylinderGeometry(.02,.016,.32,6), _onM.rope, sg*.06,-.08,.43, lc).rotation.z = sg*.15;
  // ---- 胴（腰が細く、胸が広い逆三角形）----
  const torso = new THREE.Group(); torso.position.y = .06; body.add(torso);
  M(_OS,_onM.skin,0,.06,.0,torso,.17,.11,.12);                                                           // くびれた腰
  M(_OS,_onM.skin,0,.2,.012,torso,.22,.14,.14);                                                           // 腹〜肋
  M(_OS,_onM.skin,0,.36,.02,torso,.32,.15,.155);                                                         // 胸郭
  M(_OS,_onM.skin,0,.32,-.05,torso,.37,.21,.1);                                                            // 背（逆三角形の幅）
  for(const sg of [-1,1]){
    M(_OS,_onM.skin,sg*.14,.38,.115,torso,.155,.105,.08);                                                 // 大胸筋
    M(_OS,_onM.skinD,sg*.15,.335,.19,torso,.02,.014,.01);                                                // 乳首
    const lat = M(_OS,_onM.skin,sg*.26,.25,-.03,torso,.075,.21,.09); lat.rotation.z = sg*.16;               // 広背筋のはり出し
    const tr = M(_OS,_onM.skin,sg*.14,.53,-.02,torso,.14,.05,.09); tr.rotation.z = -sg*.5;               // 僧帽筋
    for(let r=0;r<3;r++) M(_OS,_onM.skin,sg*.04,.17 - r*.06 + .0,.12 - r*.002,torso,.047,.031,.024);     // 腹筋
    const cb = M(new THREE.CylinderGeometry(.008,.008,.24,6).rotateZ(Math.PI/2), _onM.skinD, sg*.14,.5,.11, torso); cb.rotation.z = sg*.15;     // 鎖骨
    M(_OS,_onM.skin,sg*.115,.21,.05,torso,.045,.09,.04);                                                 // 前鋸筋
  }
  M(new THREE.CylinderGeometry(.005,.005,.3,5), _onM.skinD, 0,.18,.135, torso);                          // 腹の中央の溝
  tap(.085,.105,.16,_onM.skin,torso,0,.57,-.005);                                                         // 太い首
  // ---- 頭（人の頭くらいの大きさ。顔のつくりは大きく作って縮める）----
  const head = new THREE.Group(); head.position.set(0,.74,.04); head.scale.setScalar(.58); torso.add(head);
  M(_OS,_onM.skin,0,.02,-.05,head,.28,.31,.24);
  M(_OS,_onM.skin,0,-.05,.05,head,.235,.23,.17);
  for(const sg of [-1,1]){
    const br = M(_OS,_onM.skinD,sg*.1,.105,.215,head,.14,.062,.085); br.rotation.set(.1, sg*.18, -sg*.32);
    const hb = M(new THREE.BoxGeometry(.15,.022,.05), _onM.hair, sg*.1,.128,.235,head); hb.rotation.set(.1, sg*.18, -sg*.32);
    M(_OS,_onM.skin,sg*.16,-.035,.17,head,.09,.075,.075);
    M(_OS,_onM.skinD,sg*.09,.048,.218,head,.062,.045,.04);
    M(_OS,_onM.tooth,sg*.095,.046,.228,head,.066,.056,.042);                                             // ぎょろりと飛び出した丸い目
    M(_OS,_onM.eye,sg*.092,.044,.263,head,.036,.036,.012);
    M(_OS,_onM.pupil,sg*.09,.044,.273,head,.015,.019,.005);
    M(_OS,_onM.glint,sg*.081,.056,.278,head,.008,.008,.004);
    const lid = M(_OS,_onM.skin,sg*.095,.092,.236,head,.068,.022,.046); lid.rotation.z = -sg*.38;
    M(_OS,_onM.skin,sg*.27,-.01,-.01,head,.03,.08,.06);
    const ear = M(new THREE.ConeGeometry(.045,.13,6), _onM.skin, sg*.285,.05,-.02, head); ear.rotation.z = -sg*1.0;
    M(_OS,_onM.skin,sg*.058,-.07,.262,head,.048,.036,.04);
    M(_OS,_onM.mouth,sg*.042,-.083,.297,head,.018,.012,.012);
    M(_OS,_onM.skinD,sg*.07,-.075,.235,head,.012,.04,.01).rotation.z = sg*.5;
  }
  M(_OS,_onM.skin,0,-.012,.25,head,.056,.09,.06);
  M(_OS,_onM.skin,0,-.058,.278,head,.07,.048,.056);
  M(_OS,_onM.skinD,0,.12,.22,head,.03,.03,.02);
  M(_OS,_onM.mouth,0,-.14,.212,head,.15,.042,.072);
  M(_OS,_onM.skin,0,-.116,.222,head,.115,.03,.05);
  for(let k=-4;k<=4;k++){ M(new THREE.BoxGeometry(.024,.03,.014), _onM.tooth, k*.028, -.12 + k*k*.0011, .285 - k*k*.0024, head).rotation.y = k*.1; }
  for(const sg of [-1,1]){ const f = M(new THREE.ConeGeometry(.016,.065,6).rotateX(Math.PI), _onM.tooth, sg*.095,-.15,.265,head); f.rotation.z = sg*.12; f.scale.set(1.5,1.5,1.5); }
  const jaw = new THREE.Group(); jaw.position.set(0,-.1,.03); head.add(jaw); jaw.rotation.x = .1;
  M(_OS,_onM.skin,0,-.07,.1,jaw,.2,.095,.15);
  M(_OS,_onM.skin,0,-.1,.205,jaw,.07,.05,.05);
  M(_OS,_onM.gum,0,-.035,.17,jaw,.092,.016,.05);
  M(_OS,_onM.skin,0,-.04,.228,jaw,.085,.022,.04);
  for(let k=-2;k<=2;k++){ const a = k*.2; M(new THREE.ConeGeometry(.013,.035,5), _onM.tooth, Math.sin(a)*.075, -.03, .17 + Math.cos(a)*.03, jaw); }
  for(const sg of [-1,1]){
    const t1 = M(new THREE.ConeGeometry(.03,.1,8).translate(0,.05,0), _onM.tooth, sg*.082,-.03,.205,jaw); t1.rotation.set(.1, 0, -sg*.2); t1.scale.set(1.3,1.6,1.3); t1.position.set(sg*.125,-.04,.22);
    const t2 = M(new THREE.ConeGeometry(.02,.1,8).translate(0,.05,0), _onM.tooth, sg*.092,.062,.2,jaw); t2.rotation.set(-.35, 0, sg*.2);
  }
  const hornPts = [[0,0,0,.078],[.11,.04,0,.064],[.2,.12,.01,.049],[.235,.24,.04,.032],[.2,.34,.08,.007]];     // 牛の角: 横へ張り出して上へ曲がる
  for(const sg of [-1,1]){
    const hg = new THREE.Group(); hg.position.set(sg*.14,.25,.05); head.add(hg);
    for(let i=0;i<hornPts.length-1;i++){
      const a = hornPts[i], b = hornPts[i+1], A = new THREE.Vector3(sg*a[0],a[1],a[2]), B = new THREE.Vector3(sg*b[0],b[1],b[2]), d = B.clone().sub(A), len = d.length();
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(b[3], a[3], len*1.04, 12), _onM.horn); seg.position.copy(A.clone().add(B).multiplyScalar(.5)); seg.quaternion.setFromUnitVectors(_oUp, d.normalize()); seg.castShadow = true; hg.add(seg);
      if(i < hornPts.length-2) M(_OS,_onM.horn,B.x,B.y,B.z,hg,b[3]*1.12,b[3]*1.12,b[3]*1.12);
    }
    M(_OS,_onM.skinD,0,-.01,0,hg,.095,.045,.095);
  }
  { const curl = new THREE.TorusGeometry(.03,.0145,6,10);                                                  // ちぢれた髪: 小さな巻き毛をびっしり
    for(let i=0;i<190;i++){ const y = 1 - (i + .5)/190*1.55, rr = Math.sqrt(1 - y*y), a = i*2.39996, x = Math.sin(a)*rr, z = Math.cos(a)*rr;
      if(z > .05 && y < .62) continue;                                                                  // 顔にはかけない
      const c = M(curl, _onM.hair, x*.295, .03 + y*.325, z*.25 - .05, head); c.lookAt(x*3, .03 + y*3, z*3 - .05); c.rotateZ(i*1.7); c.rotateX(rndS(-.6,.6)); c.scale.setScalar(rndS(1.15,1.65)); }
    for(const sg of [-1,1]) for(let k=0;k<7;k++){ const c = M(curl, _onM.hair, sg*(.245 - k*.033), -.07 - k*.03, .1 + k*.03, head); c.rotation.set(rndS(0,3), rndS(0,3), 0); c.scale.setScalar(.8); } }   // もみあげからあごひげ
  { const sc = M(new THREE.BoxGeometry(.012,.11,.01), _onM.skinD, -.115,.0,.255,head); sc.rotation.set(.1,-.3,.35); M(new THREE.BoxGeometry(.012,.03,.008), _onM.pupil, -.115,.0,.258,head).rotation.set(.1,-.3,.35); }
  // ---- 腕（太い上腕・発達した前腕。腕の長さは人と同じ）----
  const arm = (sg)=>{
    const sh = new THREE.Group(); sh.position.set(sg*.37,.45,0); torso.add(sh);
    M(_OS,_onM.skin,-sg*.015,-.012,0,sh,.092,.098,.092);                                                    // 肩（こぶにならないよう、腕の太さに合わせる）
    tap(.086,.058,.37,_onM.skin,sh,0,-.18,0);                                                                 // 上腕: 肩からひじへなめらかに細く
    const el = new THREE.Group(); el.position.y = -.36; sh.add(el);
    M(_OS,_onM.skin,0,0,0,el,.058,.058,.058);
    tap(.058,.04,.31,_onM.skin,el,0,-.155,0);                                                                  // 前腕
    const cuff = M(new THREE.TorusGeometry(.047,.012,8,16), _onM.iron, 0,-.27,0,el); cuff.rotation.x = Math.PI/2;     // 鉄の腕輪
    const hand = new THREE.Group(); hand.position.y = -.31; el.add(hand);
    M(_OS,_onM.skin,0,-.03,0,hand,.052,.062,.036);
    return {sh, el, hand};
  };
  const aL = arm(1), aR = arm(-1);
  for(let f=0;f<3;f++){ const fx = -.024 + f*.024, f1 = new THREE.Group(); f1.position.set(fx,-.065,.012); aL.hand.add(f1); f1.rotation.x = -.45; M(_OC,_onM.skin,0,-.022,0,f1,.012,.044,.012); const f2 = new THREE.Group(); f2.position.y = -.044; f1.add(f2); f2.rotation.x = -.7; M(_OC,_onM.skin,0,-.018,0,f2,.0105,.036,.0105); M(new THREE.ConeGeometry(.01,.052,6), _onM.tooth, 0,-.06,0,f2).rotation.x = Math.PI; }      // 三本指と鋭い爪
  M(_OS,_onM.skin,.04,-.03,.018,aL.hand,.015,.03,.015).rotation.z = .5;
  for(let r=0;r<4;r++){ const f = M(new THREE.TorusGeometry(.037,.016,8,14), _onM.skin, 0,-.04 + r*.03,0, aR.hand); f.rotation.x = Math.PI/2; f.scale.set(1,1,1.2); }
  M(_OS,_onM.skin,.03,.012,.026,aR.hand,.018,.027,.018);
  // ---- 脚（長く、太もも・ふくらはぎが発達）----
  const leg = (sg)=>{
    const hp = new THREE.Group(); hp.position.set(sg*.105,-.04,0); legRoot.add(hp);
    tap(.108,.07,.47,_onM.skin,hp,0,-.235,0);
    M(_OS,_onM.skin,0,-.18,.045,hp,.09,.2,.08); M(_OS,_onM.skin,0,-.17,-.05,hp,.085,.18,.07); M(_OS,_onM.skin,sg*.045,-.16,0,hp,.04,.17,.06);      // 大腿四頭筋・ハムストリング・外側広筋
    const kn = new THREE.Group(); kn.position.y = -.47; hp.add(kn);
    M(_OS,_onM.skin,0,0,.012,kn,.07,.068,.07);
    tap(.068,.042,.43,_onM.skin,kn,0,-.215,0); M(_OS,_onM.skin,0,-.12,-.04,kn,.066,.12,.06); M(_OS,_onM.skin,sg*.02,-.1,.04,kn,.035,.14,.03);   // ふくらはぎ・すね
    M(_OS,_onM.skin,0,-.43,-.01,kn,.05,.04,.05);
    M(_OS,_onM.skin,0,-.43,.05,kn,.055,.036,.1);
    for(let k=0;k<3;k++){ M(_OS,_onM.skin,(k-1)*.034,-.43,.125,kn,.022,.022,.032); const c = M(new THREE.ConeGeometry(.014,.058,6), _onM.tooth, (k-1)*.034,-.43,.172,kn); c.rotation.x = Math.PI/2; }
    return {hp, kn};
  };
  const legs = [leg(1), leg(-1)];
  // ---- 金棒（人が両手でも重そうな長さに縮める）----
  const club = new THREE.Group(); club.scale.setScalar(.7); aR.hand.add(club);
  M(_OC,_onM.leather,0,.05,0,club,.045,.52,.045);
  for(let k=0;k<7;k++){ const b = M(new THREE.TorusGeometry(.049,.01,5,12), _onM.leather, 0,-.14 + k*.07,0,club); b.rotation.x = Math.PI/2; b.rotation.z = rndS(0,1); }
  M(_OS,_onM.iron,0,-.23,0,club,.075,.06,.075);
  const prof = [[.05,.28],[.075,.4],[.1,.55],[.135,.75],[.165,.98],[.19,1.2],[.205,1.38],[.2,1.5],[.16,1.58],[.08,1.62],[0,1.63]];
  M(new THREE.LatheGeometry(prof.map(p=> new THREE.Vector2(p[0], p[1])), 20), _onM.iron, 0,0,0, club);
  const rAt = y=>{ for(let i=1;i<prof.length;i++) if(y <= prof[i][1]){ const a = prof[i-1], b = prof[i], u = (y - a[1])/(b[1] - a[1]); return a[0] + (b[0] - a[0])*u; } return .1; };
  for(const y of [.5,.9,1.25,1.5]){ const bd = M(new THREE.TorusGeometry(rAt(y) + .006,.016,6,20), _onM.stud, 0,y,0,club); bd.rotation.x = Math.PI/2; }
  const up = new THREE.Vector3(0,1,0);
  for(let row=0; row<7; row++){ const y = .55 + row*.15, r = rAt(y), n = 10 + Math.round(row*.4), sz = .03 + row*.0045;
    for(let k=0;k<n;k++){ const a = k/n*6.283 + (row%2)*(3.14/n), dir = new THREE.Vector3(Math.cos(a),.12,Math.sin(a)).normalize(), s = M(new THREE.ConeGeometry(sz,sz*2.5,8), _onM.stud, Math.cos(a)*(r + .006), y, Math.sin(a)*(r + .006), club); s.quaternion.setFromUnitVectors(up, dir); } }
  for(let k=0;k<6;k++){ const a = k/6*6.283, s = M(new THREE.ConeGeometry(.04,.11,8), _onM.stud, Math.cos(a)*.08, 1.6, Math.sin(a)*.08, club); s.quaternion.setFromUnitVectors(up, new THREE.Vector3(Math.cos(a)*.6,1,Math.sin(a)*.6).normalize()); }
  M(new THREE.ConeGeometry(.045,.14,8), _onM.stud, 0,1.7,0,club);
  return {g, body, torso, head, jaw, aL, aR, legs, club};
}
// ---- キーフレーム補間 ----
function _kf(t, k){ if(t <= k[0][0]) return k[0][1]; for(let i=1;i<k.length;i++){ if(t <= k[i][0]){ const a = k[i-1], b = k[i], u = (t - a[0])/(b[0] - a[0]), s = u*u*(3 - 2*u); return a[1] + (b[1] - a[1])*s; } } return k[k.length-1][1]; }
const _ONI_SLAM = {len:2.3, hit:1.3, sh:[[0,-.35],[1.0,-2.75],[1.12,-2.75],[1.3,-1.15],[1.6,-1.15],[2.3,-.35]], el:[[0,-.5],[1.0,-.35],[1.3,-.2],[2.3,-.5]], cl:[[0,.45],[1.0,-.6],[1.12,-.6],[1.3,2.2],[1.6,2.2],[2.3,.45]],
  lean:[[0,0],[1.0,-.32],[1.12,-.32],[1.3,.5],[1.6,.42],[2.3,0]], yaw:[[0,0],[2.3,0]], shL:[[0,-.2],[1.0,-1.7],[1.3,-.9],[2.3,-.2]]};
const _ONI_SWEEP = {len:1.44, hit:.67, sh:[[0,-.35],[.54,-1.5],[.96,-1.4],[1.44,-.35]], el:[[0,-.5],[.54,-.15],[.96,-.15],[1.44,-.5]], cl:[[0,.45],[.54,1.55],[.96,1.55],[1.44,.45]],
  lean:[[0,0],[.54,-.1],[.72,.12],[1.44,0]], yaw:[[0,0],[.54,-1.15],[.6,-1.15],[.75,1.1],[.96,1.1],[1.44,0]], shL:[[0,-.2],[.54,-1.3],[.96,-1.3],[1.44,-.2]]};      // 横なぎは速め（以前の約0.6倍の時間）
(function(){ for(const [A, T] of [[_ONI_SWEEP, .5], [_ONI_SLAM, 1]]){ const k = T/A.len; A.len = T; A.hit *= k; for(const key of ['sh','el','cl','lean','yaw','shL']) if(A[key]) for(const p of A[key]) p[0] *= k; } })();      // 金棒: 横なぎは0.5秒、振り下ろしは1秒
const _oq1 = new THREE.Quaternion(), _oq2 = new THREE.Quaternion(), _oq3 = new THREE.Quaternion(), _oe = new THREE.Euler(), _oUp = new THREE.Vector3(0,1,0);
const _onBrown = {};
function makeOni(x, z, v, forceBrown){
  const {g, body, torso, head, jaw, aL, aR, legs, club} = buildOni(), sc = rndS(1.2,1.32)*1.2; scene.add(g); g.rotation.order = 'YXZ';
  const o = {g, body, torso, head, jaw, aL, aR, legs, club, name:'赤鬼', kind:'oni', hp:ONI_HP, maxHp:ONI_HP, atk:ONI_ATK, dead:false, deadT:0, x, z, y:heightAt(x,z), h:rndS(0,6.28), baseScale:sc, flash:0, kb:null, barT:0,
    v, hx:x, hz:z, state:'wander', t:0, gph:0, spd:0, att:null, cd:2, scan:0, tgt:null, wx:x, wz:z, wwait:rndS(1,4), eatT:0, provoked:false, gone:false, bite:0};
  if(forceBrown === undefined ? rndS(0,1) < .4 : forceBrown){ o.name = '茶鬼'; o.brown = true; _onBrown.skin || (_onBrown.skin = _onM.skin.clone(), _onBrown.skin.color.setHex(0x8a5a30), _onBrown.skin.specular.setHex(0x332a1e), _onBrown.skinD = _onM.skinD.clone(), _onBrown.skinD.color.setHex(0x4a2c15));      // 茶色の鬼（肌だけ茶色）
    g.traverse(m=>{ if(m.material === _onM.skin) m.material = _onBrown.skin; else if(m.material === _onM.skinD) m.material = _onBrown.skinD; }); }
  g.scale.setScalar(sc); g.position.set(x, o.y, z); onis.push(o); return o;
}
function _oniStrike(o, type){
  const bs = o.baseScale, fx = Math.sin(o.h), fz = Math.cos(o.h);
  const list = [];
  if(!pstat.dead) list.push({p:true, x:player.pos.x, z:player.pos.z, y:player.pos.y - EYE});
  for(const vl of villagers) if(!vl.dead && !vl.gone && vl.mode !== 'inside') list.push({vl, x:vl.x, z:vl.z, y:heightAt(vl.x, vl.z)});
  if(type === 'slam'){
    const cx = o.x + fx*1.9*bs, cz = o.z + fz*1.9*bs, R = 2.2*bs;
    burst(new THREE.Vector3(cx, o.y + .3, cz), 0x8a7a5a, 26, 4.5); burst(new THREE.Vector3(cx, o.y + .2, cz), 0x5a4a30, 14, 3); Snd.sfx('hit');
    for(const e of list){ if(Math.hypot(e.x - cx, e.z - cz) < R && e.y < o.y + 1.2){ if(e.p) hurtPlayer(o.atk, o); else _vilHurt(e.vl, o.atk); } }
  } else {
    const R = 3.1*bs; Snd.sfx('swing');
    burst(new THREE.Vector3(o.x + fx*2.2*bs, o.y + 1.3*bs, o.z + fz*2.2*bs), 0xddddcc, 10, 3);
    for(const e of list){ const dx = e.x - o.x, dz = e.z - o.z, d = Math.hypot(dx, dz); if(d > R) continue; let da = Math.atan2(dx, dz) - o.h; da = Math.atan2(Math.sin(da), Math.cos(da)); if(Math.abs(da) > 1.45) continue; if(e.y > o.y + 1.5*bs) continue; if(e.p) hurtPlayer(o.atk, o); else _vilHurt(e.vl, o.atk); }
  }
}
function killOni(o){
  burst(centerOf(o), 0xb02a1c, 28, 4); burst(centerOf(o), 0xddd0b0, 10, 3); Snd.sfx('hit');
  for(let i=0;i<10;i++) dropItem('meat', o.x + rndS(-.8,.8), o.y + .8 + i*.04, o.z + rndS(-.8,.8), false);       // 倒すと干し肉10個と金貨25枚
  inv.gold += 25; renderGear(); burst(centerOf(o), 0xffd24a, 26, 4.5); Snd.sfx('coin'); popText(new THREE.Vector3(o.x, o.y + 2.6, o.z), '+25 金貨', '#ffd24a');
  if(o.corpse){ o.corpse.eater = null; o.corpse = null; }
}
function _oniPose(o, t, moving, amp){
  const A = o.att, k = A ? A.def : null, tt = A ? A.t : 0, eat = o.state === 'eat' && !A;
  const rest = {sh:-.35, el:-.5, cl:.45, lean:0, yaw:0, shL:-.2};
  const sh = k ? _kf(tt, k.sh) : rest.sh, el = k ? _kf(tt, k.el) : rest.el, lean = k ? _kf(tt, k.lean) : rest.lean, yaw = k ? _kf(tt, k.yaw) : rest.yaw, shL = k ? _kf(tt, k.shL) : rest.shL;
  let cl = k ? _kf(tt, k.cl) : rest.cl;
  const sw = Math.sin(o.gph)*amp;
  o.legs[0].hp.rotation.x = sw*.65; o.legs[1].hp.rotation.x = -sw*.65;
  o.legs[0].kn.rotation.x = Math.max(0, -Math.sin(o.gph))*amp*.9; o.legs[1].kn.rotation.x = Math.max(0, Math.sin(o.gph))*amp*.9;
  let tx = lean + amp*.06, hx = 0;
  const C = eat && o.tgt && o.tgt.corpse ? o.tgt.corpse : null, lf = C ? Math.min(1, Math.max(0, ((C.eatP || 0) - 1.2)/1.2)) : 0, L3 = lf*lf*(3 - 2*lf);      // 食べる動き: 身をかがめて死体をつかみ、持ち上げて口もとへ
  if(eat){ tx = 1.0 - .8*L3; hx = .25 - .1*L3 + Math.sin(t*8)*(.22 - .08*L3); }
  o.torso.rotation.set(tx, yaw, 0); o.head.rotation.set(hx - (k ? .0 : 0), 0, 0);
  o.body.position.y = .98 + Math.abs(Math.sin(o.gph))*.03*amp - (eat ? .1 : 0);
  o.aR.sh.rotation.set(eat ? -.7 - .6*L3 + Math.sin(t*8)*.08 : sh - sw*.12*(k ? 0 : 1), 0, k ? 0 : -.1); o.aR.el.rotation.x = eat ? -.6 - .8*L3 : el;
  o.aL.sh.rotation.set(eat ? -.7 - .6*L3 - Math.sin(t*8 + 1)*.08 : shL + sw*.35*(k ? 0 : 1), 0, k ? 0 : .1); o.aL.el.rotation.x = eat ? -.6 - .8*L3 : (k ? -.5 : -.3);
  if(eat) cl = 2.5;
  o.jaw.rotation.x = eat ? .12 + Math.max(0, Math.sin(t*8))*.25 : k ? (tt < (k.hit - .15) ? .55 : .15) : .1 + Math.sin(t*1.7 + o.x)*.02;       // 攻撃のときは口を大きく開けて吠える
  o.g.updateMatrixWorld(true);                                                                              // 金棒は、体に対する向き（cl: 上=0〜前=1.57）で、手の動きと関係なくふる
  o.aR.hand.getWorldQuaternion(_oq1); o.g.getWorldQuaternion(_oq2);
  _oe.set(cl, 0, 0, 'XYZ'); _oq3.setFromEuler(_oe); const qy = new THREE.Quaternion().setFromAxisAngle(_oUp, yaw); _oq2.multiply(qy).multiply(_oq3);
  o.club.quaternion.copy(_oq1.invert()).multiply(_oq2);
  if(C && lf > 0){                                                                                          // 持ち上げた死体: 口もとで、かじられるたびに小さくなる
    const bs = o.baseScale, hp = new THREE.Vector3(); o.head.getWorldPosition(hp); const fx = Math.sin(o.h), fz = Math.cos(o.h), ep = C.eatP || 0;
    if(!C.held){ C.held = true; C.sc0 = C.g.scale.x; C.g.rotation.order = 'YXZ'; }
    const gy = heightAt(C.x, C.z) + .12, hy = hp.y - .3*bs + Math.sin(t*8)*.03, hxp = hp.x + fx*.5*bs, hzp = hp.z + fz*.5*bs;
    C.g.position.set(C.x + (hxp - C.x)*L3, gy + (hy - gy)*L3, C.z + (hzp - C.z)*L3);
    C.g.rotation.set(-Math.PI/2 + .35*L3, (o.h + Math.PI/2)*L3 + (C.yaw || 0)*(1 - L3), 0);
    C.g.scale.setScalar((C.sc0 || 1)*(1 - .65*Math.min(1, Math.max(0, (ep - 2.4)/8))));
  }
}
let _onSp = 12;
function updateOni(o, dt, t){
  if(o.dead){
    o.deadT += dt; const k = Math.min(1, o.deadT/.9); o.g.rotation.set(-Math.PI/2*k, o.h, 0); o.g.position.set(o.x, o.y + .35*k*o.baseScale, o.z);
    o.legs[0].hp.rotation.x = o.legs[1].hp.rotation.x = 0; o.club.visible = o.deadT < 2.5;
    if(o.deadT > 4.5){ const f = Math.max(0, 1 - (o.deadT - 4.5)/1.2); o.g.scale.setScalar(o.baseScale*f); }
    if(o.deadT > 5.8 && !o.gone){ scene.remove(o.g); o.gone = true; }
    return;
  }
  o.t += dt; o.cd -= dt; o.flash = Math.max(0, o.flash - dt);
  o.vsT = (o.vsT === undefined ? Math.random()*3 : o.vsT) - dt; if(o.vsT <= 0){ o.vsT = 6; const sv = _oniSense(o); if(sv) o.v = sv; }       // 遠くの集落も感じとれる
  if(o.kb){ o.kb.t -= dt; const nx = o.x + o.kb.x*dt*.35, nz = o.z + o.kb.z*dt*.35; if(heightAt(nx,nz) > WATER - 2){ o.x = nx; o.z = nz; } if(o.kb.t <= 0) o.kb = null; }
  const night = tod > .73 || tod < .25, bs = o.baseScale, px = player.pos.x, pz = player.pos.z;
  if(o.nightOnly && !night){ o.dawn = (o.dawn || 0) + dt; if(o.dawn > 25 && !o.att){ burst(centerOf(o), 0x555555, 24, 3); scene.remove(o.g); o.gone = true; if(o.corpse) o.corpse.eater = null; return; } }       // 夜だけの鬼は、夜明けに消える
  // 標的さがし（プレイヤー・外にいる村人・たおれた村人）
  o.scan -= dt;
  if(o.scan <= 0){
    o.scan = .35; let best = null, bd = 1e9, rP = o.provoked ? 40 : night ? 24 : 15, rV = night ? 38 : 26;
    for(const vl of villagers){ if(vl.dead || vl.gone || vl.mode === 'inside') continue; const d = Math.hypot(vl.x - o.x, vl.z - o.z); if(d < rV && d < bd){ best = {vl}; bd = d; } }      // 村人を優先して襲う
    if(!pstat.dead){ const d = Math.hypot(px - o.x, pz - o.z); if(d < rP && (!best || (o.provoked && d < 7))){ best = {p:true}; bd = d; } }      // 村人がいないとき（または殴られて、すぐそばにいるとき）だけプレイヤーを狙う
    if(!best || (best.p && !o.provoked && bd > 9)){ let cb = null, cd = 40; for(const vl of villagers){ if(!vl.dead || vl.gone || (vl.eater && vl.eater !== o)) continue; const d = Math.hypot(vl.x - o.x, vl.z - o.z); if(d < cd){ cb = {corpse:vl}; cd = d; } } if(cb) best = cb; }      // たおれた村人は、プレイヤーが9m以上はなれていれば、優先して食べに行く
    if(o.tgt && o.tgt.corpse && (!best || best.corpse !== o.tgt.corpse)){ if(o.tgt.corpse.eater === o) o.tgt.corpse.eater = null; }
    o.tgt = best; if(best && best.corpse) best.corpse.eater = o;
    for(const vl of villagers){ if(vl.dead || vl.gone || vl.mode === 'inside') continue; if(Math.hypot(vl.x - o.x, vl.z - o.z) < 22) vl.scared = 20; }   // 村人はおびえて家に逃げこむ
  }
  let tx = null, tz = null, speed = 0, reach = 0;
  const T = o.tgt; if(T && T.p && pstat.dead) o.tgt = null; if(T && T.vl && (T.vl.dead || T.vl.gone || T.vl.mode === 'inside')) o.tgt = null;
  if(o.att){                                                                                                // 攻撃中は足を止める（ふりおろし／横なぎ）
    const A = o.att; A.t += dt;
    if(T){ const gx = T.p ? px : (T.vl ? T.vl.x : o.x), gz = T.p ? pz : (T.vl ? T.vl.z : o.z); if(A.t < (A.type === 'slam' ? .9 : .36)){ let da = Math.atan2(gx - o.x, gz - o.z) - o.h; da = Math.atan2(Math.sin(da), Math.cos(da)); o.h += da*Math.min(1, dt*3); } }
    if(!A.done && A.t >= A.def.hit){ A.done = true; _oniStrike(o, A.type); }
    if(A.t >= A.def.len){ o.att = null; o.cd = 2.4; }
  } else if(o.tgt && o.tgt.corpse){
    const c = o.tgt.corpse; tx = c.x; tz = c.z; const d = Math.hypot(tx - o.x, tz - o.z);
    if(d > 2.4*bs){ speed = 6.6; o.state = 'chase'; if(d < 7 && o.spd < .8){ o.blk = (o.blk || 0) + dt; if(o.blk > .8){ const k = Math.min(d, 3*dt)/d; c.x += (o.x - c.x)*k; c.z += (o.z - c.z)*k; } } else o.blk = 0; }      // 壁にはばまれて近づけないときは、死体を引きずり寄せる
    else { o.state = 'eat'; o.eatT += dt; c.eatP = (c.eatP || 0) + dt; o.bite -= dt; if(o.bite <= 0){ o.bite = .7; burst(new THREE.Vector3(c.x, o.y + .5, c.z), 0x9a1a14, 6, 2.2); Snd.sfx('squish', .5); }
      if(c.eatP > 10.5){ o.state = 'wander'; popText(new THREE.Vector3(c.x, o.y + 1.2, c.z), '食べられてしまった…', '#ff9a8a'); burst(new THREE.Vector3(c.g.position.x, c.g.position.y, c.g.position.z), 0x9a1a14, 16, 3); removeVillager(c); c.eater = null; o.tgt = null; } }
    if(o.state === 'eat'){ tx = null; const ty = Math.atan2(c.x - o.x, c.z - o.z); let da = ty - o.h; da = Math.atan2(Math.sin(da), Math.cos(da)); o.h += da*Math.min(1, dt*3); }
  } else if(o.tgt){
    const gx = T.p ? px : T.vl.x, gz = T.p ? pz : T.vl.z, d = Math.hypot(gx - o.x, gz - o.z); tx = gx; tz = gz; o.state = 'chase'; o.eatT = 0;
    if(d < 3.3*bs && o.cd <= 0){ o.att = {type: d < 2.5*bs && Math.random() < .55 ? 'sweep' : 'slam', t:0, done:false}; o.att.def = o.att.type === 'slam' ? _ONI_SLAM : _ONI_SWEEP; Snd.sfx('swing'); }
    else if(d > 2.4*bs) speed = T.p ? 6.0 : 7.6; else speed = 0;      // プレイヤーを追うときは遅め（6.0）、村人を追うときは今までどおり（7.6）
  } else {
    o.state = 'wander';
    const vv = o.v;
    if(night && vv){                                                                                        // 夜は森を出て、集落を目ざす
      const d = Math.hypot(vv.x - o.x, vv.z - o.z);
      if(d > vv.r*.55){ tx = vv.x; tz = vv.z; speed = 5.8; o.state = 'march'; }
      else { o.wwait -= dt; if(o.wwait <= 0){ const a = rndS(0,6.283), r = rndS(4, vv.r*.5); o.wx = vv.x + Math.cos(a)*r; o.wz = vv.z + Math.sin(a)*r; o.wwait = rndS(2,5); } tx = o.wx; tz = o.wz; speed = Math.hypot(tx - o.x, tz - o.z) > 1.5 ? 2.6 : 0; }
    } else {                                                                                                // 昼は森のなか（生まれた場所のまわり）にいる
      const dh = Math.hypot(o.hx - o.x, o.hz - o.z);
      if(dh > 32){ tx = o.hx; tz = o.hz; speed = 5.0; o.state = 'back'; }
      else { o.wwait -= dt; if(o.wwait <= 0){ const a = rndS(0,6.283), r = rndS(3,22); o.wx = o.hx + Math.cos(a)*r; o.wz = o.hz + Math.sin(a)*r; o.wwait = rndS(3,9); } tx = o.wx; tz = o.wz; speed = Math.hypot(tx - o.x, tz - o.z) > 1.5 ? 2.3 : 0; }
    }
  }
  if(speed > 0 && tx !== null){
    const dx = tx - o.x, dz = tz - o.z, dd = Math.hypot(dx, dz) || 1, ty = Math.atan2(dx, dz); let da = ty - o.h; da = Math.atan2(Math.sin(da), Math.cos(da)); o.h += da*Math.min(1, dt*(o.state === 'chase' ? 4 : 2.5));
    const st = speed*dt*(Math.abs(da) < 1.2 ? 1 : .3)*(heightAt(o.x, o.z) < WATER + .1 ? .75 : 1), nx = o.x + Math.sin(o.h)*st, nz = o.z + Math.cos(o.h)*st;
    const ok = (a,b)=> heightAt(a,b) > WATER - 2 && !(houseDist(a,b) < 5.2);
    if(ok(nx,nz)){ o.x = nx; o.z = nz; } else if(ok(nx,o.z)) o.x = nx; else if(ok(o.x,nz)) o.z = nz; else o.wwait = 0;
  }
  for(const tr of trees){ const dx = o.x - tr.x; if(dx > 4 || dx < -4) continue; const dz = o.z - tr.z, d = Math.hypot(dx,dz), m = tr.r + .7*bs; if(d < m && d > 1e-3){ o.x = tr.x + dx/d*m; o.z = tr.z + dz/d*m; } }
  o.y += (heightAt(o.x, o.z) - o.y)*Math.min(1, dt*12);
  const mv = speed > 0 && !o.att, tgtSpd = mv ? speed : 0; o.spd += (tgtSpd - o.spd)*Math.min(1, dt*6); o.gph += dt*o.spd*1.9;
  _oniPose(o, t, mv, Math.min(1, o.spd/2.6));
  o.g.rotation.set(0, o.h, 0); o.g.position.set(o.x, o.y, o.z); o.g.scale.setScalar(o.flash > 0 ? bs*1.04 : bs);
  if(o.provoked && (Math.hypot(px - o.x, pz - o.z) > 45 || pstat.dead)) o.provoked = false;
}
function updateOnis(dt, t, active){
  try{ _oniBgm(dt, active); }catch(e){ if(!_oniBgm.err){ _oniBgm.err = 1; console.warn('oni bgm', e); } }
  for(const o of onis) if(active || o.dead) updateOni(o, dt, t);
  for(let i=onis.length-1;i>=0;i--){ const o = onis[i];
    if(o.gone){ onis.splice(i,1); continue; }
    if(!o.dead && Math.hypot(o.x - player.pos.x, o.z - player.pos.z) > 280){ scene.remove(o.g); o.gone = true; if(o.corpse) o.corpse.eater = null; } }
  if(!active) return;
  _onSp -= dt; if(_onSp > 0) return; const nightNow = tod > .73 || tod < .25; _onSp = nightNow ? 14 : 26;
  let near = 0; for(const o of onis) if(!o.dead && Math.hypot(o.x - player.pos.x, o.z - player.pos.z) < 230) near++;
  if(near >= 4) return;
  if(nightNow && Math.random() < .38){                                                                       // 夜は、どこにでも（まれに）生まれる。夜明けに去る
    for(let k=0;k<40;k++){ const a = rndS(0,6.283), r = rndS(55,120), x = player.pos.x + Math.cos(a)*r, z = player.pos.z + Math.sin(a)*r, y = heightAt(x,z);
      if(y < WATER + .8 || y > 30 || nearRuin(x,z,14) || inVillage(x,z,45) || Math.hypot(x - SPAWN.x, z - SPAWN.z) < 40) continue;
      let vv = null, bd = 1e9; for(const v of villagesNear(x,z)){ const d = Math.hypot(x - v.x, z - v.z); if(d < bd){ bd = d; vv = v; } }
      const oo = makeOni(x, z, vv); oo.nightOnly = true; return; }
  }
  if(near >= 3) return;
  for(let k=0;k<80;k++){
    const a = rndS(0,6.283), r = rndS(70,170), x = player.pos.x + Math.cos(a)*r, z = player.pos.z + Math.sin(a)*r, y = heightAt(x,z);
    if(forestAt(x,z) < .8 || y < WATER + 1 || y > 24 || seaD(x,z) > -SAND_W || nearRuin(x,z,18) || Math.hypot(x - SPAWN.x, z - SPAWN.z) < 60) continue;
    if(villagesNear(x,z).some(v=> Math.hypot(x - v.x, z - v.z) < v.r + 40)) continue;
    let vv = null, bd = 1e9; for(const v of villagesNear(x,z)){ const d = Math.hypot(x - v.x, z - v.z); if(d < bd){ bd = d; vv = v; } }
    makeOni(x, z, vv); return;
  }
}
// ---- 村の釣瓶井戸（村の中心）----
const _wells = [];
const _wellStone = (()=>{ const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); c.fillStyle = '#b9b6ae'; c.fillRect(0,0,128,128);
  for(let r=0;r<4;r++){ const y = r*32; c.strokeStyle = 'rgba(40,36,30,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0,y); c.lineTo(128,y); c.stroke(); for(let k=0;k<3;k++){ const x = ((r%2)*21 + k*42 + rndS(-3,3)); c.beginPath(); c.moveTo(x,y); c.lineTo(x,y+32); c.stroke(); } }
  for(let i=0;i<260;i++){ c.fillStyle = `rgba(${Math.random()<.5?'30,30,26':'235,232,220'},${rndS(.04,.14)})`; c.beginPath(); c.arc(rndS(0,128), rndS(0,128), rndS(1,5), 0, 6.3); c.fill(); }
  for(let i=0;i<40;i++){ c.fillStyle = `rgba(70,100,50,${rndS(.06,.2)})`; c.beginPath(); c.arc(rndS(0,128), rndS(80,128), rndS(2,7), 0, 6.3); c.fill(); }          // 苔
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3,1); t.anisotropy = 4; return t; })();
function _villageWell(v){
  let x = v.x, z = v.z; for(let k=0;k<12 && houseDist(x,z) < 6.5;k++){ x += 1.6*Math.cos(k*.9); z += 1.6*Math.sin(k*.9); }
  const y = heightAt(x,z), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = (v.houses[0] ? v.houses[0].yaw : 0);
  const stone = new THREE.MeshLambertMaterial({map:_wellStone, color:0xffffff}), wood = new THREE.MeshPhongMaterial({map:barkTex, color:0x9a7650, shininess:3}), dark = new THREE.MeshLambertMaterial({color:0x2a2a2e}), tile = new THREE.MeshLambertMaterial({color:0x44484f});
  const M = (geo, mat, x, y, z, par)=>{ const m = new THREE.Mesh(geo, mat); m.position.set(x,y,z); m.castShadow = true; m.receiveShadow = true; (par || g).add(m); return m; };
  M(new THREE.CylinderGeometry(.92,.98,.78,16,1,true), stone, 0,.39,0).material.side = THREE.DoubleSide;                // 石の井筒
  const rim = M(new THREE.TorusGeometry(.9,.1,8,20), stone, 0,.78,0); rim.rotation.x = Math.PI/2;
  const wat = M(new THREE.CircleGeometry(.8,20), new THREE.MeshPhongMaterial({color:0x10222c, shininess:90, specular:0x8899aa}), 0,.2,0); wat.rotation.x = -Math.PI/2;      // 水面
  M(new THREE.CylinderGeometry(1.35,1.45,.1,18), stone, 0,.04,0);                                                          // 足もとの石
  for(const sg of [-1,1]){ M(new THREE.BoxGeometry(.16,3.0,.16), wood, sg*1.02,1.5,0); M(new THREE.BoxGeometry(.1,.1,.9), wood, sg*1.02,2.55,0); }                        // 柱
  M(new THREE.BoxGeometry(2.4,.16,.16), wood, 0,2.98,0);                                                                    // 梁
  for(const sg of [-1,1]){ const r = M(new THREE.BoxGeometry(2.8,.07,1.05), tile, 0,3.2,sg*.42); r.rotation.x = sg*.55; M(new THREE.BoxGeometry(2.8,.04,.08), wood, 0,3.04,sg*.64).rotation.x = sg*.55; }     // 切妻の屋根
  M(new THREE.CylinderGeometry(.07,.07,2.84,8).rotateZ(Math.PI/2), dark, 0,3.5,0);                                         // 棟
  const wh = M(new THREE.TorusGeometry(.2,.035,8,22), dark, 0,2.62,0); wh.rotation.y = Math.PI/2;                         // 滑車
  { const ax = M(_OC, dark, 0,2.62,0); ax.scale.set(.04,.14,.04); ax.rotation.z = Math.PI/2; }
  M(new THREE.BoxGeometry(.05,.3,.05), dark, 0,2.82,0);
  const bucket = (yy, zz)=>{ const b = new THREE.Group(); b.position.set(0,yy,zz); g.add(b); M(new THREE.CylinderGeometry(.19,.15,.32,12), wood, 0,0,0,b); for(const hy of [-.1,.1]){ const h = M(new THREE.TorusGeometry(.17 - (hy < 0 ? .02 : 0),.012,5,14), dark, 0,hy,0,b); h.rotation.x = Math.PI/2; } const lid = M(new THREE.CircleGeometry(.17,12), new THREE.MeshLambertMaterial({color:0x1a1008}), 0,.161,0,b); lid.rotation.x = -Math.PI/2; return b; };
  bucket(1.4, .2); const rope1 = M(new THREE.CylinderGeometry(.012,.012,1.0,5), new THREE.MeshLambertMaterial({color:0xb09a68}), 0,2.12,.2);
  const rope2 = M(new THREE.CylinderGeometry(.012,.012,1.9,5), new THREE.MeshLambertMaterial({color:0xb09a68}), 0,1.67,-.2); bucket(.58, -.2);
  M(new THREE.CylinderGeometry(.012,.012,.55,5).rotateX(Math.PI/2), new THREE.MeshLambertMaterial({color:0xb09a68}), 0,2.62,0).scale.set(1,1,.9);
  scene.add(g); _wells.push({x, z, g}); v._well = true;
}


function _oniSense(o){                                                                                      // 鬼は、遠く（約600m）の集落の気配を感じとる。いちばん近い集落をめざす
  let best = null, bd = 1e9;
  for(const r of [0,110,220,330,450,600]) for(let k=0;k<(r ? 12 : 1);k++){ const a = k/12*6.283, x = o.x + Math.cos(a)*r, z = o.z + Math.sin(a)*r;
    for(const v of villagesNear(x,z)){ const d = Math.hypot(v.x - o.x, v.z - o.z); if(d < bd){ bd = d; best = v; } } }
  return best;
}
// ---- 鬼が近いときの戦闘BGM（Web Audio。和楽器のみ・管楽器なし: Dマイナー・約124BPM。太鼓・拍子木・三味線（主題とくり返し）・箏。残響つき）----
const _bgm = {on:false, level:0, T:0, idx:0, ctx:null, out:null, bus:null, noise:null, bufs:new Map(), need:new Map(), warm:null, dry:false};
const _BG_ROOT = [73.42, 58.27, 65.41, 55.0], _BG_THIRD = [1.189, 1.26, 1.26, 1.26], _BEAT = 60/124;
const _BG_MEL = [
  [[0,440,2],[2,587.3,1],[3,523.3,.5],[3.5,466.2,.5]], [[0,440,2],[2,349.2,1],[3,392,1]],
  [[0,466.2,2],[2,587.3,1],[3,698.5,1]], [[0,659.3,1.5],[1.5,587.3,.5],[2,440,2]]];
function _bgInit(){
  const s = Snd.ctxGet && Snd.ctxGet(); if(!s) return false;
  if(_bgm.ctx !== s.ctx){ const c = s.ctx; _bgm.ctx = c; _bgm.out = c.createGain(); _bgm.out.gain.value = 0; const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 5; comp.attack.value = .005; comp.release.value = .2; _bgm.comp = comp; comp.connect(_bgm.out); _bgm.out.connect(s.master);
    const n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); for(let i=0;i<d.length;i++) d[i] = Math.random()*2 - 1; _bgm.noise = n;
    _bgm.bus = c.createGain(); _bgm.bus.connect(comp);                                                  // 乾いた音
    const L = Math.floor(c.sampleRate*2.6), ir = c.createBuffer(2, L, c.sampleRate);                         // 残響（ホールのような減衰ノイズ）
    for(let ch=0;ch<2;ch++){ const dd = ir.getChannelData(ch); for(let i=0;i<L;i++){ const u = i/L; dd[i] = (Math.random()*2 - 1)*Math.pow(1 - u, 2.6)*(u < .01 ? u*100 : 1); } }
    const cv = c.createConvolver(); cv.buffer = ir; const wet = c.createGain(); wet.gain.value = .55; _bgm.bus.connect(cv); cv.connect(wet); wet.connect(comp); }
  return true;
}
function _bgTone(f, t, dur, vol, type, lp, att, o){                                                           // o: {lp0:開始時のフィルター, vib:ビブラート深さ(セント), det:ずらし(セント)}
  o = o || {}; const c = _bgm.ctx, osc = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter(); att = att || .02;
  osc.type = type; osc.frequency.value = f; if(o.det) osc.detune.value = o.det;
  if(o.vib){ const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5.3; lg.gain.value = o.vib; l.connect(lg); lg.connect(osc.detune); l.start(t); l.stop(t + dur + .1); }
  fl.type = 'lowpass'; fl.Q.value = .6; fl.frequency.setValueAtTime(o.lp0 || lp, t); if(o.lp0) fl.frequency.linearRampToValueAtTime(lp, t + att*1.4);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.setValueAtTime(vol, t + Math.max(att, dur - .18)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  osc.connect(fl).connect(g).connect(_bgm.bus); osc.start(t); osc.stop(t + dur + .05);
}
function _bgNoise(t, dur, vol, type, freq){
  const c = _bgm.ctx, s = c.createBufferSource(), g = c.createGain(), fl = c.createBiquadFilter(); s.buffer = _bgm.noise; fl.type = type; fl.frequency.value = freq;
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.02, dur*.2)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(fl).connect(g).connect(_bgm.bus); s.start(t, Math.random()*.5); s.stop(t + dur + .05);
}
function _bgCymbal(t, vol, dur){                                                                       // シンバル: 高い金属のノイズと、にごった倍音の響き
  const c = _bgm.ctx; _bgNoise(t, dur, vol, 'highpass', 6500); _bgNoise(t, dur*.5, vol*.6, 'bandpass', 9500);
  for(const f of [3170, 4390, 5820, 7430]){ const o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(vol*.05, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur*.8); const fl = c.createBiquadFilter(); fl.type = 'highpass'; fl.frequency.value = 3000; o.connect(fl).connect(g).connect(_bgm.bus); o.start(t); o.stop(t + dur); }
}
function _bgTaiko(t, vol, pitch){                                                                            // 太鼓: 深い胴鳴りと、皮を打つ短い音
  const c = _bgm.ctx; for(const [m, v, d] of [[1, 1, .75],[1.5, .3, .4]]){ const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(pitch*m*1.6, t); o.frequency.exponentialRampToValueAtTime(pitch*m, t + .1);
    g.gain.setValueAtTime(vol*v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(_bgm.bus); o.start(t); o.stop(t + d + .05); }
  _bgNoise(t, .08, vol*.45, 'bandpass', 500);
}
const _bgWaves = {};
function _bgWave(kind){                                                                                      // 弦の倍音のならび: 三味線は鼻にかかった明るい音、箏はまるく澄んだ音
  if(_bgWaves[kind]) return _bgWaves[kind]; const c = _bgm.ctx, N = 14, re = new Float32Array(N), im = new Float32Array(N);
  for(let k=1;k<N;k++){ im[k] = kind ? (1/Math.pow(k, 1.05))*(k%2 ? 1 : .62)*(k >= 3 && k <= 5 ? 1.5 : 1) : (1/Math.pow(k, 1.9))*(k === 2 ? 1.4 : 1); }
  return _bgWaves[kind] = c.createPeriodicWave(re, im);
}
function _bgPluck(f, t, dur, vol, bright, click){                                                            // 撥弦（箏・三味線）: 鋭い立ち上がりで、すぐ減衰する
  const c = _bgm.ctx, o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter(), sam = bright > 3500;
  o.setPeriodicWave(_bgWave(sam ? 1 : 0)); o.frequency.value = f; o.detune.setValueAtTime(sam ? 18 : 8, t); o.detune.exponentialRampToValueAtTime ? o.detune.linearRampToValueAtTime(0, t + .05) : 0;      // 撥のあと、音程が少し下がって落ちつく
  fl.type = 'lowpass'; fl.Q.value = .7; fl.frequency.setValueAtTime(Math.min(bright, f*9), t); fl.frequency.exponentialRampToValueAtTime(Math.max(500, f*2.2), t + dur*.6);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol*1.5, t + .003); g.gain.exponentialRampToValueAtTime(vol*.5, t + .06); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(fl).connect(g).connect(_bgm.bus); o.start(t); o.stop(t + dur + .05);
  if(click) _bgNoise(t, .03, vol*click*.6, 'bandpass', Math.min(5000, f*5));                                    // 撥（ばち）が当たる音
}
const _MIYAKO = [0, 1, 5, 7, 8];                                                                             // 都節音階（半音・全音のならび）。和風の響き
function _bgBeat(idx, t){
  { const _b = idx%4, _ph = Math.floor(idx/4)%4; if(_b === 0 && _ph === 0) _bgCymbal(t, .22, 1.6); else if(_b === 0 && _ph === 2) _bgCymbal(t, .12, 1.0); else if(_b === 3 && _ph === 3) _bgCymbal(t + _BEAT*.85, .18, .8); else if(_b === 2) _bgCymbal(t + _BEAT*.5, .05, .25); }      // シンバル: 4小節の頭に大きく、ほかは軽く
  const bar = Math.floor(idx/4), b = idx%4, ci = bar%4, root = _BG_ROOT[ci], third = _BG_THIRD[ci], L = _BEAT*4, ph = bar%4;
  if(b === 0) _bgTaiko(t, .7, 62); if(b === 1) _bgTaiko(t + _BEAT*.5, .3, 78); if(b === 2) _bgTaiko(t + _BEAT*.5, .5, 66);                 // 太鼓: ドン・ド・ドン（拍の裏を使って、行進のようにならない）
  if(b === 3 && ph === 3){ for(let k=0;k<6;k++) _bgTaiko(t + k*_BEAT/6, .14 + k*.05, 78 + k*2); }                                     // 4小節目の終わりに、太鼓のロール
  if(b === 0 && ph === 0){ _bgNoise(t, .05, .16, 'bandpass', 2600); _bgNoise(t + _BEAT*.5, .05, .12, 'bandpass', 2600); }               // 拍子木（ひょうしぎ）
  for(let h=0;h<2;h++){                                                                                        // 三味線のくり返し（8分音符）
    const ar = [1, 1.498, 2, 1.498][(b*2 + h)%4]*root*4; _bgPluck(ar, t + h*_BEAT*.5, .26, h === 0 ? .06 : .04, 4200, .5);
  }
  if(b === 0){                                                                                                 // 低い余韻（琵琶のような低音）
    _bgTone(root, t, L, .15, 'sine', 300, .3); _bgTone(root*2, t, L, .05, 'sine', 500, .4);
  }
  if(b === 0 || b === 2){                                                                                      // 箏のかき流し（和音をすばやく上へ）
    const nt = [root*8, root*8*third, root*8*1.498, root*16]; for(let k=0;k<4;k++) _bgPluck(nt[k], t + (b === 2 ? _BEAT*.25 : 0) + k*.065, 1.2, .034, 3000, .18);
  }
  if(b === 3 && ph !== 3){ const sc = _MIYAKO.map(s=> root*8*Math.pow(2, s/12)); for(let k=0;k<5;k++) _bgPluck(sc[4 - k], t + _BEAT*.25 + k*.06, .9, .026, 2800, .15); }      // 箏の下降するグリッサンド
  if(bar >= 1){ for(const m of _BG_MEL[bar%4]) if(m[0] >= b && m[0] < b + 1){ const mt = t + (m[0] - b)*_BEAT, d = m[2]*_BEAT*.96; _bgPluck(m[1], mt, Math.min(1.6, d + .5), .1, 4200, .45); _bgPluck(m[1]*2, mt, Math.min(1.2, d + .3), .03, 3200, .1);                  // 主題は三味線と箏（2小節目から）。長い音は、すばやく弾きなおして（トレモロ）のばす
    for(let k=1; k*.12 < d - .08; k++) _bgPluck(m[1], mt + k*.12, .22, .06*Math.max(.4, 1 - k*.08), 3600, .15); } }
}
function _oniBgm(dt, active){
  let nd = 1e9; if(active && !pstat.dead){ for(const o of onis){ if(o.dead || o.gone) continue; const d = Math.hypot(o.x - player.pos.x, o.z - player.pos.z); if(d < nd) nd = d; } }
  if(!_bgm.on && nd < 40) _bgm.on = true; else if(_bgm.on && nd > 54) _bgm.on = false;
  _bgm.level += ((_bgm.on ? 1 : 0) - _bgm.level)*Math.min(1, dt*(_bgm.on ? .9 : .7));
  if(_bgm.level < .01 && !_bgm.on){ if(_bgm.out && _bgm.out.gain.value > 0) _bgm.out.gain.setValueAtTime(0, _bgm.ctx.currentTime); _bgm.T = 0; return; }
  if(!_bgInit()) return;
  const c = _bgm.ctx; _bgm.out.gain.setTargetAtTime(_bgm.level*2.0, c.currentTime, .06);
  if(c.state === 'suspended') return;
  if(!_bgm.T){ _bgm.T = c.currentTime + .08; _bgm.idx = 0; } else if(_bgm.T < c.currentTime - .4){ _bgm.T = c.currentTime + .08; }      // 描画がおくれても、曲の最初に戻らず、つづきから流す
  while(_bgm.T < c.currentTime + .6){ _bgBeat(_bgm.idx, _bgm.T); _bgm.T += _BEAT; _bgm.idx++; }
}