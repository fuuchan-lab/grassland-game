// v6.8.1: タコ足は腕に着けていられるのが合計20分。過ぎると腐って消える
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
// 残り時間(秒)は inv.takoT。外しても減った分は戻らない（次に着けるのは同じ足）
rep("function takoToggle(){", `const TAKO_LIFE = 20*60;
function takoRot(dt, active){
  if(!inv.takoOn && !inv.tako) inv.takoT = 0;                 // 使いかけが残っていなければ、次は新しい足
  if(!active || !inv.takoOn) return;
  if(!(inv.takoT > 0)) inv.takoT = TAKO_LIFE;
  inv.takoT -= dt;
  if(inv.takoT <= 0){ inv.takoOn = 0; inv.takoT = 0; toast('タコ足は腐って消えた'); renderGear(); if(bagOpen) renderBag(); }
}
function takoToggle(){`);
rep("updateTakos(dt, t, playing && !bagOpen);", "takoRot(dt, playing && !bagOpen); updateTakos(dt, t, playing && !bagOpen);");
fs.writeFileSync(f, h);
