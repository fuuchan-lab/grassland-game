// v6.7: タコ足の先にアイテム・レベルアップ（体力強化）の見直し・出現位置の近くに遺跡
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '6.6.2';", "const GAME_VERSION = '6.7';");

// ---- タコ足を着けている間は、持ち物を足の先に ----
rep("hold.add(grip); hold.position.x = -.065;", "grip.name = 'grip'; hold.add(grip); hold.position.x = -.065;");
rep("_tkObj.position.set(0, 0, 0); _tkObj.quaternion", "_tkObj.userData.tip = new THREE.Vector3(.1, H + .6 + k, .05); _tkObj.position.set(0, 0, 0); _tkObj.quaternion");
rep("function takoToggle(){", `function takoHold(){
  const on = !!inv.takoOn, S = playerRig && playerRig.by && playerRig.by.sword;
  if(S){ if(!S.userData.home) S.userData.home = S.position.clone();
    const grip = S.getObjectByName('grip'); if(grip) grip.visible = !(on && _tkObj);
    if(on && _tkObj){ const p = _tkObj.userData.tip; S.position.set(p.x, p.y*_tkObj.scale.y, p.z).applyQuaternion(_tkObj.quaternion); }      // 三人称: 足の先
    else S.position.copy(S.userData.home);
    if(_hbRig) _hbRig.position.copy(S.position); }
  for(const c of heldKatana.children) if(c.geometry && c.geometry.parameters && c.geometry.parameters.radius === .036) c.visible = !on;      // 刀のこぶしは隠す
  if(_hbCam) _hbCam.position.set(.34, -.3, -.7);
  if(on && _tkFP && viewMode === 0){ const o = _tkFP.userData.o, q = _tkFP.position, s = _tkFP.scale;                                          // 一人称: 足の先
    const x = q.x + (.1 - o[0])*s.x, y = q.y + (-.13 - o[1])*s.y, z = q.z + (-.96 - o[2])*s.z;
    for(const w of [heldSword, heldKatana]) w.position.set(x, y, z).add(new THREE.Vector3(0, .11*w.scale.y, 0).applyQuaternion(w.quaternion));      // 握りを足の先に合わせる
    if(_hbCam) _hbCam.position.set(x, y, z); }
}
function takoToggle(){`);
rep('  renderer.render(scene, camera);', '  takoHold();\n  renderer.render(scene, camera);');

// ---- 体力の強化: 1回目 200pt で +2、2回目 400pt で +3、3回目からは 800pt で +5 ----
rep('const score = {pts:0}, up = {pts:0}, HP_COST = 100, W_COST = 200;', 'const score = {pts:0}, up = {pts:0, hpN:0}, W_COST = 200;\nconst hpStep = ()=> [[200, 2], [400, 3]][up.hpN] || [800, 5];            // [必要ポイント, 増える体力]');
rep('const canHp = ()=> up.pts >= HP_COST,', 'const canHp = ()=> up.pts >= hpStep()[0],');
rep('if((before < HP_COST && up.pts >= HP_COST) ||', 'if((before < hpStep()[0] && up.pts >= hpStep()[0]) ||');
rep('if(!canHp()) return; up.pts -= HP_COST; pstat.maxHp++; pstat.hp = Math.min(pstat.maxHp, pstat.hp + 1);', 'if(!canHp()) return; const [cost, add] = hpStep(); up.pts -= cost; up.hpN++; pstat.maxHp += add; pstat.hp = Math.min(pstat.maxHp, pstat.hp + add);');
rep('<small>＋1 に ${HP_COST} ポイント</small></span><button id="upHp" ${canHp() ? \'\' : \'disabled\'}>＋1 強化（${HP_COST}pt）</button>', '<small>＋${hpStep()[1]} に ${hpStep()[0]} ポイント</small></span><button id="upHp" ${canHp() ? \'\' : \'disabled\'}>＋${hpStep()[1]} 強化（${hpStep()[0]}pt）</button>');
rep('pts:score.pts, up:up.pts, chests:', 'pts:score.pts, up:up.pts, hpN:up.hpN, sruin:START_RUIN, chests:');
rep('score.pts = d.pts; up.pts = d.up;', 'score.pts = d.pts; up.pts = d.up; up.hpN = d.hpN || 0;');

// ---- はじめての出現位置から100m以内に、必ず遺跡を置く ----
rep("let RUINS_ON = false;", "var START_RUIN = null;                                                   // 出現位置の近くに足した遺跡（保存する）\nlet RUINS_ON = false;");
rep("const out = [RUIN], ccx = Math.floor(x/CELL), ccz = Math.floor(z/CELL);", "const out = START_RUIN ? [RUIN, START_RUIN] : [RUIN], ccx = Math.floor(x/CELL), ccz = Math.floor(z/CELL);");
rep('updateChunks(START.x, START.z, 1e9);', `START_RUIN = SAVE ? (SAVE.sruin || null) : (()=>{
  if(ruinsNear(START.x, START.z).some(u=> Math.hypot(u.x - START.x, u.z - START.z) <= 100)) return null;      // もう近くにある
  const make = (x, z, y)=>({x, z, y:Math.max(y, WATER + 1.5), yaw:Math.atan2(START.x - x, START.z - z), id:'start'});
  let spare = null;
  for(let i=0;i<4000;i++){
    const a = Math.random()*6.283, r = 36 + Math.random()*56, x = START.x + Math.cos(a)*r, z = START.z + Math.sin(a)*r, y = heightAt(x, z);
    if(y < WATER + .2 || villagesNear(x, z).some(v=> Math.hypot(x - v.x, z - v.z) < v.r + 30)) continue;
    if(!spare) spare = make(x, z, y);
    if(hillMask(x, z) > .3 || riverLat(x, z) < RIVER_W + 14 || pondD(POND, x, z) < POND.r + 14 || seaD(x, z) > -20) continue;
    let lo = 1e9, hi = -1e9; for(let u=-1;u<=1;u++) for(let v=-1;v<=1;v++){ const g = heightAt(x + u*13, z + v*13); lo = Math.min(lo, g); hi = Math.max(hi, g); }
    if(hi - lo > 3.2) continue;
    return make(x, z, (lo + hi)/2);
  }
  return spare || make(START.x + 45, START.z, heightAt(START.x + 45, START.z));
})();
updateChunks(START.x, START.z, 1e9);`);
fs.writeFileSync(f, h);
