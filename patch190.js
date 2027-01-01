// v2.4.3: 視点を切り替えた瞬間の停止をなくす（三人称で使う描画の準備を、一人称のうちに済ませる）。拡大時の画質は quality_life.js
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL patch190 anchor count ' + c + ' ' + a.slice(0,60)); t = t.split(a).join(b); }
rep("  _gqTick(playing);\n  perfRender();", "  _gqTick(playing);\n  viewWarm(t);\n  perfRender();");
rep("function updatePlayerRig(dt, t){", `let _warmKey = '', _warmN = 0;
function viewWarm(t){                                                  // 姿が変わったら、三人称（背後・正面）を1回だけ裏で描いておく。直後に本来の画面を描くので見えない
  if(++_warmN % 30 || viewMode !== 0 || creatorOpen) return;
  const key = [skinId, outfitId, playerRig.root.uuid, playerRig.root.children.length, _vrm.done].join();
  if(key === _warmKey) return; _warmKey = key;
  viewMode = 1; waRestore(playerRig); updatePlayerRig(.016, t); waTick(playerRig); armorTick();
  const cam = camera.clone(), sy = Math.sin(player.yaw), cy = Math.cos(player.yaw);
  for(const sg of [1, -1]){ cam.position.set(player.pos.x + sy*3.2*sg, player.pos.y + .15, player.pos.z + cy*3.2*sg); cam.lookAt(player.pos.x, player.pos.y - .3, player.pos.z); renderer.shadowMap.needsUpdate = true; renderer.render(scene, cam); }
  viewMode = 0; playerRig.root.visible = false; renderer.shadowMap.needsUpdate = true;
}
function updatePlayerRig(dt, t){`);
rep("const GAME_VERSION = '2.4.2';", "const GAME_VERSION = '2.4.3';");
rep("['2.4.2','2027-01-01',", "['2.4.3','2027-01-01','一人称と三人称を初めて切り替えたときに一瞬止まるのを改善。指やブラウザで拡大したときの画質を改善。','Removed the freeze when first switching views. Sharper picture when zoomed in'],\n    ['2.4.2','2027-01-01',");
fs.writeFileSync(f, t); console.log('OK');
