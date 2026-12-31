// 2.5 にした分は、指示で版を 2.4 のままにした。更新履歴は 2.4 にまとめる（中身は cedar_life.js）
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL patch182 anchor count ' + c + ' ' + a.slice(0,80)); t = t.split(a).join(b); }
rep("針葉樹の森と神社ができた。森にはイービルオウルがいる。竹林も葉が茂って薄暗くなった", "針葉樹の森と神社ができた。境内には拝殿や社務所などがある。森にはイービルオウルがいて、夜だけ襲う。竹林も葉が茂って薄暗くなった");
rep("A cedar forest with a shrine has appeared, watched over by the Evil Owl. Bamboo groves are now thick and dim", "A cedar forest with a shrine has appeared, with a shrine hall, a shrine office and more. The Evil Owl guards the forest and attacks only at night. Bamboo groves are now thick and dim");
fs.writeFileSync(f, t); console.log('OK');
