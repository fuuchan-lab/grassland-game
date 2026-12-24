// patch86: 三つ編みが揺れる / 値下げ交渉は1回0〜20枚を3回まで / 刀は金貨200枚 (v6.4.1 -> v6.4.2)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
function cut(from, to, b){ const i = h.indexOf(from), j = h.indexOf(to); if(i < 0 || j < i || h.indexOf(from, i + 1) >= 0) throw new Error('range: ' + from.slice(0, 60)); h = h.slice(0, i) + b + h.slice(j); }
rep("const GAME_VERSION = '6.4.1';", "const GAME_VERSION = '6.4.2';");

// ---- 三つ編みの揺れ: 付け根は固定、毛先ほど大きく。体にめり込まないよう、前後は前にだけ振れる ----
rep("  const origCnt = [gP, gB, gHair, gBack]",
`  const sw8 = {x:0, z:0, vx:0, vz:0, yaw:null};
  rig.swayHair = (dt, t, walk, ph, air)=>{
    if(!braid || !braid.visible || dt <= 0) return;
    const d = Math.min(dt, .05), dy = sw8.yaw === null ? 0 : Math.atan2(Math.sin(player.yaw - sw8.yaw), Math.cos(player.yaw - sw8.yaw)); sw8.yaw = player.yaw;
    const turn = Math.max(-4, Math.min(4, dy/d));
    const tx = Math.sin(ph)*.045*walk - turn*.014 + Math.sin(t*1.3)*.006, tz = .006 + Math.abs(Math.sin(ph))*.04*walk + .045*air + Math.sin(t*1.9)*.004;
    sw8.vx += ((tx - sw8.x)*70 - sw8.vx*5)*d; sw8.vz += ((tz - sw8.z)*70 - sw8.vz*5)*d; sw8.x += sw8.vx*d; sw8.z += sw8.vz*d;
    const ox = Math.max(-.075, Math.min(.075, sw8.x)), oz = Math.max(0, Math.min(.09, sw8.z));
    const a = braid.geometry.attributes.position, base = braid.userData.base || (braid.userData.base = a.array.slice());
    for(let i=0;i<a.count;i++){ const y = base[i*3+1], k = Math.max(0, Math.min(1, (1.50 - y)/.44)), w = k*k;
      a.array[i*3] = base[i*3] + ox*w; a.array[i*3+1] = y + (Math.abs(ox) + oz)*w*.15; a.array[i*3+2] = base[i*3+2] + oz*w; }
    a.needsUpdate = true;
  };
  const origCnt = [gP, gB, gHair, gBack]`);
rep("blinkUpdate(playerRig, dt);\n  if(hf){", "blinkUpdate(playerRig, dt);\n  if(playerRig.swayHair) playerRig.swayHair(dt, t, a, gaitPh, airT);\n  if(hf){");

// ---- 取引: 刀は金貨200枚。値下げ交渉は1回につき0〜20枚、相手ごとに3回まで ----
cut("function _price(o){", "const _FA_TRADES = [",
`const KATANA_PRICE = 200, NEGO_MAX = 3;
function _basePrice(o){ return o.role === 'smith' ? KATANA_PRICE : o._price || (o._price = 100 + 10*Math.floor(Math.random()*6)); }
function _price(o){ return _basePrice(o) - (o._off || 0); }
function _negoBtn(o, btn){ const left = NEGO_MAX - (o._negoN || 0); return \`<button id="trNego" style="\${btn}" \${left <= 0 ? 'disabled' : ''}>値下げ交渉（残り\${left}回）</button>\`; }
function _negoWire(o){ const b = document.getElementById('trNego'); if(b) b.onclick = ()=>{ if((o._negoN || 0) >= NEGO_MAX) return;
  o._negoN = (o._negoN || 0) + 1; const cut = Math.floor(Math.random()*21); o._off = (o._off || 0) + cut;
  _sfShow(o, cut ? \`「しょうがないな。金貨\${_price(o)}枚でいいよ」\` : '「悪いが、まけられないね」'); }; }
`);

// ---- 火矢: バッグで 矢1本＋火のマナ25 から作る。当たると威力1.5倍 ----
rep("// --- 木の棒・薪・焚き火・火のマナ ---", "const FARROW_MANA = 25, FARROW_MULT = 1.5;\nconst useFireArrow = ()=> (inv.farrow || 0) > 0 && inv.fireOn !== false;\n// --- 木の棒・薪・焚き火・火のマナ ---");
rep("if(inv.arrow <= 0){ toast(", "if(!useFireArrow() && inv.arrow <= 0){ toast(");
rep("BW.t = 0; BW.cd = .25; inv.arrow--; renderGear();", "BW.t = 0; BW.cd = .25; const fire = useFireArrow(); if(fire) inv.farrow--; else inv.arrow--; renderGear();");
rep("BW.arrows.push({mesh, vel:fw.clone().multiplyScalar(v), life:range/v, dmg:bowDmg(p), stuck:0, p});",
  "if(fire){ for(const [r, c, op] of [[.05, 0xfff0a0, .95], [.11, 0xff6a18, .55]]){ const fl = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), new THREE.MeshBasicMaterial({color:c, transparent:true, opacity:op, blending:THREE.AdditiveBlending, depthWrite:false})); fl.position.z = .36; fl.scale.z = 1.8; mesh.add(fl); } }\n  BW.arrows.push({mesh, vel:fw.clone().multiplyScalar(v), life:range/v, dmg:fire ? Math.round(bowDmg(p)*FARROW_MULT*10)/10 : bowDmg(p), stuck:0, p, fire});");
