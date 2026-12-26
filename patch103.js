// v6.8: 塔の寺院を屋内型に（当たり判定・登り・カメラ）、弓ゴブリンの矢、洞窟の宝箱の矢
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("for(const r of RUIN_COLL){", "for(const r of (u.temple ? RUIN_COLL.concat(TEMPLE_HALL) : RUIN_COLL)){");
// 登り: 堂の中からは登れない。外から壁に上がれば屋根の上に立てる
rep("    for(let k=0;k<RUIN_COLL.length;k++){\n      const r = RUIN_COLL[k];", "    const feet = player.pos.y - EYE - u.y, list = u.temple ? RUIN_COLL.concat(TEMPLE_HALL) : RUIN_COLL;\n    if(u.temple && _inHall(lx, lz) && feet < TEMPLE_ROOF - .45) continue;\n    if(u.temple && feet >= TEMPLE_ROOF - .45 && Math.abs(lx) < 6.4 && lz > -8.7 && lz < .7) up(u.y + TEMPLE_ROOF);\n    for(let k=0;k<list.length;k++){\n      const r = list[k];");
rep("h = k < 2 ? (a > 8 ?", "h = k >= RUIN_COLL.length ? TEMPLE_ROOF : k < 2 ? (a > 8 ?");
rep("  takoHold();\n  renderer.render(scene, camera);", "  templeCam();\n  takoHold();\n  renderer.render(scene, camera);");
// 弓のゴブリンは矢を0〜3本落とす
rep("if(Math.random() < .5) dropItem('meat', c.x, c.y + .6, c.z, false); }", "if(Math.random() < .5) dropItem('meat', c.x, c.y + .6, c.z, false); if(c.bow) for(let k=Math.floor(Math.random()*4);k>0;k--) dropItem('arrow', c.x, c.y + .6, c.z, false); }");
rep("const mesh = type === 'tako' ? buildTakoArm() :", "if(type === 'arrow') FOODNAME.arrow = '矢';\n  const mesh = type === 'arrow' ? buildArrowObj() : type === 'tako' ? buildTakoArm() :");
rep("d.mesh.scale.setScalar((d.type === 'apple' ? .13 : 1.7)*life);", "d.mesh.scale.setScalar((d.type === 'apple' ? .13 : d.type === 'arrow' ? .8 : 1.7)*life);");
// 洞窟の宝箱の矢は15本
rep("inv.potion++; inv.meat += 15; inv.arrow += 5;", "inv.potion++; inv.meat += 15; inv.arrow += 15;");
rep("回復薬 ×1　干し肉 ×15　矢 ×5'", "回復薬 ×1　干し肉 ×15　矢 ×15'");
fs.writeFileSync(f, h);
