// patch74: アイテムスロット・焚き火作成・侍はイノシシを狙わない・カニのはさみと脚・空と光 (v5.4.1 -> v5.5)
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
function cut(from, to, body){ const i = h.indexOf(from), j = h.indexOf(to, i + 1); if(i < 0 || j < 0 || h.indexOf(from, i + 1) >= 0) throw new Error('cut: ' + from.slice(0, 60)); h = h.slice(0, i) + body + h.slice(j); }
rep("const GAME_VERSION = '5.4.1';", "const GAME_VERSION = '5.5';");

// ---- アイテムスロット ----
rep("kind:'sword', carrot:0, corn:0};", "kind:'sword', carrot:0, corn:0, camp:0, slots:['sword', null, null, null, null, null], hand:0, seen:{sword:1}};");
rep("function renderGear(){", "function renderGear(){ hbSync(); _renderGear0(); hbRender(); }\nfunction _renderGear0(){");
rep("function renderBag(){\n  slotsEl.innerHTML = '';", "function renderBag(){ _renderBag0(); hbBagExtra(); }\nfunction _renderBag0(){\n  slotsEl.innerHTML = '';");
rep("addEventListener('keydown', e=>{ if(e.code === 'Digit4' || e.code === 'Numpad4') eat('apple'); });", "");
rep("addEventListener('keydown', e=>{ if(e.code === 'Digit5' || e.code === 'Numpad5') eat('carrot'); else if(e.code === 'Digit6' || e.code === 'Numpad6') eat('corn'); });", "");
rep("addEventListener('keydown', e=>{ if(e.code === 'Digit1' || e.code === 'Numpad1') eat('meat'); else if(e.code === 'Digit2' || e.code === 'Numpad2') eat('fish'); else if(e.code === 'Digit3' || e.code === 'Numpad3') eat('potion'); });", "");
rep("回復薬 <b>${inv.potion}</b> <kbd>3</kbd></span>", "回復薬 <b>${inv.potion}</b></span>");
rep("<li>ショートカット <b>4</b> キー</li>", "<li>スロットに入れて持ち、番号キーをもう一度押すと食べる</li>");
rep("<li>ショートカット <b>5</b> キー</li>", "<li>スロットに入れて持ち、番号キーをもう一度押すと食べる</li>");
rep("<li>ショートカット <b>6</b> キー</li>", "<li>スロットに入れて持ち、番号キーをもう一度押すと食べる</li>");
rep("<li>ショートカット <b>${type === 'meat' ? '1' : type === 'fish' ? '2' : '3'}</b> キー</li>", "<li>スロットに入れて持ち、番号キーをもう一度押すと使う</li>");
rep("  updatePlayerRig(dt, t);\n", "  updatePlayerRig(dt, t); hbHandUpdate(playerRig.by);\n");

// ---- 焚き火は作ってから、持って G で置く ----
rep("function bagExtraSlot(i){", "function bagExtraSlot(i){\n  if(i === 15 && inv.camp > 0) return `${icoImg('camp')}<span class=\"cnt\">${inv.camp}</span>`;");
rep("function bagExtraDetail(i){", "function bagExtraDetail(i){\n  if(i === 15 && inv.camp > 0) return `<h3>焚き火 <small style=\"font-size:13px;opacity:.8\">×${inv.camp}</small></h3><p class=\"desc\">組んである薪と囲いの石。スロットに入れて持ち、G キーで置く。F キーと火のマナ${FIRE_COST}で火がつく。</p>`;");
rep("  document.getElementById('craftArrow').onclick = ()=>{", "  hbCraftRow();\n  document.getElementById('craftArrow').onclick = ()=>{");
rep("else if(type === 'corn'){ o = _sfCornItem(); rot = [.3,.4,-.8]; }", "else if(type === 'corn'){ o = _sfCornItem(); rot = [.3,.4,-.8]; }\n    else if(type === 'camp'){ o = hbCampModel(); rot = [.5,.4,0]; }");
rep("if(inv.stick < STICK_NEED){ toast(`薪には木の棒が${STICK_NEED}本必要（いま${inv.stick}本）。森で拾おう`); return; }", "if(heldItem() !== 'camp') return;");
rep("inv.stick -= STICK_NEED; renderGear(); if(bagOpen) renderBag();\n  const g = new THREE.Group(); g.position.set(x, y, z);", "inv.camp--; renderGear(); if(bagOpen) renderBag();\n  const g = new THREE.Group(); g.position.set(x, y, z);");
rep("toast(`薪を置いた。近くで F キー", "toast(`焚き火を組んだ。近くで F キー");
rep("addEventListener('keydown', e=>{ if(e.code === 'KeyG') toggleRide(); });", "addEventListener('keydown', e=>{ if(e.code === 'KeyG' && !(heldItem() === 'camp' && !ride.horse)) toggleRide(); });");
rep("`木の棒 ${inv.stick}本（G キーで薪を置ける）`", "`木の棒 ${inv.stick}本（バッグで焚き火を作れる）`");
rep("<span><kbd>G</kbd>薪を置く（木の棒5本）</span>", "<span><kbd>1</kbd>～<kbd>6</kbd>持ち替え（食べ物はもう一度で食べる）</span><span><kbd>G</kbd>持っている焚き火を置く（バッグで作成）</span>");

// ---- 侍はイノシシを攻撃しない ----
rep("[].concat(crabs, onis, slimes, skeletons, goblins, spiders, flowers, boars)", "[].concat(crabs, onis, slimes, skeletons, goblins, spiders, flowers)");

// ---- カニ: 歩脚は左右3本ずつ、はさみを作り直す ----
rep("const zs = [.24, .09, -.07, -.22];", "const zs = [.2, .01, -.18];");
rep("root.rotation.y = sg*(i < 2 ? -1 : 1)*(.18 + (i === 0 || i === 3 ? .22 : 0));", "root.rotation.y = sg*[-.38, .04, .4][i];");
rep("el(knee, crabRed, .042, .042, .042, 0, 0, 0);", "el(knee, crabRed, .034, .03, .032, 0, 0, 0);");
cut("    el(elbow, crabRed, .07, .07, .07, 0, 0, 0);", "    P.claws.push({arm, upper, elbow, fore, jaw, sg});",
`    el(elbow, crabRed, .062, .06, .082, 0, 0, .025);
    const fore = new THREE.Group(); fore.rotation.set(-.12, -sg*.55, 0); fore.scale.setScalar(1.02); elbow.add(fore);
    const jaw = crabPincer(fore, sc);
`);

// ---- 空と光 ----
rep("if(window.__cloudMat) window.__cloudMat.color", "skyShade(elev, dir);\n  if(window.__cloudMat) window.__cloudMat.color");
rep("sun.shadow.bias = -.0005;", "sun.shadow.bias = -.0005; sun.shadow.normalBias = .04;");
rep("{left:-60,right:60,top:60,bottom:-60,near:1,far:400}", "{left:-70,right:70,top:70,bottom:-70,near:1,far:400}");

const mods = ['crab_claw.js', 'hotbar.js', 'sky.js'].map(n=> fs.readFileSync(path.join(__dirname, n), 'utf8')).join('\n');
const k = h.lastIndexOf('</script>'); h = h.slice(0, k) + mods + '\n' + h.slice(k);
fs.writeFileSync(f, h);
