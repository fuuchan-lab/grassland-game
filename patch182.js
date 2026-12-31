// v2.5: 拝殿を3倍に、境内に社務所などを追加、イービルオウルは森から出ず夜だけ襲う（中身は cedar_life.js）
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL patch182 anchor count ' + c + ' ' + a.slice(0,80)); t = t.split(a).join(b); }
rep("const GAME_VERSION = '2.4';", "const GAME_VERSION = '2.5';");
rep("['2.4','2026-12-31','針葉樹の森と神社", "['2.5','2026-12-31','神社の拝殿が大きくなり、社務所などが建った。イービルオウルは森から出ず、夜だけ襲う','The shrine hall has grown and a shrine office and more now stand in the grounds. The Evil Owl stays in its forest and attacks only at night'],\n    ['2.4','2026-12-31','針葉樹の森と神社");
fs.writeFileSync(f, t); console.log('OK');
