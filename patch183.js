// v2.4.1: 巫女（神社に1〜3人、清め・賽銭・お供えで仲間になる、神弓、鬼に襲われる）。イービルオウルの姿をフクロウらしく
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL patch183 anchor count ' + c + ' ' + a.slice(0,80)); t = t.split(a).join(b); }
const life = fs.readFileSync(path.join(__dirname, 'miko_life.js'), 'utf8').replace(/\r\n/g, '\n');
rep("function updateVillagers(dt){", life + "function updateVillagers(dt){");
rep("const GAME_VERSION = '2.4';", "const GAME_VERSION = '2.4.1';");
rep("['2.4','2026-12-31','針葉樹の森と神社", "['2.4.1','2026-12-31','神社に巫女があらわれた。清めとお参りをすませて備えを分けると、神弓を持って仲間になる。人の肌が白くなり、イービルオウルはフクロウらしい姿になった','Shrine maidens now serve at the shrine. Purify, offer and share supplies, and one will join you with a sacred bow. Skin tones are fairer, and the Evil Owl looks more like an owl'],\n    ['2.4','2026-12-31','針葉樹の森と神社");
// 姿: 白衣と緋袴、黒髪
rep("  if(role === 'chief') vr = {'_01':'#1c1c22', '_02':'#1c1c22', '_03':'#2a2a31'};          // 村長: 黒い羽織\n", "  if(role === 'chief') vr = {'_01':'#1c1c22', '_02':'#1c1c22', '_03':'#2a2a31'};          // 村長: 黒い羽織\n  if(role === 'miko') vr = {'_01':'#f6f4ee', '_02':'#f6f4ee', '_03':'#f6f4ee'};          // 巫女: 白衣\n");
rep("  if(role === 'farmer') try{ _faHat(g, bones); }catch(e){ console.warn('straw hat', e); }\n", "  if(role === 'farmer') try{ _faHat(g, bones); }catch(e){ console.warn('straw hat', e); }\n  if(role === 'miko'){ root.traverse(n=>{ if(!n.isMesh) return; const ms = Array.isArray(n.material) ? n.material : [n.material]; const out = ms.map(m=> /HAIR|FaceBrow/.test(m.name || '') ? _vrmVarMat(m, '#17120f') : m); n.material = Array.isArray(n.material) ? out : out[0]; }); root.traverse(n=>{ if(!n.isMesh) return; const plain = m=>{ if(!/Tops/.test(m.name || '')) return m; const c = m.clone(); c.name = m.name; c.map = null; c.color.set('#f3f1ea'); c.emissive.setHex(0x26252a); c.skinning = m.skinning; return c; }; n.material = Array.isArray(n.material) ? n.material.map(plain) : plain(n.material); }); try{ _vrmHakama(g, bones, true); }catch(e){ console.warn('miko hakama', e); } try{ _mkEyes(g); }catch(e){ console.warn('miko eyes', e); } root.traverse(n=>{ if(!n.isMesh) return; const tabi = m=>{ if(!/Shoes/.test(m.name || '')) return m; const c = m.clone(); c.name = m.name; c.map = null; c.color.set('#f6f5f0'); c.emissive.setHex(0x2a2a2a); c.skinning = m.skinning; return c; }; n.material = Array.isArray(n.material) ? n.material.map(tabi) : tabi(n.material); }); try{ _mkHair({g, bones}); }catch(e){ console.warn('miko hair', e); } try{ _mkMerge(g); }catch(e){ console.warn('miko merge', e); } }\n");
rep("function _vrmHakama(g, bones){", "function _vrmHakama(g, bones, red){");
rep("const mat = new THREE.MeshLambertMaterial({map:_hkMake(), side:THREE.DoubleSide, emissive:0x0a0c14}), dk = new THREE.MeshLambertMaterial({color:0x1d2034, side:THREE.DoubleSide});", "const mat = new THREE.MeshLambertMaterial({map:red ? _mkRedTex() : _hkMake(), side:THREE.DoubleSide, emissive:red ? 0x240402 : 0x0a0c14}), dk = new THREE.MeshLambertMaterial({color:red ? 0x8e150f : 0x1d2034, side:THREE.DoubleSide});");
rep("new THREE.MeshLambertMaterial({color:0x4a5276})); hb.add(bm);", "new THREE.MeshLambertMaterial({color:red ? 0xb31d16 : 0x4a5276})); hb.add(bm);");
// 毎フレーム・F キー
rep("updateVillagers(dt); _vlBubbl", "updateVillagers(dt); updateMikos(dt); _vlBubbl");
rep("if(e.code==='KeyF'){ if(!tryQuest() && !tryBedSheep() && !trySleep()){", "if(e.code==='KeyF'){ if(!tryMiko() && !tryQuest() && !tryBedSheep() && !trySleep()){");
// 神弓の矢: 敵にだけ当たり、骸骨には1.5倍
rep("      if(c.kind === 'web' || c.kind === 'rock') continue;\n      const q = centerOf(c)", "      if(c.kind === 'web' || c.kind === 'rock' || (a.holy && !_mkHostile(c))) continue;\n      const q = centerOf(c)");
rep("if(hit){ damageCreature(hit, a.dmg, true); if(a.fire) ignite(hit);", "if(hit){ if(a.holy){ _npcKill++; try{ damageCreature(hit, +(a.dmg*(hit.kind === 'skel' ? 1.5 : 1)).toFixed(2), true); } finally { _npcKill--; } } else damageCreature(hit, a.dmg, true); if(a.fire) ignite(hit);");
// 鬼は、村人と同じように巫女も襲う
rep("for(const vl of villagers){ if(vl.dead || vl.gone || vl.mode === 'inside') continue; const d = Math.hypot(vl.x - o.x, vl.z - o.z); if(d < rV", "for(const vl of villagers.concat(mikos)){ if(vl.dead || vl.gone || vl.mode === 'inside') continue; const d = Math.hypot(vl.x - o.x, vl.z - o.z); if(d < rV");
rep("let cb = null, cd = 40; for(const vl of villagers){", "let cb = null, cd = 40; for(const vl of villagers.concat(mikos)){");
rep("  for(const vl of villagers) if(!vl.dead && !vl.gone && vl.mode !== 'inside') list.push({vl,", "  for(const vl of villagers.concat(mikos)) if(!vl.dead && !vl.gone && vl.mode !== 'inside') list.push({vl,");
rep("function closeTalk(){ talkOpen = false; bagOpen = false; if(_sfEl) _sfEl.style.display = 'none'; }", "function closeTalk(){ talkOpen = false; bagOpen = false; if(_sfEl) _sfEl.style.display = 'none'; if(_mk.el) _mk.el.style.display = 'none'; }");
// 人の肌をもっと白く
{ const A = "l.color.setRGB(1, .85, .71); l.emissive.setHex(0x342115); }", B = "l.color.setRGB(1, .94, .885); l.emissive.setHex(0x40342e); }"; const n = t.split(A).length - 1; if(n !== 1) throw new Error('FAIL patch183 skin ' + n); t = t.split(A).join(B); }
rep("if(m.k === 'skin') o.color = new THREE.Color(1, .84, .70);", "if(m.k === 'skin'){ o.color = new THREE.Color(1, .935, .875); o.emissiveIntensity = .3; }");
rep("const skinHand = new THREE.MeshLambertMaterial({color:0xf2cdb0, emissive:0xf2cdb0,", "const skinHand = new THREE.MeshLambertMaterial({color:0xf8e2d4, emissive:0xf8e2d4,");
// 袴（巫女と侍）: 着物の胴まわりを測って、腰をしっかり締める
{ const a = t.indexOf("  tube(cx, cz, yTop, yCro, .205*sc"), e0 = t.indexOf("color:red ? 0xb31d16 : 0x4a5276})); hb.add(bm);"), b = t.indexOf("\n", e0);
  if(a < 0 || e0 < 0 || b < a) throw new Error('FAIL patch183 hakama block');
  const legs = t.slice(a, b).split('\n').filter(l=> /^\s*for\(const \[s, u, x\]/.test(l)); if(legs.length !== 1) throw new Error('FAIL patch183 hakama legs');
  t = t.slice(0, a) + fs.readFileSync(path.join(__dirname, 'hakama_waist.js'), 'utf8').replace(/\r\n/g, '\n').replace('//LEGS\n', legs[0] + '\n') + t.slice(b + 1); }
// 胴まわりは、着物の裾を消す前に測る
rep("  const hb = bones['J_Bip_C_Hips']; if(!hb) return;\n", "  const hb = bones['J_Bip_C_Hips']; if(!hb) return;\n  const body = _hkBody(g);\n");
// 手は、体の横に自然に下ろす（指は軽く曲げる）。歩くときは脚と反対に小さく振る
rep("  _vaim(o, 'J_Bip_L_UpperArm', 'J_Bip_L_LowerArm', .14, -1, .22);  _vaim(o, 'J_Bip_R_UpperArm', 'J_Bip_R_LowerArm', -.14, -1, .22);\n  _vaim(o, 'J_Bip_L_LowerArm', 'J_Bip_L_Hand', -P.fi, -.62, .72);   _vaim(o, 'J_Bip_R_LowerArm', 'J_Bip_R_Hand', P.fi, -.62, .72);\n",
  "  const hk = o.vrole === 'miko' || o.vrole === 'samurai', out = hk ? .3 : .17, sws = (want ? sw : 0)*.45;\n  _vaim(o, 'J_Bip_L_UpperArm', 'J_Bip_L_LowerArm', out, -1, .02 - sws);  _vaim(o, 'J_Bip_R_UpperArm', 'J_Bip_R_LowerArm', -out, -1, .02 + sws);\n  _vaim(o, 'J_Bip_L_LowerArm', 'J_Bip_L_Hand', out*.6, -1, .12 - sws);   _vaim(o, 'J_Bip_R_LowerArm', 'J_Bip_R_Hand', -out*.6, -1, .12 + sws);\n  for(const [S, s] of [['L', -1], ['R', 1]]) for(const f of ['Index', 'Middle', 'Ring', 'Little']) for(let j=1;j<=3;j++) _vset(o, `J_Bip_${S}_${f}${j}`, 0, 0, s*(.12 + j*.07));\n");
// 侍の後頭部がはげて見えた: 後ろ髪の下地を隠さず、黒くして残す
{ const a = t.indexOf("function _vrmSamuraiHair(g, bones){"), b = t.indexOf("const c = m.clone(); c.visible = false; return c;", a);
  if(a < 0 || b < 0 || b - a > 900) throw new Error('FAIL patch183 samurai hair');
  t = t.slice(0, b) + "return new THREE.MeshLambertMaterial({name:m.name, color:0x17171c, emissive:0x050507, skinning:true, side:THREE.DoubleSide});" + t.slice(b + "const c = m.clone(); c.visible = false; return c;".length); }
// 着物の襟: 幅のある掛け衿（着物と同じ色）を左前に重ね、首元に白い半衿をのぞかせる
{ const a = t.indexOf("  // 首のまわり（背中側〜肩）"), b = t.indexOf("  // 男性の帯\n", a);
  if(a < 0 || b < 0 || b - a > 2500) throw new Error('FAIL patch183 collar');
  t = t.slice(0, a) + fs.readFileSync(path.join(__dirname, 'kimono_collar.js'), 'utf8').replace(/\r\n/g, '\n') + t.slice(b); }
rep("  if(role === 'farmer') try{ _faHat(g, bones); }", "  { const base = new THREE.Color(vr && vr['_01'] ? vr['_01'] : '#d8d2c4'), pale = base.r + base.g + base.b > 2.4;      // 掛け衿は着物の色に合わせる\n    root.traverse(n=>{ if(!n.isMesh || !n.material || (n.material.name !== 'eri' && n.material.name !== 'eriLine')) return; const c = n.material.clone(); if(n.material.name === 'eri'){ c.color.copy(base).lerp(new THREE.Color(1,1,1), pale ? 0 : .08); c.emissive.copy(base).multiplyScalar(pale ? .14 : .1); } else { c.color.copy(base).multiplyScalar(pale ? .62 : .45); c.emissive.setHex(0x000000); } n.material = c; }); }\n  if(role === 'farmer') try{ _faHat(g, bones); }");
// 着物の下半分を消す処理が、部品ごとに分かれたモデルでは動いていなかった（裾が袴の下から白く見えた）
rep("if(!n.isSkinnedMesh || !n.geometry.index || !n.geometry.groups.length) return;\n    const ms = Array.isArray(n.material) ? n.material : [n.material], gs = n.geometry.groups.filter(", "if(!n.isSkinnedMesh || !n.geometry.index) return;\n    const ms = Array.isArray(n.material) ? n.material : [n.material], gs = (n.geometry.groups.length ? n.geometry.groups : [{start:0, count:n.geometry.index.count, materialIndex:0}]).filter(");
// 巫女の袴は、胸のすぐ下の高めの位置で締める
rep("const yTop = hips.y + .21*sc,", "const yTop = hips.y + (red ? .245 : .21)*sc,");
fs.writeFileSync(f, t); console.log('OK');
