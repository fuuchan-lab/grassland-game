// patch42: 村人（NPC）を追加 (v3.0.8 -> v3.0.9)。見た目はVRM（man.glb / wom.glb、軽量化して埋め込み）
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b, cnt){ const n = h.split(a).length - 1; if(n !== (cnt || 1)) throw new Error('anchor x' + n + ': ' + a.slice(0, 90)); h = h.split(a).join(b); }
rep("const GAME_VERSION = '3.0.8';", "const GAME_VERSION = '3.0.9';");
rep("updateApple(dt); updateBustJiggle(dt);", "updateApple(dt); updateBustJiggle(dt); updateVillagers(dt);");
{
  const rd = n => fs.readFileSync(__dirname + '/' + n);
  const tag = '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>';
  const ins = tag + '\n<script>' + rd('GLTFLoader.js').toString('utf8') + '</script>\n<script>' + rd('SkeletonUtils.js').toString('utf8') + '</script>\n'
    + '<script type="text/plain" id="vrm_man">' + rd('man.glb').toString('base64') + '</script>\n<script type="text/plain" id="vrm_wom">' + rd('wom.glb').toString('base64') + '</script>';
  rep(tag, ins.split('$').join('$$'));
  const mod = fs.readFileSync(__dirname + '/villager_life.js', 'utf8');
  const anchor = "addEventListener('keydown', e=>{ if(e.code === 'Digit1' || e.code === 'Numpad1') eat('meat');";
  const n = h.split(anchor).length - 1; if(n !== 1) throw new Error('module anchor x' + n);
  h = h.replace(anchor, () => mod + '\n' + anchor);
}
fs.writeFileSync(f, h);
