// v2.4.2: 振袖の袖が、直立では体の脇にまっすぐ垂れ、動くと揺れる（中身は wa_life.js）
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL patch189 anchor count ' + c + ' ' + a.slice(0,60)); t = t.split(a).join(b); }
rep("const GAME_VERSION = '2.4';", "const GAME_VERSION = '2.4.2';");
rep("['2.4','2027-01-01',", "['2.4.2','2027-01-01','振袖の袖が、立っているときは体の脇にまっすぐ垂れ、動きに合わせて揺れるようになった。','Furisode sleeves now hang straight when standing and sway as you move'],\n    ['2.4','2027-01-01',");
fs.writeFileSync(f, t); console.log('OK');
