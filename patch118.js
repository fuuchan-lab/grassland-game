// v7.0: 二階建ての屋敷・一人一組の布団・夜の侍は半分・村の道・かがり火の位置・鍛冶場は茅葺きの家・畑の案山子
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
function repAll(a, b, want){ const n = h.split(a).length - 1; if(n !== want) throw new Error('anchor x' + n + ' (want ' + want + '): ' + a.slice(0, 80)); h = h.split(a).join(b); }

rep("function buildHouse(h){", fs.readFileSync(path.join(__dirname, 'village2.js'), 'utf8') + "\nfunction buildHouse(h){");

// ---- 屋敷を二階建てに ----
rep("kawara:{hx:6.8, hz:4.5, wallH:3.7, roofY:3.9}", "kawara:{hx:6.8, hz:4.5, wallH:5.9, roofY:6.1}");
rep("T = HOUSE_T, DW = HOUSE_DW, DH = HOUSE_DH;\n  const g = new THREE.Group(); g.position.set(h.x, h.y, h.z);", "T = HOUSE_T, DW = HOUSE_DW, DH = HOUSE_DH, ch = h.type === 'kawara' ? 3.06 : wh;\n  const g = new THREE.Group(); g.position.set(h.x, h.y, h.z);");
rep("box(.2, wh-.1, .2, HK.wood, sx*(hx-.2), .1+(wh-.1)/2, hz+1.45);", "box(.2, ch-.1, .2, HK.wood, sx*(hx-.2), .1+(ch-.1)/2, hz+1.45);");
rep("box(iw, .28, .26, HK.wood, 0, .1+wh-.2, z, g, false);", "box(iw, .28, .26, HK.wood, 0, .1+ch-.2, z, g, false);");
rep("box(.22, .26, 2*hz-2*T, HK.wood, x, .1+wh-.2, 0, g, false);", "box(.22, .26, 2*hz-2*T, HK.wood, x, .1+ch-.2, 0, g, false);");
rep("new THREE.CylinderGeometry(.018,.018, wh-1.05, 6), HK.iron); hang.position.set(ix, .1+wh-.34-(wh-1.05)/2, iz);", "new THREE.CylinderGeometry(.018,.018, ch-1.05, 6), HK.iron); hang.position.set(ix, .1+ch-.34-(ch-1.05)/2, iz);");
rep("luxuryInterior(g, hx, hz, T, ix0, iz0, wh, 1.3, -.9, box);", "{ luxuryInterior(g, hx, hz, T, ix0, iz0, ch, 1.3, -.9, box); mansionUpper(g, hx, hz, T, box); }");
rep("chest.g.position.set(lx, .14, lz);", "chest.g.position.set(lx, h.type === 'kawara' ? MF2 + .03 : .14, lz);");
rep("x:hd.cwx, z:hd.cwz, y:hd.h.y + .2, house:true", "x:hd.cwx, z:hd.cwz, y:hd.h.y + .2 + (hd.h.type === 'kawara' ? MF2*hd.h.s : 0), house:true");
rep("[DW,hx,hz-T,hz]];\n      for(let it=0; it<2; it++)", "[DW,hx,hz-T,hz]].concat(houseExtraRects(h, p, lx, lz));\n      for(let it=0; it<2; it++)");
rep("const _st = climbTopAt(player.pos.x, player.pos.z, 0), ground = ", "const _hf = houseFloorAt(player.pos.x, player.pos.z, player.pos.y - EYE), _st = climbTopAt(player.pos.x, player.pos.z, 0); let ground = ");
rep("Math.max(bedY, _st) : bedY)) + EYE;", "Math.max(bedY, _st) : bedY)) + EYE; if(_hf !== null) ground = Math.max(ground, _hf + EYE);");

// ---- 布団は一人に一組 ----
rep("const D = HOUSE_DIM[h.type], T = HOUSE_T, lx = -D.hx + T + 1.1, lz = -D.hz + T + 2.35, c = Math.cos(h.yaw), s = Math.sin(h.yaw);\n      out.push({x:h.x + (lx*c + lz*s)*h.s, z:h.z + (-lx*s + lz*c)*h.s, y:h.y});",
    "const c = Math.cos(h.yaw), s = Math.sin(h.yaw);\n      bedList(h).forEach((b, k)=>{ if(!bedTaken(h, k, null)) out.push({x:h.x + (b.lx*c + b.lz*s)*h.s, z:h.z + (-b.lx*s + b.lz*c)*h.s, y:h.y + (b.ly - .14)*h.s}); });");
