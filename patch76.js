// patch76: 川と池の小魚(ウグイ・オイカワ・フナ)・海の魚の落とし物・鳥の作り直し (v5.6 -> v5.7)
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
function cut(from, to, body){ const i = h.indexOf(from), j = h.indexOf(to, i + 1); if(i < 0 || j < 0 || h.indexOf(from, i + 1) >= 0) throw new Error('cut: ' + from.slice(0, 60)); h = h.slice(0, i) + body + h.slice(j); }
rep("const GAME_VERSION = '5.6';", "const GAME_VERSION = '5.7';");

// ---- 海の魚の落とし物: アジ・サバ 0〜1、ヒラメ・タイ 1〜2 ----
rep("const n = 1 + Math.floor(Math.random()*2);\n  for(let i=0;i<n;i++){\n    if(turtle)", "const n = c.sp === 'aji' || c.sp === 'saba' ? Math.floor(Math.random()*2) : 1 + Math.floor(Math.random()*2);\n  for(let i=0;i<n;i++){\n    if(turtle)");

// ---- 川と池の小魚 ----
rep("const koi = [];", "const koi = [], rfish = [];\nconst RFISH_SCORE = 20;");
rep("  waterMat.uniforms.uTime.value += dt;", "  updateRFish(dt, t);\n  waterMat.uniforms.uTime.value += dt;");
rep("function spawnChunkKoi(cx, cz, key){", "function spawnChunkKoi(cx, cz, key){ spawnChunkRFish(cx, cz, key);");
rep("for(const f of koi) if(f.chunkKey === c.key && !f.gone)", "removeRFish(c.key);\n  for(const f of koi) if(f.chunkKey === c.key && !f.gone)");
rep("if(c.kind === 'sea'){ damageSea(c, dmg); return; }", "if(c.kind === 'sea'){ damageSea(c, dmg); return; }\n  if(c.kind === 'rfish'){ damageRFish(c, dmg); return; }");
rep("concat(koi.filter(k=>!k.dead))", "concat(koi.filter(k=>!k.dead)).concat(rfish.filter(k=>!k.dead && !k.gone))");
rep("const centerOf = c => ", "const centerOf = c => c.kind === 'rfish' ? new THREE.Vector3(c.x, c.y, c.z) : ");
rep("const radiusOf = c => ", "const radiusOf = c => c.kind === 'rfish' ? .3 : ");
rep("p.y += c.kind === 'matango'", "p.y += c.kind === 'rfish' ? .25 : c.kind === 'matango'");
rep("koi.filter(k=>k.dead),", "koi.filter(k=>k.dead), rfish.filter(k=>k.dead),");

// ---- 体力と攻撃力: プレイヤー初期体力20、クマ5、カニ5、鬼15 ----
rep("const pstat = {hp:10, maxHp:10,", "const pstat = {hp:20, maxHp:20,");
rep("Math.floor((pstat.maxHp - 10)/2)", "Math.floor((pstat.maxHp - 20)/2)");                 // 落下の強さは初期体力が基準
rep("const data = {v:1, seed:SEED,", "const data = {v:2, seed:SEED,");
rep("pstat.maxHp = d.maxHp; pstat.hp = Math.max(1, d.hp);", "const add = d.v < 2 ? 10 : 0; pstat.maxHp = d.maxHp + add; pstat.hp = Math.max(1, d.hp + add);");      // 前のセーブは体力を10足して引き継ぐ
rep("BEAR_ATK = 4,", "BEAR_ATK = 5,");
rep("const CRAB_ATK = 3,", "const CRAB_ATK = 5,");
rep("ONI_ATK = 10,", "ONI_ATK = 15,");

rep("MATANGO_ATK = 2,", "MATANGO_ATK = 3,");
rep("name:'スライム', kind:'slime', hp:9, maxHp:9,", "name:'スライム', kind:'slime', hp:10, maxHp:10,");

// ---- 防具の耐久: 皮の防具は200 ----
rep("if(!raw) dmg = armorCut(dmg);", "if(!raw){ dmg = armorCut(dmg); armorWear(); }");
rep("ARMOR_CUT = .2;", "ARMOR_CUT = .2, ARMOR_DUR = 200;");
rep("pstat.inv = 0; hurtPlayer(dmg); toast('落下ダメージ", "pstat.inv = 0; _noWear = 1; hurtPlayer(dmg); _noWear = 0; toast('落下ダメージ");

