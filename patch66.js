// patch66: 衣装の隙間を埋める。服に隠れるはずの素肌を服の色で塗る（襟元・袖口・裾は画素単位で切るのでギザギザにならない）
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("function applyOutfit(rig){", `function _fillInit(rig){
  if(rig._fill !== undefined) return rig._fill;
  const m = rig.root.children.find(c=>c.isSkinnedMesh), i = rig.D.mats.findIndex(x=>/_Body_/.test(x.n)); if(!m || i < 0) return rig._fill = null;
  const g = m.geometry, n = g.attributes.position.count, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, names = rig.D.bones.map(b=>b.n), arm = new Float32Array(n);
  for(let v=0;v<n;v++) for(let k=0;k<4;k++) if(/Arm/.test(names[si[v*4+k]])) arm[v] += sw[v*4+k];
  g.setAttribute('aArm', new THREE.BufferAttribute(arm, 1));
  const Y = name=>{ let y = 0; for(let b = rig.D.bones.find(q=>q.n === name); b; b = b.p ? rig.D.bones.find(q=>q.n === b.p) : null) y += b.o[1]; return y; };
  const sh = Y('upperArmR'), el = Y('foreArmR'), U = {fOn:{value:0}, fTop:{value:new THREE.Color()}, fBot:{value:new THREE.Color()},
    fNeck:{value:new THREE.Vector4(9, 9, 0, .06)}, fCut:{value:new THREE.Vector4(9, 9, 9, 9)}};            // fNeck: 後ろ襟の高さ, 前襟の高さ, Vの深さ, Vの半幅 / fCut: 腰, 下の服の下端, 袖の下端, 脚の下端
  const mt = rig.mats[i];
  mt.onBeforeCompile = s=>{ Object.assign(s.uniforms, U);
    s.vertexShader = 'attribute float aArm; varying float vArm; varying vec3 vBind;\\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\\n vBind = position; vArm = aArm;');
    s.fragmentShader = 'uniform float fOn; uniform vec3 fTop, fBot; uniform vec4 fNeck, fCut; varying float vArm; varying vec3 vBind;\\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', \`#include <emissivemap_fragment>
      if(fOn > .5){ float fy = vBind.y; vec3 fc = vec3(-1.);
        float neck = vBind.z < -.02 ? fNeck.x : fNeck.y - fNeck.z*max(0., 1. - abs(vBind.x)/fNeck.w);
        if(vArm > .5){ if(fy > fCut.z && fy < neck) fc = fTop; }
        else if(fy < neck){ if(fy > fCut.x) fc = fTop; else if(fy > fCut.y) fc = fBot; else if(fy < fCut.y && fy < .8 && fy > fCut.w) fc = fBot; }
        if(fc.r >= 0.){ diffuseColor.rgb = fc; totalEmissiveRadiance = fc*.22; } }\`); };
  mt.needsUpdate = true;
  return rig._fill = {U, sh, el, neck:Y('head'), waist:Y('torso')};
}
function fillSkin(rig){                                                                               // 服の下に隠れる素肌を服の色にして、隙間や突き抜けを目立たなくする
  if(!rig || !rig.D) return; const F = _fillInit(rig); if(!F) return; const U = F.U, fem = !!rig.D.nb, o = outfitFor(fem);
  const d = (typeof design === 'object' && design) || {}, H = F.neck, W = F.waist, wrist = F.el - (F.sh - F.el)*.95, none = 9;
  U.fOn.value = o === 'default' ? 0 : 1; if(o === 'default') return;
  let neck = H - .02, front = H - .035, v = 0, vw = .06, waist = W - .02, low = fem ? .86 : .93, sleeve = wrist + .012, leg = none;
  if(o === 'blazer'){ v = .13; vw = .065; U.fTop.value.set((d.blazer && d.blazer.jacket) || '#131317'); U.fBot.value.set(fem ? ((d.blazer && d.blazer.skirtBase) || '#292930') : '#222224'); }
  else if(o === 'hoodie'){ v = .06; vw = .05; U.fTop.value.set((d.hoodie && d.hoodie.color) || '#c72121'); U.fBot.value.set('#222224'); }
  else if(o === 'sailorW' || o === 'sailorB'){ const C = SAILOR_COL[o]; v = .12; vw = .065; waist = W - .055; U.fTop.value.setRGB(C.top[0], C.top[1], C.top[2]); U.fBot.value.set(C.sk); }
  else if(o === 'dress'){ v = .02; U.fTop.value.set((d.dress && d.dress.color) || '#8fc8ee'); U.fBot.value.copy(U.fTop.value); sleeve = F.sh - .07; }
  else if(o === 'gym' || o === 'bloomers'){ U.fTop.value.set('#f4f4f4'); U.fBot.value.set(o === 'bloomers' ? ((d.bloomers && d.bloomers.color) || '#101012') : '#17171a'); sleeve = F.sh - .07; waist = o === 'bloomers' && fem ? .99 : fem ? .93 : .99; low = o === 'bloomers' ? .88 : fem ? .70 : .76; }
  else if(o === 'gi'){ neck = H - .03; front = H - .05; v = front - 1.28; vw = v*.62; U.fTop.value.set('#f3f2ec'); U.fBot.value.set('#f3f2ec'); sleeve = none; low = .8; leg = .14; }
  U.fNeck.value.set(neck, front, Math.max(0, v), Math.max(.01, vw)); U.fCut.value.set(waist, low, sleeve, leg);
}
function applyOutfit(rig){`);
rep("  hideTorsoSkin(rig, o === 'sailorW' || o === 'sailorB');\n  dressTops(rig); applyGi(rig); applyPhones(rig);", "  dressTops(rig); applyGi(rig); applyPhones(rig); fillSkin(rig);");
rep("if(typeof dressTops === 'function') dressTops(rig);", "if(typeof dressTops === 'function') dressTops(rig); fillSkin(rig);");
fs.writeFileSync(f, h);
