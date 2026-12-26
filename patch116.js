// v6.9: 竹林にはモンスターが湧かない／村長のクエスト（ゴブリンの洞窟・魔女・カニの群れ・人食い熊）
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }

// ---- 竹林にはモンスターが湧かない ----
for(const s of ['return makeSlime(x,z);', 'return makeBoar(x,z);', 'return makeFlower(x,z);', 'return makeMatango(x,z);', 'return makeBear(x,z);', 'makeOni(x, z, vv); return; }', 'makeWitch(x, z); return; }'])
  rep(s, 'if(bambooAt(x,z) > 0) continue;\n      ' + s);
rep("if(Math.hypot(x-player.pos.x, z-player.pos.z) < NO_SPAWN || inVillage(x,z,45)) continue;", "if(Math.hypot(x-player.pos.x, z-player.pos.z) < NO_SPAWN || inVillage(x,z,45) || bambooAt(x,z) > 0) continue;");

// ---- 村長のクエスト ----
rep("function _sfChief(){", fs.readFileSync(path.join(__dirname, 'chief_quest.js'), 'utf8') + "\nfunction _sfChief(){");
rep("updateQuest(dt, playing && !bagOpen);", "updateQuest(dt, playing && !bagOpen); updateChiefQuest(dt, playing && !bagOpen);");
rep('html += `<button id="sfClose" style="${btn}">', 'html += cqTalkHtml(o, btn);\n  html += `<button id="sfClose" style="${btn}">');
rep("_negoWire(o);\n  const ir", "_negoWire(o); cqTalkWire(o);\n  const ir");
rep("hbCraftRow(); armorCraftRow(); fsCraftRow(); takoBagRow();", "hbCraftRow(); armorCraftRow(); fsCraftRow(); takoBagRow(); cqCraftPotion(document.getElementById('upg'));");
// 依頼のカニは侍が手を出さず、陸の奥でも追ってくる
rep("function _samHostiles(){ return [].concat(crabs, ", "function _samHostiles(){ return [].concat(crabs.filter(c=>!c.cq), ");
rep("(a, b)=> (crabOK(a, b) || (heightAt(a, b) > WATER - 1.1 && seaD(a, b) < 20)) && seaD(a, b) > -SAND_W - 16, player.pos)", "(a, b)=> c.cq ? heightAt(a, b) > WATER - 1.1 : (crabOK(a, b) || (heightAt(a, b) > WATER - 1.1 && seaD(a, b) < 20)) && seaD(a, b) > -SAND_W - 16, player.pos)");
// 人食い熊は足も速い
rep("_walled(b, p) ? 5.8 : 0", "_walled(b, p) ? (b.man ? 7.8 : 5.8) : 0");
// 地図: 依頼の洞窟
rep("// 自分（向きの矢印）", `if(inv.cq && inv.cq.q && inv.cq.q.type === 'goblin'){
    const q = inv.cq.q, sx = X(q.ex), sz = Z(q.ez);
    c.fillStyle = '#ffd24a'; c.strokeStyle = '#2a2000'; c.lineWidth = 3; c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.strokeText('！依頼の洞窟', sx, sz); c.fillText('！依頼の洞窟', sx, sz); c.textAlign = 'left';
  }
  // 自分（向きの矢印）`);