rep("return {W1:_hw(o, 0, D.hz - 1.5), W2:_hw(o, ix0 + 2.9, .35), FT:_hw(o, ix0 + 1.1, iz0 + 2.35 + .95), T:_hw(o, ix0 + 2.2, -.2), B:_hw(o, -.4, D.hz - 2.3)};",
    "const bed = bedList(o.house)[o.bed || 0] || bedList(o.house)[0], at = (lx, lz, f)=> Object.assign(_hw(o, lx, lz), {f});\n  return {W1:at(0, D.hz - 1.5, .18), W2:at(ix0 + 2.9, .35, .18), FT:at(bed.lx, bed.lz + .95, bed.ly + .04), T:at(ix0 + 2.2, -.2, .18), B:at(-.4, D.hz - 2.3, .18), SB:at(STX0 - .2, 3.45, .18), ST:at(STX1 + .5, 3.45, MF2 + .04), LD:at(STX1 + .5, 1.9, MF2 + .04), up:bed.ly > 1};");
rep("function _vilEnter(o, instant){\n  const h = o.house, fy = h.y + .18*h.s, P = _hpts(o); o.mode = 'inside'; o.leaving = false; o.moving = false; o.sleeper = _vlR(o) < .6; o.idleW = 4 + Math.random()*8; o.slT = 0;",
    "function _vilEnter(o, instant){\n  const h = o.house; let sleeper = _vlR(o) < .6 || !!o.samurai, bk = 0;\n  if(sleeper){ const beds = bedList(h), order = beds.map((b, k)=> k).slice(1).concat(0); const free = order.find(k=> !bedTaken(h, k, o)); if(free === undefined) sleeper = false; else bk = free; }\n  o.bed = bk; o.sleeper = sleeper; o.mode = 'inside'; if(o.kat) o.kat.visible = false; o.fl = .18;\n  const P = _hpts(o); if(instant && sleeper) o.fl = P.FT.f; const fy = h.y + o.fl*h.s; o.leaving = false; o.moving = false; o.idleW = 4 + Math.random()*8; o.slT = 0;");
rep("o.q = o.sleeper ? [P.W1, P.W2, P.FT] : [P.W1, P.W2]; }", "o.q = o.sleeper ? (P.up ? [P.W1, P.SB, P.ST, P.LD, P.FT] : [P.W1, P.W2, P.FT]) : [P.W1, P.W2]; }");
rep("o.cy = h.y + .18*h.s; o.yaw = h.yaw; }\n  o.q = o.sleeper ? [P.W2, P.W1, {x:o.door.x, z:o.door.z}] : [P.W1, {x:o.door.x, z:o.door.z}];",
    "o.cy = h.y + (o.fl || .18)*h.s; o.yaw = h.yaw; }\n  o.q = !o.sleeper ? [P.W1, {x:o.door.x, z:o.door.z}] : (o.fl || 0) > 1 ? [P.LD, P.ST, P.SB, P.W1, {x:o.door.x, z:o.door.z}] : [P.W2, P.W1, {x:o.door.x, z:o.door.z}];");
rep("function _vilInside(o, dt){\n  const h = o.house, fy = h.y + .18*h.s,", "function _vilInside(o, dt){\n  const h = o.house, fy = h.y + (o.fl || .18)*h.s,");
rep("const st = Math.min(dd, 1.3*dt); o.x += dx/dd*st;", "const st = Math.min(dd, 1.3*dt); if(p.f !== undefined) o.fl = (o.fl || .18) + (p.f - (o.fl || .18))*st/dd; o.x += dx/dd*st;");

// ---- 夜に見張る侍は半分 ----
rep("if(o.samurai){ o.rolled = true; o.stayOut = true; o.nt1 = -1; o.nt2 = -2; o.kat = buildKatana(); o.kat.visible = false; o.g.add(o.kat); o.sheath = _samSheath(); o.g.add(o.sheath.g); }",
    "o.house = h; if(o.samurai){ o.guard = _vlResidents(v).filter(r=> r.samurai).findIndex(r=> r.idx === i) % 2 === 0; o.kat = buildKatana(); o.kat.visible = false; o.g.add(o.kat); o.sheath = _samSheath(); o.g.add(o.sheath.g); }\n  if(o.guard){ o.rolled = true; o.stayOut = true; o.nt1 = -1; o.nt2 = -2; }");
