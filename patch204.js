// v2.5.1: イルカの形をスナッグ・マスターのイルカに（dolphin_shape.js。動きはそのまま）、大きさを1.1倍に
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
const A = "function buildDolphin(pink){\n", B = "const dolOK = (x, z, deep)=>";
for(const a of [A, B]){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('FAIL patch204 anchor count ' + n + ' ' + a); }
t = t.slice(0, t.indexOf(A)) + fs.readFileSync(path.join(__dirname, 'dolphin_shape.js'), 'utf8') + t.slice(t.indexOf(B));
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL patch204 anchor count ' + c + ' ' + a.slice(0,80)); t = t.split(a).join(b); }
rep("sc = rndS(.9, 1.12); scene.add(o.g); o.g.scale.setScalar(sc);\n  const c = {g:o.g, mats:o.mats, dolphin:true", "sc = rndS(.9, 1.12)*1.1; scene.add(o.g); o.g.scale.setScalar(sc);\n  const c = {g:o.g, mats:o.mats, dolphin:true");
rep("c.h = player.yaw + Math.PI; c.y = player.pos.y - 1.35;", "c.h = player.yaw + Math.PI; c.y = player.pos.y - 1.38;");                          // 大きくした分、背中の高さに合わせて下げる
fs.writeFileSync(f,t); console.log('OK');
