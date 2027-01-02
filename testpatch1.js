// テストワールドだけ: ニホンジカの群れ（deer_model.js、deer_life.js）。ゴーサインが出たら patch にする
// 本編に入れるときは、末尾の「テストワールドの道具」の部分を除き、testworld.js の側に移す
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL testpatch1 anchor count ' + c + ' ' + a.slice(0,80)); t = t.split(a).join(b); }
const life = n=> fs.readFileSync(path.join(__dirname, n), 'utf8');
rep("function makeBoar(x, z){", life('deer_model.js') + life('deer_life.js') + "function makeBoar(x, z){");
rep("const centerOf = c => ", "const centerOf = c => c.kind === 'deer' ? new THREE.Vector3(c.x, c.y + .95*c.baseScale, c.z) : ");
rep("const radiusOf = c => ", "const radiusOf = c => c.kind === 'deer' ? .68*c.baseScale : ");
rep("rabbits.filter(s=>!s.dead), flowers.filter(s=>!s.dead), horses", "rabbits.filter(s=>!s.dead), deer.filter(s=>!s.dead), flowers.filter(s=>!s.dead), horses");
rep("spiders.filter(s=>s.dead), onis.filter(s=>s.dead));", "spiders.filter(s=>s.dead), onis.filter(s=>s.dead), deer.filter(s=>s.dead));");
rep("  else if(c.kind === 'spider') killSpider(c);", "  else if(c.kind === 'deer') killDeer(c);\n  else if(c.kind === 'spider') killSpider(c);");
rep("c.kind === 'mermaid' ? 55 :", "c.kind === 'mermaid' ? 55 : c.kind === 'deer' ? SCORE_DEER :");
rep("if(c.kind === 'boar'){ c.provoked = true;", "if(c.kind === 'deer') deerHurt(c); if(c.kind === 'boar'){ c.provoked = true;");
rep("updateSpiders(dt, t, playing && !bagOpen);", "updateSpiders(dt, t, playing && !bagOpen); deerTick(dt, t, playing && !bagOpen);");
rep("push(boars, .45); ", "push(boars, .45); push(deer, .4); ");
rep("push(boars, .7); ", "push(boars, .7); push(deer, .6); ");
rep("add(()=> boars, 110); ", "add(()=> boars, 110); add(()=> deer, 110); ");
rep("'ウサギ':'Rabbit',", "'ウサギ':'Rabbit', 'シカ':'Deer',");
// --- テストワールドの道具: 群れのエッグと「全部消す」。鹿はプレイヤーに気づく（逃げるのを試すため） ---
rep("  {name:'ウサギ', c:'#f2e8e0',", "  {name:'シカの群れ', c:'#b4703e', mk:(x, z)=>{ const L = makeDeerHerd(x, z); for(const s of L) s.tw = true; return L[0]; }},\n  {name:'ウサギ', c:'#f2e8e0',");
rep("for(const L of [slimes, skeletons, boars, bears, matangos, rabbits, flowers, spiders, crayfish, goblins, onis, seaMobs, crabs, dolphins, witches, owls, mmAll()]){", "for(const L of [deer, slimes, skeletons, boars, bears, matangos, rabbits, flowers, spiders, crayfish, goblins, onis, seaMobs, crabs, dolphins, witches, owls, mmAll()]){");
fs.writeFileSync(f, t); console.log('OK');
