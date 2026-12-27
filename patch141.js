// patch141: スマホで視点が勝手に回るのを直す。版の番号を 1.0 から数え直す (v9.1 -> v1.0)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 70)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '9.1';", "const GAME_VERSION = '1.0';");
// 指で触ったあとには、ブラウザが「その場所にカーソルがある」という疑似のマウス移動を送ってくる。
// 視点はカーソルが画面の端にあるほど速く回るので、そのまま受け取ると回り続ける（iPhone の Safari には、見分ける情報がない）
rep(`addEventListener('mousemove', e=>{
  mouse.x = (e.clientX/innerWidth)*2 - 1;`,
`let _touchAt = -1e9;
for(const ty of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) addEventListener(ty, ()=>{ _touchAt = performance.now(); mouse.x = 0; }, {capture:true, passive:true});
const touchSteer = ()=> (window.touchUi && window.touchUi.mode === 'phone') || performance.now() - _touchAt < 1000;   // スマホ用の画面か、触った直後
addEventListener('mousemove', e=>{
  if(touchSteer()) return;
  mouse.x = (e.clientX/innerWidth)*2 - 1;`);
// スマホ用の画面では、カーソルの位置では回さない（設定を切り替える前の位置が残っていても止まる）
rep("  look.mx += (mouse.x - look.mx)*k; look.my += (mouse.y - look.my)*k;",
`  if(window.touchUi && window.touchUi.mode === 'phone'){ mouse.x = 0; look.mx = 0; }
  look.mx += (mouse.x - look.mx)*k; look.my += (mouse.y - look.my)*k;`);
fs.writeFileSync(f, h); console.log('OK');
