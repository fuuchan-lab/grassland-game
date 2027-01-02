// v2.5.1: 版の番号と更新履歴
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL patch205 anchor count ' + c + ' ' + a.slice(0,80)); t = t.split(a).join(b); }
rep("const GAME_VERSION = '2.5';", "const GAME_VERSION = '2.5.1';");
rep("['2.5','2027-01-02',", "['2.5.1','2027-01-02','イルカの姿を作り直し、ひとまわり大きくした。なついたイルカがついてこないことがあるのを直した','Dolphins have a new look and are a little bigger. Fixed tamed dolphins sometimes not following you'],\n['2.5','2027-01-02',");
fs.writeFileSync(f, t); console.log('OK');
