// patch43: 村の家に布団を追加、F キーで7時間眠れる（そのあと7時間ぶんのクールダウン） (v3.0.9 -> v3.1)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b, cnt){ const n = h.split(a).length - 1; if(n !== (cnt || 1)) throw new Error('anchor x' + n + ': ' + a.slice(0, 90)); h = h.split(a).join(b); }
rep("const GAME_VERSION = '3.0.9';", "const GAME_VERSION = '3.1';");
rep("const roof = new THREE.Group(); roof.position.y = D.roofY + .1; g.add(roof);", "{ const fu = makeFuton(); fu.position.set(ix0 + 1.1, .18, iz0 + 2.35); g.add(fu); }      // 畳の座敷に布団\n  const roof = new THREE.Group(); roof.position.y = D.roofY + .1; g.add(roof);");
rep("(campHint() || rideHint()) : null;", "(campHint() || rideHint() || sleepHint()) : null;");
rep("if(e.code==='KeyF') tryOpenChest();", "if(e.code==='KeyF'){ if(!trySleep()) tryOpenChest(); }");
rep("updateVillagers(dt);", "updateVillagers(dt); updateSleep(dt);");
{
  const mod = fs.readFileSync(__dirname + '/sleep_life.js', 'utf8');
  const anchor = "addEventListener('keydown', e=>{ if(e.code === 'Digit1' || e.code === 'Numpad1') eat('meat');";
  const n = h.split(anchor).length - 1; if(n !== 1) throw new Error('module anchor x' + n);
  h = h.replace(anchor, () => mod + '\n' + anchor);
}
fs.writeFileSync(f, h);
