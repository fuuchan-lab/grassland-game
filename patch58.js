// patch58: セーラー服（白・黒）。馬はニンジンでなつく・鞍・蹴り (v4.2 -> v4.3)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '4.2';", "const GAME_VERSION = '4.3';");
// --- セーラー服 ---
rep("for(const k in (D.out||{})){ const p = mkPiece(D.out[k].g);", "if(D.out && D.out.blazer && D.nb){ D.out.sailorW = D.out.blazer; D.out.sailorB = D.out.blazer; }\n  for(const k in (D.out||{})){ const p = mkPiece(D.out[k].g);");
rep("function applyDesign(rig){", fs.readFileSync(__dirname + '/sailor_life.js', 'utf8') + "function applyDesign(rig){");
rep("  if(P.hoodie){ const m = P.hoodie.mats;", "  applySailorDesign(rig);\n  if(P.hoodie){ const m = P.hoodie.mats;");
rep('data-o="dress">ワンピース</button>', 'data-o="dress">ワンピース</button><button data-o="sailorW">セーラー服(白)</button><button data-o="sailorB">セーラー服(黒)</button>');
rep("b.dataset.o === 'dress' || b.dataset.o === 'bloomers') b.style.display", "b.dataset.o === 'dress' || b.dataset.o === 'bloomers' || b.dataset.o === 'sailorW' || b.dataset.o === 'sailorB') b.style.display");
rep("dress:'ワンピース',gym:'体操着',bloomers:'ブルマ',gi:'道着'}, eo2", "dress:'ワンピース',sailorW:'セーラー服(白)',sailorB:'セーラー服(黒)',gym:'体操着',bloomers:'ブルマ',gi:'道着'}, eo2");

// --- 馬: ニンジンを1〜5個あげるとなつき、鞍がついて乗れる。あげないで近づくと蹴られる ---
rep("const h = horseNear(); if(!h) return;", "const h = horseNear(); if(!h) return;\n  if(!h.ray && !h.tamed){ horseTame(h); return; }");
rep("function toggleRide(){", `function horseTame(h){
  if((h.kickT || 0) > 0) return;
  if(inv.carrot > 0){
    inv.carrot--; renderGear(); if(bagOpen) renderBag(); h.fed = (h.fed || 0) + 1; if(!h.need) h.need = 1 + Math.floor(Math.random()*5);
    Snd.sfx('eat'); burst(new THREE.Vector3(h.x, h.y + 1.6, h.z), 0xffb36a, 8, 1.8);
    if(h.fed >= h.need){ h.tamed = true; h.state = 'graze'; h.t = 3; toast('馬がなついた！ 鞍をつけた  G キーで乗れる'); mobVoice(h.x, h.z, 'neigh', 70); burst(new THREE.Vector3(h.x, h.y + 1.9, h.z), 0xff9ac0, 14, 2.4); }
    else toast('馬はニンジンをぽりぽり食べた…  まだ警戒している');
    return;
  }
  h.kickT = .8; mobVoice(h.x, h.z, 'neigh', 70); hurtPlayer(2, h); toast('馬に蹴られた！  ニンジン（1〜5個）をあげるとなつく');
}
function toggleRide(){`);
rep("(horseNear().ray ? 'G キーでフライングレイに乗る' : 'G キーで馬に乗る')", "(horseNear().ray ? 'G キーでフライングレイに乗る' : horseNear().tamed ? 'G キーで馬に乗る' : inv.carrot > 0 ? 'G キーでニンジンをあげる（なつくと乗れる）' : 'ニンジンがないと蹴られる（G キー）')");
rep("P.saddle.visible = false;", "P.saddle.visible = !!h.tamed;\n    if((h.kickT || 0) > 0){ h.kickT -= dt; P.body.rotation.x = Math.sin(Math.min(1, h.kickT/.8)*Math.PI)*.32; } else if(P.body.rotation.x !== 0) P.body.rotation.x = 0;");
rep("  // --- 尾: 太い根もとから", `  { const sM = new THREE.MeshPhongMaterial({color:0x9c2a2a, shininess:12}), tM = new THREE.MeshPhongMaterial({color:0xe9dcb0}), gM = new THREE.MeshPhongMaterial({color:0xc9a23a, shininess:90}), lM = new THREE.MeshPhongMaterial({color:0x7a4722, shininess:35});     // 鞍: 毛布・革のスカート・がい（ホーン）・腹帯・あぶみ
    const bx = (w, hh, d, x, y, z, m, rz)=>{ const b = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), m); b.position.set(x, y, z); if(rz) b.rotation.z = rz; saddle.add(b); return b; };
    bx(.62, .03, .6, 0, 1.495, .1, sM); bx(.58, .008, .56, 0, 1.512, .1, tM);
    for(const sg of [-1, 1]){ bx(.03, .3, .58, sg*.315, 1.36, .1, sM, sg*.12); bx(.032, .02, .6, sg*.337, 1.215, .1, tM, sg*.12); bx(.022, .27, .38, sg*.335, 1.37, .12, lM, sg*.12); }
    const hn = new THREE.Mesh(new THREE.CylinderGeometry(.014, .02, .07, 8), lM); hn.position.set(0, 1.63, .32); saddle.add(hn); const hd = new THREE.Mesh(new THREE.SphereGeometry(.03, 10, 8), gM); hd.scale.set(1.3, .5, 1.3); hd.position.set(0, 1.675, .32); saddle.add(hd);
    const gr = new THREE.Mesh(new THREE.TorusGeometry(.33, .016, 6, 24), lM); gr.scale.set(.88, 1.3, 1); gr.position.set(0, 1.1, .2); saddle.add(gr);
    for(const sg of [-1, 1]){ const bk = new THREE.Mesh(new THREE.BoxGeometry(.03, .04, .02), gM); bk.position.set(sg*.345, 1.33, .12); saddle.add(bk); }
  }
  // --- 尾: 太い根もとから`);
