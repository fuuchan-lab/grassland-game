// v2.2.6: 生き物が多い場所の処理を軽くする
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('FAIL patch164 anchor count ' + n + ' ' + a.slice(0,80)); t = t.replace(a, ()=> b); }
rep("const GAME_VERSION = '2.2.5';", "const GAME_VERSION = '2.2.6';");
rep("['2.2.5','2026-12-30',", "['2.2.6','2026-12-30','生き物が多い場所の動きを軽くした','Made places crowded with creatures run faster'],\n    ['2.2.5','2026-12-30',");
// 馬のたてがみと尾（1頭で116本）は、向きが変わるだけなので、まとめて描く
rep("for(const k in v) if(k !== 'lead') _pfRefs(v[k], set, depth - 1);", "for(const k in v) if(k !== 'lead' && k !== 'maneS' && k !== 'tailS') _pfRefs(v[k], set, depth - 1);");
// カエル（1匹で77部品）も、まとめて描く対象にする
rep("add(()=> horses, 130);", "add(()=> horses, 130); add(()=> frogs, 45);");
// 影を落とす部品を覚えておき、離れた生き物は影を作らない
rep("if(o.m === r) r.traverse(q=>{ q.frustumCulled = true; }); S.roots.add(r); } }",
  "if(o.m === r) r.traverse(q=>{ q.frustumCulled = true; }); r._pfCast = []; r.traverse(q=>{ if(q.isMesh && q.castShadow && q.layers.test(camera.layers)) r._pfCast.push(q); }); r._pfShadow = true; S.roots.add(r); } }");
rep("if(d > Math.min(lim*_gq.cur.ob, scene.fog.far + 5) || (d > 14 && !S.fr.intersectsSphere(S.sp))) hide(r); }",
  "if(d > Math.min(lim*_gq.cur.ob, scene.fog.far + 5) || (d > 14 && !S.fr.intersectsSphere(S.sp))) hide(r); else if(r._pfCast && r._pfShadow !== d < CREATURE_SHADOW){ r._pfShadow = d < CREATURE_SHADOW; for(const q of r._pfCast) q.castShadow = r._pfShadow; } }");
rep("function perfRender(){", "var CREATURE_SHADOW = 30;                                                  // これより遠い生き物は影を作らない（m）\nfunction perfRender(){");
// 離れた生き物は、面を間引いて描く（clod_life.js）
rep("function perfRender(){", require('fs').readFileSync(require('path').join(__dirname, 'clod_life.js'), 'utf8') + "function perfRender(){\n  _clBudget = 6;");
rep("for(const q of r._pfCast) q.castShadow = r._pfShadow; } }", "for(const q of r._pfCast) q.castShadow = r._pfShadow; } if(r.visible && r._pfMade){ const far = d > CREATURE_LOD; if(r._clFar !== far){ if(!r._clList) r._clList = _clList(r); _clSet(r, far); } } }");
rep("for(const r of S.roots) if(!r.parent){", "for(const r of S.roots) if(!r.parent){ _clFree(r);");
// カエルは小さいので、球の分割を減らし、影は作らない
rep("const sph = new THREE.SphereGeometry(1, 20, 14), Z = sph.clone().rotateX(Math.PI/2);", "const sph = new THREE.SphereGeometry(1, 14, 10), Z = sph.clone().rotateX(Math.PI/2);");
rep("g.traverse(o=>{ if(o.isMesh) o.castShadow = true; });\n  return _frg.proto[kind] = g;", "return _frg.proto[kind] = g;");
// フライングレイ: 面の向きの計算は、離れていれば3コマに1回
rep("P.geo.attributes.position.needsUpdate = true; P.geo.computeVertexNormals();", "P.geo.attributes.position.needsUpdate = true; P.nc = (P.nc || 0) + 1; if(P.nc % 3 === 1 || Math.hypot(h.x - player.pos.x, h.z - player.pos.z) < 25) P.geo.computeVertexNormals();");
fs.writeFileSync(f, t); console.log('OK');
