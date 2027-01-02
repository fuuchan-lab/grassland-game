// テストワールドだけ: 矢が生き物に刺さる・落ちた矢は拾える・神弓は破魔矢を射る（arrow_life.js）。testpatch2・3 の後に当てる
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL testpatch4 anchor count ' + c + ' ' + a.slice(0,90)); t = t.split(a).join(b); }
rep("function updateArrows(dt){", "function _updateArrows0(dt){");                       // 前の処理は使わない
rep("function makeBoar(x, z){", fs.readFileSync(path.join(__dirname, 'arrow_life.js'), 'utf8') + "function makeBoar(x, z){");
rep("mesh = buildArrowObj(); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1), fw); scene.add(mesh);", "mesh = inv.holyBow ? buildHamaya() : buildArrowObj(); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1), fw); scene.add(mesh);");
rep("fl.position.z = .36; fl.scale.z = 1.8; mesh.add(fl);", "fl.position.z = .36; fl.scale.z = 1.8; fl.userData.flame = true; mesh.add(fl);");
// ゴブリンの矢は、当たるとプレイヤーに刺さる（水の守りの間は刺さらない）
rep("hurtPlayer(GOB_ARROW_ATK, a.from); gone = true; break;", "hurtPlayer(GOB_ARROW_ATK, a.from); if(!(ybInvul > 0)) arStickPlayer(p, a.vel); gone = true; break;");
fs.writeFileSync(f, t); console.log('OK');
