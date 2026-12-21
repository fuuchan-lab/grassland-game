// ===== 目の形（patch54 が installBlink のあとで呼ぶ）=====
// 白目・黒目・ハイライト・アイラインの頂点を、目ごとに変形する。もとの位置（pristine）は保存しておき、選びなおしても重ならない。
const EYE_SHAPES = {std:'標準', tsuri:'つり目', tare:'たれ目', maru:'丸目', hoso:'細目', ookii:'大きめ'};
function installEyeShape(rig, D, idx, pos, base, geo){
  if(!rig.eyeV || !rig.eyeV.length) return;
  const whiteMi = D.mats.findIndex(m=> /EyeWhite/.test(m.n)); if(whiteMi < 0) return;
  const gw = D.groups[whiteMi], wv = new Set(); for(let q=gw[0]; q<gw[0]+gw[1]; q++) wv.add(idx[q]);
  const all = [...new Set([...rig.eyeV, ...rig.lashV])], orig = new Map(all.map(v=> [v, [base[v*3], base[v*3+1], base[v*3+2]]]));
  const eyes = [1, -1].map(sg=>{ let x0 = 9, x1 = -9, y0 = 9, y1 = -9, n = 0; for(const v of wv){ const x = orig.get(v) ? orig.get(v)[0] : base[v*3]; if(Math.sign(x) !== sg) continue; const y = base[v*3+1]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); n++; } return {sg, cx:(x0 + x1)/2, cy:(y0 + y1)/2, hw:Math.max(.004, (x1 - x0)/2)}; });
  rig.eyeShape = 'std';
  rig.setEyeShape = id=>{
    if(!EYE_SHAPES[id]) id = 'std'; rig.eyeShape = id;
    for(const v of all){
      const o = orig.get(v); let x = o[0], y = o[1];
      const e = eyes[x >= 0 ? 0 : 1]; let dx = x - e.cx, dy = y - e.cy; const out = Math.max(-1, Math.min(1, dx*e.sg/e.hw));
      if(id === 'tsuri'){ dy += e.hw*.26*out; }
      else if(id === 'tare'){ dy -= e.hw*.26*out; }
      else if(id === 'maru'){ dy *= 1.22; dx *= .97; }
      else if(id === 'hoso'){ dy *= .74; }
      else if(id === 'ookii'){ dx *= 1.12; dy *= 1.14; }
      base[v*3] = e.cx + dx; base[v*3+1] = e.cy + dy; if(!rig.blink){ pos[v*3] = base[v*3]; pos[v*3+1] = base[v*3+1]; }
    }
    geo.attributes.position.needsUpdate = true;
  };
}
