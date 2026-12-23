// patch77: 村人の帽子を菅笠に・畑の植えなおしを削除して農民が植える・刀の強化 (v5.7 -> v5.8)
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
function cut(from, to, body){ const i = h.indexOf(from), j = h.indexOf(to, i + 1); if(i < 0 || j < 0 || h.indexOf(from, i + 1) >= 0) throw new Error('cut: ' + from.slice(0, 60)); h = h.slice(0, i) + body + h.slice(j); }
rep("const GAME_VERSION = '5.7';", "const GAME_VERSION = '5.8';");

// ---- 菅笠 ----
rep("function _faHat(g, bones){", "function _oldFaHat(g, bones){");

// ---- 畑: 植えなおしのボタンを削除。収穫した場所は農民が植える ----
rep(`<br><button id="faPlantC" style="\${btn}">畑をニンジンに植えなおす</button><button id="faPlantK" style="\${btn}">畑をトウモロコシに植えなおす</button><button id="sfClose"`, `<br><button id="sfClose"`);
cut("  const plant = kind=>{ const F = _faFields(o.v);", "  document.getElementById('sfClose').onclick = closeTalk;\n}\nfunction _oldFaHat", "");
rep("p.ripe = false; p.rt = 200 + Math.random()*120; p.gr = 0; _sfGrow.push({f, p, i});", "p.ripe = false; p.gr = 0; _faHarvested(f, p, i);");
rep("function updateVillageExtras(dt){", "function updateVillageExtras(dt){\n  _faTick(dt);");
rep("if(o.mode === 'day' && pd < 3.6 && !(o.stayOut && o.scared > 0)){", "if(o.mode === 'day' && pd < 3.6 && !o.job && !(o.stayOut && o.scared > 0)){");
rep("  if(o.talking && !want && !W && !o.work){", "  if(o.planting) _faPose(o); else if(o._bent){ o._bent = false; _vset(o, 'J_Bip_C_Spine', 0, 0, 0); _vset(o, 'J_Bip_C_Chest', 0, 0, 0); }\n  if(o.talking && !want && !W && !o.work){");

// ---- 刀の強化（剣とは別に強さを持つ）----
rep("upg:{sword:0},", "upg:{sword:0, katana:0},");
rep("wpn().atk + inv.upg.sword : 0);", "wpn().atk + (inv.kind === 'katana' ? inv.upg.katana : inv.upg.sword) : 0);");
rep("canW = ()=> up.pts >= W_COST && inv.sword;", "canW = ()=> up.pts >= W_COST && (inv.sword || inv.katana);");
rep("function upgradeWeapon(){ if(!canW()) return; up.pts -= W_COST; inv.upg.sword++;", "function upgradeWeapon(k){ if(!canW()) return; up.pts -= W_COST; inv.upg[k === 'katana' ? 'katana' : 'sword']++;");
rep("刀 <small style=\"font-size:13px;opacity:.8\">+${inv.upg.sword}</small>", "刀 <small style=\"font-size:13px;opacity:.8\">+${inv.upg.katana}</small>");
rep("<li>攻撃力 <b>+${W.atk + inv.upg.sword}</b>（剣と同じ）</li>", "<li>攻撃力 <b>+${W.atk + inv.upg.katana}</b></li>");
rep("${inv.equipped && inv.kind === 'katana' ? 'はずす' : '装備する'}</button>`; }", "${inv.equipped && inv.kind === 'katana' ? 'はずす' : '装備する'}</button><button id=\"upK\" ${canW() ? '' : 'disabled'} style=\"margin-left:6px\">攻撃力 ＋1 強化（${W_COST}pt）</button>`; }");
rep("if(kq) kq.onclick = ()=> toggleMelee('katana');", "if(kq) kq.onclick = ()=> toggleMelee('katana'); const uk = document.getElementById('upK'); if(uk) uk.onclick = ()=> upgradeWeapon('katana');");
rep("Object.assign(inv, d.inv); const add", "Object.assign(inv, d.inv); if(inv.upg.katana === undefined) inv.upg.katana = inv.katana ? inv.upg.sword : 0; const add");      // 前のセーブの刀は、いまの強さを引き継ぐ

