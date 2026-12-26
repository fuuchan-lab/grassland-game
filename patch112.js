// v6.8.2 修正: 海の魚が見えない。遠くの魚で上限が埋まり、近くにいなくなっていた
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
// 現れる場所は、描かれる距離の内側を中心に。深場へ送る分も 110m まで
rep("r = rndS(NO_SPAWN,190), bx = px + Math.cos(a)*r", "r = rndS(NO_SPAWN, sp === 'turtle' ? 190 : 75), bx = px + Math.cos(a)*r");
rep("const push = deep && i < 50 ? rndS(70,260) - seaD(bx,bz) : 0", "const push = deep && i < 50 ? rndS(70, sp === 'turtle' ? 260 : 110) - seaD(bx,bz) : 0");
// 遠くなった魚は早く入れ替える（ウミガメはそのまま）
rep("Math.hypot(c.x-player.pos.x, c.z-player.pos.z) > 250){", "Math.hypot(c.x-player.pos.x, c.z-player.pos.z) > (c.sp === 'turtle' ? 250 : 125)){");
// 浅いところを泳いで、水の上から見えるように
rep("wy = Math.max(hb + .5, WATER - .6 - c.lvl*", "wy = Math.max(hb + .5, WATER - .5 - .45*c.lvl*");
rep("wy = Math.max(hb + .4, WATER - .4 - c.lvl*", "wy = Math.max(hb + .4, WATER - .35 - .4*c.lvl*");
rep("Math.max(hb + .5, WATER - .5 - m.lvl*", "Math.max(hb + .5, WATER - .5 - .4*m.lvl*");
rep("const want = Math.min(WATER - .35, Math.max(hb + .45, c.hold));", "const want = Math.min(WATER - .35, Math.max(hb + .45, WATER - 1.7, c.hold));");
// 離れた魚は、ときどきプレイヤーのいるほうへ泳いでくる（近づくと逃げる）
rep("else for(let i=0;i<20;i++){ const toShore = turtle && !c.onLand && Math.random() < .35, a = toShore ? Math.atan2(-SEA_DIR.z, -SEA_DIR.x) + rndS(-.6,.6) : rndS(0,6.283), r = toShore ? rndS(14,40) : ",
    "else for(let i=0;i<20;i++){ const toShore = turtle && !c.onLand && Math.random() < .35, pd = Math.hypot(player.pos.x-c.x, player.pos.z-c.z), toP = !turtle && !hira && i < 10 && pd > 18 && pd < 90 && Math.random() < .5, a = toShore ? Math.atan2(-SEA_DIR.z, -SEA_DIR.x) + rndS(-.6,.6) : toP ? Math.atan2(player.pos.z-c.z, player.pos.x-c.x) + rndS(-.5,.5) : rndS(0,6.283), r = toShore ? rndS(14,40) : toP ? rndS(10, Math.min(30, pd - 6)) : ");
// 浅瀬（水深75cm〜）にも入れるようにして、岸の近くまで来る
rep("return sd > -2 && dep > 1.3;", "return sd > -4 && dep > .75;");
fs.writeFileSync(f, h);
