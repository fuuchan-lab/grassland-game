// ===== 顔の調整（patch53 が installBlink の前に差し込む）=====
// ・鼻を小さく（前への出っぱりと幅をへらす）  ・女性だけ、目じりに少しだけまつげ
function faceTweak(D, idx, pos, base){
  const mi = D.mats.findIndex(m=> /Face_00_SKIN/.test(m.n)); if(mi < 0) return;
  const gr = D.groups[mi], set = new Set(); for(let q=gr[0]; q<gr[0]+gr[1]; q++) set.add(idx[q]); const vs = [...set];
  let y0 = 9, y1 = -9; for(const v of vs){ y0 = Math.min(y0, pos[v*3+1]); y1 = Math.max(y1, pos[v*3+1]); }
  const H = y1 - y0, s = H/.2464;
  let tip = -1, tz = -9; for(const v of vs){ const x = pos[v*3], y = pos[v*3+1]; if(Math.abs(x) < .02*s && y > y0 + .15*H && y < y0 + .45*H && pos[v*3+2] > tz){ tz = pos[v*3+2]; tip = v; } }
  if(tip < 0) return; const ty = pos[tip*3+1]; let zs = 0, zn = 0; for(const v of vs){ const x = pos[v*3], y = pos[v*3+1]; if(Math.abs(x) < .02*s && y > ty + .03*s && y < ty + .055*s){ zs += pos[v*3+2]; zn++; } }
  const zr = zn ? zs/zn : tz - .018*s;
  const setP = (v, x, y, z)=>{ pos[v*3] = base[v*3] = x; pos[v*3+1] = base[v*3+1] = y; pos[v*3+2] = base[v*3+2] = z; };
  for(const v of vs){
    let x = pos[v*3], y = pos[v*3+1], z = pos[v*3+2];
    const dn = Math.hypot(x/(.03*s), (y - ty)/(.032*s));                                         // 鼻
    if(dn < 1){ const w = 1 - dn, k = w*w*(3 - 2*w); z = z - Math.max(0, z - zr)*.42*k; x *= 1 - .2*k; y += (ty - y)*.12*k; }
    setP(v, x, y, z);
  }
  if(D.nb){                                                                                      // 女性: 目じりに少しだけまつげ（アイラインの外側の上辺を、すこし上と外へ）
    const li = D.mats.findIndex(m=> /Eyeline/.test(m.n)); if(li < 0) return; const g2 = D.groups[li], ls = new Set(); for(let q=g2[0]; q<g2[0]+g2[1]; q++) ls.add(idx[q]);
    const L = [...ls]; const mean = x=>{ let a = 0, n = 0; for(const v of L){ if(Math.sign(base[v*3]) === Math.sign(x) && Math.abs(Math.abs(base[v*3]) - Math.abs(x)) < .006*s){ a += base[v*3+1]; n++; } } return n ? a/n : 0; };
    for(const v of L){ const x = base[v*3], ax = Math.abs(x), t = Math.max(0, Math.min(1, (ax - .028*s)/(.04*s))); if(t <= 0) continue; const m = mean(x); if(base[v*3+1] > m - .0005){ const e = t*t*(1.4 - .4*t); setP(v, x + Math.sign(x)*.0035*s*e, base[v*3+1] + .0065*s*e, base[v*3+2] + .001*e); } }
  }
}
// 女性の横髪（耳の前にたれる毛束）を、顔の内側（中心寄り）へ寄せる。頭のてっぺんの髪は動かさない
function hairSideTweak(D, idx, pos, base){
  if(!D.nb) return; const seen = new Set();
  D.mats.forEach((m, mi)=>{
    if(!/_Hair_00_HAIR|HairBack|^PONYTAIL/.test(m.n)) return; const gr = D.groups[mi];
    for(let q=gr[0]; q<gr[0]+gr[1]; q++){ const v = idx[q]; if(seen.has(v)) continue; seen.add(v);
      const x = pos[v*3], y = pos[v*3+1], z = pos[v*3+2], ax = Math.abs(x); if(ax < .052 || z < -.03 || y > 1.56 || y < 1.15) continue;
      const w = Math.min(1, (1.56 - y)/.1), nx = Math.sign(x)*(ax - (ax - .05)*.6*w);
      pos[v*3] = base[v*3] = nx; }
  });
}
