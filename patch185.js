// v2.4.1: 桃の木と桃。鬼は桃の木を避ける
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL patch185 anchor count ' + c + ' ' + a.slice(0,80)); t = t.split(a).join(b); }
const peach = fs.readFileSync(path.join(__dirname, 'peach_life.js'), 'utf8').replace(/\r\n/g, '\n');
rep("// --- 木・遺跡の壁や柱・家の壁を登る ---", peach + "// --- 木・遺跡の壁や柱・家の壁を登る ---");
// 木に実をつける（リンゴと同じ仕組み。t.ap.kind で種類を分ける）
rep("    if(!isAppleTree(t.x, t.z)) continue;\n", "    const kind = isAppleTree(t.x, t.z) ? 'apple' : isPeachTree(t.x, t.z) ? 'peach' : null; if(!kind) continue;\n    const F = kind === 'peach' ? peachKit() : K, fr = kind === 'peach' ? .11 : _apR();\n");
rep("const am = new THREE.InstancedMesh(K.geo, K.mat, n), sm = new THREE.InstancedMesh(K.stemGeo, K.stemMat, n);", "const am = new THREE.InstancedMesh(F.geo, F.mat, n), sm = new THREE.InstancedMesh(F.stemGeo, F.stemMat, n);");
rep("sv.setScalar(_apR()*(.88 + rng()*.28));", "sv.setScalar(fr*(.88 + rng()*.28));");
rep("t.ap = {items, am, sm, taken, zero};", "t.ap = {kind, items, am, sm, taken, zero};");
// もぐ・落とす
rep("  inv.apple++; renderGear(); if(bagOpen) renderBag();\n  Snd.sfx('pick'); popText(best.p.clone(), 'リンゴ +1', '#ff9a9a');", "  const kd = bt.ap.kind; inv[kd]++; renderGear(); if(bagOpen) renderBag();\n  Snd.sfx('pick'); popText(best.p.clone(), FOODNAME[kd] + ' +1', '#ff9a9a');");
rep("const mesh = buildAppleObj(); mesh.scale.setScalar(.13); scene.add(mesh); drops.push({type:'apple',", "const kd = bt.ap.kind, mesh = kd === 'peach' ? buildPeachObj() : buildAppleObj(); mesh.scale.setScalar(.13); scene.add(mesh); drops.push({type:kd,");
rep("d.mesh.scale.setScalar((d.type === 'apple' ? .13 :", "d.mesh.scale.setScalar((d.type === 'apple' || d.type === 'peach' ? .13 :");
// 鬼は桃の木に近づかない
rep("  return {meshes:[tr,lf].concat(appleMeshesFor(list)), list};", "  for(const t of list) t.peach = isPeachTree(t.x, t.z);\n  return {meshes:[tr,lf].concat(appleMeshesFor(list)), list};");
rep("  o.y += (heightAt(o.x, o.z) - o.y)*Math.min(1, dt*12);\n  const mv = speed > 0 && !o.att,", "  for(const tr of trees){ if(!tr.peach) continue; const dx = o.x - tr.x, dz = o.z - tr.z, d = Math.hypot(dx, dz); if(d < PEACH_WARD && d > 1e-3){ const m = Math.min(PEACH_WARD - d, 9*dt); o.x += dx/d*m; o.z += dz/d*m; } }      // 桃の木からは押し返される（走る速さより強い）\n  o.y += (heightAt(o.x, o.z) - o.y)*Math.min(1, dt*12);\n  const mv = speed > 0 && !o.att,");
rep("function updateOni(o, dt, t){", "const PEACH_WARD = 8;\nfunction updateOni(o, dt, t){");
// バッグ（枠 33）・持ち物欄・アイコン
rep("const SLOT_COUNT = 33;", "const SLOT_COUNT = 34;");
rep("function bagExtraSlot(i){\n", "function bagExtraSlot(i){\n  if(i === 33) return vgPeachSlot();\n");
rep("function bagExtraDetail(i){\n", "function bagExtraDetail(i){\n  if(i === 33) return inv.peach > 0 ? `<h3>桃 <small style=\"font-size:13px;opacity:.8\">×${inv.peach}</small></h3><ul><li>食べると体力 <b>+2</b></li><li>スロットに入れて持ち、番号キーをもう一度押すと食べる</li></ul><button id=\"peachEatBtn\">食べる</button>` : '';\n");
rep("function bagExtraWire(i){ _bookWire();", "function bagExtraWire(i){ _bookWire(); const pq = document.getElementById('peachEatBtn'); if(pq) pq.onclick = ()=> eat('peach');");
rep("selSlot === 32 ? fsSlotId(32) :", "selSlot === 33 ? 'peach' : selSlot === 32 ? fsSlotId(32) :");
rep("cucumber:'きゅうり',", "cucumber:'きゅうり', peach:'桃',");
rep("return ['sword','katana','bow','meat','fish','potion','apple',", "return ['sword','katana','bow','meat','fish','potion','apple','peach',");
rep("return ['meat','fish','potion','apple',", "return ['meat','fish','potion','apple','peach',");
rep("apple:()=>buildAppleObj(), carrot:", "apple:()=>buildAppleObj(), peach:()=>buildPeachObj(), carrot:");
rep("else if(type === 'apple'){ o = buildAppleObj(); rot = [.25,.5,0]; }", "else if(type === 'apple'){ o = buildAppleObj(); rot = [.25,.5,0]; }\n    else if(type === 'peach'){ o = buildPeachObj(); rot = [.25,.4,.15]; }");
rep("'リンゴ':'Apple',", "'リンゴ':'Apple', '桃':'Peach', '桃を食べた  体力 +2':'Ate a peach  HP +2',");
fs.writeFileSync(f, t); console.log('OK');
