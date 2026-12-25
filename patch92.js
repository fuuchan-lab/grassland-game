// patch92: プレイヤー・魔女・村人を身長そのままで1頭身減らす / 村人の簡易モデルを削除 (v6.5.3 -> v6.5.4)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '6.5.3';", "const GAME_VERSION = '6.5.4';");

// 頭を大きくして体を少し縮める（[頭の倍率, 全身の倍率]。身長は変わらない）。組み立てと着せ替えの準備が終わってから掛ける
rep("function buildPlayerRig(D){", "function _headRatio(rig, sex){ const k = sex === 'male' ? [1.203, .968] : [1.197, .969]; rig.by.head.scale.setScalar(k[0]); rig.root.scale.setScalar(k[1]); }\nfunction buildPlayerRig(D){");
rep("t; applyLook(playerRig);", "t; applyLook(playerRig); _headRatio(playerRig, skinId);");
rep("applyLook(r); return r; })());", "applyLook(r); _headRatio(r, id); return r; })());");
rep("o.g.rotation.order = 'YXZ'; o.g.position.set(x, o.y, z); scene.add(o.g); witches.push(o); return o;", "_headRatio(o.rig, 'female'); o.g.rotation.order = 'YXZ'; o.g.position.set(x, o.y, z); scene.add(o.g); witches.push(o); return o;");
// 村人（笠・袴などを付けたあとで掛ける）
rep("return {g, vrm:true, bones, rest:src.userData.rest, female, vrole:role};",
  "const hr = female ? [1.2, .976] : [1.187, .98], hd = bones['J_Bip_C_Head']; if(hd){ hd.scale.multiplyScalar(hr[0]); root.scale.multiplyScalar(hr[1]); }\n  return {g, vrm:true, bones, rest:src.userData.rest, female, vrole:role};");

// 簡易モデルの村人は使わない: 人型モデルが読み込めてから村人を出す
const a = h.indexOf(", elder = role === 'chief' || (!vm && Math.random() < .18), m = vm || buildVillager("), b = h.indexOf(", h = spec ? spec.house :", a);
if(a < 0 || b < 0) throw new Error('makeVillager');
h = h.slice(0, a) + ", elder = role === 'chief', m = vm, sc = role === 'chief' ? .95 : role === 'smith' ? 1.02 : spec && spec.samurai ? 1.03 : 1" + h.slice(b);
rep("!_vilPop.has(v.id) && _vrm.done){", "!_vilPop.has(v.id) && _vrm.man && _vrm.wom){");
rep("v._rs[k].t <= 0 && _vrm.done &&", "v._rs[k].t <= 0 && _vrm.man && _vrm.wom &&");
const s = h.indexOf('function buildVillager(female, elder, topHex){'), e = h.indexOf('\n}\n', s);
if(s < 0 || e < 0) throw new Error('buildVillager');
h = h.slice(0, s) + h.slice(e + 3);
if(h.includes('buildVillager(')) throw new Error('buildVillager is still referenced');
fs.writeFileSync(f, h);