rep("o.rolled = true; o.stayOut = _vlR(o) < .14; if(!o.stayOut) _vilEnter(o, true); }", "o.rolled = true; o.stayOut = !o.samurai && _vlR(o) < .14; if(!o.stayOut) _vilEnter(o, true); }");
rep("if(o.samurai){ _samUpdate(o, dt); continue; }", "if(o.samurai && (o.guard || (o.mode === 'day' && !(tod > o.nt1 || tod < o.nt2)))){ _samUpdate(o, dt); continue; }");
rep("else if(!o.rolled){ o.rolled = true; o.stayOut = _vlR(o) < .14; }", "else if(!o.rolled){ o.rolled = true; o.stayOut = !o.samurai && _vlR(o) < .14; }");

// ---- 村の道 ----
rep("const paths = houses.map(h=>{ const dz = (HOUSE_DIM[h.type].hz + 2.4)*h.s; return {ax:mx, az:mz, bx:h.x + dz*Math.sin(h.yaw), bz:h.z + dz*Math.cos(h.yaw)}; });", "const paths = _vilRoads(mx, mz, houses);");
rep("for(const s of v.paths){ const ex = s.bx-s.ax, ez = s.bz-s.az, t = Math.min(1, Math.max(0, ((x-s.ax)*ex + (z-s.az)*ez)/(ex*ex+ez*ez))); const d = Math.hypot(x-s.ax-ex*t, z-s.az-ez*t); if(d < m) m = d; }",
    "for(const s of v.paths){ if(Math.abs(x-s.ax) > 26 || Math.abs(z-s.az) > 26) continue; const ex = s.bx-s.ax, ez = s.bz-s.az, t = Math.min(1, Math.max(0, ((x-s.ax)*ex + (z-s.az)*ez)/(ex*ex+ez*ez || 1))); const d = Math.hypot(x-s.ax-ex*t, z-s.az-ez*t) - ((s.w || 1.4) - 1.4); if(d < m) m = d; }");
rep("c.fillStyle = '#7a6347'; c.fillRect(0,0,64,128);", "c.fillStyle = '#b09a76'; c.fillRect(0,0,64,128);\n  for(const u of [20, 44]){ c.fillStyle = 'rgba(90,70,48,.35)'; c.fillRect(u - 3, 0, 6, 128); }");
{ const a = h.indexOf('function buildVillagePaths(v){'), b = h.indexOf('scene.add(grp); return grp;', a); if(a < 0 || b < 0) throw new Error('paths builder not found');
  h = h.slice(0, a) + `function buildVillagePaths(v){
  const grp = new THREE.Group(), pos = [], uv = [], idx = [];
  for(const sg of v.paths){
    const len = Math.hypot(sg.bx-sg.ax, sg.bz-sg.az); if(len < .1) continue;
    const dx = (sg.bx-sg.ax)/len, dz = (sg.bz-sg.az)/len, W = sg.w || 1.4, ext = W*.45, L = len + ext*2, N = Math.max(2, Math.ceil(L/1.2)), base = pos.length/3;
    for(let i=0;i<=N;i++){
      const d = -ext + L*i/N, x = sg.ax + dx*d, z = sg.az + dz*d;
      for(const k of [-1, 0, 1]){ const px = x - dz*k*W, pz = z + dx*k*W; pos.push(px, heightAt(px,pz)+.1, pz); uv.push((k+1)/2, d/3); }
      if(i>0) for(let k=0;k<2;k++){ const a = base + (i-1)*3 + k; idx.push(a, a+3, a+1, a+1, a+3, a+4); }
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv,2)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, PATH_MAT); m.receiveShadow = true; m.renderOrder = 1; grp.add(m);
  ` + h.slice(b); }
rep("const PATH_MAT = new THREE.MeshLambertMaterial({map:PATH_TEX, transparent:true,", "const PATH_MAT = new THREE.MeshLambertMaterial({map:PATH_TEX, side:THREE.DoubleSide, transparent:true,");

