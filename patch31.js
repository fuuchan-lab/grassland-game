// patch31: ワンピースの背中・肩の抜けを、下のシャツ(Tops)をワンピースと同じ色で出して埋める (v2.9.6 -> v2.9.7)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ if(h.split(a).length !== 2) throw new Error('anchor: ' + a); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '2.9.6';", "const GAME_VERSION = '2.9.7';");
rep("rig.mats[i].visible = !hide.some(h=> m.n.includes('_' + h + '_')); });\n}",
"rig.mats[i].visible = !hide.some(h=> m.n.includes('_' + h + '_')); });\n  dressTops(rig);\n}\n" +
"function dressTops(rig){                                                                              // ワンピースの布がない所（背中・肩）から肌が見えないよう、下のシャツをワンピースの色で出す\n" +
"  if(!rig || !rig.D) return; let ti = -1; rig.D.mats.forEach((m,i)=>{ if(/Tops/.test(m.n)) ti = i; }); if(ti < 0) return; const mt = rig.mats[ti];\n" +
"  if(!rig._tpC) rig._tpC = {col:mt.color.getHex(), emc:mt.emissive.getHex(), emi:mt.emissiveIntensity};\n" +
"  if(outfitId === 'dress' && rig.D.nb && rig.pieces && rig.pieces.dress){ const dd = (design && design.dress) || {color:'#8fc8ee', sash:'#ffffff'}, bc = hx3(dd.color), sc = hx3(dd.sash), wc = [.97,.97,.99];\n" +
"    const m = rig.root.children.find(c=>c.isSkinnedMesh), g = m.geometry, P = g.attributes.position, gr = rig.D.groups[ti]; if(!g.attributes.color) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(P.count*3).fill(1), 3)); const C = g.attributes.color;\n" +
"    for(let k=gr[0];k<gr[0]+gr[1];k++){ const v = g.index.array[k], y = P.getY(v), x = P.getX(v); let c = bc; if(y > 1.40 && y < 1.47 && Math.abs(x) < .11) c = wc; if(y > 1.03 && y < 1.085) c = sc; C.setXYZ(v, c[0], c[1], c[2]); } C.needsUpdate = true;\n" +
"    mt.visible = true; mt.map = null; mt.emissiveMap = null; mt.vertexColors = true; mt.color.setHex(0xffffff); mt.emissive.setHex(0x3a3a3a); mt.emissiveIntensity = 1; mt.polygonOffset = true; mt.polygonOffsetFactor = 6; mt.polygonOffsetUnits = 6; mt.needsUpdate = true; }\n" +
"  else if(mt.vertexColors || mt.color.getHex() !== rig._tpC.col || mt.emissiveIntensity !== rig._tpC.emi){ mt.vertexColors = false; mt.color.setHex(rig._tpC.col); mt.emissive.setHex(rig._tpC.emc); mt.emissiveIntensity = rig._tpC.emi; mt.polygonOffset = false; mt.needsUpdate = true; }\n}");
rep("if(P.glasses){ setSolid(P.glasses.mats.FRAME, D.acc.frame); }", "if(P.glasses){ setSolid(P.glasses.mats.FRAME, D.acc.frame); }\n  if(typeof dressTops === 'function') dressTops(rig);");
fs.writeFileSync(f, h); console.log('OK');
