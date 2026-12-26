// patch120: 設定画面（アカウントの切り替え・日本語/English・PC/スマホ画面の切り替え）と、スマホ（縦画面）用の操作 (v7.1 -> v7.2)
// 使い方: node patch120.js index.html   ※patch119適用済みに対して実行。i18n_life.js / touch_life.js / settings_life.js が同じフォルダに必要
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
const mod = n => fs.readFileSync(path.join(__dirname, n), 'utf8');
rep("const GAME_VERSION = '7.1';", "const GAME_VERSION = '7.2';");
// クラウドの部品（patch119）の直後に、言語・スマホ操作・設定画面を入れる（この順に読み込む）
rep("  wire(); restore(); render(); loadGis();\n})();", "  wire(); restore(); render(); loadGis();\n})();\n" + mod('i18n_life.js') + "\n" + mod('touch_life.js') + "\n" + mod('settings_life.js'));
rep('.cloud .cloudst.err{color:#ff9a8a;opacity:1}', `.cloud .cloudst.err{color:#ff9a8a;opacity:1}
  #setpanel{position:fixed;inset:0;display:none;align-items:center;justify-content:center;z-index:60;background:rgba(5,10,8,.6);backdrop-filter:blur(3px);color:#fff;text-align:left;cursor:default}
  #setpanel .sbox{width:min(480px,92vw);max-height:90vh;overflow:auto;background:linear-gradient(#26352a,#18221b);border:1px solid #fff4;border-radius:14px;padding:18px 20px;box-sizing:border-box}
  #setpanel h2{margin:0 0 8px;font-size:20px;letter-spacing:.1em}
  #setpanel h3{margin:14px 0 6px;font-size:14px;opacity:.85;border-top:1px solid #fff2;padding-top:10px}
  #setpanel .sbtns{display:flex;flex-wrap:wrap;gap:8px}
  #setpanel button,#setbtn{font:inherit;font-size:14px;padding:7px 14px;border-radius:10px;border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.1);color:#fff;cursor:pointer}
  #setpanel button.on{background:rgba(255,255,255,.88);color:#234;font-weight:700}
  #setpanel .snote{margin:6px 0 0;font-size:12px;opacity:.8;line-height:1.6}
  #setpanel .snote.err{color:#ff9a8a;opacity:1}
  #setpanel #setclose{display:block;margin:16px auto 0}
  #setbtn{margin:4px 0 8px}
  #touch{display:none;position:fixed;inset:0;z-index:15;pointer-events:none;-webkit-user-select:none;user-select:none;touch-action:none}
  #touch *{-webkit-tap-highlight-color:transparent}
  #tjoy{position:absolute;left:22px;bottom:70px;width:120px;height:120px;border-radius:50%;background:rgba(255,255,255,.14);border:2px solid rgba(255,255,255,.4);pointer-events:auto;touch-action:none}
  #tknob{position:absolute;left:36px;top:36px;width:48px;height:48px;border-radius:50%;background:rgba(255,255,255,.5);box-shadow:0 2px 8px #0006;pointer-events:none}
  .tb{position:absolute;pointer-events:auto;touch-action:none;font:700 20px system-ui;color:#fff;border-radius:50%;border:2px solid rgba(255,255,255,.55);background:rgba(20,30,20,.45);width:60px;height:60px;padding:0;text-shadow:0 1px 3px #000}
  .tb.on{background:rgba(255,255,255,.55);color:#123}
  #tatk{right:20px;bottom:70px;width:92px;height:92px;font-size:36px}
  #tjump{right:122px;bottom:58px}
  #tuse{right:20px;bottom:174px;width:56px;height:56px}
  #tspe{right:92px;bottom:160px;width:50px;height:50px;font-size:17px}
  #tbag,#tmap,#tpause,#tsnd{right:8px;width:44px;height:44px;font-size:20px}
  #tbag{top:96px}#tmap{top:146px}#tpause{top:196px}#tsnd{top:246px}
  #tg,#tt{bottom:204px;width:44px;height:44px;font-size:16px}
  #tg{left:22px}#tt{left:76px}
  body.ui-phone #hud{font-size:12px;top:8px;left:8px}
  body.ui-phone #score{font-size:16px;top:8px;right:10px}
  body.ui-phone #score b{font-size:22px}
  body.ui-phone #hp{left:8px;bottom:auto;top:62px;font-size:12px}
  body.ui-phone #hp .meter{width:170px;height:13px}
  body.ui-phone #gear{left:8px;bottom:auto;top:98px;font-size:12px}
  body.ui-phone #hotbar{pointer-events:auto!important;z-index:16!important}
  body.ui-phone #toast{font-size:14px;max-width:88vw;white-space:normal;text-align:center;border-radius:18px}
  body.ui-phone #overlay .keys{display:none}
  body.ui-phone #overlay .card{padding:12px;max-width:94vw}
  body.ui-phone #creator .cpanel,body.ui-phone #designer .cpanel{top:auto;width:100%;height:58vh;padding:14px 14px 24px}
  body.ui-phone #bag .panel{padding:12px;width:96vw}
  body.ui-phone #bag .slots{grid-template-columns:repeat(5,1fr)}`);
fs.writeFileSync(f, t);
