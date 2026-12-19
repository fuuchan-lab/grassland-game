// patch38: 目のハイライト / 女性の髪型 / 洞窟のたいまつ・岩 / 水のマナ・火のマナの場所 (v3.0.5 -> v3.0.6)
//  ※ 落下ダメージの式の変更は ray_life.js（patch34 が差し込む）。hair_life.js / cave_deco.js / mana_water.js を差し込む
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 90)); h = h.replace(a, () => b); }
const rd = n => fs.readFileSync(path.join(__dirname, n), 'utf8');
rep("const GAME_VERSION = '3.0.5';", "const GAME_VERSION = '3.0.6';");
rep("\nconst targetsList = ()=> nearRockTargets()", "\n" + rd('hair_life.js') + "\n" + rd('cave_deco.js') + "\n" + rd('mana_water.js') + "\nconst targetsList = ()=> nearRockTargets()");
// --- 髪型: 画面の行・保存・読み込み・適用 ---
rep('<b id="bustval">100%</b></div>', '<b id="bustval">100%</b></div>\n    <div class="row" id="hairrow"><span>髪型</span><div class="btns" id="hairsel"><button data-h="std">標準（既存）</button><button data-h="short">ショート</button><button data-h="twin">ツインテール</button><button data-h="long">ストレートロング</button><button data-h="braid">三つ編み</button></div></div>');
rep("by.foreArmR.add(hold); by.sword = hold; by.swordMesh = swd;", "by.foreArmR.add(hold); by.sword = hold; by.swordMesh = swd; if(typeof hairInit === 'function') hairInit(rig, D, mesh, skel); if(typeof eyeHLInit === 'function') eyeHLInit(rig, D, mesh);");
rep("hat:accHat, design:design}; }", "hat:accHat, design:design, hair:hairId}; }");
rep("design = mergeDesign(a.design); } }catch(e){}", "design = mergeDesign(a.design); if(typeof a.hair === 'string' && HAIR_STYLES[a.hair]) hairId = a.hair; } }catch(e){}");
rep("eyeHex = typeof a.eye === 'string' ? a.eye : 'default'; bustS =", "hairId = (typeof a.hair === 'string' && HAIR_STYLES[a.hair]) ? a.hair : 'std'; eyeHex = typeof a.eye === 'string' ? a.eye : 'default'; bustS =");
rep("function applyLook(rig){ if(rig.setBust) rig.setBust(bustS);", "function applyLook(rig){ if(rig.setBust) rig.setBust(bustS); if(rig.setHair) rig.setHair(hairId);");
rep("q('#eyesel button').forEach(b=> b.classList.toggle('on', b.dataset.c === eyeHex));", "q('#eyesel button').forEach(b=> b.classList.toggle('on', b.dataset.c === eyeHex)); refreshHairUI();");
rep("document.getElementById('bustrow').style.display = id === 'female' ? '' : 'none';", "document.getElementById('bustrow').style.display = id === 'female' ? '' : 'none'; refreshHairUI();");
// --- 洞窟: 岩・鍾乳石・たいまつ ---
rep("if(!_caveRockMat){ _caveRockMat = new THREE.MeshPhongMaterial({color:0xb4ab9d, map:caveTex, flatShading:true, shininess:4, specular:0x111111, emissive:0x1a1612}); _caveConeGeo = new THREE.ConeGeometry(1,1,6); _caveRockGeo = new THREE.DodecahedronGeometry(1,1); }", "if(!_caveRockMat) caveDecoInit();");
rep("const m = new THREE.Mesh(_caveRockGeo, _caveRockMat); m.position.set(x,y,z); m.scale.set(sx,sy,sz); m.rotation.set(rr(i+5)*6.28, rr(i+6)*6.28, rr(i+7)*6.28);", "const m = new THREE.Mesh(_caveRockGeo[Math.abs(Math.floor(i))%_caveRockGeo.length], _caveRockMat); m.position.set(x,y,z); m.scale.set(sx,sy,sz); m.rotation.set((rr(i+5)-.5)*.5, rr(i+6)*6.28, (rr(i+7)-.5)*.5);");
{ const a = h.lastIndexOf("const torches = [], mkTorch = (s, sg, k)=>{"); const e0 = a < 0 ? -1 : h.indexOf("torches.push({fl:fl1, gl, ph:k*1.7});", a); if(a < 0 || e0 < 0) throw new Error('torch anchor'); const e = h.indexOf("};", e0) + 2;
  h = h.slice(0, a) + "const torches = [], mkTorch = (s, sg, k)=>{\n    const st = station(s), [x,y,z] = world(st, sg*(hw - .2), 1.35), tg = new THREE.Group(); tg.position.set(x,y,z); tg.rotation.y = Math.atan2(-st.pz, st.px);\n    const T = buildCaveTorch(sg); tg.add(T.g); g.add(tg); torches.push({fl:T.fl, gl:T.gl, ph:k*1.7});\n  };" + h.slice(e); }
// --- マナ: 火のマナは水の上に出さない / 水のマナ ---
rep("function fmSpawn(i, anywhere){", "function fmSpawn(i, anywhere){ for(let k=0;k<12;k++){ fmSpawn0(i, anywhere); if(heightAt(fmPos[i*3], fmPos[i*3+2]) >= WATER + .05) break; } }\nfunction fmSpawn0(i, anywhere){");
rep("fmGy[i] = Math.max(heightAt(fmPos[i*3], fmPos[i*3+2]), WATER); }", "const hh = heightAt(fmPos[i*3], fmPos[i*3+2]); if(hh < WATER + .05) fmSpawn(i, false); else fmGy[i] = hh; }");
rep("updateFireMana(dt, t); updateSticks();", "updateFireMana(dt, t); updateWaterMana(dt, t); updateSticks();");
rep('<div class="urow"><span>🔥 火のマナ', '<div class="urow"><span>💧 水のマナ <b style="color:#5ec8ff">${inv.wmana || 0}</b><small>川や海の水面に漂う水の粒子に触れると増える</small></span></div>\n    <div class="urow"><span>🔥 火のマナ');
rep("夜に舞う火の粒子に触れると増える。薪の着火に50", "夜に舞う火の粒子（川や海の上には出ない）に触れると増える。薪の着火に50");
fs.writeFileSync(f, h); console.log('OK');

