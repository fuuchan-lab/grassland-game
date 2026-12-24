// patch85: 三つ編みは前に垂らす / 村の茅葺きを倍に、屋敷は間隔を広く天井を高く / 取引は1〜1.5倍の値付けと値下げ交渉、リンゴは金貨50枚 (v6.4 -> v6.4.1)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
function cut(from, to, b){ const i = h.indexOf(from), j = h.indexOf(to); if(i < 0 || j < i || h.indexOf(from, i + 1) >= 0) throw new Error('range: ' + from.slice(0, 60)); h = h.slice(0, i) + b + h.slice(j); }
rep("const GAME_VERSION = '6.4';", "const GAME_VERSION = '6.4.1';");

// ---- 三つ編み: 耳の後ろから首の横を回って、胸の前に垂らす ----
cut("    for(let k=0;k<=NS;k++){ const t = k/NS, y = y0 - t*L", "    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal'",
`    const path = new THREE.CatmullRomCurve3([[.07, 1.535, -.085], [.112, 1.46, -.03], [.108, 1.39, .055], [.098, 1.30, .125], [.092, 1.19, .14], [.09, 1.08, .132]].map(p=> new THREE.Vector3(p[0], p[1], p[2])));
    const skinY = (from, y)=>{ const w = Math.max(0, Math.min(1, (y - 1.37)/.12)); for(let n=from;n<pos.length/3;n++){ si[n*4] = 2; si[n*4+1] = 1; sw[n*4] = w; sw[n*4+1] = 1 - w; } };      // 首から下は胴について動く（首を回しても胸から離れない）
    for(let k=0;k<=NS;k++){ const t = k/NS, c = path.getPointAt(t), taper = 1 - .5*Math.pow(t, 1.4), amp = .02*taper, ph = t*Math.PI*2*6, n0 = pos.length/3;       // 3本とも、位相をずらして左右に振れる
      for(let i=0;i<3;i++){ const a = ph + i*Math.PI*2/3, dx = Math.sin(a)*amp, dz = Math.cos(a)*amp*.55, tilt = Math.cos(a)*.55*taper;
        addBall(c.x + dx, c.y, c.z + dz, .0165*taper, .0235, .0155*taper, tilt); }
      skinY(n0, c.y); }
    const end = path.getPointAt(1);
    { const n0 = pos.length/3; addBall(end.x, end.y - .025, end.z, .014, .022, .013, 0); skinY(n0, end.y); }                  // 毛先
    const band = (c, r)=>{ const g = new THREE.TorusGeometry(r, .006, 6, 14).rotateX(Math.PI/2); const b = pos.length/3, tp = g.attributes.position, tn = g.attributes.normal; for(let i=0;i<tp.count;i++){ pos.push(c.x + tp.getX(i), c.y + tp.getY(i), c.z + tp.getZ(i)); nor.push(tn.getX(i), tn.getY(i), tn.getZ(i)); uvs.push(.02, .02); si.push(2, 1, 0, 0); sw.push(1, 0, 0, 0); } for(let i=0;i<g.index.count;i++) idx.push(b + g.index.getX(i)); skinY(b, c.y); };
    band(path.getPointAt(0), .03); band(new THREE.Vector3(end.x, end.y - .008, end.z), .016);
`);

// ---- 村: 茅葺きは倍、屋敷は先に広い間隔で建てる ----
cut("      const houses = [];\n      withChunkRng(cx, cz, 31,", "      if(houses.length >= 3){ let mx = 0, mz = 0;",
`      const houses = [], mansions = 3 + Math.floor(R(4)*3), thatch = n*2;                       // 屋敷 3〜5軒、茅葺き 16〜48軒
      withChunkRng(cx, cz, 31, ()=>{
        const site = d0 => {                                                                    // 建てられる場所か調べて、家の位置を返す（隣の区画の村と重ならないよう、区画の中だけ）
          const a = Math.random()*6.283, d = 6 + Math.sqrt(Math.random())*d0, x = px + Math.cos(a)*d, z = pz + Math.sin(a)*d;
          if(x < cx*CELL + 8 || x > (cx+1)*CELL - 8 || z < cz*CELL + 8 || z > (cz+1)*CELL - 8) return null;
          if(relief(x,z,true) > 1.6 || riverLat(x,z) < RIVER_W+14 || Math.hypot(x-SPAWN.x, z-SPAWN.z) < 30 || Math.hypot(x-RUIN.x, z-RUIN.z) < 35) return null;
          for(const p of pondsNear(x,z)) if(pondD(p, x, z) < p.r+12) return null;
          let lo = 1e9, hi = -1e9, sum = 0; for(const [ox,oz] of [[-5,-4],[5,-4],[-5,4],[5,4],[0,0]]){ const y = heightBase(x+ox, z+oz); lo = Math.min(lo,y); hi = Math.max(hi,y); sum += y; }
          return lo < WATER+.5 || hi-lo > 1.4 ? null : {x, z, y:sum/5};
        };
        const add = (p, type, sc)=>{ houses.push({x:p.x, z:p.z, y:p.y, yaw:Math.atan2(px-p.x, pz-p.z) + (Math.random()-.5)*.9, type, s:sc, hay:Math.random() < .5, chest:Math.random() < .5, potion:Math.random() < .3, id:'h'+key+'_'+houses.length}); };   // 玄関は集落の中心のほうを向く
        for(const gap of [58, 48, 40, 32]){                                                     // 屋敷どうしはできるだけ広く離す
          for(let tries=0; tries<500 && houses.length<mansions; tries++){ const p = site(45 + thatch*1.6); if(p && houses.every(o=> Math.hypot(o.x-p.x, o.z-p.z) >= gap)) add(p, 'kawara', 1.35 + Math.random()*.1); }
        }
        const nk = houses.length;
        for(let tries=0; tries<6000 && houses.length<nk+thatch; tries++){
          const p = site(40 + thatch*1.7); if(!p) continue;
          if(houses.every((o, i)=> Math.hypot(o.x-p.x, o.z-p.z) >= (i < nk ? 28 : 17))) add(p, Math.random() < .62 ? 'minka' : 'gassho', .85 + Math.random()*.25);
        }
        houses.slice(0, nk).forEach((hh, q)=>{ hh.hay = false; hh.chest = true; hh.potion = true; hh.rich = true; hh.chief = q === 0; });
      });
`);

