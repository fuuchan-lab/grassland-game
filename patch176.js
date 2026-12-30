// 版の番号だけを2.3にする（中身はそのまま。指示による）
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('FAIL patch176 anchor count ' + n + ' ' + a.slice(0,80)); t = t.replace(a, ()=> b); }
rep("const GAME_VERSION = '2.5.1';", "const GAME_VERSION = '2.3';");
fs.writeFileSync(f, t); console.log('OK');
