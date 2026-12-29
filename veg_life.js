// ===== きゅうりとサツマイモ（農民との取引で手に入る。食べると体力+1。patch150 が差し込む）=====
// 見た目は実物を調べて合わせた:
//  きゅうり（白いぼ系）: 細長く少し反った鮮やかな濃い緑。表面に白いいぼ。へた側は短い軸、先のほうは色が薄く、しぼんだ黄色い花の跡
//  サツマイモ: 中ほどが太く両端が細い紡錘形。赤紫の皮に、ひげ根の出る浅いくぼみと細いひげ根。両端の切り口は薄い黄土色
HEAL.cucumber = 1; HEAL.satsuma = 1; FOODNAME.cucumber = 'きゅうり'; FOODNAME.satsuma = 'サツマイモ';
function _vgBody(G, len, n, radius, bend, color){              // 軸が y 方向の、少し反った実を輪切りに積む。戻り値は中心線
  const at = f=> [bend*Math.sin(Math.PI*f), (f - .5)*len, 0];
  for(let k=0;k<n;k++){ const f0 = k/n, f1 = (k + 1)/n; G.tube(at(f0), at(f1), radius(f0), radius(f1), 12, color(f0)); }
  return at;
}
function _sfCucumberItem(){
  const G = _sfGeo(), R = _sfRand(41), len = .36;
  const radius = f=> .006 + .032*Math.pow(Math.sin(Math.PI*(.04 + .92*f)), .35);
  const at = _vgBody(G, len, 18, radius, .035, f=> f < .12 ? 0x2c5c1f : f < .72 ? 0x35701f : f < .86 ? 0x4c8a2a : 0x78a83c);
  for(let i=0;i<70;i++){                                        // 白いいぼ
    const f = .07 + R()*.86, a = R()*6.2832, c = at(f), r = radius(f), dx = Math.cos(a), dz = Math.sin(a);
    G.tube([c[0] + dx*r*.95, c[1], c[2] + dz*r*.95], [c[0] + dx*(r + .006), c[1], c[2] + dz*(r + .006)], .0038, .0006, 4, 0xdbe8b4);
  }
  const top = at(1), bot = at(0);
  G.tube(bot, [bot[0] - .004, bot[1] - .028, 0], .009, .007, 8, 0x5f8f34);                // へた側の軸
  for(let i=0;i<5;i++){ const a = i/5*6.2832; G.tri([top[0], top[1], 0], [top[0] + Math.cos(a)*.02, top[1] + .022, Math.sin(a)*.02], [top[0] + Math.cos(a + .8)*.008, top[1] + .012, Math.sin(a + .8)*.008], i%2 ? 0xd9b92e : 0xbf9a2a); }   // しぼんだ花
  return new THREE.Mesh(G.geo(), _sfMat());
}
function _sfSatsumaItem(){
  const G = _sfGeo(), R = _sfRand(57), len = .34;
  const radius = f=> .006 + .068*Math.pow(Math.sin(Math.PI*(.02 + .96*f)), .85)*(1 + .07*Math.sin(f*11));
  const at = _vgBody(G, len, 18, radius, .022, f=> f < .06 || f > .94 ? 0x6e3a40 : f%.22 < .11 ? 0x742044 : 0x80264a);
  for(let i=0;i<22;i++){                                        // ひげ根の出るくぼみと、細いひげ根
    const f = .1 + R()*.8, a = R()*6.2832, c = at(f), r = radius(f), dx = Math.cos(a), dz = Math.sin(a), p = [c[0] + dx*r*.97, c[1], c[2] + dz*r*.97];
    G.tube([p[0] - dz*.01, p[1], p[2] + dx*.01], [p[0] + dz*.01, p[1], p[2] - dx*.01], .0035, .0035, 5, 0x4a1228);
    if(i%3 === 0) G.tube(p, [p[0] + dx*.022, p[1] - .016 - R()*.012, p[2] + dz*.022], .0018, .0004, 3, 0xb89a72);
  }
  for(const f of [0, 1]){ const c = at(f); G.tube(c, [c[0], c[1] + (f ? .012 : -.012), 0], .0065, .003, 8, 0xc9a66b); }   // 切り口
  return new THREE.Mesh(G.geo(), _sfMat());
}
function vgSlotId(i){ return i === 30 ? 'cucumber' : i === 31 ? 'satsuma' : undefined; }        // バッグの枠 30・31
function vgBagSlot(i){ const id = vgSlotId(i); return inv[id] > 0 ? `${icoImg(id)}<span class="cnt">${inv[id]}</span>` : ''; }
function vgBagDetail(i){
  const id = vgSlotId(i); if(!(inv[id] > 0)) return '';
  return `<h3>${FOODNAME[id]} <small style="font-size:13px;opacity:.8">×${inv[id]}</small></h3><ul><li>食べると体力 <b>+1</b></li><li>スロットに入れて持ち、番号キーをもう一度押すと食べる</li></ul><button id="vgEatBtn">食べる</button>`;
}
