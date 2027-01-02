// テストワールドだけ: 矢が生き物に刺さる・落ちた矢は拾える・神弓は破魔矢を射る（arrow_life.js）。testpatch2・3 の後に当てる
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL testpatch4 anchor count ' + c + ' ' + a.slice(0,90)); t = t.split(a).join(b); }
rep("function updateArrows(dt){", "function _updateArrows0(dt){");                       // 前の処理は使わない
rep("function makeBoar(x, z){", fs.readFileSync(path.join(__dirname, 'arrow_life.js'), 'utf8') + "function makeBoar(x, z){");
rep("mesh = buildArrowObj(); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1), fw); scene.add(mesh);", "mesh = inv.holyBow ? buildHamaya() : buildArrowObj(); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1), fw); scene.add(mesh);");
rep("fl.position.z = .36; fl.scale.z = 1.8; mesh.add(fl);", "fl.position.z = .36; fl.scale.z = 1.8; fl.userData.flame = true; mesh.add(fl);");
// 神弓につがえる矢も破魔矢に
rep("for(const B of [bowFP, bowTP]){ if(B.holy) continue; B.holy = true;", "for(const B of [bowFP, bowTP]){ if(B.holy) continue; B.holy = true;\n    { const h = buildHamaya(); h.traverse(m=>{ if(m.isMesh){ m.material = m.material.clone(); m.castShadow = false; } }); B.arrow.clear(); while(h.children.length) B.arrow.add(h.children[0]); if(B === bowFP && _bh) B.arrow.traverse(_bhFront); }");
fs.writeFileSync(f, t); console.log('OK');