// ---- 地上の生物は、標的を追っているときだけ水に入る ----
rep("function hurtPlayer(dmg, from, raw){", "function wadeOK(x, z, nx, nz, chasing){ const h = heightAt(nx, nz); return h > (chasing ? WATER - 1.1 : WATER + .25) || (h >= heightAt(x, z) && h > WATER - 2.5); }      // 水に残ったときは岸へ戻れる\nfunction hurtPlayer(dmg, from, raw){");
rep("if(heightAt(nx,nz) > WATER+.3){ s.x = nx; s.z = nz; }\n  }\n  const q", "if(wadeOK(s.x,s.z,nx,nz,s.aggro)){ s.x = nx; s.z = nz; }\n  }\n  const q");                     // 骸骨
rep("if(heightAt(nx,nz) > WATER+.3){ b.x = nx; b.z = nz; } else", "if(wadeOK(b.x,b.z,nx,nz,b.state === 'charge' || b.state === 'gore')){ b.x = nx; b.z = nz; } else");    // イノシシ
rep("s.tt = 0;\n  }\n  for(const tr of trees){ const dx = s.x-tr.x; if(dx > 3 || dx < -3) continue; const dz = s.z-tr.z, d = Math.hypot(dx,dz), m = tr.r + .5; if(d < m && d > 1e-3){ s.x = tr.x + dx/d*m; s.z = tr.z + dz/d*m; } }\n  const q = {x:s.x, z:s.z}; resolveRuin(q); s.x = q.x; s.z = q.z;\n  s.y = heightAt",
    "s.tt = 0;\n  }\n  for(const tr of trees){ const dx = s.x-tr.x; if(dx > 3 || dx < -3) continue; const dz = s.z-tr.z, d = Math.hypot(dx,dz), m = tr.r + .5; if(d < m && d > 1e-3){ s.x = tr.x + dx/d*m; s.z = tr.z + dz/d*m; } }\n  const q = {x:s.x, z:s.z}; resolveRuin(q); s.x = q.x; s.z = q.z;\n  /*flower*/ s.y = heightAt");
// 花とゴブリン
{ const from = "if(heightAt(nx,nz) > WATER+.3){ s.x = nx; s.z = nz; } else s.tt = 0;", parts = h.split(from); if(parts.length !== 3) throw new Error('anchor x' + (parts.length - 1) + ': flower/goblin'); h = parts.join("if(wadeOK(s.x,s.z,nx,nz,s.aggro)){ s.x = nx; s.z = nz; } else s.tt = 0;"); }

// ---- 鳥・蝶・フライングレイは水に潜らない ----
rep("    b.g.position.set(b.pos.x, b.pos.y + bob, b.pos.z);", "    { const fl = Math.max(heightAt(b.pos.x, b.pos.z), WATER);\n      if(b.state === 'walk' && fl === WATER){ b.state = 'fly'; b.timer = rndS(8,16); b.tgt.set(b.pos.x + rndS(-40,40), WATER + rndS(10,18), b.pos.z + rndS(-40,40)); }\n      if(b.state === 'fly') b.tgt.y = Math.max(b.tgt.y, WATER + 4);\n      if(b.state !== 'cling' && b.pos.y < fl + b.legH*b.sc) b.pos.y = fl + b.legH*b.sc; }\n    b.g.position.set(b.pos.x, b.pos.y + bob, b.pos.z);");
rep("const ground = heightAt(b.x,b.z);\n    const wob", "const ground = Math.max(heightAt(b.x,b.z), WATER);\n    const wob");

rep("if(ny > WATER+.3 && Math.abs(nx) < HALF-8 && Math.abs(nz) < HALF-8 && Math.abs(ny - s.y) < 1.2){", "if((ny > WATER+.25 || (s.aggro && ny > WATER-1.1) || (ny >= heightAt(s.x,s.z) && ny > WATER-2.5)) && Math.abs(nx) < HALF-8 && Math.abs(nz) < HALF-8 && Math.abs(ny - s.y) < 1.2){");      // スライム
rep("if(heightAt(nx,nz) > WATER+.2){ b.x = nx; b.z = nz; }", "if(wadeOK(b.x,b.z,nx,nz,b.state !== 'wander')){ b.x = nx; b.z = nz; }");      // クマ
rep("if(heightAt(nx,nz) > WATER+.3){ m.x = nx; m.z = nz; } else m.tt = 0;", "if(wadeOK(m.x,m.z,nx,nz,!pstat.dead && (Math.hypot(player.pos.x - m.x, player.pos.z - m.z) < 13 || m.provoked))){ m.x = nx; m.z = nz; } else m.tt = 0;");   // マタンゴ
rep("if(heightAt(nx,nz) > WATER + .25){ s.x = nx; s.z = nz; }", "if(wadeOK(s.x,s.z,nx,nz,!!s.target)){ s.x = nx; s.z = nz; }");      // クモ
rep("if(crabOK(nx, nz) && seaD(nx, nz) > -SAND_W - 16)", "if((crabOK(nx, nz) || (heightAt(nx, nz) > WATER - 1.1 && seaD(nx, nz) < 20)) && seaD(nx, nz) > -SAND_W - 16)");      // カニ（追跡中）
rep("ok = (a, b)=> heightAt(a, b) > WATER - .3 && !(houseDist(a, b) < 4.5);", "ok = (a, b)=> wadeOK(o.x, o.z, a, b, see) && !(houseDist(a, b) < 4.5);");      // 魔女
rep("ok = (a,b)=> heightAt(a,b) > WATER - 2 && !(houseDist(a,b) < 5.2);", "ok = (a,b)=> (o.state === 'chase' ? heightAt(a,b) > WATER - 2 : wadeOK(o.x, o.z, a, b, false)) && !(houseDist(a,b) < 5.2);");      // 鬼

