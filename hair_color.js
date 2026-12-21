// ===== 髪の色（patch56 が差し込む）=====
// 髪の素材（Hair / HairBack / PONYTAIL / PONYBAND以外）のテクスチャを、明るさ（つや）を残したまま指定の色に塗りなおす。'default' はもとの絵にもどす。
function recolorHair(rig, hex){
  if(!rig || !rig.D) return; rig._hcO = rig._hcO || {}; rig._hcK = rig._hcK || {};
  rig.D.mats.forEach((mt, i)=>{
    if(!/_Hair_00_HAIR|HairBack|^PONYTAIL/.test(mt.n)) return; const m = rig.mats[i]; if(!m) return;
    if(!rig._hcO[i]) rig._hcO[i] = {map:m.map, em:m.emissiveMap};
    const O = rig._hcO[i];
    if(hex === 'default' || !/^#[0-9a-f]{6}$/i.test(hex)){ m.map = O.map; m.emissiveMap = O.em; m.needsUpdate = true; rig._hcK[i] = ''; return; }
    if(rig._hcK[i] === hex) return; rig._hcK[i] = hex;
    const img = O.map && O.map.image; if(!img) return;
    const go = ()=>{
      if(rig._hcK[i] !== hex) return;
      const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height; if(!w) return;
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.drawImage(img, 0, 0);
      const d = c.getImageData(0, 0, w, h), a = d.data, R = parseInt(hex.slice(1,3), 16), G = parseInt(hex.slice(3,5), 16), B = parseInt(hex.slice(5,7), 16);
      for(let k=0;k<a.length;k+=4){ if(a[k+3] < 4) continue; const L = (a[k]*.3 + a[k+1]*.59 + a[k+2]*.11)/255, f = .55 + 1.7*L; a[k] = Math.min(255, R*f); a[k+1] = Math.min(255, G*f); a[k+2] = Math.min(255, B*f); }
      c.putImageData(d, 0, 0); const tx = new THREE.CanvasTexture(cv); tx.anisotropy = 4; if(O.map){ tx.wrapS = O.map.wrapS; tx.wrapT = O.map.wrapT; tx.flipY = O.map.flipY; tx.encoding = O.map.encoding; }
      m.map = tx; if(O.em) m.emissiveMap = tx; m.needsUpdate = true;
    };
    if(img.complete === false || !(img.naturalWidth || img.width)) img.addEventListener('load', go, {once:true}); else go();
  });
}
