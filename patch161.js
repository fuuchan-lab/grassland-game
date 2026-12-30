// v2.2.3: スマホ用の画面に、視点の切り替え（👁）と、最初の画面に戻る（🏠）ボタン
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const n = t.split(a).length - 1; if(n !== 1){ console.log('FAIL patch161 anchor count', n, a.slice(0,80)); process.exit(1); } t = t.replace(a, ()=> b); }
rep("const GAME_VERSION = '2.2.2';", "const GAME_VERSION = '2.2.3';");
rep("['2.2.2','2026-12-30',", "['2.2.3','2026-12-30','スマホの画面に、視点を切り替える👁ボタンを足した。⏸は、最初の画面に戻る🏠ボタンにした。広範囲斬撃は、頭の上から弧を描いて下ろし、左から右へ水平に両手で切り抜けるようにした。剣を振ると髪がなびく。剣の刃を薄く鋭くした。手首が反対に折れないようにした。両手は雑巾を絞るように内へ絞る。目を閉じると、ふくらみのある自然なまぶたになる','Phone controls: added a 👁 button to change the view; the pause button is now a 🏠 button back to the title screen. The wide slash now comes down from overhead in an arc and cuts through level from left to right with both hands. Hair sways when you swing, the sword blade is thinner and sharper, wrists no longer bend backwards, both hands wring inward on the hilt, and closed eyes have natural rounded lids'],\n  ['2.2.2','2026-12-30',");
rep('<button class="tb sm" id="tpause" data-k="Escape">⏸</button>', '<button class="tb sm" id="tpause" data-k="Escape">🏠</button>\n    <button class="tb sm" id="tview" data-k="F3">👁</button>');
rep("#tbag,#tmap,#tpause,#tsnd{right:8px;", "#tbag,#tmap,#tpause,#tsnd,#tview{right:8px;");
rep("#tsnd{top:246px}", "#tsnd{top:246px}#tview{top:296px}\n  @media (max-height:500px){ body.ui-phone #tbag,body.ui-phone #tmap,body.ui-phone #tpause,body.ui-phone #tsnd,body.ui-phone #tview{top:92px} body.ui-phone #tview{right:8px} body.ui-phone #tsnd{right:58px} body.ui-phone #tpause{right:108px} body.ui-phone #tmap{right:158px} body.ui-phone #tbag{right:208px} }");
rep("[viewMode] + '　F3で切り替え'); }", "[viewMode] + (window.touchUi && touchUi.mode === 'phone' ? '' : '　F3で切り替え')); }");
// 広範囲斬り（剣の必殺技）も、振りかぶりは両手で
rep("const _BL2H = {kesa:1, ride1:1};", "const _BL2H = {kesa:1, ride1:1, sweep:1};");
rep("(p - .52)/.12", "(p - (_bl.name === 'sweep' ? .66 : .52))/.12");            // 広範囲斬撃は、切り抜けるまで両手
// 剣を振ると、髪が反対の向きになびく（hair_cut.js）
rep("function bladePose(rig, p, move, riding){", require('fs').readFileSync(require('path').join(__dirname, 'hair_cut.js'), 'utf8') + "function bladePose(rig, p, move, riding){");
rep("gripApply(playerRig, armed); gripRun(playerRig);", "gripApply(playerRig, armed); gripRun(playerRig); hairCut(playerRig, dt);");
// 剣の刃を、板ではなく薄く鋭い両刃に（sword_blade.js）
{ const a = t.indexOf("  // 刃: 先細りで先端が尖る。縁を面取りして光を拾う"), b = t.indexOf("  // 鍔: 刃のほうへ少し反った棒と", a); if(a < 0 || b < 0) throw new Error("FAIL patch161 sword"); t = t.slice(0, a) + require('fs').readFileSync(require('path').join(__dirname, 'sword_blade.js'), 'utf8') + t.slice(b); }
// まばたき: 目の穴をふさぐ、ふくらみのあるまぶた（eyelid.js）
{ const a = t.indexOf("function installBlink(rig, D, idx, pos, base, geo){"), b = t.indexOf("var _blinkT = 2.5", a); if(a < 0 || b < 0) throw new Error("FAIL patch161 blink"); t = t.slice(0, a) + require('fs').readFileSync(require('path').join(__dirname, 'eyelid.js'), 'utf8') + t.slice(b); }
fs.writeFileSync(f, t); console.log('OK');
