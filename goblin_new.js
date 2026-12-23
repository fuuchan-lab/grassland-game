// ===== ゴブリン（作り直し版）: ひと続きの体、彫り込んだ顔、ぼろぼろの長い耳、革の胴着と腰布。3割は弓持ち =====
// 肌: くすんだ黄緑に、やわらかい色むら・毛穴・細いしわ（強い凹凸はつけない）
{ const soft = (c,x,y,r,col)=>{ const gr = c.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,col); gr.addColorStop(1,col.replace(/[\d.]+\)$/,'0)')); c.fillStyle = gr; c.fillRect(x-r,y-r,r*2,r*2); };
  const skin = gobCanvas((c,w,h)=>{ c.fillStyle = '#7c8c4e'; c.fillRect(0,0,w,h);
    for(let i=0;i<110;i++){ const col = ['rgba(96,108,58,.35)','rgba(142,146,82,.3)','rgba(120,100,66,.22)','rgba(84,110,72,.25)'][i%4]; soft(c, rndS(0,w), rndS(0,h), rndS(8,30), col); }
    for(let i=0;i<1400;i++){ c.fillStyle = 'rgba(48,56,30,.16)'; c.fillRect(rndS(0,w), rndS(0,h), 1, 1); }
    c.strokeStyle = 'rgba(52,62,32,.16)'; c.lineWidth = 1; for(let i=0;i<60;i++){ const x = rndS(0,w), y = rndS(0,h); c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+rndS(-10,10), y+rndS(-6,6), x+rndS(-24,24), y+rndS(-10,10)); c.stroke(); } }, 256, 256);
  const bmp = gobCanvas((c,w,h)=>{ c.fillStyle = '#808080'; c.fillRect(0,0,w,h); for(let i=0;i<500;i++){ const v = i%2 ? 160 : 96; soft(c, rndS(0,w), rndS(0,h), rndS(2,6), 'rgba('+v+','+v+','+v+',.5)'); } }, 256, 256);
  for(const m of gSkin.concat(gSkinF)){ m.map = skin; m.bumpMap = bmp; m.bumpScale = .004; m.shininess = 12; m.specular.setHex(0x2a2e1c); }
}
// 断面の楕円を積み重ねて、なめらかな一本の形を作る。R = [y, 半径x, 半径z, ずれz, ずれx]（yは上から下、または下から上の順）
function gobLoft(R, mat, seg){
  seg = seg || 14; const pos = [], uv = [], col = [], idx = [], rows = R.length + 2;
  const all = [[R[0][0], .001, .001, R[0][3], R[0][4]], ...R, [R[R.length-1][0], .001, .001, R[R.length-1][3], R[R.length-1][4]]];
  all.forEach(([y,rx,rz,cz,cx],i)=>{ for(let k=0;k<=seg;k++){ const a = k/seg*6.28319, s = Math.sin(a), c = Math.cos(a); pos.push((cx||0) + s*rx, y, (cz||0) + c*rz); uv.push(k/seg*2, y*2.4); const b = .9 + .16*Math.max(0, c); col.push(b, b, b*.95); } });
  const up = all[all.length-1][0] > all[0][0];
  for(let i=0;i<rows-1;i++) for(let k=0;k<seg;k++){ const a = i*(seg+1)+k, b = a+1, c = a+seg+1, d = c+1; if(up) idx.push(a,b,c, b,d,c); else idx.push(a,c,b, b,c,d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv,2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col,3)); g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}