// ---- 鳥: 見た目を作り直し、鳴き声を調整 ----
rep("b.open += (open - b.open)*Math.min(1, dt*12);", "b.open += (open - b.open)*Math.min(1, dt*12);\n  if(b.fold){ const f = b.open < .5; b.fold.visible = f; b.wl.visible = b.wr.visible = !f; }");
rep("function buildBird(kind){", "function _oldBuildBird(kind){");
cut("// シジュウカラ: さえずり", "// キツツキ（アカゲラ）:",
`// シジュウカラ: さえずり「ツツピー」「ツーピー」を3〜5回くり返す。地鳴きは「ジュクジュク」
      else if(kind === 'tit'){
        const r = Math.random(), f = rnd(3600,4100);
        if(r < .7){
          const three = Math.random() < .5, n = 3 + (Math.random()*3|0), sp = three ? .42 : .38;
          for(let i=0;i<n;i++){ const d = i*sp;
            if(three){ tone(f*1.22, f*1.18, .045, .075, 'sine', d); tone(f*1.22, f*1.18, .045, .075, 'sine', d+.075); tone(f, f*.97, .16, .11, 'sine', d+.15); }      // ツツピー
            else { tone(f*.9, f*.93, .13, .09, 'sine', d); tone(f*1.32, f*1.28, .12, .11, 'sine', d+.14); } }                                                          // ツーピー
        } else {
          let d = 0; for(let i=0;i<6;i++){ tone(f*1.1, f*.8, .03, .07, 'triangle', d); burst(.05, 4200, .07, 'bandpass', d+.01, 3); d += i % 2 ? .13 : .065; }              // ジュクジュク
        }
      }
      `);
cut("// カラス（ハシブトガラス）:", "      }    },\n    update(dt, t, info){",
`// カラス（ハシブトガラス）: にごらない、よく通る「カー、カー」
      else if(kind === 'crow'){
        const n = 2 + (Math.random()*3|0), f = rnd(600,700);
        for(let i=0;i<n;i++){
          const d = i*.6, L = rnd(.36,.46), one = (k, v, type)=>{ tone(f*k*.9, f*k*1.08, .07, v, type, d); tone(f*k*1.08, f*k*.86, L, v, type, d+.06); };
          one(1, .12, 'triangle'); one(2, .09, 'triangle'); one(3, .035, 'sine'); one(1, .035, 'sawtooth'); burst(L*.5, 1300, .018, 'bandpass', d, 2);
        }
      `);
cut("// キツツキ（アカゲラ）:", "// ドラミング:",
`// キツツキ（アカゲラ）: 短く鋭い「キョッ」を間をあけて。ときどき「ケレケレケレ」
      else if(kind === 'pecker'){
        if(Math.random() < .75){
          const n = 1 + (Math.random()*3|0); for(let i=0;i<n;i++){ const d = i*.55; tone(2300, 1650, .055, .16, 'triangle', d); tone(4600, 3300, .035, .04, 'sine', d); burst(.025, 2600, .1, 'bandpass', d, 3); }
        } else {
          for(let i=0;i<10;i++){ const d = i*.07, k = 1 - i*.012; tone(2400*k, 1900*k, .04, .1, 'triangle', d); tone(1200*k, 950*k, .04, .035, 'sawtooth', d); }
        }
      }
      `);

const mods = ['rfish.js', 'birds.js'].map(n=> fs.readFileSync(path.join(__dirname, n), 'utf8')).join('\n');
const k = h.lastIndexOf('</script>'); h = h.slice(0, k) + mods + '\n' + h.slice(k);
fs.writeFileSync(f, h);
