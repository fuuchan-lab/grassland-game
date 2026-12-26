// v6.8: 炎の表現を作り直す（焚き火・燃えている生物）
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b, times){ const n = h.split(a).length - 1; if(n !== (times || 1)) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.split(a).join(b); }
rep("// 焚き火（薪）\n", fs.readFileSync(__dirname + '/fire_fx.js', 'utf8').replace(/\r\n/g, '\n') + "// 焚き火（薪）\n");
// 焚き火（置いたもの・村のもの）: 円すいの代わりに炎。中央と左右の3本
rep("for(let i=0;i<7;i++){ const m = new THREE.Mesh(FLAME_GEO, flameMats[i < 3 ? 0 : i < 6 ? 1 : 2]); const a = i/7*6.283; m.position.set(i<6 ? Math.cos(a)*.14*(i<3?1.4:.8) : 0, .3, i<6 ? Math.sin(a)*.14*(i<3?1.4:.8) : 0); flame.add(m)",
    "for(const [fx, fz, fw, fh] of [[0,0,1.15,1.75],[.22,.14,.7,1.05],[-.2,-.12,.65,.95]]){ const m = makeFire(fw, fh); m.position.set(fx, .14, fz); flame.add(m)", 2);
rep("; fl.push({m, ph:Math.random()*6, s:(i<3?1:i<6?.75:.5)}); }", "; }", 2);
// 燃えている生物
rep("for(let i=0;i<12;i++) g.add(new THREE.Mesh(_flameGeo, _flameMats[i % 3])); scene.add(g);", "for(let i=0;i<5;i++) g.add(makeFire(1, 1.6, i === 0)); scene.add(g);");
rep("b.g.children.forEach((m, i)=>{ const u = (b.ph*1.7 + i*.618) % 1, a = i*2.4 + b.ph*.7, s = (.04 + r*.1)*(1 - u*.7); m.position.set(Math.cos(a)*r*.55, -r*.4 + u*r*1.5, Math.sin(a)*r*.55); m.scale.set(s, s*(1.1 + .25*Math.sin(b.ph*17 + i)), s); });",
    "b.g.children.forEach((m, i)=>{ const a = i*1.257, s = (.28 + r*.75)*(i ? .8 : 1.1)*(.9 + .18*Math.sin(b.ph*9 + i*2)); m.position.set(i ? Math.cos(a)*r*.6 : 0, -r*.5 + (i%2)*r*.45, i ? Math.sin(a)*r*.6 : 0); m.scale.setScalar(s); });");
// 部品をまとめる軽量化は、炎（専用の描き方）には使わない
rep("if(!m.isMesh || m.isSkinnedMesh ||", "if(!m.isMesh || m.material.isShaderMaterial || m.isSkinnedMesh ||");
fs.writeFileSync(f, h);
