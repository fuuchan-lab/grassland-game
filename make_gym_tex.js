const fs=require('fs'); const j=JSON.parse(fs.readFileSync(__dirname+'/gym_edit_female.json','utf8')); const o=j.models.female;
let s='// エディタで保存した「女性・ブルマ」の編集（gym_edit_female.json）。肌(v0)・ズボン(v1)・シャツ(v3)のテクスチャと、消した三角形の番号\nvar GYM_TEX = {';
s+=['v0','v1','v3'].map(k=>'"'+k+'":"'+o.tex[k]+'"').join(',')+'};\nvar GYM_DEL = '+JSON.stringify(o.del.base)+';\n';
fs.writeFileSync(__dirname+'/gym_body_tex.js',s); console.log('OK',Math.round(s.length/1024)+'KB', o.del.base.length+' tris');