// ---- かがり火は建物から離す ----
rep("for(let k=0;k<10 && houseDist(x,z) < 5;k++){ x += gx*1.5; z += gz*1.5; }", "{ const fs_ = _fireSpot(x, z); if(!fs_) continue; x = fs_.x; z = fs_.z; }");

// ---- 鍛冶場は茅葺きの家のそば ----
rep("v._fg[i] = _sfForge(v, v.houses[i % v.houses.length]);", "const th = v.houses.filter(q=> q.type !== 'kawara'); if(th.length) v._fg[i] = _sfForge(v, th[i % th.length]);");

// ---- 畑の案山子 ----
rep("others.push({x, z, W}); _sfMakeField(v, x, z, yaw, kindA ? 'carrot' : 'corn', W, D, R);", "others.push({x, z, W}); _sfMakeField(v, x, z, yaw, kindA ? 'carrot' : 'corn', W, D, R).grp.add(_scarecrow(x, z, yaw));");

// ---- 建造物の質感 ----
rep("const box = (w,hh,d, mat, x,y,z, parent, shadow)=> put(new THREE.BoxGeometry(w,hh,d), mat, x,y,z, parent, shadow);\n  const wy = .1 + wh/2;", "const box = (w,hh,d, mat, x,y,z, parent, shadow)=> put(_uvBox(w,hh,d,mat), mat, x,y,z, parent, shadow);\n  const wy = .1 + wh/2;");
rep("dark = _sfLam(0x2f3036), stone = _sfLam(0x77736c), box = ", "dark = _sfLam(0x2f3036), stone = HK.stone, box = ");
// 遺跡の石組み: 石ごとの色むら・目地・角の光と影・ひび・苔
{ const a = h.indexOf("c.fillStyle = base; c.fillRect(0,0,256,256);"), b = h.indexOf("const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(.25,.25)", a); if(a < 0 || b < 0) throw new Error('ruin tex not found');
  h = h.slice(0, a) + `c.fillStyle = base; c.fillRect(0,0,256,256);
    for(let y=0;y<256;y+=64){ const off = (y/64%2)*64; for(let x=off-128; x<256; x+=128){
      c.fillStyle = Math.random() < .5 ? 'rgba(70,50,30,' + rndS(.02,.16) + ')' : 'rgba(255,245,220,' + rndS(.02,.14) + ')'; c.fillRect(x+2,y+2,124,60);
      c.fillStyle = 'rgba(255,250,235,.35)'; c.fillRect(x+2,y+2,124,3); c.fillStyle = 'rgba(40,26,14,.3)'; c.fillRect(x+2,y+57,124,5);
      c.fillStyle = 'rgba(45,32,20,.7)'; c.fillRect(x,y,128,2); c.fillRect(x,y,2,64); } }
    for(let i=0;i<spots*22;i++){ c.fillStyle = 'rgba(' + (Math.random()<.5?'60,40,25':'255,235,205') + ',' + rndS(.05,.3) + ')'; c.fillRect(rndS(0,256), rndS(0,256), rndS(1,3), rndS(1,3)); }
    c.strokeStyle = 'rgba(50,34,20,.55)'; c.lineWidth = 1; for(let i=0;i<9;i++){ let x = rndS(0,256), y = rndS(0,256); c.beginPath(); c.moveTo(x,y); for(let k=0;k<5;k++){ x += rndS(-9,9); y += rndS(2,11); c.lineTo(x,y); } c.stroke(); }
    for(let i=0;i<14;i++){ const x = rndS(0,256), y = Math.floor(rndS(0,4))*64 + rndS(48,64); for(let k=0;k<14;k++){ c.fillStyle = 'rgba(80,110,50,' + rndS(.08,.28) + ')'; c.beginPath(); c.arc(x + rndS(-14,14), y + rndS(-5,3), rndS(1,4), 0, 6.3); c.fill(); } }
    ` + h.slice(b); }
rep("wallMat:new THREE.MeshLambertMaterial({map:tex('#b98a6c', 70)}), stoneMat:new THREE.MeshLambertMaterial({map:tex('#cdb48c', 50)}),",
    "wallMat:_ruinStone(tex('#b98a6c', 70)), stoneMat:_ruinStone(tex('#cdb48c', 50)),");
