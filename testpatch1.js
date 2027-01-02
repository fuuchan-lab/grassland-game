// テストワールドだけ: ニホンジカの群れ（deer_model.js、deer_life.js）、しゃがみ、テストワールドの道具の追加。ゴーサインが出たら patch にする
// 本編に入れるときは、末尾の「テストワールドの道具」の部分を除き、testworld.js の側に移す
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL testpatch1 anchor count ' + c + ' ' + a.slice(0,80)); t = t.split(a).join(b); }
const life = n=> fs.readFileSync(path.join(__dirname, n), 'utf8');
rep("function makeBoar(x, z){", life('deer_model.js') + life('deer_life.js') + "function makeBoar(x, z){");
rep("const centerOf = c => ", "const centerOf = c => c.kind === 'deer' ? new THREE.Vector3(c.x, c.y + .95*c.baseScale, c.z) : ");
rep("const radiusOf = c => ", "const radiusOf = c => c.kind === 'deer' ? .68*c.baseScale : ");
rep("rabbits.filter(s=>!s.dead), flowers.filter(s=>!s.dead), horses", "rabbits.filter(s=>!s.dead), deer.filter(s=>!s.dead), flowers.filter(s=>!s.dead), horses");
rep("spiders.filter(s=>s.dead), onis.filter(s=>s.dead));", "spiders.filter(s=>s.dead), onis.filter(s=>s.dead), deer.filter(s=>s.dead));");
rep("  else if(c.kind === 'spider') killSpider(c);", "  else if(c.kind === 'deer') killDeer(c);\n  else if(c.kind === 'spider') killSpider(c);");
rep("c.kind === 'mermaid' ? 55 :", "c.kind === 'mermaid' ? 55 : c.kind === 'deer' ? SCORE_DEER :");
rep("if(c.kind === 'boar'){ c.provoked = true;", "if(c.kind === 'deer') deerHurt(c); if(c.kind === 'boar'){ c.provoked = true;");
rep("updateSpiders(dt, t, playing && !bagOpen);", "updateSpiders(dt, t, playing && !bagOpen); deerTick(dt, t, playing && !bagOpen);");
rep("push(boars, .45); ", "push(boars, .45); push(deer, .4); ");
rep("push(boars, .7); ", "push(boars, .7); push(deer, .6); ");
rep("add(()=> boars, 110); ", "add(()=> boars, 110); add(()=> deer, 110); ");
rep("'ウサギ':'Rabbit',", "'ウサギ':'Rabbit', 'シカ':'Deer',");

// --- しゃがみ（Ctrl で切りかえ）。そのまま歩けるが遅くなる。敵と野生動物がプレイヤーに気づく距離が半分になる ---
// 押しっぱなしにしないのは、Ctrl を押しながら W で歩くと、ブラウザがタブを閉じるため（ページ側では止められない）
rep("let EYE_H = 1.55;", "const crouch = {on:false, k:0}, CROUCH_DROP = .55; const sneak = ()=> crouch.on ? .5 : 1; let EYE_H = 1.55;");
rep("if(!ride.horse) EYE = EYE_H; }", "if(!ride.horse) EYE = EYE_H - CROUCH_DROP*crouch.k; }");
rep("  syncEye();\n  // 急斜面は登れない", "  crouchStep(dt);\n  // 急斜面は登れない");
rep("function update(dt){\n  if(!playing || bagOpen) return;", `function crouchStep(dt){
  if(crouch.on && (ride.horse || pstat.dead || keys.Space || (!_cvDry && WATER - heightAt(player.pos.x, player.pos.z) > 1.0))) crouch.on = false;      // 乗る・跳ぶ・深い水では立つ
  const before = EYE; crouch.k += ((crouch.on ? 1 : 0) - crouch.k)*Math.min(1, dt*10); if(crouch.k < .005) crouch.k = 0;
  syncEye(); if(!ride.horse) player.pos.y += EYE - before;                                   // 足の位置はそのままで、目の高さだけ変える
}
addEventListener('keydown', e=>{
  if(e.key === 'Control' && !e.repeat && playing && !bagOpen && !pstat.dead && !ride.horse) crouch.on = !crouch.on;
  else if(e.ctrlKey && playing && ['KeyS', 'KeyD', 'KeyF', 'KeyG'].includes(e.code)) e.preventDefault();      // Ctrl を押したままの操作で、ブラウザの保存や検索が開かないように
});
addEventListener('beforeunload', e=>{ if(crouch.on && playing){ e.preventDefault(); e.returnValue = ''; } });      // しゃがみ中の Ctrl+W でいきなり閉じないように、確認を出す
function update(dt){
  if(!playing || bagOpen) return;`);
