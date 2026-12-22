// patch61: ダメージ表示は小数第1位まで、海中の岩、コイのリデザイン、カニは金貨50枚、イルカ (v4.5 -> v4.6)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '4.5';", "const GAME_VERSION = '4.6';");
// --- ダメージ表示 ---
rep("function popText(pos, text, color){", "function popText(pos, text, color){\n  text = String(text).replace(/^-(\\d+(?:\\.\\d+)?)$/, (_, n)=> '-' + Number(n).toFixed(1));      // ダメージは小数第1位まで");
rep("b.firstChild.textContent = `${c.name}  ${c.hp}/${c.maxHp}`;", "b.firstChild.textContent = `${c.name}  ${(+c.hp).toFixed(1)}/${(+c.maxHp).toFixed(1)}`;");
rep("  c.hp = Math.max(0, c.hp - dmg); c.barT = 4;", "  c.hp = Math.max(0, +(c.hp - dmg).toFixed(2)); c.barT = 4;");
// --- 海中の岩 ---
rep("      list.push({x,y,z,sc,e});\n    }\n  });", `      list.push({x,y,z,sc,e});
    }
    for(let i=0, n=Math.floor(rndS(1,5)); i<n; i++){                                                  // 海中の岩: 数個ずつかたまって沈んでいる
      const bx = (cx + Math.random())*CHUNK, bz = (cz + Math.random())*CHUNK;
      for(let k=0, m=1 + Math.floor(Math.random()*3); k<m; k++){
        const x = bx + rndS(-2.6,2.6), z = bz + rndS(-2.6,2.6), y = heightAt(x,z), sc = .45 + Math.pow(Math.random(),2)*2.1, e = [Math.random()*3, Math.random()*3, Math.random()*3];
        if(y > WATER - 1 || seaD(x,z) < 2 || nearRuin(x,z,18) || caveWaterHide(x,z)) continue;
        list.push({x,y,z,sc,e});
      }
    }
  });`);
