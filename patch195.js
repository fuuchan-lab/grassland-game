// 長く歩くほど重くなるのを直す: 消えた生き物・家の形を手放す（gc_life.js）、離れた生き物の間引いた形を同じ種類で使い回す。画面が隠れたら音を止める。セーブできなかったときに知らせる（版は変えない）
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL patch195 anchor count ' + c + ' ' + a.slice(0,80)); t = t.split(a).join(b); }
// --- 使い終わった形を手放す（描き始める前に差し込む）---
rep("const renderer = new THREE.WebGLRenderer({antialias:_gq.mode", fs.readFileSync(path.join(__dirname, 'gc_life.js'), 'utf8') + "const renderer = new THREE.WebGLRenderer({antialias:_gq.mode");
rep("  for(const o of hid){ o.visible = true; o._pfH = false; } hid.length = 0;\n", "  for(const o of hid){ o.visible = true; o._pfH = false; } hid.length = 0;\n  _gcTick();\n");
// --- 間引いた形: 毛並みのあるクマなど、同じ形を使い回している部品は、1頭ごとに作らず共有する（大きさが近いものどうし）---
rep("function _clSet(r, far){", `var _clMemo = new WeakMap();
function _clShare(m){
  if(m.isSkinnedMesh) return _clGeo(m);                                       // まとめた部品は、1頭ごとの形
  let M = _clMemo.get(m.geometry); if(!M) _clMemo.set(m.geometry, M = new Map());
  m.updateWorldMatrix(true, false); const k = Math.round(Math.log(m.matrixWorld.getMaxScaleOnAxis())*4);
  let lo = M.get(k); if(!lo) M.set(k, lo = _clGeo(m)); return lo;
}
function _clSet(r, far){`);
rep("if(_clBudget <= 0){ done = false; continue; } _clBudget--; try{ U.clLo = _clGeo(m); }", "if(_clBudget <= 0){ done = false; continue; } _clBudget--; try{ U.clLo = _clShare(m); }");
rep("if(U.clLo && U.clLo !== U.clHi){ U.clLo.dispose(); U.clLo = null; }", "if(U.clLo && U.clLo !== U.clHi){ if(m.isSkinnedMesh) U.clLo.dispose(); U.clLo = null; }");
// --- 画面が隠れたら音を止め、戻ったら続ける（隠れている間は世界も止まっているのに、風の音だけが鳴り続けていた）---
rep("document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState === 'hidden' && playing) appSave(); });",
`document.addEventListener('visibilitychange', ()=>{
  if(!playing) return;
  if(document.visibilityState === 'hidden'){ appSave(); Snd.suspend(); }
  else { Snd.start(); addEventListener('pointerdown', ()=>{ if(playing) Snd.start(); }, {once:true, capture:true}); }      // 触るまで音を出せない端末（iPhone など）では、次に触ったときに出す
});`);
// --- 自動セーブが失敗したら知らせる（これまでは、黙って消えていた）---
rep("  saveGame();\n}\ndocument.addEventListener('visibilitychange'", "  if(!saveGame()) toast('セーブできませんでした（ブラウザの保存領域を確認してください）');\n}\ndocument.addEventListener('visibilitychange'");
fs.writeFileSync(f, t); console.log('OK');
