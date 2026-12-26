// v6.8.2 修正: 手に持つアイテムに、背景の半透明のもの（スライム・草・水）が重なって見える
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("renderer.render(scene, camera);", "vmFront(); renderer.render(scene, camera);");
rep("function trySleep(){", `// 手持ち（カメラの子）は、背景をすべて描いた後に、手前だけの深度の幅を使って描く。アイテム自体の前後関係は正しく保たれる
const _vmNear = r=>{ r.getContext().depthRange(0, .02); }, _vmBack = r=>{ r.getContext().depthRange(0, 1); };
function vmFront(){
  camera.traverse(o=>{
    if(o === camera || !o.material || o.userData.vm) return;
    o.userData.vm = 1; o.renderOrder = 999; const pre = o.onBeforeRender; o.onBeforeRender = function(r){ pre.apply(this, arguments); _vmNear(r); }; o.onAfterRender = _vmBack;
    for(const m of Array.isArray(o.material) ? o.material : [o.material]){ m.depthTest = true; m.transparent = true; m.needsUpdate = true; }
  });
}
function trySleep(){`);
fs.writeFileSync(f, h);
