// テストワールドの水の見た目: water_life.js を差し込み、着水のしぶきを入れかえる
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const n=t.split(a).length-1; if(n!==1) throw new Error('anchor x'+n+': '+a.slice(0,70)); t=t.replace(a,()=>b); }
const mod = fs.readFileSync(path.join(__dirname, 'water_life.js'), 'utf8');
rep("function splashFx(x, z, k){", mod + "\nfunction splashFx(x, z, k){ wtrSplash(x, z, k); }\nfunction _splashFxOld(x, z, k){");
rep("function updateWaterFx(dt){\n", "function updateWaterFx(dt){\n  wtrTick(dt);\n");
fs.writeFileSync(f,t); console.log('OK');
