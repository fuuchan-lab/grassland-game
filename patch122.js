// patch122: ログイン中のボタンを、LeadLog と同じ見た目（アカウントの画像＋緑の縁の点滅）にし、押すとログアウトを確認する (v7.3 -> v7.4)
// 使い方: node patch122.js index.html   ※patch121適用済みに対して実行。動きは cloud_life.js / settings_life.js（patch119・120 が取り込む）
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '7.3';", "const GAME_VERSION = '7.4';");
rep('  #privlink{margin:4px 0 8px;font-size:12px}', `  .cloud button.gbtn,#setpanel button.gbtn{min-height:44px;border:1px solid #d5dbe3;background:#fff;color:#1f2937;border-radius:999px;padding:8px 14px 8px 10px;display:inline-flex;align-items:center;gap:7px;white-space:nowrap;text-align:left;box-shadow:0 6px 16px rgba(0,0,0,.12)}
  .gbtn .gmark{flex:none;width:26px;height:26px;display:inline-flex;border-radius:50%;overflow:hidden}
  .gbtn .gmark img{width:100%;height:100%;object-fit:cover}
  .gbtn .gmark svg{width:100%;height:100%;padding:3px;box-sizing:border-box}
  .gbtn .gtext{font-size:11px;font-weight:400;line-height:1.2}
  .cloud button.gbtn.live,#setpanel button.gbtn.live{border-color:#22c55e;animation:live-glow 1s ease-in-out infinite}
  @keyframes live-glow{0%,100%{box-shadow:0 6px 16px rgba(0,0,0,.12),0 0 0 0 rgba(34,197,94,.15)}50%{box-shadow:0 6px 16px rgba(0,0,0,.12),0 0 10px 3px rgba(34,197,94,.75)}}
  @media (prefers-reduced-motion:reduce){.cloud button.gbtn.live,#setpanel button.gbtn.live{animation:none;box-shadow:0 0 0 2px rgba(34,197,94,.5)}}
  #gdlg{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;background:rgba(5,10,8,.6);color:#fff;cursor:default}
  #gdlg .gcard{width:min(360px,90vw);box-sizing:border-box;padding:20px;text-align:center;background:linear-gradient(#26352a,#18221b);border:1px solid #fff4;border-radius:14px}
  #gdlg h2{margin:0 0 8px;font-size:19px}
  #gdlg p{margin:4px 0;font-size:13px;opacity:.85;overflow-wrap:anywhere}
  #gdlg .grow{display:flex;gap:10px;margin-top:16px}
  #gdlg button{flex:1;min-height:44px;font:inherit;font-size:14px;border-radius:10px;border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.1);color:#fff;cursor:pointer}
  #gdlg button[data-g=yes]{background:#c0392b;border-color:#e57366;font-weight:700}
  #gdlg button:focus-visible{outline:3px solid #ffd27a;outline-offset:2px}
  #gdlg button:disabled{opacity:.5}
  #privlink{margin:4px 0 8px;font-size:12px}`);
fs.writeFileSync(f, t);
