// ===== 海岸線の形（patch155 が seaD の前に差し込む）=====
// まっすぐな浜はそのまま残し、ところどころを入り江と岬の入り組んだ海岸にする。海に沿った横方向の位置 s で区間が決まる
const coastS = (x, z)=> -SEA_DIR.z*x + SEA_DIR.x*z;
const _coastN = (s, L, k)=>{ const i = Math.floor(s/L), f = s/L - i, u = f*f*(3 - 2*f); return cellRand(i, k, 7)*(1 - u) + cellRand(i + 1, k, 7)*u; };       // 1次元のなめらかな乱数（0〜1）
const _coastIrr = i=> cellRand(i, 877, 1) < .55 ? 1 : 0;                  // 区間（220m）ごとに、入り組むかどうか
function coastWarp(x, z, base){
  const fade = 1 - smooth(120, 220, Math.abs(base)); if(fade <= 0) return 0;
  const s = coastS(x, z), cape = -isoK(x, z)*12*fade, i = Math.floor(s/220), m = _coastIrr(i) + (_coastIrr(i + 1) - _coastIrr(i))*smooth(.75, 1, s/220 - i); if(m <= 0) return cape;
  const w = (_coastN(s, 52, 878) - .5)*130 + (_coastN(s, 19, 879) - .5)*40 + (fbm(x*.03 + 11, z*.03 + 4, 2) - .5)*70;
  return cape + fade*m*w*(1 - isoK(x, z)*.6);
}
// 磯の区間（0〜1）。海岸に沿って点在する
function isoK(x, z){
  const s = coastS(x, z), L = 150, i = Math.floor(s/L); let k = 0;
  for(let j=i-1;j<=i+1;j++){
    if(cellRand(j, 991, 5) > .45) continue;
    const c = (j + .2 + cellRand(j, 991, 6)*.6)*L, half = 24 + cellRand(j, 991, 7)*28; k = Math.max(k, 1 - smooth(half, half + 14, Math.abs(s - c)));
  }
  return k;
}
// ---- 磯の岩盤（参考写真の形）: 海へ細長く突き出た、ひとつながりの岩の尾根。沖へ向かう溝とこぶ、くぼみの潮だまり ----
// 0 = 岩ではない / 1 = 岩盤。区間の中ほどがいちばん沖まで伸びる
function reefMask(x, z){
  const s = coastS(x, z), L = 150, i = Math.floor(s/L); let q = 9;
  for(let j=i-1;j<=i+1;j++){ if(cellRand(j, 991, 5) > .45) continue; const c = (j + .2 + cellRand(j, 991, 6)*.6)*L, half = 24 + cellRand(j, 991, 7)*28; q = Math.min(q, Math.abs(s - c)/half); }
  if(q > 1.25) return 0;
  const sd = seaD(x, z); if(sd < -18 || sd > 52) return 0;
  const n = (fbm(x*.11 + 2, z*.11 + 8, 2) - .5)*13, E = 5 + 36*Math.pow(Math.max(0, 1 - q*q*1.5), 1);
  return smooth(-17, -10, sd)*(1 - smooth(E - 3, E + 1, sd + n))*(1 - smooth(.92, 1.08, q + n*.012));
}
function reefH(x, z){
  const s = coastS(x, z), sd = seaD(x, z);
  const g1 = 1 - Math.abs(2*fbm(s*.27 + sd*.03, sd*.07 + 3, 2) - 1), g2 = 1 - Math.abs(2*fbm(s*.8, sd*.3 + 9, 2) - 1);      // 沖へ向かう大きな溝と、細かいこぶ
  let h = WATER + .45 + (1 - smooth(-12, 30, sd))*1.1 + (g1*g1 - .5)*2.9 + (g2 - .6)*.75 + (fbm(s*1.9, sd*1.3 + 5, 2) - .5)*.55 + (fbm(x*.055, z*.055, 2) - .5)*2.2;
  const pool = smooth(.54, .62, fbm(x*.15 + 21, z*.15 + 4, 2)); if(pool > 0) h = h*(1 - pool) + Math.min(h, WATER - .3)*pool;      // 潮だまり
  return h;
}