// ---- 屋敷は天井を高く ----
rep("kawara:{hx:6.8, hz:4.5, wallH:2.5, roofY:2.7}", "kawara:{hx:6.8, hz:4.5, wallH:3.7, roofY:3.9}");

// ---- 取引: 値段は人ごとに金貨100〜150枚。交渉で10枚ずつ下がる（下限100）。断られたらその人とは終わり ----
rep("const _FA_TRADES = [",
`function _price(o){ return o._price || (o._price = 100 + 10*Math.floor(Math.random()*6)); }
function _negoBtn(o, btn){ return \`<button id="trNego" style="\${btn}" \${o._noNego || _price(o) <= 100 ? 'disabled' : ''}>値下げ交渉</button>\`; }
function _negoWire(o){ const b = document.getElementById('trNego'); if(b) b.onclick = ()=>{ if(o._noNego || _price(o) <= 100) return;
  if(Math.random() < .65){ o._price -= 10; _sfShow(o, \`「しょうがないな。金貨\${o._price}枚でいいよ」\`); } else { o._noNego = true; _sfShow(o, '「これ以上はまけられないね」'); } }; }
const _FA_TRADES = [`);
rep("{id:'faApple', label:'リンゴ10個 → 金貨5枚', ok:()=> (inv.apple || 0) >= 10, run:()=>{ inv.apple -= 10; inv.gold += 5; }},",
  "{id:'faApple', label:()=> 'リンゴ10個 → 金貨50枚', ok:()=> (inv.apple || 0) >= 10, run:()=>{ inv.apple -= 10; inv.gold += 50; }},");
rep("{id:'faCarrot', label:'金貨100枚 → ニンジン15本', ok:()=> inv.gold >= 100, run:()=>{ inv.gold -= 100; inv.carrot += 15; }},",
  "{id:'faCarrot', label:o=> `金貨${_price(o)}枚 → ニンジン15本`, ok:o=> inv.gold >= _price(o), run:o=>{ inv.gold -= _price(o); inv.carrot += 15; }},");
rep("{id:'faMeat', label:'金貨100枚 → 干し肉10個', ok:()=> inv.gold >= 100, run:()=>{ inv.gold -= 100; inv.meat += 10; }}];",
  "{id:'faMeat', label:o=> `金貨${_price(o)}枚 → 干し肉10個`, ok:o=> inv.gold >= _price(o), run:o=>{ inv.gold -= _price(o); inv.meat += 10; }}];");
rep("${t.ok() ? '' : 'disabled'}>${t.label}</button>`;", "${t.ok(o) ? '' : 'disabled'}>${t.label(o)}</button>`;\n  html += _negoBtn(o, btn);");
rep("onclick = ()=>{ if(!t.ok()) return; t.run(); renderGear();", "onclick = ()=>{ if(!t.ok(o)) return; t.run(o); renderGear();");
rep("  for(const t of _FA_TRADES) document.getElementById(t.id).onclick", "  _negoWire(o);\n  for(const t of _FA_TRADES) document.getElementById(t.id).onclick");
rep("can = inv.gold >= 100;", "can = inv.gold >= _price(o);");
rep("'刀を買う（金貨100枚）'}</button>`; }", "`刀を買う（金貨${_price(o)}枚）`}</button>`; if(!have) html += _negoBtn(o, btn); }");
rep("if(inv.katana || inv.gold < 100) return;\n    inv.gold -= 100;", "if(inv.katana || inv.gold < _price(o)) return;\n    inv.gold -= _price(o);");
rep("document.getElementById('sfClose').onclick = closeTalk;\n  const ir", "document.getElementById('sfClose').onclick = closeTalk;\n  _negoWire(o);\n  const ir");
rep("刀が欲しいなら、金貨100枚で打ってやろう」')", "刀が欲しいなら、金貨' + _price(o) + '枚で打ってやろう」')");
fs.writeFileSync(f, h);
