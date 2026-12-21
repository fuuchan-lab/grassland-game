// patch50: 瓦屋根の屋敷（村に3〜5軒・うち1軒は村長の屋敷・宝箱つき）・侍と女性の住人・刀の刃の向きを反転 (v3.6 -> v3.7)
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
const sm = fs.readFileSync(path.join(__dirname, 'samurai_life.js'), 'utf8');
rep("const GAME_VERSION = '3.6';", "const GAME_VERSION = '3.7';");
// 家の種類: 瓦屋根の屋敷（大きさは民家と同じ。中の暮らし・当たり判定はそのまま使える）
rep("const HOUSE_DIM = {minka:{hx:5.2, hz:3.4, wallH:2.5, roofY:2.7},", "const HOUSE_DIM = {kawara:{hx:6.8, hz:4.5, wallH:2.5, roofY:2.7}, minka:{hx:5.2, hz:3.4, wallH:2.5, roofY:2.7},");
// 集落の家のうち 3〜5軒を屋敷にする。最初の1軒が村長の屋敷
rep("      if(houses.length >= 3){ let mx = 0, mz = 0;", `      if(houses.length >= 3){
        const nk = Math.min(houses.length - 1, 3 + Math.floor(R(4)*3)), ord = houses.map((hh, i)=> ({i, k:R(10 + i)})).sort((a, b)=> a.k - b.k), ch = [];      // 屋敷は大きいので、屋敷どうしはなるべく離す
        for(const thr of [32, 27, 22, 0]) for(const o of ord){ if(ch.length >= nk) break; const hh = houses[o.i]; if(ch.includes(hh)) continue; if(ch.every(c=> Math.hypot(c.x - hh.x, c.z - hh.z) >= thr)) ch.push(hh); }
        ch.forEach((hh, q)=>{ hh.type = 'kawara'; hh.hay = false; hh.chest = true; hh.potion = true; hh.rich = true; hh.chief = q === 0; hh.s = 1.35 + R(60 + q)*.1; });
        for(let i=houses.length-1;i>=0;i--){ const hh = houses[i]; if(hh.type !== 'kawara' && ch.some(c=> Math.hypot(c.x - hh.x, c.z - hh.z) < 21)) houses.splice(i, 1); }      // 屋敷のすぐそばの家は取りのぞく（屋根が重ならないように）
      }
      if(houses.length >= 3){ let mx = 0, mz = 0;`);
// 瓦の見た目
rep("const HG = (()=>{", `const TILEMAT = (()=>{
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = '#3c4048'; c.fillRect(0,0,128,128);
  for(let r=0;r<8;r++){ const y = r*16; c.fillStyle = r%2 ? '#454a54' : '#363a42'; c.fillRect(0,y,128,13); c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0,y+13,128,3);
    for(let x=(r%2?8:0);x<128;x+=16){ c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x,y,1.5,13); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x+3,y+2,8,3); } }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return {roof:new THREE.MeshPhongMaterial({map:t, shininess:40, specular:0x333a44, side:THREE.DoubleSide}), ridge:new THREE.MeshPhongMaterial({color:0x2b2e35, shininess:40, specular:0x333a44}), plaster:new THREE.MeshLambertMaterial({color:0xe9e3d3})};
})();
const HG = (()=>{`);
rep("  if(h.type === 'minka'){\n    put(HG.minkaRoof, HK.thatch, 0, 0, 0, roof);", `  if(h.type === 'kawara'){
    put(HG.minkaRoof, TILEMAT.roof, 0, 0, 0, roof); roof.scale.set(D.hx/5.2, 1, D.hz/3.4);      // 屋根を広い敷地にあわせて広げる
    const rl = Math.max(.2, (6.7-4.9)*2 - .1), rd = new THREE.Mesh(HG.ridge, TILEMAT.ridge); rd.scale.set(rl+1.0, 1.25, 1.5); rd.position.set(0, 5.2+.95, 0); rd.castShadow = true; roof.add(rd);
    for(const sg of [-1,1]){ const on = new THREE.Mesh(new THREE.BoxGeometry(.5, .75, .5), TILEMAT.ridge); on.position.set(sg*(rl/2+1.35), 5.2+1.25, 0); on.rotation.z = sg*.35; roof.add(on); }      // 棟の両端の鬼瓦
    box(hx*2+.5, .5, hz*2+.5, TILEMAT.plaster, 0, .1+wh+.05, 0);      // 白い漆喰の帯（軒の下）
  } else if(h.type === 'minka'){
    put(HG.minkaRoof, HK.thatch, 0, 0, 0, roof);`);
// 屋敷の宝箱: 金貨200・干し肉20・回復薬
rep("chest = buildChest({house:true, potion:h.potion});", "chest = buildChest({house:true, potion:h.potion}); chest.rich = !!h.rich;");
rep("const glow = new THREE.Mesh(K.glowGeo, K.glow.clone());", "if(opt.rich){ for(let i=0;i<30;i++){ const m = new THREE.Mesh(K.coinGeo, K.gold); m.position.set(rndS(-.55,.55), .72+Math.random()*.1, rndS(-.3,.3)); m.rotation.set(rndS(-.5,.5), rndS(0,3), rndS(-.5,.5)); chest.items.add(m); } }\n  const glow = new THREE.Mesh(K.glowGeo, K.glow.clone());");
rep("chest = buildChest({house:true, potion:h.potion}); chest.rich = !!h.rich;", "chest = buildChest({house:true, potion:h.potion, rich:h.rich}); chest.rich = !!h.rich;");
rep("          inv.meat += 8; if(chest.potion) inv.potion++; renderGear(); if(bagOpen) renderBag();\n          setTimeout(()=> popText(p, '金貨 +50（バッグで確認）', '#ffd24a'), 150);\n          setTimeout(()=> popText(p.clone().add(new THREE.Vector3(0,-.4,0)), '干し肉 ×8', '#ffb08a'), 600);",
    "          const RICH = !!chest.rich; inv.meat += RICH ? 20 : 8; if(RICH) inv.gold += 150; if(chest.potion) inv.potion++; renderGear(); if(bagOpen) renderBag();\n          setTimeout(()=> popText(p, RICH ? '金貨 +200（バッグで確認）' : '金貨 +50（バッグで確認）', '#ffd24a'), 150);\n          setTimeout(()=> popText(p.clone().add(new THREE.Vector3(0,-.4,0)), RICH ? '干し肉 ×20' : '干し肉 ×8', '#ffb08a'), 600);");
// 侍・女性の住人（モジュールを取り込む）
rep("addEventListener('keydown', e=>{ if(e.code === 'Digit1' || e.code === 'Numpad1') eat('meat');", sm + "\naddEventListener('keydown', e=>{ if(e.code === 'Digit1' || e.code === 'Numpad1') eat('meat');");
fs.writeFileSync(f, h);
