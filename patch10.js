// patch10: 体力の自然回復 / 剣を握る手 / 海の生き物(ウミガメ・アジ・タイ・ヒラメ・サバ) / 川が海へつながる  (v1.5 -> v1.6)
// 使い方: node patch10.js index.html   ※patch9適用済み(v1.5)のindex.htmlに対して実行。sea_life.js が同じフォルダに必要
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 70)); h = h.replace(a, () => b); }
const sea = fs.readFileSync(path.join(__dirname, 'sea_life.js'), 'utf8');

rep("const GAME_VERSION = '1.5';", "const GAME_VERSION = '1.6';");

// ---- 川は海へ向かって流れ、海につながる（川の向きを海の方向にそろえる）----
const CELLRAND = "const cellRand = (cx, cz, k)=>{ const s = Math.sin(cx*127.1 + cz*311.7 + k*74.7 + NOISE_OFF*1.7)*43758.5453; return s - Math.floor(s); };";
rep(CELLRAND + "\n", "");
rep("const SEA_ANG = cellRand(7, 11, 3)*6.283, SEA_DIR = {x:Math.cos(SEA_ANG), z:Math.sin(SEA_ANG)}, SEA_COAST = 260;\n", "");
rep("let R_SWAP = Math.random() < .5, R0", CELLRAND + "\nconst SEA_ANG = cellRand(7, 11, 3)*6.283, SEA_DIR = {x:Math.cos(SEA_ANG), z:Math.sin(SEA_ANG)}, SEA_COAST = 260;      // 海の方向（川もこの向きに流れる）\nlet R_SWAP = Math.random() < .5, R0");
rep("const riverPt = (s, off=0)=> R_SWAP ? {x:s, z:riverC(s)+off} : {x:riverC(s)+off, z:s};",
    "const riverPt = (s, off=0)=>{ const c = riverC(s) + off; return {x:SEA_DIR.x*s - SEA_DIR.z*c, z:SEA_DIR.z*s + SEA_DIR.x*c}; };            // s: 海に向かう距離、c: 横ずれ");
rep("const riverAlong = (x,z)=> R_SWAP ? x : z;", "const riverAlong = (x,z)=> SEA_DIR.x*x + SEA_DIR.z*z;");
rep("const riverLat = (x,z)=> Math.abs((R_SWAP ? z : x) - riverC(riverAlong(x,z)));", "const riverLat = (x,z)=> Math.abs((-SEA_DIR.z*x + SEA_DIR.x*z) - riverC(riverAlong(x,z)));");

// ---- 海の生き物 ----
rep("const targetsList = ()=> koi.filter(k=>!k.dead)", sea + "\nconst targetsList = ()=> seaMobs.filter(k=>!k.dead).concat(koi.filter(k=>!k.dead))");
rep("const radiusOf = c => c.kind === 'koi'", "const radiusOf = c => c.kind === 'sea' ? c.rad*c.baseScale : c.kind === 'koi'");
rep("const centerOf = c => c.kind === 'koi'", "const centerOf = c => c.kind === 'sea' ? new THREE.Vector3(c.x, c.y + c.cy, c.z) : c.kind === 'koi'");
rep("function damageCreature(c, dmg){\n", "function damageCreature(c, dmg){\n  if(c.kind === 'sea'){ damageSea(c, dmg); return; }\n");
rep("  updateDrops(dt, t);\n  for(let i=boars.length-1", "  updateSeaAll(dt, t, playing && !bagOpen);\n  updateDrops(dt, t);\n  for(let i=boars.length-1");
rep("crayfish.filter(s=>s.dead), goblins.filter(s=>s.dead))){", "crayfish.filter(s=>s.dead), goblins.filter(s=>s.dead), seaMobs.filter(s=>s.dead))){");

// ---- 体力は1分ごとに1回復 ----
rep("  pstat.atkCd = Math.max(0, pstat.atkCd - dt); pstat.inv = Math.max(0, pstat.inv - dt);\n",
    "  pstat.atkCd = Math.max(0, pstat.atkCd - dt); pstat.inv = Math.max(0, pstat.inv - dt);\n" +
    "  if(playing && !bagOpen && !pstat.dead){ if(pstat.hp < pstat.maxHp){ regenT += dt; if(regenT >= 60){ regenT = 0; pstat.hp = Math.min(pstat.maxHp, pstat.hp + 1); renderHp(); popText(player.pos.clone().add(new THREE.Vector3(0,.3,0)), '+1 自然回復', '#8cff9a'); } } else regenT = 0; }      // 1分ごとに体力が1回復\n");
rep("function updateCombat(dt, t){", "let regenT = 0;\nfunction updateCombat(dt, t){");

// ---- 剣を握る手（指が握りに巻きつく）----
rep("  by.foreArmR.add(hold); by.sword = hold; by.swordMesh = swd;",
`  { const sk = new THREE.MeshLambertMaterial({color:0xf2cdb0, emissive:0xf2cdb0, emissiveIntensity:.12}), nail = new THREE.MeshLambertMaterial({color:0xe9b9a0});
    const grip = new THREE.Group(); grip.position.y = .0;
    for(let i=0;i<4;i++){                                                    // 4本の指が握りをぐるりと巻く
      const y = -.046 + i*.03, fr = .0245 - (i === 3 ? .002 : 0);
      const fg = new THREE.Mesh(new THREE.TorusGeometry(fr, .0108, 8, 20, Math.PI*1.55).rotateX(Math.PI/2).rotateY(-Math.PI*.4), sk); fg.position.y = y; grip.add(fg);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(.0105, 8, 6), sk); const ta = -Math.PI*.4 + Math.PI*1.55; tip.position.set(Math.cos(ta)*fr, y, -Math.sin(ta)*fr); grip.add(tip);
    }
    const palm = new THREE.Mesh(new THREE.BoxGeometry(.05, .13, .026), sk); palm.position.set(0, -.001, .036); palm.scale.set(1, 1, 1); grip.add(palm);        // てのひらと甲
    const thumb = new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.06,8), sk); thumb.position.set(.026, .06, .02); thumb.rotation.set(.5, 0, .9); grip.add(thumb);   // 親指が上からかぶさる
    hold.add(grip); hold.position.x = -.065;                                 // 握りが手のひらの中に入る位置へ
  }
  by.foreArmR.add(hold); by.sword = hold; by.swordMesh = swd;`);

fs.writeFileSync(f, h);
console.log('patch10 OK');
