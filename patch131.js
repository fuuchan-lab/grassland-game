// patch131: イルカが岩を突き抜けないようにする（v8.2 -> v8.3）
//  これまでは体の中心だけを岩の外へ押し出していた（しかも小さい岩 sc<1.2 は無視）。イルカは体長が約2.6〜2.9mあるので、
//  中心が岩の外でも、鼻先や尾が岩に刺さって見えた。体の3点（中心・鼻先・尾）で岩との距離を見て、岩の外へ押し出し、
//  岩に沿う向きへ頭を向ける。小さい岩も対象にする。岸（浅すぎる所）へは押し出さない。
// 使い方: node patch131.js index.html   ※patch130適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 80)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '8.2';", "const GAME_VERSION = '8.3';");
rep("push(dolphins, .8);", "push(dolphins, .8); dolRockAvoid();");
rep("function rockBlockAll(){", `function dolRockAvoid(){
  for(const c of dolphins){
    if(c.dead || c.gone || c === ride.horse || !c.g) continue;
    const half = DOL_L*.5*c.baseScale*.92, sx = Math.sin(c.h), sz = Math.cos(c.h), rocks = [];
    for(const s of [0, half, -half]) for(const r of _rocksNear(c.x + sx*s, c.z + sz*s, [])) if(rocks.indexOf(r) < 0) rocks.push(r);
    let hit = false, ax = 0, az = 0;
    for(const r of rocks){
      if(c.g.position.y > r.y + r.sc*(r.big ? .1 + .7*_mmTop() : .6) + .3) continue;
      for(const s of [0, half, -half]){
        const px = c.x + sx*s, pz = c.z + sz*s, R = (r.big ? _bigRockR(r, px, pz) : r.sc*.85) + .3, dx = px - r.x, dz = pz - r.z, d = Math.hypot(dx, dz);
        if(d >= R) continue;
        const ux = d > 1e-4 ? dx/d : 1, uz = d > 1e-4 ? dz/d : 0, k = R - d, nx = c.x + ux*k, nz = c.z + uz*k;
        if(!dolOK(nx, nz, .9)) continue;
        c.x = nx; c.z = nz; c.g.position.x = nx; c.g.position.z = nz; hit = true; ax = ux; az = uz;
      }
    }
    if(hit){
      const aw = Math.atan2(ax, az); let a1 = aw + Math.PI/2, a2 = aw - Math.PI/2;
      let d1 = Math.atan2(Math.sin(a1 - c.h), Math.cos(a1 - c.h)), d2 = Math.atan2(Math.sin(a2 - c.h), Math.cos(a2 - c.h)), df = Math.abs(d1) < Math.abs(d2) ? d1 : d2;
      c.h += Math.max(-.2, Math.min(.2, df*.3));            // 岩に沿う向きへ頭を向ける
      if(c.tt > .6) c.tt = .6;                              // 行き先を早めに選び直す
    }
  }
}
function rockBlockAll(){`);
fs.writeFileSync(f, t);