// --- セーラー服のリボンの色（キャラクリエイトで変更。アバターの保存データの中に入れる） ---
rep("eyeShape = 'std', hairColor = 'default';", "eyeShape = 'std', hairColor = 'default', sailorRibbon = '#c7141f';");
rep("if(typeof a.hairColor === 'string') hairColor = a.hairColor;", "if(typeof a.hairColor === 'string') hairColor = a.hairColor; if(/^#[0-9a-f]{6}$/i.test(a.sailorRibbon)) sailorRibbon = a.sailorRibbon;");
rep("hairColor:hairColor,", "hairColor:hairColor, sailorRibbon:sailorRibbon,");
rep("hairColor = typeof a.hairColor === 'string' ? a.hairColor : 'default';", "hairColor = typeof a.hairColor === 'string' ? a.hairColor : 'default'; sailorRibbon = /^#[0-9a-f]{6}$/i.test(a.sailorRibbon) ? a.sailorRibbon : '#c7141f';");
rep('<div class="row"><span>服装</span>', '<div class="row" id="sailorribrow" style="display:none"><span>セーラー服のリボン</span><input type="color" id="sailorrib" value="#c7141f"></div>\n    <div class="row"><span>服装</span>');
rep("  const eo = outfitFor(fem);\n", "  const eo = outfitFor(fem); { const sr = document.getElementById('sailorribrow'); if(sr){ sr.style.display = (eo === 'sailorW' || eo === 'sailorB') ? '' : 'none'; document.getElementById('sailorrib').value = sailorRibbon; } }\n");
rep("  bustIn.value = Math.round(bustS*100);", "  { const sri = document.getElementById('sailorrib'); sri.addEventListener('click', e=> e.stopPropagation()); sri.addEventListener('input', e=>{ e.stopPropagation(); sailorRibbon = sri.value; saveAvatar(); for(const k in skinRigs) applySailorDesign(skinRigs[k]); }); }\n  bustIn.value = Math.round(bustS*100);");
rep("  faceTweak(D, idx, pos, base);", "  faceTweak(D, idx, pos, base); hairSideTweak(D, idx, pos, base);");
rep("pos[i*3] *= 1 - .24*w; pos[i*3+2] = zc + (pos[i*3+2] - zc)*(1 - .16*w);", "pos[i*3] *= 1 - .34*w; pos[i*3+2] = zc + (pos[i*3+2] - zc)*(1 - .22*w);");
fs.writeFileSync(f, h);
