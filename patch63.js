// patch63: セーラー服のウエストを細くする（バージョンは据え置き）
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("function buildPlayerRig(D){", `function sailorWaist(pos, si, sw, nv, bn){      // ウエストから上着の裾・スカートの腰回りまで、腕をのぞいてなめらかに絞る
  const dom = i=>{ let b = 0, w = 0; for(let k=0;k<4;k++) if(sw[i*4+k] > w){ w = sw[i*4+k]; b = si[i*4+k]; } return bn[b]; };
  const K = [[.62,0],[.9,.17],[1.0,.23],[1.15,.24],[1.24,.12],[1.34,0]];                          // [高さ, 絞る割合]
  const f = y=>{ for(let k=1;k<K.length;k++) if(y >= K[k-1][0] && y <= K[k][0]) return K[k-1][1] + (K[k][1] - K[k-1][1])*(y - K[k-1][0])/(K[k][0] - K[k-1][0]); return 0; };
  let zs = 0, zn = 0; for(let i=0;i<nv;i++){ const y = pos[i*3+1]; if(y > 1.02 && y < 1.3 && !/arm|hand/i.test(dom(i))){ zs += pos[i*3+2]; zn++; } } const zc = zn ? zs/zn : 0;
  for(let i=0;i<nv;i++){ const w = f(pos[i*3+1]); if(!w || /arm|hand/i.test(dom(i))) continue; pos[i*3] *= 1 - w; if(pos[i*3+2] < zc) pos[i*3+2] = zc + (pos[i*3+2] - zc)*(1 - w*.65); }                // 前側は体が突き抜けるので、背中側だけ絞る
  for(let i=0;i<nv;i++){ const y = pos[i*3+1]; if(Math.abs(pos[i*3]) < .12 && y > 1.02 && y < 1.34 && pos[i*3+2] > zc + .02) pos[i*3+2] += .022*Math.sin(Math.PI*(y - 1.02)/.32); }   // 胸元を少し前へ出して、肌がのぞかないようにする
}
function buildPlayerRig(D){`);
rep("const mkPiece = G=>{", "const mkPiece = (G, waist)=>{");
rep("    if(D.nb) slimWaist(pos, si, sw, nv, D.bones.map(b=>b.n));\n    const geo", "    if(D.nb) slimWaist(pos, si, sw, nv, D.bones.map(b=>b.n));\n    if(waist) sailorWaist(pos, si, sw, nv, D.bones.map(b=>b.n));\n    const geo");
rep("const p = mkPiece(D.out[k].g); p.hide", "const p = mkPiece(D.out[k].g, k === 'sailorW' || k === 'sailorB'); p.hide");
// セーラー服を着ている間は、服の下に隠れる胴の肌を描かない（絞った服から肌が突き抜けないように）
rep("function applyOutfit(rig){", `function hideTorsoSkin(rig, on){
  const m = rig.root.children.find(c=>c.isSkinnedMesh); if(!m || !m.geometry.index) return; const g = m.geometry;
  if(!rig._torso){
    const P = g.attributes.position, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, names = rig.D.bones.map(b=>b.n), I = g.index.array, keep = [], groups = [];
    const cov = i=>{ let b = 0, w = 0; for(let k=0;k<4;k++) if(sw[i*4+k] > w){ w = sw[i*4+k]; b = si[i*4+k]; } const y = P.getY(i); return /torso|hips/.test(names[b]) && y > .92 && y < 1.335; };
    rig.D.groups.forEach(gr=>{ const s = keep.length; for(let k=gr[0];k<gr[0]+gr[1];k+=3) if(!(cov(I[k]) && cov(I[k+1]) && cov(I[k+2]))) keep.push(I[k], I[k+1], I[k+2]); groups.push([s, keep.length - s]); });
    rig._torso = {full:g.index, cut:new THREE.BufferAttribute(new Uint16Array(keep), 1), groups};
  }
  const T = rig._torso, gs = on ? T.groups : rig.D.groups; g.setIndex(on ? T.cut : T.full); g.clearGroups(); gs.forEach((gr,i)=> g.addGroup(gr[0], gr[1], i));
}
function applyOutfit(rig){`);
rep("  dressTops(rig); applyGi(rig); applyPhones(rig);", "  hideTorsoSkin(rig, o === 'sailorW' || o === 'sailorB');\n  dressTops(rig); applyGi(rig); applyPhones(rig);");
fs.writeFileSync(f, h);
