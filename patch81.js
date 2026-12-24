// patch81: 釣り竿と釣り（生きた魚をバッグへ・放流）・池の底を川と同じ砂利に・砂の質感 (v6.0.1 -> v6.1)。釣りの本体は fishing.js
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '6.0.1';", "const GAME_VERSION = '6.1';");

// ---- 池の底も川と同じ砂利に ----
rep("smooth(-30, 12, seaD(x,z)));    // 海底も砂利の砂地", "smooth(-30, 12, seaD(x,z)), pondsNear(x,z).some(p=> pondD(p, x, z) < p.r*1.15) ? 1 : 0);    // 海底も砂利の砂地");
// ---- 砂: 細かい粒・風と波の筋・小石・貝のかけら ----
rep("terrainMat.onBeforeCompile = sh=>{\n  sh.uniforms.tGravel = {value:gravelTex};", `const sandTex = (()=>{
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), img = c.createImageData(S, S), D = img.data, TAU = 6.283185;
  for(let y=0;y<S;y++) for(let x=0;x<S;x++){
    const u = x/S, v = y/S, warp = Math.sin(TAU*u*2 + Math.sin(TAU*v*3))*.9 + Math.sin(TAU*(u*5 + v*2))*.35, rip = Math.sin(TAU*v*9 + warp*2.2);      // 砂紋（つなぎ目が出ない周期）
    const lum = rip*13 + (rip > .75 ? 8 : 0) + (Math.random() - .5)*34 + Math.sin(TAU*(u*3 - v*4))*4, q = Math.random(), i = (y*S + x)*4;
    let r = 150, g = 124, b = 86; if(q < .08){ r = 86; g = 70; b = 50; } else if(q < .12){ r = 196; g = 180; b = 148; } else if(q < .14){ r = 66; g = 60; b = 52; }
    D[i] = r + lum; D[i+1] = g + lum; D[i+2] = b + lum*.85; D[i+3] = 255;
  }
  c.putImageData(img, 0, 0);
  const dot = (x, y, rx, ry, a, col)=>{ for(const ox of [-S,0,S]) for(const oy of [-S,0,S]){ c.fillStyle = 'rgba(50,38,22,.45)'; c.beginPath(); c.ellipse(x+ox+1.2, y+oy+1.6, rx, ry, a, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(x+ox, y+oy, rx, ry, a, 0, TAU); c.fill(); } };
  for(let i=0;i<150;i++) dot(Math.random()*S, Math.random()*S, 1.4 + Math.random()*3.2, 1.1 + Math.random()*2, Math.random()*3, ['#8d8272','#b3a48a','#776a5a','#c9bda2','#9a8468'][i % 5]);
  for(let i=0;i<26;i++){ const x = Math.random()*S, y = Math.random()*S, r = 2.5 + Math.random()*3.5, a = Math.random()*TAU; dot(x, y, r, r*.55, a, i % 3 ? '#e9dfc8' : '#d9b9a0'); c.strokeStyle = 'rgba(140,116,88,.7)'; c.lineWidth = .7; for(let k=-2;k<=2;k++){ c.beginPath(); c.moveTo(x - Math.cos(a)*r, y - Math.sin(a)*r); c.lineTo(x + Math.cos(a + k*.4)*r*.8, y + Math.sin(a + k*.4)*r*.8); c.stroke(); } }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
})();
terrainMat.onBeforeCompile = sh=>{
  sh.uniforms.tGravel = {value:gravelTex}; sh.uniforms.tSand = {value:sandTex};`);
rep("'#include <common>\\nuniform sampler2D tGravel;", "'#include <common>\\nuniform sampler2D tSand;\\nuniform sampler2D tGravel;");
rep("float sn = texture2D(tGravel, vGUv*3.0).r;\\n  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.66,.58,.42)*(.8 + .36*sn), vSand);", "diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(tSand, vGUv*2.3).rgb*(.82 + .28*texture2D(tSand, vGUv*.37).r), vSand);");

