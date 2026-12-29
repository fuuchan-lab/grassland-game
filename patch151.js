// patch151: 端末ごとの負担を減らす（v1.8 -> v1.9）
//  ・大きなデータを必要なときに読む（asset_life.js。公開時に split_assets.js が assets/ に分け、sw.js が端末に保存する）
//  ・端末の速さに合わせた画質（quality_life.js）
//  ・設定画面の「画質」と Google ログインの説明は settings_life.js、ドライブの予備は cloud_life.js（patch119・120 が取り込む）
// 使い方: node patch151.js index.html   ※patch150適用済みに対して実行
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
const mod = n=> fs.readFileSync(path.join(__dirname, n), 'utf8');
rep("const GAME_VERSION = '1.8';", "const GAME_VERSION = '1.9';");
rep("    ['1.8',", "    ['1.9','2026-12-29','2回目からは端末に保存したデータで起動。端末の速さに合わせて画質を自動で調整（設定で変更可）','Starts from data stored on your device after the first visit. Graphics now adapt to your device (change it in Settings)'],\n    ['1.8',");
rep('<title>レイメイ紡険譚</title>', '<title>レイメイ紡険譚</title>\n<script>\n' + mod('asset_life.js') + '</script>');
// 版の確認: 番号が同じでも中身が違えば更新する。本体が動かないときも、新しい版を取りに行けるようにする
rep("if(!j || !j.version || !document.body || !newer(j.version, GAME_VERSION)) return;\n      var tried = null;",
    "var cur = '0'; try{ cur = GAME_VERSION; }catch(e){}\n      if(!j || !j.version || !document.body || !(newer(j.version, cur) || (window.__BUILD && j.build && j.build !== window.__BUILD && !newer(cur, j.version)))) return;\n      var id = j.version + (j.build ? '-' + j.build : ''), tried = null;");
rep("if(!started && tried !== j.version) go(j.version); else banner(j.version);", "if(!started && tried !== id) go(id); else banner(j.version, id);");
rep("  function banner(v){", "  function banner(v, id){");
rep("b.addEventListener('click', function(){ go(v); });", "b.addEventListener('click', function(){ go(id); });");
// 描画の用意
rep("const renderer = new THREE.WebGLRenderer({antialias:true});\nrenderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));",
    mod('quality_life.js') + "const renderer = new THREE.WebGLRenderer({antialias:_gq.mode !== 'low', powerPreference:_gq.mode === 'low' ? 'default' : 'high-performance'});      // GPU が2つある PC では、速いほうを使う");
rep("scene.add(sun); scene.add(sun.target);", "scene.add(sun); scene.add(sun.target); _gqInit();");
rep("scene.fog.near = underwater ? .5 : 40 + 20*DAY; scene.fog.far = underwater ? 20 : 140 + 48*DAY;", "scene.fog.near = underwater ? .5 : (40 + 20*DAY)*_gq.cur.fog; scene.fog.far = underwater ? 20 : (140 + 48*DAY)*_gq.cur.fog;");
rep("if(c.grass) c.grass.count = dd >= 2 ? c.grass.userData.far : dd === 1 ? c.grass.userData.mid : c.grass.userData.full;", "if(c.grass) c.grass.count = Math.ceil((dd >= 2 ? c.grass.userData.far : dd === 1 ? c.grass.userData.mid : c.grass.userData.full)*_gq.cur.grass);");
rep("  perfRender();\n}\nloop();", "  _gqTick(playing);\n  perfRender();\n}\nloop();");
rep("if(d > Math.min(lim, scene.fog.far + 5) ||", "if(d > Math.min(lim*_gq.cur.ob, scene.fog.far + 5) ||");
rep("if(d > Math.min(lim, fog) ||", "if(d > Math.min(lim*_gq.cur.ob, fog) ||");
// 人物モデルと魔女の声
rep(`    const bin = atob(s.textContent.trim()), u = new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i] = bin.charCodeAt(i); s.textContent = '';
    new THREE.GLTFLoader().parse(u.buffer, '',`, `    const parse = ab=> new THREE.GLTFLoader().parse(ab, '',`);
rep("e=>{ console.warn('VRM', e); if(--_vrm.pend <= 0) _vrm.done = true; });\n", `e=>{ console.warn('VRM', e); if(--_vrm.pend <= 0) _vrm.done = true; });
    if(s.dataset.src) ASSETS.bytes(s.dataset.src).then(parse).catch(e=>{ console.warn('VRM', e); if(--_vrm.pend <= 0) _vrm.done = true; });
    else { const bin = atob(s.textContent.trim()), u = new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i] = bin.charCodeAt(i); s.textContent = ''; parse(u.buffer); }
`);
rep("  const bin = atob(list[i]), u8 = new Uint8Array(bin.length); for(let k=0;k<bin.length;k++) u8[k] = bin.charCodeAt(k);\n  s.ctx.decodeAudioData(u8.buffer, buf=>{ _wvBuf[key] = buf; play(buf); }, ()=>{});",
    "  const asked = now;\n  ASSETS.bytes(list[i]).then(ab=> s.ctx.decodeAudioData(ab, buf=>{ _wvBuf[key] = buf; if(performance.now() - asked < 1200) play(buf); }, ()=>{})).catch(()=>{});      // 届くのが遅れたら、今回は鳴らさない");
// まとめて描く部品: 値は 0・1 と部品の番号だけなので、1頂点 24バイト → 8バイト（描かれる絵は同じ）
rep("out.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); out.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); out.setIndex(idx); return out;",
    "out.setAttribute('skinIndex', new THREE.BufferAttribute(meshes.length > 255 ? new Uint16Array(si) : new Uint8Array(si), 4)); out.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(sw), 4)); out.setIndex(idx); return out;");
fs.writeFileSync(f, t); console.log('OK');