rep("floorMat:new THREE.MeshLambertMaterial({map:tex('#a39d90', 60)})", "floorMat:_ruinStone(tex('#a39d90', 60))");

// ---- 茅葺きの家の内装違い ----
rep("  const roof = new THREE.Group(); roof.position.y = D.roofY + .1; g.add(roof);", "  if(h.type !== 'kawara') thatchDecor(g, h, ix1, iz0, wh, put, box);\n  const roof = new THREE.Group(); roof.position.y = D.roofY + .1; g.add(roof);");

// ---- 茅葺きの家のかまどは外 ----
rep("  // かまど（土間）と、奥の箪笥\n  box(1.3, .8, .9, HK.stone, ix0+.85, .5, hz-T-.7, g, true);\n  for(const dx of [-.28,.28]){",
    "  // かまど（屋敷は土間、茅葺きの家は外）と、奥の箪笥\n  if(h.type !== 'kawara') outdoorKamado(g, hx, put, box); else box(1.3, .8, .9, HK.stone, ix0+.85, .5, hz-T-.7, g, true);\n  if(h.type === 'kawara') for(const dx of [-.28,.28]){");
rep("if(Math.abs(lx) < D.hx + .8 && ", "if(lx < D.hx + .8 && lx > -D.hx - (h.type === 'kawara' ? .8 : 2.4) && ");
rep("if(h.type !== 'kawara' || p !== player.pos) return [];", "if(h.type !== 'kawara') return [[-HOUSE_DIM[h.type].hx - 1.65, -HOUSE_DIM[h.type].hx - .65, .25, 1.75]];\n  if(p !== player.pos) return [];");

// ---- 鶏小屋・鶏・卵 ----
rep("const targetsList = ()=> bedSheep.filter(k=>!k.dead)", "const targetsList = ()=> chickens.filter(k=>!k.dead).concat(bedSheep.filter(k=>!k.dead))");
rep("const centerOf = c => ", "const centerOf = c => c.kind === 'chicken' ? new THREE.Vector3(c.x, c.y + .3*c.baseScale, c.z) : ");
rep("const radiusOf = c => ", "const radiusOf = c => c.kind === 'chicken' ? .24*c.baseScale : ");
rep("else if(c.kind === 'bedsheep'){ burst(centerOf(c), 0xf4efe2, 26, 3); Snd.sfx('hit'); }", "else if(c.kind === 'bedsheep'){ burst(centerOf(c), 0xf4efe2, 26, 3); Snd.sfx('hit'); }\n  else if(c.kind === 'chicken'){ burst(centerOf(c), 0xf4efe2, 16, 2.4); Snd.sfx('hit'); dropItem('meat', c.x, c.y + .4, c.z, false); }");
rep("const pts = c.kind === 'bedsheep' ? 0 : ", "const pts = c.kind === 'bedsheep' || c.kind === 'chicken' ? 0 : ");
rep("if(c.kind === 'bedsheep' && c.follow <= 0) c.fleeT = 4;", "if(c.kind === 'bedsheep' && c.follow <= 0) c.fleeT = 4;\n  if(c.kind === 'chicken'){ c.fleeT = 3; c.t = 0; }");
rep("updateBedSheepAll(dt, t, playing && !bagOpen);", "updateBedSheepAll(dt, t, playing && !bagOpen); updateChickens(dt, t, playing && !bagOpen);");
rep("_sfPlaceFields(v);\n}", "_sfPlaceFields(v);\n  _placeCoops(v);\n}");
rep("if(fsClick()) return;\n  if(inv.bowEq) return;", "if(fsClick()) return;\n  if(eggThrow()) return;\n  if(inv.bowEq) return;");
rep("inv.takoOn = 0; inv.jade = 0;", "inv.takoOn = 0; inv.jade = 0; inv.egg = 0;");
rep("corn:'トウモロコシ', camp:'焚き火', tako:'タコ足'}", "corn:'トウモロコシ', camp:'焚き火', tako:'タコ足', egg:'卵'}");
rep("'apple','carrot','corn','camp','tako'].concat(fsOrder())", "'apple','carrot','corn','camp','tako','egg'].concat(fsOrder())");
rep("camp:()=>hbCampModel()}[id];", "camp:()=>hbCampModel(), egg:()=>buildEgg()}[id];");
rep("else if(type === 'corn'){ o = _sfCornItem(); rot = [.3,.4,-.8]; }", "else if(type === 'corn'){ o = _sfCornItem(); rot = [.3,.4,-.8]; }\n    else if(type === 'egg'){ o = buildEgg(); rot = [0,0,-.35]; }");
rep("if(i === 29 && inv.jade > 0) return `<img", "if(i === 27 && inv.egg > 0) return `${icoImg('egg')}<span class=\"cnt\">${inv.egg}</span>`;\n  if(i === 29 && inv.jade > 0) return `<img");
rep("if(i === 29 && inv.jade > 0) return `<h3>", "if(i === 27 && inv.egg > 0) return `<h3>卵 <small style=\"font-size:13px;opacity:.8\">×${inv.egg}</small></h3>`;\n  if(i === 29 && inv.jade > 0) return `<h3>");
rep("id = selSlot >= 18 ? fsSlotId(selSlot) : map[selSlot];", "id = selSlot === 27 ? 'egg' : selSlot >= 18 ? fsSlotId(selSlot) : map[selSlot];");