rep(": (sprint ? 11 : 6) * .85 * (wading ? .55 : 1);", ": (crouch.on ? 2.4 : (sprint ? 11 : 6) * .85) * (wading ? .55 : 1);");
rep("  if(lunge > 0){ thR += -.55*lunge;", "  if(crouch.k > 0){ const q = riding ? 0 : crouch.k; thR -= .95*q; thL -= .95*q; shR += 1.7*q; shL += 1.7*q; lean += .35*q; bob -= .4*q; }\n  if(lunge > 0){ thR += -.55*lunge;");
// 気づく距離（追いかけ始めてからは変えない。気づく前の距離だけ縮める）
rep("dp < DEER_SEE){", "dp < DEER_SEE*sneak()){");                                                                 // 鹿
rep("s.aggro = dp < (s.aggro ? 42 : 30) && !pstat.dead;", "s.aggro = dp < (s.aggro ? 42 : 30*sneak()) && !pstat.dead;");        // 骸骨
rep("if(dp < 16 && !pstat.dead)", "if(dp < 16*sneak() && !pstat.dead)");                                                 // イノシシ
rep("r.state !== 'flee' && r.state !== 'alert' && dp < 17 && !pstat.dead)", "r.state !== 'flee' && r.state !== 'alert' && dp < 17*sneak() && !pstat.dead)");      // ウサギ
rep("(dp < (s.aggro ? 34 : 20) || s.provoked && dp < 40)", "(dp < (s.aggro ? 34 : 20*sneak()) || s.provoked && dp < 40)");      // 花のモンスター
rep("(dp < (s.aggro ? 32 : 18) || (s.provoked && dp < 45)", "(dp < (s.aggro ? 32 : 18*sneak()) || (s.provoked && dp < 45)");      // ゴブリン
rep("const seeing = dp < (s.aggro ? 26 : 13);", "const seeing = dp < (s.aggro ? 26 : 13*sneak());");      // スライム
rep("d < (o.provoked ? 60 : 38);", "d < (o.provoked ? 60 : 38*sneak());");                                 // 魔女
rep("rP = o.provoked ? 40 : night ? 24 : 15,", "rP = o.provoked ? 40 : (night ? 24 : 15)*sneak(),");      // 鬼
rep("inWood && d < 26 && !pstat.dead", "inWood && d < 26*sneak() && !pstat.dead");                          // イービルオウル
rep("see = !pstat.dead && (d < 13 || (m.provoked && d < 24))", "see = !pstat.dead && (d < 13*sneak() || (m.provoked && d < 24))");      // マタンゴ
rep("(d < 11 || c.aggro > 0) && d < 40", "(d < 11*sneak() || c.aggro > 0) && d < 40");                      // ジャイアントクラブ
rep("const chase = inW && (d < 20 || (c.provoked && d < 36))", "const chase = inW && (d < 20*sneak() || (c.provoked && d < 36))");      // タコ
rep("(s.fleeT > 0 || d < 2.1) ? 'flee' : d < 5.5 ? 'threat' : 'wander'", "(s.fleeT > 0 || d < 2.1*sneak()) ? 'flee' : d < 5.5*sneak() ? 'threat' : 'wander'");      // ザリガニ
rep("see('player', player.pos.x, player.pos.z, 15);", "see('player', player.pos.x, player.pos.z, 15*sneak());");      // クマ
rep("(!turtle && !hira && d < 5 && !pstat.dead)", "(!turtle && !hira && d < 5*sneak() && !pstat.dead)");             // 海の魚
rep("if(dp < 28 && h.curCd <= 0", "if(dp < 28*sneak() && h.curCd <= 0");                                             // フライングレイ
rep("const see = !pstat.dead && d < 40", "const see = !pstat.dead && d < 40*sneak()");                                  // 人魚

// --- テストワールドの道具（本編には入れない） ---
// シカは1頭ずつ出す（押すたびに 雄→雌→子）。巫女のエッグを追加
rep("  {name:'ウサギ', c:'#f2e8e0',", `  {name:'シカ', c:'#b4703e', mk:(x, z)=> makeDeer(x, z, ['stag', 'doe', 'fawn'][TW.deerN++ % 3])},
  {name:'巫女', c:'#d8342a', mk:_twMiko},
  {name:'ウサギ', c:'#f2e8e0',`);
rep("const TW_EGGS = [", `function _twMiko(x, z){                                                                      // 神社のない場所に、仮の神社を立てたことにして出す
  const o = makeMiko({x:x + 2.6, z:z - 6, yaw:0, r:20}, 0); if(o){ o.x = o.tx = x; o.z = o.tz = z; o.g.position.set(x, heightAt(x, z), z); } return o;
}
const TW_EGGS = [`);
rep("const TW = {sel:0,", "const TW = {see:false, deerN:0, sel:0,");
rep("  for(const o of villagers) if(o.tw){ scene.remove(o.g); o.gone = true; }\n", "  for(const o of villagers) if(o.tw){ scene.remove(o.g); o.gone = true; }\n  for(const o of mikos) if(o.tw && !o.gone) removeVillager(o);\n");
rep("for(const L of [slimes, skeletons, boars, bears, matangos, rabbits, flowers, spiders, crayfish, goblins, onis, seaMobs, crabs, dolphins, witches, owls, mmAll()]){", "for(const L of [deer, slimes, skeletons, boars, bears, matangos, rabbits, flowers, spiders, crayfish, goblins, onis, seaMobs, crabs, dolphins, witches, owls, mmAll()]){");
// 追加した生物（シカ）も、ほかと同じくプレイヤーに気づかない。しゃがみと気づく距離を試すときだけ、ボタンで気づくようにできる
rep("if(skip && skip(...a)) return f.apply(this, a);", "if(TW.see || (skip && skip(...a))) return f.apply(this, a);");
rep("updateFlower = _twBlind(updateFlower);", "updateDeer = _twBlind(updateDeer); updateFlower = _twBlind(updateFlower);");
rep(`<button id="twClr">生物を全部消す</button>`, `<button id="twSee">生物が気づく: OFF</button><button id="twClr">生物を全部消す</button>`);
rep("  p.querySelector('#twClr').onclick = twClear;", "  p.querySelector('#twSee').onclick = e=>{ TW.see = !TW.see; e.target.textContent = '生物が気づく: ' + (TW.see ? 'ON' : 'OFF'); e.target.classList.toggle('on', TW.see); };\n  p.querySelector('#twClr').onclick = twClear;");
fs.writeFileSync(f, t); console.log('OK');