rep("  if(k < .55) c.setRGB(.8 + j*.07,", "  if(r.y < WATER - .8) return c.setRGB(.4 + j*.2, .5 + j*.14, .42 + j*.12);      // 海中の岩は藻がついて緑がかる\n  if(k < .55) c.setRGB(.8 + j*.07,");
rep("for(const r of _rocksNear(p.x, p.z, [])){ const R = r.sc*.85 + .4,", "for(const r of _rocksNear(p.x, p.z, [])){ if(p === player.pos && p.y - EYE > r.y + r.sc*.6) continue; const R = r.sc*.85 + .4,");
// --- コイ（真鯉）: 網目のうろこ・暗いオリーブの背・金褐色の体側・淡い黄の腹 ---
rep("const koiBodyMat = new THREE.MeshPhongMaterial({vertexColors:true, shininess:85, specular:0x7d8d9c, bumpMap:scaleTex, bumpScale:1.4, side:THREE.DoubleSide});",
`const [koiSkin, koiBump] = (()=>{
  const W = 512, H = 512, cv = document.createElement('canvas'), bv = document.createElement('canvas'); cv.width = bv.width = W; cv.height = bv.height = H;
  const c = cv.getContext('2d'), b = bv.getContext('2d'), im = c.createImageData(W, H), bm = b.createImageData(W, H);
  const sm = (a, z, x)=>{ const t = Math.min(1, Math.max(0, (x-a)/(z-a))); return t*t*(3-2*t); }, mix = (p, q, t)=> [p[0]+(q[0]-p[0])*t, p[1]+(q[1]-p[1])*t, p[2]+(q[2]-p[2])*t], hs = (x, y)=>{ const s = Math.sin(x*127.1 + y*311.7)*43758.5453; return s - Math.floor(s); };
  for(let py=0;py<H;py++){ const v = 1 - (py+.5)/H, s = Math.sin(v*Math.PI*2);
    for(let px=0;px<W;px++){ const t = (px+.5)/W;                                                   // t: 鼻先0 → 尾1
      let k = mix([.86,.76,.48], [.56,.42,.15], sm(-.65,-.15,s)); k = mix(k, [.27,.23,.08], sm(.05,.45,s)); k = mix(k, [.07,.07,.035], sm(.55,.92,s));
      let bump = 150;
      if(t > .21){ const r = Math.floor((t-.21)*42), q = v*30 + (r & 1)*.5, fx = (t-.21)*42 - r, fy = q - Math.floor(q) - .5, d = Math.hypot(fx*1.05, fy*1.7), e = sm(.66, 1.02, d);
        const gold = Math.max(0, 1 - Math.hypot(fx-.55, fy*1.6)*1.9);
        k = mix(k, [.93,.72,.28], gold*.4*(1 - sm(.6,.95,s))); k = mix(k, [.04,.03,.012], e*.72); k = k.map(x=> x*(.9 + .2*hs(r, Math.floor(q)))); bump = 190 - 110*e; }
      else { k = mix(k, [.3,.24,.09], .35); k = k.map(x=> x*(.92 + .14*hs(Math.floor(t*90), Math.floor(v*90)))); if(t < .035) k = mix(k, [.78,.55,.34], .7); }
      if(Math.abs(t - (.2 - .03*s*s)) < .007) k = k.map(x=> x*.45);
      const i = (py*W+px)*4; im.data[i] = k[0]*255; im.data[i+1] = k[1]*255; im.data[i+2] = k[2]*255; im.data[i+3] = 255; bm.data[i] = bm.data[i+1] = bm.data[i+2] = bump; bm.data[i+3] = 255; } }
  c.putImageData(im, 0, 0); b.putImageData(bm, 0, 0); c.fillStyle = '#fff'; c.fillRect(0, H-5, 5, 5);      // 目・ひげは頂点色のまま使う（白の隅を参照）
  const a = new THREE.CanvasTexture(cv), bb = new THREE.CanvasTexture(bv); a.anisotropy = bb.anisotropy = 4; a.wrapT = bb.wrapT = THREE.RepeatWrapping; return [a, bb];
})();
const koiBodyMat = new THREE.MeshPhongMaterial({vertexColors:true, map:koiSkin, shininess:85, specular:0x8a7a50, bumpMap:koiBump, bumpScale:.004, side:THREE.DoubleSide});`);
rep("      if(sn >= 0) c.copy(side).lerp(back, smooth(0,.6,sn)); else c.copy(side).lerp(belly, smooth(0,.8,-sn));", "      c.setRGB(1, 1, 1);");
rep("      if(KT[i] > .15 && KT[i] < .2) c.multiplyScalar(1.35);", "");
rep("const extra = (p, color)=>{ pos.push(...p); col.push(...color); uv.push(0,0); mw.push(0);", "const extra = (p, color)=>{ pos.push(...p); col.push(...color); uv.push(.004,.004); mw.push(0);");
rep("const cBase = new THREE.Color(.03,.03,.04), cA = new THREE.Color(.1,.105,.13), cB = new THREE.Color(.2,.21,.25);", "const cBase = new THREE.Color(.09,.07,.025), cA = new THREE.Color(.28,.19,.06), cB = new THREE.Color(.62,.42,.14);");
// --- カニ: 金貨50枚 ---
rep("for(let i=0;i<n;i++) dropItem('meat', c.x, c.y + .8, c.z, false); }      // ジャイアントクラブ: 干し肉を2〜3つ落とす", "for(let i=0;i<n;i++) dropItem('meat', c.x, c.y + .8, c.z, false); inv.gold += 50; renderGear(); if(bagOpen) renderBag(); burst(centerOf(c), 0xffd24a, 26, 4.5); Snd.sfx('coin'); popText(new THREE.Vector3(c.x, c.y + 2.4, c.z), '+50 金貨', '#ffd24a'); }      // ジャイアントクラブ: 干し肉と金貨50枚");
// --- イルカ ---
rep("const targetsList = ()=>", fs.readFileSync(__dirname + '/dolphin_life.js', 'utf8') + "\nconst targetsList = ()=>");
rep("crabs.filter(s=>!s.dead));", "crabs.filter(s=>!s.dead), dolphins.filter(s=>!s.dead && s !== ride.horse));");
rep("const centerOf = c => c.kind === 'crab' ?", "const centerOf = c => c.kind === 'dolphin' ? new THREE.Vector3(c.x, c.y, c.z) : c.kind === 'crab' ?");
rep("const radiusOf = c => c.kind === 'crab' ?", "const radiusOf = c => c.kind === 'dolphin' ? .65*c.baseScale : c.kind === 'crab' ?");
rep("  else if(c.kind === 'crab'){ burst(", "  else if(c.kind === 'dolphin'){ burst(centerOf(c), 0xdff4ff, 22, 3.5); Snd.sfx('splash'); for(let i=0;i<3;i++) dropItem('fish', c.x, WATER, c.z, true); }      // イルカ: 魚肉を3つ落とす\n  else if(c.kind === 'crab'){ burst(");
rep("c.kind === 'crab' ? CRAB_SCORE :", "c.kind === 'crab' ? CRAB_SCORE : c.kind === 'dolphin' ? 0 :");
rep("if(c.kind === 'crab'){ c.aggro = 10; c.rest = 0; }", "if(c.kind === 'crab'){ c.aggro = 10; c.rest = 0; } if(c.kind === 'dolphin'){ c.fleeT = 6; c.state = 'swim'; }");
rep("crabs.filter(s=>s.dead), seaMobs.filter(s=>s.dead),", "crabs.filter(s=>s.dead), dolphins.filter(s=>s.dead), seaMobs.filter(s=>s.dead),");
rep("c.kind === 'crab' ? .75*c.baseScale :", "c.kind === 'dolphin' ? .6 : c.kind === 'crab' ? .75*c.baseScale :");
rep("    crabAll(dt, t);\n", "    crabAll(dt, t);\n    dolphinAll(dt, t);\n");
rep("ride.horse ? (ride.horse.ray ? 'G キーで降りる' : 'G キーで馬から降りる') : (horseNear() ?", "ride.horse ? (ride.horse.dolphin ? 'G キーでイルカから降りる' : ride.horse.ray ? 'G キーで降りる' : 'G キーで馬から降りる') : (!horseNear() && dolphinNear() ? (dolphinNear().tamed ? 'G キーでイルカに乗る' : inv.fish > 0 ? 'G キーで魚肉をあげる（ときどきなつく）' : '魚肉をあげるとイルカがなつくかも') : horseNear() ?");
rep("    const h = ride.horse, rx = Math.cos(player.yaw), rz = -Math.sin(player.yaw); let sg = 1;\n", `    const h = ride.horse, rx = Math.cos(player.yaw), rz = -Math.sin(player.yaw); let sg = 1;
    if(h.dolphin){ ride.horse = null; EYE = EYE_H; player.pos.x = h.x + rx*1.4; player.pos.z = h.z + rz*1.4; player.pos.y = Math.max(heightAt(player.pos.x, player.pos.z) + EYE, Math.min(player.pos.y, WATER + .15 + EYE)); player.vy = 0; fallPeak = null; h.state = 'wait'; h.t = 15; h.v = 0; toast('イルカから降りた（泳いで浮くには Space）'); return; }
`);
rep("const h = horseNear(); if(!h) return;\n  if(!h.ray && !h.tamed){ horseTame(h); return; }", `const h = horseNear() || dolphinNear(); if(!h) return;
  if(h.dolphin){
    if(!h.tamed){ dolphinTame(h); return; }
    ride.horse = h; EYE = 2.55; player.pos.set(h.x, Math.max(h.y + 1.35, heightAt(h.x, h.z) + 1.9), h.z); player.vy = 0; fallPeak = null; dolJump = false; h.state = 'ridden'; h.air = false;
    toast('イルカに乗った  W で泳ぐ・Shift で加速・Space で浮上、C で潜る・水面で W+Shift+Space でジャンプ  G で降りる'); splashFx(h.x, h.z, .8); return;
  }
  if(!h.ray && !h.tamed){ horseTame(h); return; }`);
