// ===== 川辺の小石（patch21 が index.html に差し込む）: 岩より小さい石が川岸にころがっていて、近づくだけで拾える（1個＝石1つ）=====
const pickedStones = new Set();
const STONE_GEOS = [0,1,2].map(i=>{ const g = new THREE.DodecahedronGeometry(.13 + i*.035, 1), p = g.attributes.position; for(let k=0;k<p.count;k++){ const f = 1 + Math.sin(k*12.9898 + i*4.1)*.12; p.setXYZ(k, p.getX(k)*f*1.15, p.getY(k)*f*.62, p.getZ(k)*f); } g.computeVertexNormals(); return g; });
const STONE_MATS = [0x8d8a82, 0x9b968a, 0x77746d, 0xa8a398, 0x6e6b66].map(c=> new THREE.MeshLambertMaterial({color:c}));
function buildChunkStones(c){
  const list = [];
  withChunkRng(c.cx, c.cz, 93, ()=>{
    for(let i=0, n=0; i<260 && n<16; i++){
      const x = (c.cx + Math.random())*CHUNK, z = (c.cz + Math.random())*CHUNK, rl = riverLat(x,z);
      if(rl < 4 || rl > 11) continue;
      const y = heightAt(x,z); if(y < WATER - .5 || y > WATER + 1.7 || nearRuin(x,z,10)) continue;
      const ng = 1 + Math.floor(Math.random()*3);                                              // 1〜3個がまとまって落ちている
      for(let q=0;q<ng;q++){
        const sx = x + (Math.random()-.5)*1.6, sz = z + (Math.random()-.5)*1.6, sy = heightAt(sx,sz), id = c.cx+','+c.cz+','+n; n++;
        if(pickedStones.has(id) || sy < WATER - .6) continue;
        const m = new THREE.Mesh(STONE_GEOS[Math.floor(Math.random()*3)], STONE_MATS[Math.floor(Math.random()*5)]); m.position.set(sx, sy + .03, sz); m.rotation.set(0, Math.random()*6.283, 0); m.scale.setScalar(.8 + Math.random()*.5); m.receiveShadow = true; c.group.add(m);
        list.push({mesh:m, id, x:sx, z:sz, y:sy});
      }
    }
  });
  return list;
}
function updateStones(){
  if(!playing || bagOpen || pstat.dead) return;
  const pcx = Math.floor(player.pos.x/CHUNK), pcz = Math.floor(player.pos.z/CHUNK);
  for(let dz=-1; dz<=1; dz++) for(let dx=-1; dx<=1; dx++){
    const c = chunks.get((pcx+dx)+','+(pcz+dz)); if(!c || !c.stones) continue;
    for(let i=c.stones.length-1;i>=0;i--){
      const s = c.stones[i]; if(Math.abs(player.pos.x-s.x) > 1.7 || Math.abs(player.pos.z-s.z) > 1.7) continue;
      if(Math.hypot(player.pos.x-s.x, player.pos.z-s.z) > 1.7 || Math.abs(player.pos.y - EYE - s.y) > 2.2) continue;
      c.group.remove(s.mesh); pickedStones.add(s.id); c.stones.splice(i,1); inv.stone++; renderGear(); if(bagOpen) renderBag();
      popText(new THREE.Vector3(s.x, s.y+.5, s.z), `石 ${inv.stone}個`, '#d8d8d0'); Snd.sfx('pick');
    }
  }
}