// 頭: 球を彫り込む（後ろへ傾いた額、張り出した眉、くぼんだ目、頬骨、横に広い口元、尖ったあご）
let _gobHeadGeo = null;
function gobHeadGeo(){
  if(_gobHeadGeo) return _gobHeadGeo;
  const g = new THREE.SphereGeometry(1, 48, 36), p = g.attributes.position, col = [], v = new THREE.Vector3();
  const bump = (d, x,y,z, r)=> Math.exp(-((d.x-x)**2 + (d.y-y)**2 + (d.z-z)**2)/(r*r));
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i); const d = v.clone().normalize();
    let k = 1, b = 1;
    for(const sg of [-1,1]){
      k += .17*bump(d, sg*.34,.3,.88, .24);                                  // 眉の骨
      const eye = bump(d, sg*.38,.06,.92, .17); k -= .2*eye; b -= .4*eye;    // 眼窩
      k += .14*bump(d, sg*.66,-.14,.72, .22);                               // 頬骨
      const chk = bump(d, sg*.55,-.48,.66, .2); k -= .09*chk; b -= .18*chk;  // こけた頬
    }
    k += .12*bump(d, 0,-.42,.9, .32);                                       // 前へ出た口元
    k += .2*bump(d, 0,-.9,.45, .28);                                        // 尖ったあご
    k += .08*bump(d, 0,.15,-1, .6);                                         // 後頭部
    k -= .1*bump(d, 0,.75,.66, .4);                                         // 後ろへ傾いた額
    for(const h of [.5,.62,.74]) b -= .2*bump({x:0,y:d.y,z:d.z}, 0,h,Math.sqrt(1-h*h), .035)*Math.max(0, 1-Math.abs(d.x)*1.6);    // 額のしわ
    v.copy(d).multiplyScalar(k); p.setXYZ(i, v.x*.105, v.y*.098, v.z*.108);
    col.push(b, b, b*.96);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col,3)); g.computeVertexNormals(); return _gobHeadGeo = g;
}
// 耳: 横に長く、後ろへ反った薄い葉の形。下の縁が欠けている
let _gobEarGeo = null;
function gobEarGeo(){
  if(_gobEarGeo) return _gobEarGeo;
  const s = new THREE.Shape(); s.moveTo(0,.038); s.quadraticCurveTo(.1,.085, .26,.075); s.quadraticCurveTo(.2,.04, .17,.008); s.lineTo(.145,.022); s.lineTo(.13,-.008); s.quadraticCurveTo(.08,-.04, 0,-.038); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {depth:.008, bevelEnabled:true, bevelThickness:.004, bevelSize:.004, bevelSegments:2, curveSegments:10});
  const p = g.attributes.position; for(let i=0;i<p.count;i++){ const x = p.getX(i), y = p.getY(i); p.setZ(i, p.getZ(i) - x*x*.9 + y*y*3); }
  g.computeVertexNormals(); return _gobEarGeo = g;
}
function buildGoblin(vi, bow){
  vi = vi || 0; const SK = gSkin[vi], SF = gSkinF[vi];
  const g = new THREE.Group(), body = new THREE.Group(), P = {body, legs:[], arms:[], blink:[]}; g.add(body);
  const el = (par, mat, rx,ry,rz, x,y,z)=>{ const m = new THREE.Mesh(SKSPH, mat); m.scale.set(rx,ry,rz); m.position.set(x,y,z); par.add(m); return m; };
  const loft = (par, R, mat, x,y,z, seg)=>{ const m = gobLoft(R, mat || SK, seg); m.position.set(x||0,y||0,z||0); par.add(m); return m; };
  const cone = (par, mat, r, len, x,y,z)=>{ const m = new THREE.Mesh(new THREE.ConeGeometry(r,len,8).translate(0,len/2,0), mat); m.position.set(x,y,z); par.add(m); return m; };
  // --- 脚: 太ももとふくらはぎに筋肉、膝が曲がった構え。足は大きい ---
  for(const sg of [-1,1]){
    const hp = new THREE.Group(); hp.position.set(sg*.09,.6,0); body.add(hp); hp.rotation.z = sg*.06;
    loft(hp, [[.04,.052,.055],[-.04,.066,.07,.004],[-.12,.056,.06,.006],[-.21,.039,.042,.004],[-.27,.034,.038,.006],[-.31,.035,.04,.01]]);
    const kn = new THREE.Group(); kn.position.y = -.29; hp.add(kn);
    loft(kn, [[.015,.033,.037,.006],[-.04,.036,.042,-.008],[-.09,.043,.052,-.018],[-.15,.031,.037,-.01],[-.22,.021,.025,0],[-.27,.024,.028,0],[-.29,.02,.024,.004]]);
    loft(kn, [[-.262,.024,.025,-.03],[-.28,.036,.052,0],[-.292,.045,.07,.035],[-.3,.042,.05,.06]]);       // 足の甲と踵
    for(let k=-1;k<=1;k++){ const toe = new THREE.Group(); toe.position.set(k*.028,-.292,.08); toe.rotation.y = k*.18; kn.add(toe); loft(toe, [[0,.015,.014],[-.001,.014,.012,.03],[-.003,.009,.008,.055]].map(r=>[r[0],r[1],r[2],r[3]]), SK); const cl = cone(toe, gM.nail, .008,.035, 0,-.002,.062); cl.rotation.x = Math.PI/2 + .25; }
    P.legs.push({hp, kn, sg});
  }
  // --- 胴: ひと続き。細い腰、ぽっこりした下腹、猫背の盛り上がった背中、広めの肩 ---
  const torso = new THREE.Group(); torso.position.set(0,.6,0); torso.rotation.x = .32; body.add(torso); P.torso = torso;
  loft(torso, [[-.04,.1,.07],[.04,.128,.095,.004],[.11,.118,.108,.03],[.18,.108,.092,.024],[.25,.128,.098,0],[.33,.158,.112,-.012],[.4,.17,.108,-.022],[.46,.14,.085,-.012],[.5,.075,.062,.02],[.53,.048,.048,.045]], SK, 0,0,0, 22);
  el(torso, gM.dark, .007,.008,.004, 0,.13,.134);
  for(let k=0;k<6;k++) el(torso, SF, .012,.016,.012, 0,.2 + k*.047,-.092 - Math.sin((k+1)/7*Math.PI)*.04);   // 背骨のこぶ
  // 革の胴着（前開き、裾はぼろぼろ）
  const vest = new THREE.Mesh(new THREE.LatheGeometry([[.118,.17],[.136,.25],[.168,.33],[.182,.4],[.152,.462],[.09,.495]].map(a=> new THREE.Vector2(a[0],a[1])), 26, .55, 6.283 - 1.1), gM.cloth2); vest.scale.z = .7; vest.position.z = -.012; torso.add(vest);
  for(let k=0;k<13;k++){ const a = .65 + k*.415, fr = cone(torso, gM.cloth2, .016,.035 + (k*7%5)*.012, Math.sin(a)*.115,.175, Math.cos(a)*.08 - .012); fr.rotation.x = Math.PI; fr.scale.z = .25; fr.rotation.y = a; }
  const strap = new THREE.Mesh(new THREE.TorusGeometry(.17,.012,6,26), gM.leather); strap.scale.set(1,1.02,.74); strap.rotation.set(Math.PI/2, .72, 0); strap.position.set(0,.31,-.006); torso.add(strap);
  // 腰布: ぎざぎざに裂けた布を前後と腰まわりに
  const rag = (w, h, mat, x,y,z, ry)=>{ const s = new THREE.Shape(); s.moveTo(-w/2,0); s.lineTo(w/2,0); const n = 5; for(let i=n;i>=0;i--){ const xx = -w/2 + w*i/n; s.lineTo(xx, -h*(.65 + .35*Math.abs(Math.sin(i*7.3 + w*31)))); if(i) s.lineTo(xx - w/n/2, -h*.45); } const m = new THREE.Mesh(new THREE.ShapeGeometry(s), mat); m.position.set(x,y,z); m.rotation.y = ry || 0; torso.add(m); return m; };
  rag(.2,.25, gM.cloth, 0,.085,.142).rotation.x = .08; rag(.21,.23, gM.cloth3, 0,.085,-.102, Math.PI);
  for(const sg of [-1,1]) rag(.14,.18, gM.cloth, sg*.132,.085,.006, sg*1.5708);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(.125,.018,7,26), gM.leather); belt.rotation.x = Math.PI/2; belt.position.set(0,.09,.016); belt.scale.set(1.04,.92,1); torso.add(belt);
  el(torso, gM.rust, .03,.026,.012, 0,.09,.148);
  const pouch = loft(torso, [[.04,.03,.02],[0,.045,.032],[-.05,.04,.03],[-.065,.02,.016]], gM.leather, .135,.055,.08, 10); pouch.rotation.z = -.12;
  for(let k=0;k<7;k++){ const a = (k/6 - .5)*1.6, t = cone(torso, gM.tooth, .007,.038, Math.sin(a)*.09,.405 - Math.cos(a)*.05,.092 + Math.cos(a)*.022); t.rotation.x = Math.PI - .15; }   // 牙の首飾り
  // --- 首と頭（前へ突き出す）---
  loft(torso, [[.47,.052,.052,.03],[.52,.042,.045,.062],[.57,.045,.048,.09]]);
  const head = new THREE.Group(); head.position.set(0,.5,.1); torso.add(head); P.head = head;
  const skull = new THREE.Mesh(gobHeadGeo(), SK); skull.position.set(0,.075,.012); head.add(skull);
  for(const sg of [-1,1]){
    el(head, gM.mouth, .028,.019,.012, sg*.038,.081,.096);                                       // 目のくぼみの影
    el(head, gM.sclera, .023,.016,.014, sg*.039,.081,.102); el(head, gM.iris, .0145,.0135,.005, sg*.039,.081,.115);
    el(head, gM.pupil, .0032,.011,.004, sg*.039,.081,.1195); el(head, gM.glint, .0028,.0028,.002, sg*.034,.086,.121);
    const lid = loft(head, [[.008,.02,.008],[0,.029,.013],[-.004,.027,.01]], SK, sg*.04,.096,.104, 10); lid.rotation.z = sg*.34;       // 吊り上がった上まぶた
    const lo = loft(head, [[.003,.021,.008],[-.005,.017,.006]], SK, sg*.04,.064,.106, 10); lo.rotation.z = sg*.2;
    const bl = el(head, SF, .027,.02,.018, sg*.039,.081,.104); bl.visible = false; P.blink.push(bl);
    const ear = new THREE.Group(); ear.position.set(sg*.092,.07,-.005); ear.rotation.set(.15, sg > 0 ? -.28 : Math.PI + .28, sg*.2, 'YXZ'); head.add(ear);
    if(sg < 0) ear.rotation.set(.15, Math.PI + .28, .2, 'YXZ');
    const e1 = new THREE.Mesh(gobEarGeo(), SF); ear.add(e1);
    const e2 = new THREE.Mesh(gobEarGeo(), gM.ear); e2.scale.set(.72,.55,.5); e2.position.set(.008,.008, sg > 0 ? .009 : -.004); ear.add(e2);
    if(sg < 0){ const ring = new THREE.Mesh(new THREE.TorusGeometry(.02,.004,6,14), gM.rust); ring.position.set(.075,-.045,.0); ear.add(ring); }
  }
  // 鼻: 高い鼻筋から曲がった先、広がった小鼻
  const nose = loft(head, [[.092,.009,.01,.1],[.072,.012,.016,.113],[.052,.016,.022,.128],[.036,.021,.022,.138],[.022,.018,.016,.136],[.014,.008,.008,.128]], SF, 0,0,0, 12);
  for(const sg of [-1,1]){ el(head, SF, .014,.012,.014, sg*.019,.03,.12); el(head, gM.mouth, .0055,.004,.007, sg*.01,.017,.134); }
  // 口: 耳の下まで裂けた口、薄い唇、小さく鋭い歯
  const mouthArc = (par, mat, r, y, z, tube)=>{ const pts = []; for(let i=0;i<=12;i++){ const u = i/12*2 - 1; pts.push(new THREE.Vector3(u*.064, y + u*u*.022, z - .004 - u*u*.04)); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, tube, 7), mat); par.add(m); return m; };
  mouthArc(head, gM.mouth, 0, .001,.114, .0085); mouthArc(head, gM.lip, 0, .01,.115, .0055);
  for(let k=0;k<10;k++){ const u = (k - 4.5)/5.2, big = k === 2 || k === 7, t = cone(head, k%3 ? gM.tooth : gM.toothD, big ? .0062 : .0042, big ? .024 : .013, u*.068, .006 + u*u*.022, .121 - u*u*.038); t.rotation.x = Math.PI; }
  const jaw = new THREE.Group(); jaw.position.set(0,.01,.03); head.add(jaw); P.jaw = jaw;
  loft(jaw, [[-.006,.062,.04,.034],[-.028,.05,.04,.046],[-.048,.028,.028,.058],[-.06,.012,.012,.064]], SF, 0,0,0, 16);
  mouthArc(jaw, gM.lip, 0, -.022,.111, .0048);
  for(const sg of [-1,1]){ const tk = cone(jaw, gM.tooth, .008,.034, sg*.036,-.022,.098); tk.rotation.x = .12; tk.rotation.z = sg*-.12; }   // 下の牙
  // 頭のまばらな毛
  for(let k=0;k<16;k++){ const a = (k*2.4)%6.283, r = .02 + (k*13%7)*.009, x = Math.sin(a)*r, z = -.02 + Math.cos(a)*r, h = cone(head, gM.hair, .0016,.04 + (k%4)*.014, x, .158 - (x*x + z*z)*6, z); h.rotation.set(-.7 - (k%3)*.3, 0, (k%5 - 2)*.25); }
  const w1 = el(head, SF, .008,.008,.008, .022,.036,.143), w2 = el(head, SF, .009,.009,.009, -.05,.13,.085);   // いぼ
  const sc = el(head, gM.scar, .003,.032,.004, -.052,.115,.094); sc.rotation.z = .5;
  // --- 腕: 長く、力こぶと前腕の筋。指は4本に黒い爪 ---
  for(const sg of [-1,1]){
    const sh = new THREE.Group(); sh.position.set(sg*.175,.415,-.012); torso.add(sh); sh.rotation.z = sg*.14;
    loft(sh, [[.04,.035,.035],[.005,.055,.055],[-.05,.04,.042],[-.11,.042,.046,.008],[-.19,.028,.03,.002],[-.25,.027,.028]]);
    const elb = new THREE.Group(); elb.position.y = -.24; sh.add(elb);
    loft(elb, [[.015,.027,.028],[-.05,.039,.038,.004],[-.11,.031,.03,.004],[-.19,.019,.02],[-.26,.022,.017]]);
    loft(elb, [[-.15,.027,.028],[-.22,.025,.024]], gM.leather);
    const hand = new THREE.Group(); hand.position.y = -.25; elb.add(hand);
    loft(hand, [[.005,.022,.015],[-.03,.038,.019],[-.065,.035,.014],[-.078,.02,.008]]);
    const curl = bow || sg > 0 ? 1.2 : .45;
    for(let k=0;k<4;k++){
      const f1 = new THREE.Group(); f1.position.set(-.025 + k*.017,-.068,.006); f1.rotation.x = -curl; hand.add(f1); loft(f1, [[0,.0095,.0095],[-.02,.0075,.0075],[-.036,.0085,.0085]], SK, 0,0,0, 8);
      const f2 = new THREE.Group(); f2.position.y = -.036; f2.rotation.x = -curl*1.05; f1.add(f2); loft(f2, [[0,.0082,.0082],[-.018,.0062,.0062],[-.03,.005,.005]], SK, 0,0,0, 8); const cl = cone(f2, gM.nail, .0052,.024, 0,-.028,0); cl.rotation.x = Math.PI + .25;
    }
    const tb = new THREE.Group(); tb.position.set(sg*-.034,-.035,.01); tb.rotation.z = -sg*.7; tb.rotation.x = -.5; hand.add(tb); loft(tb, [[0,.012,.012],[-.028,.008,.008],[-.045,.006,.006]], SK, 0,0,0, 8);
    if(!bow && sg > 0){                                                 // 右手の棍棒
      const club = new THREE.Group(); club.position.set(0,-.06,.03); hand.add(club); club.rotation.x = -1.35; P.club = club;
      const shaft = loft(club, [[-.12,.028,.028],[.04,.024,.024],[.22,.034,.036],[.38,.062,.058],[.48,.075,.078],[.54,.06,.058]], gM.wood, 0,0,0, 11); shaft.rotation.x = Math.PI/2;
      loft(club, [[-.07,.031,.031],[.06,.029,.029]], gM.leather, 0,0,0, 10).rotation.x = Math.PI/2;
      for(let k=0;k<9;k++){ const a = k*.7, zz = .36 + (k%3)*.065, n = cone(club, k%2 ? gM.iron : gM.rust, .008,.045, Math.cos(a)*.058,Math.sin(a)*.058,zz); n.rotation.z = a - Math.PI/2; }
    }
    if(bow && sg < 0){ const B = buildBowObj(); B.set(.07, 0, false); B.g.scale.setScalar(.72); B.g.position.set(0,-.055,.02); B.g.rotation.x = Math.PI/2; hand.add(B.g); P.bowB = B; }   // 左手の弓
    P.arms.push({sh, elb, hand, sg});
  }
  if(bow){                                                              // 背中の矢筒
    const qv = new THREE.Group(); qv.position.set(.07,.3,-.145); qv.rotation.z = -.55; torso.add(qv);
    loft(qv, [[.16,.045,.04],[-.16,.032,.03]], gM.leather, 0,0,0, 12);
    for(let k=0;k<4;k++){ const a = buildArrowObj(); a.rotation.x = Math.PI/2; a.scale.setScalar(.55); a.position.set((k-1.5)*.017,.34,(k%2)*.016); qv.add(a); }
  }
  g.traverse(o=>{ if(o.isMesh) o.castShadow = false; });
  return {g, P};
}
// ---------- ゴブリンの矢 ----------
const gobArrows = [], _gaZ = new THREE.Vector3(0,0,1);
function gobShoot(s){
  const sc = s.baseScale, from = new THREE.Vector3(s.x + Math.sin(s.h)*.35, s.y + .98*sc, s.z + Math.cos(s.h)*.35);
  const to = new THREE.Vector3(player.pos.x, player.pos.y - .35, player.pos.z), d = to.clone().sub(from), T = Math.max(.05, d.length()/19);
  const vel = d.divideScalar(T); vel.y += 2*T; vel.x += rndS(-.8,.8); vel.z += rndS(-.8,.8); vel.y += rndS(-.4,.6);       // 重力ぶん上を狙う。少しぶれる
  const mesh = buildArrowObj(); mesh.position.copy(from); mesh.quaternion.setFromUnitVectors(_gaZ, vel.clone().normalize()); scene.add(mesh);
  gobArrows.push({mesh, vel, t:0, stuck:0, from:s}); Snd.sfx('swing', .5);
}
function updateGobArrows(dt){
  for(let i=gobArrows.length-1;i>=0;i--){
    const a = gobArrows[i];
    if(a.stuck > 0){ a.stuck -= dt; if(a.stuck <= 0){ scene.remove(a.mesh); gobArrows.splice(i,1); } continue; }
    a.t += dt; a.vel.y -= 4*dt; const p = a.mesh.position, n = Math.max(1, Math.ceil(a.vel.length()*dt/.3)); let gone = false;
    for(let k=0;k<n && !gone && !a.stuck;k++){
      p.addScaledVector(a.vel, dt/n);
      if(!pstat.dead && Math.hypot(p.x - player.pos.x, p.z - player.pos.z) < .42 && p.y < player.pos.y + .2 && p.y > player.pos.y - EYE){ hurtPlayer(GOB_ARROW_ATK, a.from); gone = true; break; }
      let wall = p.y < heightAt(p.x, p.z) + .03;
      for(const c of cavesNear(p.x, p.z)){ const f = caveFrame(c, p.x, p.z); if(f.s > (c.sm || 0) && f.s < c.L + 2 && f.d < c.hw + 14){ const hw = caveHW(c, f.s); if(f.d > hw && f.d < hw + 3 && p.y < caveFloorAt(c, f.s) + caveCeil(c, f.s)) wall = true; } }
      if(wall) a.stuck = 6;
    }
    a.mesh.quaternion.setFromUnitVectors(_gaZ, a.vel.clone().normalize());
    if(gone || a.t > 4){ scene.remove(a.mesh); gobArrows.splice(i,1); }
  }
}