rep("function toggleRide(){", "let dolJump = false;\nfunction toggleRide(){");
rep("const wading = !_cvDry && !(ride.horse && ride.horse.ray) &&", "const wading = !_cvDry && !(ride.horse && (ride.horse.ray || ride.horse.dolphin)) &&");
rep("const speed = ride.horse ? (ride.horse.ray ? (sprint ? 26 : 15) :", "const speed = ride.horse ? (ride.horse.dolphin ? (sprint ? 17 : 10) : ride.horse.ray ? (sprint ? 26 : 15) :");
rep("  if(ride.horse && ride.horse.ray){                                                                  // フライングレイに乗っている間は飛ぶ", `  if(ride.horse && ride.horse.dolphin){                                                               // イルカ: 水の中だけを泳ぐ。Space で浮上、C で潜る
    if(WATER - heightAt(player.pos.x, player.pos.z) < 1.1){ player.pos.x = nx - dx; player.pos.z = nz - dz; }
    const hi = WATER + 1.3, lo = Math.min(hi, heightAt(player.pos.x, player.pos.z) + 1.9), go = keys.KeyW || keys.ArrowUp;
    if(dolJump){ player.vy -= 15*dt; player.pos.y += player.vy*dt; if(player.vy < 0 && player.pos.y <= hi - .2){ dolJump = false; player.vy = -2; splashFx(player.pos.x, player.pos.z, 1); } }
    else {
      const pt = Math.abs(player.pitch) < .12 ? 0 : player.pitch - Math.sign(player.pitch)*.12, up = (keys.Space ? 1 : 0) - (keys.KeyC ? 1 : 0) + (go ? Math.max(-1.2, Math.min(1.2, pt*3)) : 0);
      player.vy += (up*5.5 - player.vy)*Math.min(1, dt*3); player.pos.y += player.vy*dt;
      if(player.pos.y >= hi){ player.pos.y = hi; if(keys.Space && sprint && go){ dolJump = true; player.vy = 8.5; splashFx(player.pos.x, player.pos.z, 1); } else player.vy = Math.min(0, player.vy); }
    }
    if(player.pos.y < lo){ player.pos.y = lo; if(player.vy < 0) player.vy = 0; }
    player.onGround = false; fallPeak = null; breathTick(dt); return;
  }
  if(ride.horse && ride.horse.ray){                                                                  // フライングレイに乗っている間は飛ぶ`);
fs.writeFileSync(f, h);
