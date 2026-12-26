// v6.8: 村の焚き火をかがり火に（機能は焚き火と同じ。照らす範囲はやや広い）
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
// 村のかがり火の形: 交差する3本の脚の上に鉄の籠、その中で薪が燃える
rep("function updateCamps(dt, t){", `var _kg = null;
function _kagariStand(g){
  const K = _kg || (_kg = {iron:new THREE.MeshPhongMaterial({color:0x2b2a2e, shininess:40, specular:0x777780}), rod:new THREE.CylinderGeometry(1,1,1,7),
    ring:new THREE.TorusGeometry(1,.06,6,24).rotateX(Math.PI/2), rim:new THREE.TorusGeometry(1,.09,6,24).rotateX(Math.PI/2)});
  const V = (x,y,z)=> new THREE.Vector3(x,y,z), Y = V(0,1,0);
  const bar = (a, b, r)=>{ const d = b.clone().sub(a), m = new THREE.Mesh(K.rod, K.iron); m.position.copy(a).addScaledVector(d, .5); m.scale.set(r, d.length(), r); m.quaternion.setFromUnitVectors(Y, d.normalize()); m.castShadow = true; g.add(m); };
  const ring = (geo, y, r)=>{ const m = new THREE.Mesh(geo, K.iron); m.position.y = y; m.scale.set(r, r, r); m.castShadow = true; g.add(m); };
  for(let k=0;k<3;k++){ const a = k*2.094 + .4, c = Math.cos(a), s = Math.sin(a); bar(V(c*.55, 0, s*.55), V(-c*.22, 1.36, -s*.22), .035); }      // 三本の脚
  ring(K.ring, .93, .12);                                                                                   // 脚の結び目
  ring(K.ring, 1.32, .25); ring(K.ring, 1.58, .39); ring(K.rim, 1.86, .47);                                    // 籠の輪
  for(let k=0;k<10;k++){ const a = k/10*6.283, c = Math.cos(a), s = Math.sin(a); bar(V(c*.08, 1.25, s*.08), V(c*.25, 1.32, s*.25), .016); bar(V(c*.25, 1.32, s*.25), V(c*.39, 1.58, s*.39), .016); bar(V(c*.39, 1.58, s*.39), V(c*.49, 1.9, s*.49), .016); }
}
function updateCamps(dt, t){`);
// 村の分: 石組みと地面の薪の代わりに、かがり火
rep("    for(let i=0;i<8;i++){ const a = i/8*Math.PI*2, s = new THREE.Mesh(new THREE.DodecahedronGeometry(.16 + Math.random()*.05, 0), stoneMatC); s.position.set(Math.cos(a)*.62, .09, Math.sin(a)*.62); s.rotation.set(Math.random()*3, Math.random()*3, 0); s.scale.y = .7; s.castShadow = true; g.add(s); }\n    const logs = new THREE.Group(); g.add(logs);\n    for(let i=0;i<7;i++){ const a = i/7*Math.PI*2 + .2, m = new THREE.Mesh(new THREE.CylinderGeometry(.075,.085,1.0,8), logCharMat); m.position.set(Math.cos(a)*.2, .46, Math.sin(a)*.2);",
    "    _kagariStand(g);\n    const logs = new THREE.Group(); g.add(logs);\n    for(let i=0;i<7;i++){ const a = i/7*Math.PI*2 + .2, m = new THREE.Mesh(new THREE.CylinderGeometry(.045,.055,.62,7), logCharMat); m.position.set(Math.cos(a)*.14, 1.64, Math.sin(a)*.14);");
rep("m.position.set(fx, .14, fz); flame.add(m); }\n    const glow = new THREE.Mesh(new THREE.PlaneGeometry(14,14)", "m.position.set(fx*.8, 1.6, fz*.8); flame.add(m); }\n    const glow = new THREE.Mesh(new THREE.PlaneGeometry(19,19)");
rep("camps.push({x, z, y, g, logs, flame, fl, glow, em, lit:true, t:0, village:true});", "camps.push({x, z, y, g, logs, flame, fl, glow, em, lit:true, t:0, village:true, eh:2.0});");
// 火の粉は籠の上から。明かりは高い位置から、少し広く
rep("e.m.position.set((Math.random()-.5)*.4, .6, (Math.random()-.5)*.4);", "e.m.position.set((Math.random()-.5)*.4, c.eh || .6, (Math.random()-.5)*.4);");
rep("if(best){ campLight.position.set(best.x, best.y + 1.2, best.z);", "if(best){ campLight.distance = best.village ? 46 : 34; campLight.position.set(best.x, best.y + (best.village ? 2.4 : 1.2), best.z);");
rep("c.glow.material.opacity = (.55 + .25*(1-DAY)) * (.9 + .1*Math.sin(t*13));", "c.glow.material.opacity = (.55 + .25*(1-DAY)) * (.9 + .1*Math.sin(t*13)) * (c.village ? .42 : 1);");
fs.writeFileSync(f, h);