rep("if(hit){ damageCreature(hit, a.dmg, true); burst(a.mesh.position.clone().lerp(p1, hd), 0xd8c090, 5, 2);",
  "if(hit){ damageCreature(hit, a.dmg, true); burst(a.mesh.position.clone().lerp(p1, hd), a.fire ? 0xff7a20 : 0xd8c090, a.fire ? 22 : 5, a.fire ? 3 : 2);");
rep("const showArrow = inv.arrow > 0 || BW.drawing", "const showArrow = inv.arrow > 0 || useFireArrow() || BW.drawing");
rep("弓（攻撃力5〜15・矢 ${inv.arrow}）", "弓（攻撃力5〜15・矢 ${inv.arrow}${inv.farrow ? `・火矢 ${inv.farrow}` : ''}）");
rep("${icoImg('arrow',22)}矢 <b>${inv.arrow}</b></span></div>", "${icoImg('arrow',22)}矢 <b>${inv.arrow}</b></span>${inv.farrow ? `<span>🔥 火矢 <b>${inv.farrow}</b></span>` : ''}</div>");
rep("<button id=\"craftArrow\" ${canA ? '' : 'disabled'}>作る</button></div>`);",
  "<button id=\"craftArrow\" ${canA ? '' : 'disabled'}>作る</button></div>\n    <div class=\"urow\"><span>🔥 火矢を作る <small>矢1本＋火のマナ${FARROW_MANA}（矢${inv.arrow}・火のマナ${inv.mana}・所持 ${inv.farrow || 0}）</small></span><span>${inv.farrow ? `<button id=\"fireToggle\">${inv.fireOn === false ? '使わない' : '使う'}</button> ` : ''}<button id=\"craftFire\" ${inv.arrow >= 1 && inv.mana >= FARROW_MANA ? '' : 'disabled'}>作る</button></span></div>`);\n  document.getElementById('craftFire').onclick = ()=>{ if(inv.arrow < 1 || inv.mana < FARROW_MANA) return; inv.arrow--; inv.mana -= FARROW_MANA; inv.farrow = (inv.farrow || 0) + 1; Snd.sfx('coin'); toast('火矢を1本作った'); renderGear(); renderBag(); };\n  { const t = document.getElementById('fireToggle'); if(t) t.onclick = ()=>{ inv.fireOn = inv.fireOn === false; renderGear(); renderBag(); }; }");

// ---- 鍛冶屋: 作業中は右手に槌を持ち、打つたびに金属音 ----
rep("else if(kind === 'swing') burst(.18, 1500, .1, 'bandpass');",
  "else if(kind === 'swing') burst(.18, 1500, .1, 'bandpass');\n      else if(kind === 'clang'){ const k = rnd(.96,1.04); burst(.025, 5200, .5, 'highpass'); tone(1180*k, 1170*k, .55, .22); tone(2760*k, 2745*k, .42, .16); tone(4230*k, 4200*k, .28, .1, 'triangle'); tone(5870*k, 5830*k, .16, .06); tone(210, 120, .08, .25); }");
rep("if(hs < -.9 && !o._hit){ o._hit = true; if(Math.hypot(player.pos.x - o.x, player.pos.z - o.z) < 16) Snd.sfx('hit', .2); } else if(hs > 0) o._hit = false;",
  "if(hs < -.6 && !o._hit){ o._hit = true; mobVoice(o.x, o.z, 'clang', 32); } else if(hs > 0) o._hit = false;\n    _smithHammer(o);");
rep("if(o.work && !want && !W){", "if(o._hammer) o._hammer.visible = false;\n  if(o.work && !want && !W){");
rep("const villagers = [], _vilPop = new Map();",
  "function _smithHammer(o){                                               // 右手に槌を持たせる（柄は前腕と直角に、上向き）\n  const hand = o.bones['J_Bip_R_Hand'], elbow = o.bones['J_Bip_R_LowerArm']; if(!hand || !elbow) return;\n  if(!o._hammer){ const g = new THREE.Group(), wood = new THREE.MeshLambertMaterial({color:0x7a5230}), iron = new THREE.MeshPhongMaterial({color:0x50545a, specular:0x9aa0a8, shininess:50});\n    const grip = new THREE.Mesh(new THREE.CylinderGeometry(.018, .022, .34, 8), wood); grip.position.y = .11; g.add(grip);\n    const head = new THREE.Mesh(new THREE.BoxGeometry(.075, .075, .17), iron); head.position.y = .29; g.add(head); o._hammer = g; o.g.add(g); }\n  o.g.updateMatrixWorld(true);\n  const p = hand.getWorldPosition(new THREE.Vector3()), f = p.clone().sub(elbow.getWorldPosition(new THREE.Vector3())).normalize();\n  const up = new THREE.Vector3(0, 1, 0).addScaledVector(f, -f.y).normalize(), side = new THREE.Vector3().crossVectors(up, f);\n  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, up, f));\n  const s = o.g.getWorldScale(new THREE.Vector3()), h = o._hammer; h.visible = true;\n  h.position.copy(o.g.worldToLocal(p.addScaledVector(f, .06))); h.quaternion.copy(o.g.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q)); h.scale.set(1/s.x, 1/s.y, 1/s.z);\n}\nconst villagers = [], _vilPop = new Map();");
fs.writeFileSync(f, h);
