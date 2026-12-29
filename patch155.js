// patch155: 海岸線に入り組んだ区間を作り、壊れない岩の磯を点在させる（v2.0.2 -> v2.1）
// 使い方: node patch155.js index.html   ※patch154適用済みに対して実行
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 70)); t = t.replace(a, () => b); }
const mod = n=> fs.readFileSync(path.join(__dirname, n), 'utf8');
const after = (a, b)=> rep(a, a + b), before = (a, b)=> rep(a, b + a);

rep("const GAME_VERSION = '2.0.2';", "const GAME_VERSION = '2.1';");
before("    ['2.0.2',", "    ['2.1','2026-12-29','海岸線に入り江や岬を追加。岩の磯と、打ちつける波ができた','Coves and capes along the coast, plus rocky reefs with crashing waves'],\n");

// 海岸線の形
before("const seaD = (x, z)=>{", mod('coast_life.js'));
rep("return _sdv = SEA_DIR.x*x + SEA_DIR.z*z - SEA_COAST + (fbm(x*.011+5, z*.011+9, 2) - .5)*70; };",
    "const base = SEA_DIR.x*x + SEA_DIR.z*z - SEA_COAST; return _sdv = base + (fbm(x*.011+5, z*.011+9, 2) - .5)*70 + coastWarp(x, z, base); };");

// 磯の地面の形: ひとつながりの岩盤
rep("  // 池: すり鉢状にくぼめる\n",
    "  { const rm = reefMask(x, z); if(rm > 0) h = h*(1 - rm) + reefH(x, z)*rm; }\n  // 池: すり鉢状にくぼめる\n");
rep("H[j*M+i] = heightAt(x0 + (i-1)*st, z0 + (j-1)*st); self._ctd = 0; }", "H[j*M+i] = heightAt(x0 + (i-1)*st, z0 + (j-1)*st); self._ctd = 0; H[j*M+i] -= 1.6*smooth(.02, .3, reefMask(x0 + (i-1)*st, z0 + (j-1)*st)); }");

// 磯の地面は、砂ではなく黒っぽい砂利（aRock の分だけ暗くする）
rep("// 砂地（海から50m）\n    col[v*3] = _cc.r;",
    "// 砂地（海から50m）\n    const ik = yw < 6 && sd > -20 && sd < 26 ? isoK(x, z)*smooth(-20, -10, sd) : 0;\n    if(ik > 0){ sandA[v] *= 1 - ik; grav[v] = Math.max(grav[v], ik); rockA[v] = ik; }\n    col[v*3] = _cc.r;");
rep("grav = new Float32Array(V), sandA = new Float32Array(V),", "grav = new Float32Array(V), sandA = new Float32Array(V), rockA = new Float32Array(V),");
rep("g.setAttribute('aSand', new THREE.BufferAttribute(sandA,1)); g.setAttribute('uv'", "g.setAttribute('aSand', new THREE.BufferAttribute(sandA,1)); g.setAttribute('aRock', new THREE.BufferAttribute(rockA,1)); g.setAttribute('uv'");
rep("\\nattribute float aSand;\\nvarying float vGravel;", "\\nattribute float aSand;\\nattribute float aRock;\\nvarying float vRock;\\nvarying float vGravel;");
rep("vSand = aSand; vGUv = uv;", "vSand = aSand; vRock = aRock; vGUv = uv;");
rep("\\nvarying float vSand;\\nvarying vec2 vGUv;')\n                                       .replace", "\\nvarying float vSand;\\nvarying float vRock;\\nvarying vec2 vGUv;')\n                                       .replace");
rep("texture2D(tGravel, vGUv*5.0).rgb*.95, vGravel);", "texture2D(tGravel, vGUv*5.0).rgb*.95, vGravel);\\n  diffuseColor.rgb *= 1.0 - .58*vRock;");

// 磯の岩
before("function buildChunkTrees(cx, cz){", mod('iso_life.js'));
after("for(const m of buildChunkUndergrowth(cx, cz)) group.add(m);", "\n  const iso = buildChunkIso(cx, cz); for(const m of iso) group.add(m);");
rep("rocks:(rk ? rk.userData.rocks : []),", "rocks:(rk ? rk.userData.rocks : []).concat(iso.length ? iso[0].userData.rocks : []),");

// 磯の岩は壊せない（剣の的にもならない）
rep("if(!r.dead && Math.abs(r.x - px) < 14 && Math.abs(r.z - pz) < 14) out.push(r); }\n  return out;\n}\nfunction hitRock(r){\n",
    "if(!r.dead && !r.fixed && Math.abs(r.x - px) < 14 && Math.abs(r.z - pz) < 14) out.push(r); }\n  return out;\n}\nfunction hitRock(r){\n  if(r.fixed){ Snd.sfx('rockHit', 2.6); return; }\n");

rep("c.group.traverse(o=>{ if(o.isInstancedMesh) o.dispose(); });", "c.group.traverse(o=>{ if(o.isInstancedMesh) o.dispose(); if(o.userData.ownGeo) o.geometry.dispose(); });");

// 磯に打ちつける波しぶき
rep("function surfTick(){\n", "function surfTick(){\n  isoTick();\n");

// 波打ちぎわ: 入り組んだ海岸でも岸を見つけ、岸が大きく飛ぶ所はつながない
rep("for(let s = s0 - 45; s <= s0 + 45; s += 1.5){", "for(let s = s0 - 110; s <= s0 + 110; s += 2){");
rep("shore = s - 1.5 + 1.5*prev/(prev - h);", "shore = s - 2 + 2*prev/(prev - h);");
rep("ok.push(shore !== null);", "ok.push(shore !== null); shores.push(shore);");
rep("const pos = [], ad = [], au = [], idx = [], ok = [];", "const pos = [], ad = [], au = [], idx = [], ok = [], shores = [];");
rep("if(!ok[i] || !ok[i+1]) continue;", "if(!ok[i] || !ok[i+1] || Math.abs(shores[i] - shores[i+1]) > 9) continue;");

fs.writeFileSync(f, t); console.log('patch155 ok');
