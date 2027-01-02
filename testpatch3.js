// テストワールドだけ: 弓を引く手を実際の射の形にする（bowhand_life.js）。一人称は指のある手と服の袖、三人称は体の手の指を曲げる
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL testpatch3 anchor count ' + c + ' ' + a.slice(0,90)); t = t.split(a).join(b); }
rep("function makeBoar(x, z){", fs.readFileSync(path.join(__dirname, 'bowhand_life.js'), 'utf8') + "function makeBoar(x, z){");
rep("const bowFP = buildBowObj(), bowTP = buildBowObj(); bowFP.g.add(buildFist()); bowTP.g.add(buildFist());", "const bowFP = buildBowObj(), bowTP = buildBowObj();");      // 輪を重ねた仮の握りこぶしはやめる
rep("    strandPlace(fpArmR, new THREE.Vector3(.38, -.62, hz + .3), fpHandR.position.clone());\n", "    strandPlace(fpArmR, new THREE.Vector3(.38, -.62, hz + .3), fpHandR.position.clone());\n    bhFirstPerson(nz, tremble);\n");
rep("gripApply(playerRig, armed); gripRun(playerRig);", "gripApply(playerRig, armed); gripRun(playerRig); bhThirdPerson(playerRig); ybSpinTurn(playerRig);");
fs.writeFileSync(f, t); console.log('OK');
