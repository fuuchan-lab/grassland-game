// 弓から持ち替えると右腕がねじれたままになるのを直す。弓の構えだけが腕の y・z をまわすので、毎コマ、ふだんの向きに戻してから姿勢を作る（版は変えない）
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL patch191 anchor count ' + c + ' ' + a.slice(0,60)); t = t.split(a).join(b); }
rep("  const a = gaitAmp, r = gaitRun, s = Math.sin(gaitPh), c = Math.cos(gaitPh), armed = !!inv.equipped;",
    "  for(const n of ['upperArmR', 'upperArmL']) R[n].rotation.y = 0;\n  for(const n of ['foreArmR', 'foreArmL']){ R[n].rotation.y = 0; R[n].rotation.z = 0; }\n  const a = gaitAmp, r = gaitRun, s = Math.sin(gaitPh), c = Math.cos(gaitPh), armed = !!inv.equipped;");
// 剣の向きも毎コマ作り直す（持ち替えの途中のねじれが残ると、右手首の角度がずれたままになる）
rep("R.sword.rotation.x = B - phi;", "R.sword.rotation.set(B - phi, 0, 0);");
fs.writeFileSync(f, t); console.log('OK');
