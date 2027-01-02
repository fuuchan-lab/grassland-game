// テストワールドだけ: シカと巫女のエッグ、「生物が気づく」の切りかえ
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL testpatch1 anchor count ' + c + ' ' + a.slice(0,90)); t = t.split(a).join(b); }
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
