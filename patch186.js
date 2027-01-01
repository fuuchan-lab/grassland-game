// v2.4.1: 巫女に捧げるレアな品（フクロウの羽・鬼の角・真珠）
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL patch186 anchor count ' + c + ' ' + a.slice(0,80)); t = t.split(a).join(b); }
const rare = fs.readFileSync(path.join(__dirname, 'rare_life.js'), 'utf8').replace(/\r\n/g, '\n');
rep("// --- 木・遺跡の壁や柱・家の壁を登る ---", rare + "// --- 木・遺跡の壁や柱・家の壁を登る ---");
rep("updateSticks(); updateApple(dt);", "updateSticks(); updateApple(dt); updateClams(dt); updateJade(dt);");
// 手に入れ方
rep("  o.state = 'dead'; o.vy = 0;\n", "  o.state = 'dead'; o.vy = 0;\n  gainRare('owlFeather', new THREE.Vector3(o.x, o.y + .6, o.z));\n");
rep("  if(o.corpse){ o.corpse.eater = null; o.corpse = null; }\n}", "  if(o.corpse){ o.corpse.eater = null; o.corpse = null; }\n  if(Math.random() < HORN_CHANCE) gainRare('oniHorn', new THREE.Vector3(o.x, o.y + 3.2, o.z));\n}");
rep("if(!tryTalk() && !tryHarvest() && !tryGrill()) tryOpenChest();", "if(!tryTalk() && !tryHarvest() && !tryGrill() && !tryJade() && !tryClam()) tryOpenChest();");
// バッグ（枠 34〜36）
rep("const SLOT_COUNT = 34;", "const SLOT_COUNT = 37;");
rep("  if(i === 33) return vgPeachSlot();\n", "  if(i === 33) return vgPeachSlot();\n  if(i >= 34) return rareBagSlot(i);\n");
rep("  if(i === 33) return inv.peach > 0 ?", "  if(i >= 34) return rareBagDetail(i);\n  if(i === 33) return inv.peach > 0 ?");
rep("selSlot === 33 ? 'peach' :", "selSlot >= 34 ? undefined : selSlot === 33 ? 'peach' :");
rep("'桃':'Peach',", "'桃':'Peach', 'フクロウの羽':'Owl feather', '鬼の角':'Oni horn', '真珠':'Pearl', '中は空だった':'Empty',");
rep("清めとお参りをすませて備えを分けると、神弓を持って仲間になる。", "手を清めて、めずらしい品を捧げると、神弓を持って仲間になる。");
fs.writeFileSync(f, t); console.log('OK');
