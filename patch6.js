const fs=require('fs'); const g=process.argv[2]; let t=fs.readFileSync(g,'utf8');
const rep=(o,n,all)=>{ if(!t.includes(o)) throw new Error('missing: '+o.slice(0,90)); t=all?t.split(o).join(n):t.replace(o,()=>n); };
// プレビュー位置
rep('half:[2.1,.42]','half:[2.4,.5]'); rep('camera.translateX(-P[0]*.24)','camera.translateX(-P[0]*.17)');
// ---- 遺跡: スタート付近に必ずある ----
rep("    const x = rndS(-95,95), z = rndS(-95,95), ds = Math.hypot(x-SPAWN.x, z-SPAWN.z);\n    if(ds < 35 || ds > 95 ||","    const x = rndS(-95,95), z = rndS(-95,95), ds = Math.hypot(x-SPAWN.x, z-SPAWN.z);\n    if(ds < 30 || ds > 72 ||");
rep("  const x = SPAWN.x*.4, z = SPAWN.z*.4;\n  return {x, z, y:Math.max(heightAt(x,z), WATER+1.5), yaw:Math.atan2(SPAWN.x-x, SPAWN.z-z)};",
`  for(let i=0;i<4000;i++){                                             // 条件をゆるめて、もう一度探す
    const x = SPAWN.x + rndS(-85,85), z = SPAWN.z + rndS(-85,85), ds = Math.hypot(x-SPAWN.x, z-SPAWN.z);
    if(ds < 28 || ds > 90 || hillMask(x,z) > .3 || riverLat(x,z) < RIVER_W+14 || Math.hypot(x-POND.x, z-POND.z) < POND.r+14 || seaD(x,z) > -60) continue;
    let lo = 1e9, hi = -1e9;
    for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++){ const h = heightAt(x+a*13, z+b*13); lo = Math.min(lo,h); hi = Math.max(hi,h); }
    if(lo < WATER+.2 || hi-lo > 3.2) continue;
    return {x, z, y:(lo+hi)/2, yaw:Math.atan2(SPAWN.x-x, SPAWN.z-z)};
  }
  const a0 = Math.atan2(-SEA_DIR.z, -SEA_DIR.x), x = SPAWN.x + Math.cos(a0)*45, z = SPAWN.z + Math.sin(a0)*45;     // それでも無ければ、海と反対側45mに建てる（足もとは平らにならされる）
  return {x, z, y:Math.max(heightAt(x,z), WATER+1.5), yaw:Math.atan2(SPAWN.x-x, SPAWN.z-z)};`);
// ---- 海の手前50mは砂地（草・花・木も生えない） ----
rep("const SEA_ANG =", "const SAND_W = 50;                                                      // 海岸線の手前、砂地になる幅(m)\nconst SEA_ANG =");
rep("if(y > 26 || y < WATER+.15 || nearRuin(x,z,17)) continue;","if(y > 26 || y < WATER+.15 || nearRuin(x,z,17) || seaD(x,z) > -SAND_W) continue;");
rep("if(y < WATER+.35 || y > 24 || nearRuin(x,z,17)) continue;","if(y < WATER+.35 || y > 24 || nearRuin(x,z,17) || seaD(x,z) > -SAND_W) continue;");
rep("if(y > 26 || y < WATER+.9 || nearRuin(p.x,p.z,20) ||","if(y > 26 || y < WATER+.9 || nearRuin(p.x,p.z,20) || seaD(p.x,p.z) > -SAND_W ||");
// terrain shader + attribute
rep("attribute float aGravel;\\nvarying float vGravel;\\nvarying vec2 vGUv;')","attribute float aGravel;\\nattribute float aSand;\\nvarying float vGravel;\\nvarying float vSand;\\nvarying vec2 vGUv;')");
rep("vGravel = aGravel; vGUv = uv;')","vGravel = aGravel; vSand = aSand; vGUv = uv;')");
rep("uniform sampler2D tGravel;\\nvarying float vGravel;\\nvarying vec2 vGUv;')","uniform sampler2D tGravel;\\nvarying float vGravel;\\nvarying float vSand;\\nvarying vec2 vGUv;')");
rep("texture2D(tGravel, vGUv*5.0).rgb*.95, vGravel);');","texture2D(tGravel, vGUv*5.0).rgb*.95, vGravel);\\n  float sn = texture2D(tGravel, vGUv*3.0).r;\\n  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86,.77,.57)*(.82 + .45*sn), vSand);');");
rep("const pos = new Float32Array(V*3), nor = new Float32Array(V*3), uv = new Float32Array(V*2), col = new Float32Array(V*3), colTex = new Float32Array(V*3), grav = new Float32Array(V), idx = [];","const pos = new Float32Array(V*3), nor = new Float32Array(V*3), uv = new Float32Array(V*2), col = new Float32Array(V*3), colTex = new Float32Array(V*3), grav = new Float32Array(V), sandA = new Float32Array(V), idx = [];");
rep("    grav[v] = gv; _cc.lerp(COL.gravel, gv);","    grav[v] = gv; _cc.lerp(COL.gravel, gv);\n    sandA[v] = smooth(-SAND_W-8, -SAND_W+4, seaD(x,z)) * (1 - smooth(8, 16, y - WATER));        // 砂地（海から50m）");
rep("g.setAttribute('aGravel', new THREE.BufferAttribute(grav,1));","g.setAttribute('aGravel', new THREE.BufferAttribute(grav,1)); g.setAttribute('aSand', new THREE.BufferAttribute(sandA,1));");
fs.writeFileSync(g,t); console.log('p6 ok');
