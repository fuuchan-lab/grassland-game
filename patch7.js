const fs=require('fs'); const g=process.argv[2]; let t=fs.readFileSync(g,'utf8');
const rep=(o,n)=>{ if(!t.includes(o)) throw new Error('missing: '+o.slice(0,90)); t=t.replace(o,()=>n); };
// ---- piece materials by name ----
rep("const piece = {mesh:pm, setBust:null};","const piece = {mesh:pm, setBust:null, mats:{}}; G.mn.forEach((nm,i)=>{ piece.mats[nm] = mm[i]; });");
// ---- state ----
rep("let outfitId = 'default', accHP = false, accGL = false;",`let outfitId = 'default', accHP = false, accGL = false;
const DESIGN_DEFAULT = {
  blazer:{jacket:'#131317', ribbon:'#c7141f', button:'#d9b333', pattern:'check', skirtBase:'#292930', skirtLine:'#454550', skirtAccent:'#611c2b'},
  hoodie:{color:'#c72121', string:'#f5f5f5'},
  dress:{color:'#8cc2ed', sash:'#f28ca8', skirt:'#8cc2ed'},
  acc:{hpBody:'#212126', hpAccent:'#cc1a24', frame:'#080809'}
};
const DS_KEY = 'grass_designs';                                        // 保存したデザイン一覧（キーは固定）
let design = JSON.parse(JSON.stringify(DESIGN_DEFAULT));
function mergeDesign(src){ const d = JSON.parse(JSON.stringify(DESIGN_DEFAULT)); if(src) for(const k in d) if(src[k]) for(const f in d[k]) if(typeof src[k][f] === 'string') d[k][f] = src[k][f]; return d; }`);
rep("outfitId = a.outfit || 'default'; accHP = !!a.hp; accGL = !!a.gl; } }catch(e){}","outfitId = a.outfit || 'default'; accHP = !!a.hp; accGL = !!a.gl; design = mergeDesign(a.design); } }catch(e){}");
rep("function getAvatar(){ return {skin:skinId, eye:eyeHex, bust:bustS, outfit:outfitId, hp:accHP, gl:accGL}; }","function getAvatar(){ return {skin:skinId, eye:eyeHex, bust:bustS, outfit:outfitId, hp:accHP, gl:accGL, design:design}; }");
rep("outfitId = a.outfit || 'default'; accHP = !!a.hp; accGL = !!a.gl;\n","outfitId = a.outfit || 'default'; accHP = !!a.hp; accGL = !!a.gl; design = mergeDesign(a.design);\n");
rep("recolorIris(rig, eyeHex); applyOutfit(rig); }","recolorIris(rig, eyeHex); applyOutfit(rig); applyDesign(rig); }");
// ---- painters ----
rep("function recolorIris(rig, hex){",`const hx3 = s=>[parseInt(s.slice(1,3),16)/255, parseInt(s.slice(3,5),16)/255, parseInt(s.slice(5,7),16)/255];
const mulC = (c,k)=> [Math.min(1,c[0]*k), Math.min(1,c[1]*k), Math.min(1,c[2]*k)];
function paintTex(w, h, fn){
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d'), id = cx.createImageData(w, h), a = id.data;
  for(let y=0;y<h;y++){ const V = 1 - y/(h-1); for(let x=0;x<w;x++){ const c = fn(x/(w-1), V, x, y), i = (y*w + x)*4; a[i] = c[0]*255; a[i+1] = c[1]*255; a[i+2] = c[2]*255; a[i+3] = 255; } }
  cx.putImageData(id, 0, 0); const tx = new THREE.CanvasTexture(cv); tx.anisotropy = 4; return tx;
}
const DPAINT = {
  blazerFront(d){ const jk = hx3(d.jacket), rib = hx3(d.ribbon), btn = hx3(d.button), dk = mulC(jk,.35), wh = [.95,.95,.97];
    return paintTex(256, 256, (U,V)=>{ const X = U*.6-.3, Z = .80+V*.72, ax = Math.abs(X); let c = jk; const vw = .052*(Z-1.17)/.29, mv = Z > 1.17 && Z < 1.47 && ax < vw, edge = Z > 1.14 && Z < 1.48 && Math.abs(ax - Math.max(vw,0)) < .004;
      if(mv) c = wh; if(edge) c = dk; if(mv && ax < .015 && Z > 1.10 && Z < 1.40) c = rib; if(ax < .02 && Z > 1.36 && Z < 1.42) c = rib; if(Z < 1.17 && ax < .0015) c = dk;
      for(const zz of [1.07,.98]) if(X*X + (Z-zz)*(Z-zz) < .009*.009) c = btn; return c; }); },
  hoodieFront(d){ const b = hx3(d.color), st = hx3(d.string), dk = mulC(b,.55);
    return paintTex(256, 256, (U,V)=>{ const X = U*.6-.3, Z = .80+V*.72, ax = Math.abs(X); let c = Z < .95 ? mulC(b,.82) : b;
      const top = Math.abs(Z-1.07) < .0025 && ax < .135, side = Math.abs(ax - (.10 + .035*(1.07-Z)/.15)) < .0025 && Z > .93 && Z < 1.07, bot = Math.abs(Z-.93) < .0025 && ax < .14; if(top || side || bot) c = dk;
      for(const sx of [-1,1]){ if(Math.abs(X - sx*.04) < .0035 && Z > 1.25 && Z < 1.44) c = st; if(Math.abs(X - sx*.04) < .0055 && Z > 1.245 && Z < 1.262) c = mulC(st,.83); }
      if(Math.abs(Z-1.455) < .012 && ax < .1) c = mulC(b,.8); return c; }); },
  dressFront(d){ const b = hx3(d.color), sh = hx3(d.sash), bow = mulC(sh,.8);
    return paintTex(256, 256, (U,V)=>{ const X = U*.6-.3, Z = .80+V*.72; let c = b; if(Z > 1.40 && Z < 1.47 && Math.abs(X) < .11) c = [.97,.97,.99]; if(Z > 1.03 && Z < 1.085) c = sh; if(X*X + (Z-1.06)*(Z-1.06) < .02*.02) c = bow; return c; }); },
  tartan(d){ const base = hx3(d.skirtBase), ln = hx3(d.skirtLine), ac = hx3(d.skirtAccent), pt = d.pattern;
    return paintTex(320, 80, (U,V,x,y)=>{ const fx = x%16, fy = y%16; let c = base; if(pt === 'plain') return c;
      if(pt === 'stripe'){ if(fx < 3) c = ln; else if(fx >= 8 && fx < 9) c = mulC(base,.62); else if(fx === 13) c = ac; return c; }
      if(fx < 3 || fy < 3) c = ln; if((fx >= 8 && fx < 9) || (fy >= 8 && fy < 9)) c = mulC(base,.62); if(fx === 13 || fy === 13) c = ac; return c; }); },
  dressSkirt(d){ const b = hx3(d.skirt); return paintTex(128, 64, (U,V)=>{ if(V < .1) return [.97,.97,.99]; return mulC(b, .9 + .1*Math.cos(2*Math.PI*U*16)); }); }
};
function setSolid(m, hex){ if(!m) return; if(m.map){ m.map.dispose && 0; } m.map = m.emissiveMap = null; m.color.set(hex); m.emissive.set(hex); m.needsUpdate = true; }
function setTex(m, tx){ if(!m) return; if(m.userData.dtx) m.userData.dtx.dispose(); m.userData.dtx = tx; m.map = m.emissiveMap = tx; m.color.set(0xffffff); m.emissive.set(0xffffff); m.needsUpdate = true; }
function applyDesign(rig){
  if(!rig || !rig.pieces) return; const P = rig.pieces, D = design;
  if(P.blazer){ const m = P.blazer.mats; setTex(m.BLAZER_FRONT, DPAINT.blazerFront(D.blazer)); setSolid(m.BLAZER_PLAIN, D.blazer.jacket); if(m.TARTAN) setTex(m.TARTAN, DPAINT.tartan(D.blazer)); }
  if(P.hoodie){ const m = P.hoodie.mats; setTex(m.HOODIE_FRONT, DPAINT.hoodieFront(D.hoodie)); setSolid(m.HOODIE_PLAIN, D.hoodie.color); }
  if(P.dress){ const m = P.dress.mats; setTex(m.DRESS_FRONT, DPAINT.dressFront(D.dress)); setTex(m.DRESS_SKIRT, DPAINT.dressSkirt(D.dress)); }
  if(P.headphones){ const m = P.headphones.mats; setSolid(m.HP_BODY, D.acc.hpBody); setSolid(m.HP_ACCENT, D.acc.hpAccent); }
  if(P.glasses){ setSolid(P.glasses.mats.FRAME, D.acc.frame); }
}
function recolorIris(rig, hex){`);
fs.writeFileSync(g,t); console.log('p7a ok');
