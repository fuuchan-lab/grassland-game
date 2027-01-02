// テストワールドだけ: イルカの形を、スナッグ・マスターのイルカに替える（動きはレイメイのまま）。ゴーサインが出たら patch<番号>.js に名前を変える
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
const A = "function buildDolphin(pink){\n", B = "const dolOK = (x, z, deep)=>";
for(const a of [A, B]){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('FAIL testpatch6 anchor count ' + n + ' ' + a); }
t = t.slice(0, t.indexOf(A)) + fs.readFileSync(path.join(__dirname, 'dolphin_shape.js'), 'utf8') + t.slice(t.indexOf(B));
fs.writeFileSync(f,t); console.log('OK');