// ---- 七輪と焼き魚 ----
rep("  if(h.hay){ const hs = put(HG.hay,", "  if(hasShichirin(h)) buildShichirin(g, h, put, box);\n  if(h.hay){ const hs = put(HG.hay,");
rep("inv.jade = 0; inv.egg = 0;", "inv.jade = 0; inv.egg = 0; inv.yaki = 0; HEAL.yaki = 3; FOODNAME.yaki = '焼き魚';");
rep("if(!tryTalk() && !tryHarvest()) tryOpenChest();", "if(!tryTalk() && !tryHarvest() && !tryGrill()) tryOpenChest();");
rep("questHint() || sleepHint() || vilHint()", "questHint() || grillHint() || sleepHint() || vilHint()");
rep("updateChickens(dt, t, playing && !bagOpen);", "updateChickens(dt, t, playing && !bagOpen); if(playing && !bagOpen) updateGrills(dt);");
rep("tako:'タコ足', egg:'卵'}", "tako:'タコ足', egg:'卵', yaki:'焼き魚'}");
rep("'camp','tako','egg'].concat(fsOrder())", "'camp','tako','egg','yaki'].concat(fsOrder())");
rep("['meat','fish','potion','apple','carrot','corn','tako'].indexOf(id)", "['meat','fish','potion','apple','carrot','corn','tako','yaki'].indexOf(id)");
rep("egg:()=>buildEgg()}[id];", "egg:()=>buildEgg(), yaki:()=>buildGrilledFish()}[id];");
rep("else if(type === 'egg'){ o = buildEgg(); rot = [0,0,-.35]; }", "else if(type === 'egg'){ o = buildEgg(); rot = [0,0,-.35]; }\n    else if(type === 'yaki'){ o = buildGrilledFish(); rot = [.9,.3,.2]; }");
rep("if(i === 27 && inv.egg > 0) return `${icoImg('egg')}", "if(i === 28 && inv.yaki > 0) return `${icoImg('yaki')}<span class=\"cnt\">${inv.yaki}</span>`;\n  if(i === 27 && inv.egg > 0) return `${icoImg('egg')}");
rep("if(i === 27 && inv.egg > 0) return `<h3>", "if(i === 28 && inv.yaki > 0) return `<h3>焼き魚 <small style=\"font-size:13px;opacity:.8\">×${inv.yaki}</small></h3><ul><li>食べると体力 <b>+3</b></li></ul><button id=\"yakiEatBtn\">食べる</button>`;\n  if(i === 27 && inv.egg > 0) return `<h3>");
rep("function bagExtraWire(i){ _bookWire();", "function bagExtraWire(i){ _bookWire(); const yq = document.getElementById('yakiEatBtn'); if(yq) yq.onclick = ()=> eat('yaki');");
rep("id = selSlot === 27 ? 'egg' : ", "id = selSlot === 27 ? 'egg' : selSlot === 28 ? 'yaki' : ");