// ---- 鎧 ----
rep("function armorTick(){", fs.readFileSync(path.join(__dirname, 'yoroi.js'), 'utf8') + "function armorTick(){");
rep("const helm = !!(inv.helm && inv.helmOn), coat = !!(inv.coat && inv.coatOn), key = (helm ? 'h' : '') + (coat ? 'c' : '');", "const yo = !!(inv.yoroi && inv.yoroiOn), helm = !yo && !!(inv.helm && inv.helmOn), coat = !yo && !!(inv.coat && inv.coatOn), key = (helm ? 'h' : '') + (coat ? 'c' : '') + (yo ? 'y' : '');");
rep("if(coat) rig._armC = wearVest(rig);", "if(coat) rig._armC = wearVest(rig);\n    if(yo) rig._armC = wearYoroi(rig);");
rep("if(rig.hatObj) rig.hatObj.visible = !helm;", "if(rig.hatObj) rig.hatObj.visible = !helm && !yo;");
rep("if(i === 17 && (inv.helm || inv.coat)) return `${icoImg(inv.helm ? 'helmet' : 'coat')}${(inv.helm && inv.helmOn) || (inv.coat && inv.coatOn)", "if(i === 17 && (inv.helm || inv.coat || inv.yoroi)) return `${icoImg(inv.yoroi ? 'yoroi' : inv.helm ? 'helmet' : 'coat')}${(inv.yoroi && inv.yoroiOn) || (inv.helm && inv.helmOn) || (inv.coat && inv.coatOn)");
rep("if(i === 17 && (inv.helm || inv.coat)) return armorDetail();", "if(i === 17 && (inv.helm || inv.coat || inv.yoroi)) return armorDetail();");
rep("return `<h3>防具</h3>", "const yl = inv.yoroi ? `<div style=\"margin:6px 0\">鎧（頭・胴・腕を55%減）耐久 ${Math.ceil(inv.yoroiDur === undefined ? YOROI_DUR : inv.yoroiDur)}/${YOROI_DUR} ${inv.yoroiOn ? '<b>装備中</b>' : '外している'} <button data-arm=\"yoroi\">${inv.yoroiOn ? '外す' : '装備する'}</button></div>` : '';\n  return `<h3>防具</h3>");
rep("${line('helm', 'ヘルメット')}${line('coat', '毛皮の服')}", "${yl}${line('helm', 'ヘルメット')}${line('coat', '毛皮の服')}");
rep("else if(type === 'helmet'){", "else if(type === 'yoroi'){ o = yoroiModel(); rot = [.15,-.45,0]; }\n    else if(type === 'helmet'){");
// ---- 防具は、当たった部位を覆っているものだけが効く ----
{ const a = h.indexOf('function armorCut(dmg){'), b = h.indexOf('function armorMats(){', a);
  if(a < 0 || b < 0) throw new Error('armor section not found');
  h = h.slice(0, a) + `function hitPart(from){                                                    // 当たった部位: 頭・胴・腕・脚。小さな相手の攻撃は足もとに来やすい
  const small = from && (from.kind === 'slime' || from.kind === 'rabbit' || from.kind === 'crayfish' || from.kind === 'spider');
  const r = Math.random();
  if(small) return r < .6 ? 'legs' : r < .85 ? 'body' : 'arms';
  return r < .2 ? 'head' : r < .65 ? 'body' : r < .85 ? 'arms' : 'legs';
}
function armorPiece(part){                                                  // その部位を覆っている防具（鎧は頭・胴・腕、ヘルメットは頭、服は胴）
  if(inv.yoroi && inv.yoroiOn) return part === 'legs' ? null : 'yoroi';
  if(part === 'head' && inv.helm && inv.helmOn) return 'helm';
  if(part === 'body' && inv.coat && inv.coatOn) return 'coat';
  return null;
}
function armorCut(dmg, part){
  const p = armorPiece(part), k = p === 'yoroi' ? 1 - YOROI_CUT : p ? 1 - ARMOR_CUT : 1;
  return Math.round(dmg*k*10)/10;
}
var _noWear;                                                               // 落下などの、攻撃ではないダメージでは減らない
function armorWear(part){                                                   // 当たった部位の防具だけ、耐久が1減る
  if(_noWear) return;
  const k = armorPiece(part); if(!k) return;
  const max = k === 'yoroi' ? YOROI_DUR : ARMOR_DUR, d = (inv[k + 'Dur'] === undefined ? max : Math.ceil(inv[k + 'Dur'])) - 1; inv[k + 'Dur'] = d;
  if(d <= 0){ inv[k] = 0; inv[k + 'On'] = 0; delete inv[k + 'Dur']; Snd.sfx('rockBreak', .5); armorTick(); renderGear(); if(bagOpen) renderBag(); }
}
` + h.slice(b); }
rep("if(!raw){ dmg = armorCut(dmg); armorWear(); }", "if(!raw){ const part = _noWear ? 'legs' : hitPart(from); dmg = armorCut(dmg, part); armorWear(part); }");
rep("const cut = Math.round((1 - armorCut(10)/10)*100);", "");
rep("獣皮で作った防具。いま受けるダメージは ${cut}% 軽くなる（溺れたときは別）。", "当たった部位を覆っている防具だけが効く。");
rep("（20%減）耐久", "（${k === 'helm' ? '頭' : '胴'}を20%減）耐久");
rep("受けるダメージ20%減${has", "${id === 'craftHelm' ? '頭' : '胴'}へのダメージ20%減${has");
rep("toast(`${name}を作って身につけた（ダメージ20%減）`)", "toast(`${name}を作って身につけた`)");
fs.writeFileSync(f, h);
