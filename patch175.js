// v2.5.1: 掛けた魚は、合わせるたび・時間がたつほど、少しずつ手前に寄ってくる
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('FAIL patch175 anchor count ' + n + ' ' + a.slice(0,80)); t = t.replace(a, ()=> b); }
rep("const GAME_VERSION = '2.5';", "const GAME_VERSION = '2.5.1';");
rep("['2.5','2026-12-30',", "['2.5.1','2026-12-30','釣りで掛けた魚が、少しずつ手前に寄ってくるようになった','A hooked fish is now drawn gradually closer to you'],\n    ['2.5','2026-12-30',");
rep("s.trip = 0; s.flash = 0; s.rest = false; s.len = len; fsRollFlash(s);", "s.trip = 0; s.flash = 0; s.rest = false; s.len = len; s.sx = s.x; s.sz = s.z; fsRollFlash(s);");
rep("    const F = s.fish;\n    if(F && !F.o.dead && !F.o.gone){", "    if(s.mode === 'bite'){                                                      // 掛けた魚(と浮き)を手前へ。合わせるたび・時間がたつほど寄る\n      const dx = player.pos.x - s.sx, dz = player.pos.z - s.sz, d = Math.hypot(dx, dz), m = Math.max(0, d - 2.2)*Math.min(1, s.hits/s.need*.75 + s.t*.05), k = Math.min(1, dt*2);\n      if(d > .01){ const nx = s.x + (s.sx + dx/d*m - s.x)*k, nz = s.z + (s.sz + dz/d*m - s.z)*k; if(WATER - heightAt(nx, nz) > .3){ s.x = nx; s.z = nz; } }      // 浅瀬より手前には寄せない\n    }\n    const F = s.fish;\n    if(F && !F.o.dead && !F.o.gone){");
fs.writeFileSync(f, t); console.log('OK');