// ---- 持ち物 ----
rep("camp:0, slots:['sword'", "camp:0, rod:0, rod2:0, f_funa:0, f_oikawa:0, f_ugui:0, f_aji:0, f_saba:0, f_koi:0, f_hirame:0, f_tai:0, slots:['sword'");
rep("function hbName(id){ return ", "function hbName(id){ if(fsIsItem(id)) return fsItemName(id); return ");
rep("'carrot','corn','camp']; }", "'carrot','corn','camp'].concat(fsOrder()); }");
rep("${id && !hbIsWeapon(id) ? `<span", "${id && !hbIsWeapon(id) && !fsIsRod(id) ? `<span");
rep("id = map[selSlot];", "id = selSlot >= 18 ? fsSlotId(selSlot) : map[selSlot];");
rep("const SLOT_COUNT = 18;", "const SLOT_COUNT = 30;");
rep("  if(i === 16 && inv.hide > 0) return `${icoImg('hide')}", "  if(i >= 18) return fsBagSlot(i);\n  if(i === 16 && inv.hide > 0) return `${icoImg('hide')}");
rep("  if(i === 16 && inv.hide > 0) return `<h3>", "  if(i >= 18) return fsBagDetail(i);\n  if(i === 16 && inv.hide > 0) return `<h3>");
rep("hbCraftRow(); armorCraftRow();", "hbCraftRow(); armorCraftRow(); fsCraftRow();");
rep("else if(type === 'coat'){", "else if(fsIsRod(type)){ o = fsRodObj(type); rot = [.2,.5,-Math.PI/4]; }\n    else if(fsIsFish(type)){ o = fsFishObj(type.slice(2)); rot = [.1,-.25,.25]; }\n    else if(type === 'coat'){");
// ---- 手に持つ ----
rep("const a = hbModel(want); a.scale.setScalar(want === 'camp' ? .28 : .2);", "const a = fsIsItem(want) ? fsHeld(want, true) : hbModel(want); a.scale.setScalar(fsIsItem(want) ? 1 : want === 'camp' ? .28 : .2);");
rep("const b = hbModel(want); b.scale.setScalar(want === 'camp' ? .42 : .26);", "const b = fsIsItem(want) ? fsHeld(want, false) : hbModel(want); b.scale.setScalar(fsIsItem(want) ? 1 : want === 'camp' ? .42 : .26);");
// ---- 操作: 左クリックで釣り、右クリックで放流 ----
rep("  if(inv.bowEq) return;\n  if(!playing || bagOpen || pstat.dead || pstat.atkCd > 0", "  if(fsClick()) return;\n  if(inv.bowEq) return;\n  if(!playing || bagOpen || pstat.dead || pstat.atkCd > 0");
rep("{ if(!tryPickApple()) special(); }", "{ if(!fsRelease() && !tryPickApple()) special(); }");
rep("updateMermaids(dt, t); updateDrops(dt, t);", "updateMermaids(dt, t); updateDrops(dt, t); fsUpdate(dt, t);");
// ---- 放した魚は、その水場で泳ぎつづける ----
rep("WATER - heightAt(nx,nz) > .9 && seaD(nx,nz) < -25){", "WATER - heightAt(nx,nz) > .9 && seaD(nx,nz) < -25 || f.free && WATER - heightAt(nx,nz) > .45){");
rep("WATER - heightAt(tx,tz) > 1.3 && seaD(tx,tz) < -25){", "WATER - heightAt(tx,tz) > 1.3 && seaD(tx,tz) < -25 || f.free && WATER - heightAt(tx,tz) > .6){");
rep("if(_rfWet(x,z)){ L.tx = x;", "if(_rfWet(x,z) || L.free && WATER - heightAt(x,z) > .5){ L.tx = x;");
rep("if(_rfWet(nx,nz)){ L.x = nx;", "if(_rfWet(nx,nz) || L.free && WATER - heightAt(nx,nz) > .45){ L.x = nx;");
rep("if(seaOK(c.sp,x,z) && (toShore", "if((seaOK(c.sp,x,z) || c.free && WATER - heightAt(x,z) > .6) && (toShore");
rep("if(seaOK(c.sp, nx2, nz2)){", "if(seaOK(c.sp, nx2, nz2) || c.free && WATER - heightAt(nx2, nz2) > .4){");

const mods = fs.readFileSync(path.join(__dirname, 'fishing.js'), 'utf8');
const k = h.lastIndexOf('</script>'); h = h.slice(0, k) + mods + '\n' + h.slice(k);
fs.writeFileSync(f, h);
