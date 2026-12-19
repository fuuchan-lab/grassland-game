const fs=require('fs');
const [,, html, outdir, dst]=process.argv;
let t=fs.readFileSync(html,'utf8');
const D=JSON.parse(fs.readFileSync(outdir+'/vrm_game.json','utf8'));
const tm=JSON.parse(fs.readFileSync(outdir+'/texmap.json','utf8'));
const tex={}; for(const k in tm){ const p=tm[k]; const ext=p.endsWith('.png')?'png':'jpeg'; tex[k]='data:image/'+ext+';base64,'+fs.readFileSync(p).toString('base64'); }
const lines=t.split('\n');
const i1=lines.findIndex(l=>l.startsWith('const PLAYER_AI'));
if(i1<0) throw 'no PLAYER_AI';
const i2=i1+1; if(!lines[i2].startsWith('const PLAYER_TEX')) throw 'no TEX line '+lines[i2].slice(0,40);
lines.splice(i1,2,'const PLAYER_AI = '+JSON.stringify(D)+';','const PLAYER_VRM_TEX = '+JSON.stringify(tex)+';');
t=lines.join('\n');
const a=t.indexOf('const playerRig = (()=>{'), b=t.indexOf('})();let hurtFace');
if(a<0||b<0) throw 'rig bounds';
const NEW=`const playerRig = (()=>{
  const dec = s => { const bin = atob(s), u = new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i] = bin.charCodeAt(i); return u; };
  const D = PLAYER_AI, root = new THREE.Group(), by = {}, bones = [];
  for(const d of D.bones){ const b = new THREE.Bone(); b.name = d.n; b.position.set(d.o[0], d.o[1], d.o[2]); by[d.n] = b; bones.push(b); (d.p ? by[d.p] : root).add(b); }
  const pb = dec(D.p), ub = dec(D.u), nb = dec(D.n), sib = dec(D.si), swb = dec(D.sw), ib = dec(D.i);
  const dp = new DataView(pb.buffer), du = new DataView(ub.buffer), di = new DataView(ib.buffer), nv = D.nv;
  const pos = new Float32Array(nv*3), uv = new Float32Array(nv*2), nor = new Float32Array(nv*3), sw = new Float32Array(nv*4), si = new Uint16Array(nv*4), idx = new Uint16Array(D.nf*3);
  for(let i=0;i<nv*3;i++){ pos[i] = dp.getInt16(i*2, true)/1e4; nor[i] = (nb[i] > 127 ? nb[i]-256 : nb[i])/127; }
  for(let i=0;i<nv*2;i++) uv[i] = du.getUint16(i*2, true)/65535;
  for(let i=0;i<nv*4;i++){ si[i] = sib[i]; sw[i] = swb[i]/255; }
  for(let i=0;i<D.nf*3;i++) idx[i] = di.getUint16(i*2, true);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos,3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor,3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv,2));
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(si,4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw,4)); geo.setIndex(new THREE.BufferAttribute(idx,1));
  D.groups.forEach((g,i)=> geo.addGroup(g[0], g[1], i));
  const ld = new THREE.TextureLoader();
  const mats = D.mats.map(m=>{
    const tx = ld.load(PLAYER_VRM_TEX[m.t]); tx.anisotropy = 4;
    const o = {map:tx, emissive:0xffffff, emissiveMap:tx, emissiveIntensity:.42, skinning:true, side:THREE.DoubleSide};
    if(m.a) o.alphaTest = .5;
    if(/Iris|Highlight|Brow|Eyeline|Mouth/.test(m.n)){ o.polygonOffset = true; o.polygonOffsetFactor = -2; o.polygonOffsetUnits = -2; }
    return new THREE.MeshLambertMaterial(o);
  });
  // ダメージ顔: 顔の頂点を「目を閉じ・眉をひそめた形」へずらす
  const hI = new Uint16Array(dec(D.hi).buffer), hD = new Int16Array(dec(D.hd).buffer), base = pos.slice();
  const rig = {root, by, mats, hurt:false};
  rig.setHurt = on=>{ rig.hurt = on; for(let k=0;k<hI.length;k++){ const i = hI[k]*3, f = on ? 1e-4 : 0; pos[i] = base[i] + hD[k*3]*f; pos[i+1] = base[i+1] + hD[k*3+1]*f; pos[i+2] = base[i+2] + hD[k*3+2]*f; } geo.attributes.position.needsUpdate = true; };
  const mesh = new THREE.SkinnedMesh(geo, mats); mesh.frustumCulled = false; root.add(mesh); root.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones), mesh.matrixWorld);
  const hold = new THREE.Group(), swd = buildSword(); hold.position.set(0, -.3, .012); swd.scale.setScalar(.8); swd.position.set(0, .08, 0); hold.add(swd); hold.visible = false;
  by.foreArmR.add(hold); by.sword = hold; by.swordMesh = swd;
  root.visible = false; scene.add(root);
  return rig;
`;
t=t.slice(0,a)+NEW+t.slice(b);
const o1="{ const tx = hf ? playerRig.texH : playerRig.texN; if(playerRig.mat.map !== tx){ playerRig.mat.map = tx; playerRig.mat.emissiveMap = tx; } }";
if(!t.includes(o1)) throw 'tex swap line';
t=t.replace(o1,"if(playerRig.hurt !== hf) playerRig.setHurt(hf);");
fs.writeFileSync(dst,t);
console.log('ok',t.length);