// ---- 道に沿って歩く ----
rep("o.mode = 'goHome'; o.stage = 0; o.tx = o.home.x; o.tz = o.home.z; o.moving = true; o.wait = 0;", "o.mode = 'goHome'; o.stage = 0; if(o.scared > 0){ o.tx = o.home.x; o.tz = o.home.z; o.moving = true; o.nav = null; } else vilGo(o, o.home); o.wait = 0;");
rep("if(!o.moving && !o._fl){ o.moving = true; o.tx = o.stage === 0 ? o.home.x : o.door.x; o.tz = o.stage === 0 ? o.home.z : o.door.z; }", "if(!o.moving && !o._fl) vilGo(o, o.stage === 0 ? o.home : o.door);");
rep("if(o.ght > 100){", "if(o.ght > 180){");
rep(": _vlSpot(o.v); o.tx = p.x; o.tz = p.z; o.moving = true; }", ": _vlSpot(o.v); vilGo(o, p); }");
rep("if(dd < (o.chat ? .12 : .35)){ if(o.mode === 'goHome'){", "if(dd < (o.chat ? .12 : .35) && vilNext(o)){} else if(dd < (o.chat ? .12 : .35)){ if(o.mode === 'goHome'){");
rep("const p = _vlSpot(v); S.tx = p.x; S.tz = p.z; S.mv = true; }", "const p = _vlSpot(v); S.route = roadRoute(v, o.x, o.z, p.x, p.z); const w = S.route.shift(); S.tx = w.x; S.tz = w.z; S.mv = true; }");
rep("if(dd < .4){ S.mv = false; S.wait = 2 + Math.random()*7; }", "if(dd < .4){ if(S.route && S.route.length){ const w = S.route.shift(); S.tx = w.x; S.tz = w.z; } else { S.mv = false; S.wait = 2 + Math.random()*7; } }");
rep("} else if(T){\n    const d = Math.hypot(T.x - o.x, T.z - o.z), rad", "} else if(T){\n    S.mv = false;\n    const d = Math.hypot(T.x - o.x, T.z - o.z), rad");

// ---- 建物・かがり火・道・井戸は水にかからない場所へ ----
rep("return lo < WATER+.5 || hi-lo > 1.4 ? null : {x, z, y:sum/5};", "return lo < WATER+.5 || hi-lo > 1.4 || !dryAround(x, z, d0 > 0 && houses.length < mansions ? 15 : 10.5) ? null : {x, z, y:sum/5};");
rep("if(_houseClear(px, pz) >= 5.5) return {x:px, z:pz};", "if(_houseClear(px, pz) >= 5.5 && dryAround(px, pz, 1.5)) return {x:px, z:pz};");
rep("var root = cell(cx, cz);", "for(var w0=0;w0<N;w0++) if(!block[w0] && wetAt(px(w0), pz(w0))) block[w0] = 1;\n  var root = cell(cx, cz);");
rep("for(let k=0;k<12 && houseDist(x,z) < 6.5;k++){ x += 1.6*Math.cos(k*.9); z += 1.6*Math.sin(k*.9); }", "for(let k=0;k<40 && (houseDist(x,z) < 6.5 || !dryAround(x, z, 3));k++){ x += 1.6*Math.cos(k*.9); z += 1.6*Math.sin(k*.9); }\n  if(!dryAround(x, z, 3)) return;");

// ---- 馬のリメイク（鞍はそのまま使う） ----
{ const a = h.indexOf('function buildHorse(blaze, socks){'), b = h.indexOf('function makeHorse(x, z, vid){', a); if(a < 0 || b < 0) throw new Error('horse not found');
  const old = h.slice(a, b), s0 = old.indexOf('const saddle = new THREE.Group()'), s1 = old.indexOf('// --- 尾:', s0); if(s0 < 0 || s1 < 0) throw new Error('saddle not found');
  const saddle = "{ const el = (par, rx,ry,rz, x,y,z, mat)=>{ const m = new THREE.Mesh(SKSPH, mat); m.scale.set(rx,ry,rz); m.position.set(x,y,z); par.add(m); return m; };\n  " + old.slice(s0, s1) + "  }";
  h = h.slice(0, a) + fs.readFileSync(path.join(__dirname, 'horse.js'), 'utf8').replace('/*SADDLE*/', () => saddle) + '\n' + h.slice(b); }

rep("const GAME_VERSION = '6.9.1';", "const GAME_VERSION = '7.0';");
fs.writeFileSync(f, h);
