// 版はそのまま: タランチュラを毛深い体に作り直す（spider_fur.js）。スコアを 人魚 55、ウサギ 20 に
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL patch193 anchor count ' + c + ' ' + a.slice(0,80)); t = t.split(a).join(b); }
// --- スコア ---
rep("const SCORE_RABBIT = 40;", "const SCORE_RABBIT = 20;");
rep("c.kind === 'mermaid' ? 0 : c.kind === 'matango'", "c.kind === 'mermaid' ? 55 : c.kind === 'matango'");
// --- タランチュラ ---
rep("function buildTarantula(){", fs.readFileSync(path.join(__dirname, 'spider_fur.js'), 'utf8') + "function buildTarantula(){");
// 頭胸部: ふちは淡い茶、まん中は黒っぽい
rep("  mesh(SKSPH, spM.body, 0,.0,.1).scale.set(.2,.09,.24);",
  "  mesh(spBallGeo('head', p=>{ const r = Math.hypot(p.x, p.z); return _spC(r > .84 && p.y < .6 ? 0x80604a : 0x2a201a); }, 260, .03, [.2,.09,.24], (p, rnd)=> _spC(Math.hypot(p.x, p.z) > .84 ? 0xb08c6c : 0x4a382c)), spFurMat, 0,.0,.1).scale.set(.2,.09,.24);");
// 腹部: 黒褐色に、赤みのある長い毛
rep("const abd = mesh(SKSPH, spM.abd, 0,.03,-.2);",
  "const abd = mesh(spBallGeo('abd', ()=> _spC(0x2e1d17), 900, .055, [.27,.22,.34], (p, rnd)=> _spC(rnd() < .45 ? 0xb4562e : rnd() < .5 ? 0x8a4a34 : 0x3c2a22)), spFurMat, 0,.03,-.2);");
// 脚: 腿節 → 膝（橙赤）と脛節（先に淡い輪）→ 跗節
rep("    const seg = (len, r0, r1, par)=> mesh(new THREE.CylinderGeometry(r1*k, r0*k, len, 7).rotateZ(-Math.PI/2).translate(len/2,0,0), spM.leg, 0,0,0, par);\n    seg(L1, .042, .032, up);",
  "    const seg = (len, r0, r1, bulge, bands, hairs, par)=> mesh(spSegGeo(len, r0*k, r1*k, bulge, bands, hairs, .05), spFurMat, 0,0,0, par);\n    seg(L1, .03, .027, .34, [], 80, up);");
{ const m = t.match(/    mesh\(SKSPH, spM\.knee, 0,0,0, kg\)[^\n]*\n    (?:const kband = )?mesh[^\n]*\n    seg\(L2, \.031, \.022, kg\);/g); if(!m || m.length !== 1) throw new Error('FAIL patch193 膝');
  t = t.replace(m[0], '    seg(L2, .03, .02, .16, [[-.1, .3, 0xd8541c], [.66, .84, 0xd9a070]], 95, kg);'); }
rep("    mesh(SKSPH, spM.knee, 0,0,0, fg).scale.setScalar(.017*k);\n    seg(L3, .022, .011, fg);",
  "    seg(L3, .019, .01, .25, [[-.2, .18, 0xc88858]], 45, fg);");
// 触肢も毛を生やす
rep("const s1 = mesh(new THREE.CylinderGeometry(.02,.028,.15,7).rotateX(Math.PI/2).translate(0,.0,.075), spM.leg, 0,0,0, a);",
  "mesh(spSegGeo(.15, .028, .022, .2, [], 40, .032), spFurMat, 0,0,0, a).rotation.y = -Math.PI/2;");
rep("    mesh(new THREE.CylinderGeometry(.015,.022,.14,7).rotateX(Math.PI/2).translate(0,0,.07), spM.leg, 0,0,0, kn);\n    mesh(SKSPH, spM.body, 0,0,.15, kn).scale.set(.026,.024,.036);",
  "    mesh(spSegGeo(.15, .022, .026, .15, [[.1, .35, 0xd8541c]], 40, .032), spFurMat, 0,0,0, kn).rotation.y = -Math.PI/2;");
rep("function updateSpider(s, dt, t){\n  const P = s.P;", "function updateSpider(s, dt, t){\n  const P = s.P;\n  spDetail(s, Math.hypot(s.x - player.pos.x, s.z - player.pos.z) < 14);");
fs.writeFileSync(f, t); console.log('OK');