// ---- スキン: 帽子とヘッドホンの大きさ・靴下・ジャケット・スカート丈 ----
rep("function buildHatMesh(kind, hm){", "function _oldBuildHatMesh(kind, hm){");
rep("function applyHat(rig){", "function _oldApplyHat(rig){");
rep("if(!accHP) return; const hm = headMeasure(rig); if(!hm) return;", "if(!accHP) return; const hm = headMeasure(rig), F = headFit(rig); if(!hm || !F) return;");
rep("const g = new THREE.Group(), cy = hm.T - hm.hx*1.3, Rx = hm.hx*.97, Ry = (hm.T - cy) + .028, zb = hm.zc*.0 - .012;", "const g = new THREE.Group(), cy = F.earY, cs = Math.max(.72, Math.min(1, F.ear/.125)), Rx = F.ear + .024*cs, Ry = F.top - cy + .008, zb = -.008;");
rep("cup.position.set(sx*(hm.hx*.9 + .02), 0, zb); cup.rotation.z = -sx*.05;", "cup.position.set(sx*Rx, 0, zb); cup.rotation.z = -sx*.05; cup.scale.setScalar(cs);");
rep(`<div class="row"><span>装飾</span>`, `<div class="row" id="jackrow" style="display:none"><span>ジャケット</span><input type="color" id="jackcol"><span>シャツ</span><input type="color" id="shirtcol"><div class="btns" id="jackbtm"><button data-sk="1">スカート</button><button data-sk="0">ズボン</button></div></div>
    <div class="row" id="skirtrow" style="display:none"><span>スカート丈</span><input type="range" id="skirtlen" min="60" max="180" step="5" value="100"></div>
    <div class="row"><span>靴下</span><input type="color" id="sockcol" value="#f4f4f2"><input type="range" id="socklen" min="0" max="100" step="2" value="0"></div>
    <div class="row"><span>装飾</span>`);
rep('<button data-o="blazer">ブレザー</button>', '<button data-o="blazer">ブレザー</button><button data-o="jacket">ジャケット</button>');
rep("for(const k in (D.out||{})){ const p = mkPiece(", "if(D.out && D.out.blazer) D.out.jacket = D.out.blazer;\n  for(const k in (D.out||{})){ const p = mkPiece(");
rep("dressTops(rig); applyGi(rig); applyPhones(rig); fillSkin(rig);", "dressTops(rig); applyGi(rig); applyPhones(rig); fillSkin(rig); xApply(rig);");
rep("if(o === 'blazer'){ v = .13;", "if(o === 'jacket'){ v = .13; vw = .065; U.fTop.value.set(xLook().shirt); U.fBot.value.set(fem && xLook().jackSkirt ? ((d.blazer && d.blazer.skirtBase) || '#292930') : '#222224'); }\n  else if(o === 'blazer'){ v = .13;");
rep("for(const k of ['blazer', 'dress', 'sailorW', 'sailorB']){", "for(const k of ['blazer', 'dress', 'sailorW', 'sailorB', 'jacket']){");
rep("hat:accHat, design:design, hair:hairId}; }", "hat:accHat, design:design, hair:hairId, x:xLook()}; }");
rep("design = mergeDesign(a.design); if(typeof a.hair", "design = mergeDesign(a.design); _xl = a.x; if(typeof a.hair");
rep("accGL = !!a.gl; design = mergeDesign(a.design);\n", "accGL = !!a.gl; design = mergeDesign(a.design); _xl = a.x;\n");
rep("{default:'標準',blazer:'ブレザー',hoodie:'パーカー',dress:'ワンピース',sailorW", "{default:'標準',blazer:'ブレザー',jacket:'ジャケット',hoodie:'パーカー',dress:'ワンピース',sailorW");
rep("q('#accsel button').forEach(b=> b.classList.toggle('on', b.dataset.acc === 'hp'", "xRefreshUI(); q('#accsel button').forEach(b=> b.classList.toggle('on', b.dataset.acc === 'hp'");
rep("({default:'標準',blazer:'ブレザー',hoodie:'パーカー',dress:'ワンピース'}[s.outfit]", "({default:'標準',blazer:'ブレザー',jacket:'ジャケット',hoodie:'パーカー',dress:'ワンピース',sailorW:'セーラー服(白)',sailorB:'セーラー服(黒)',gym:'体操着',bloomers:'ブルマ',gi:'道着'}[s.outfit]");

const mods = ['farm.js', 'skinx.js'].map(n=> fs.readFileSync(path.join(__dirname, n), 'utf8')).join('\n');
const k = h.lastIndexOf('</script>'); h = h.slice(0, k) + mods + '\n' + h.slice(k);
fs.writeFileSync(f, h);
