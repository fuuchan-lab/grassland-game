// v2.3.2: 鬼と魔女の曲は、相手がプレイヤーに気づいている間だけ流す（これまでは、近くにいるだけで流れた）
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('FAIL patch179 anchor count ' + n + ' ' + a.slice(0,80)); t = t.replace(a, ()=> b); }
rep("const GAME_VERSION = '2.3.1';", "const GAME_VERSION = '2.3.2';");
rep("['2.3.1','2026-12-30','画面がぼやけ", "['2.3.2','2026-12-31','鬼と魔女の曲は、相手に気づかれたときだけ流れる','Oni and witch music now plays only when they have noticed you'],\n    ['2.3.1','2026-12-30','画面がぼやけ");

// 気づかれている: 魔女は seen（見つけている）、鬼は標的がプレイヤー（村人を追っている鬼は数えない）。
// 見失っても 3 秒は流しつづける（境目で出たり消えたりしないように）
rep("let nd = 1e9; if(active && !pstat.dead){ for(const o of witches){ if(o.dead || o.gone) continue; const d = Math.hypot(o.x - player.pos.x, o.z - player.pos.z); if(d < nd) nd = d; } }\n  if(!_wb.on && nd < 45) _wb.on = true; else if(_wb.on && nd > 62) _wb.on = false;",
  "const can = active && !pstat.dead;\n  _wb.keep = !can ? 0 : witches.some(o=> !o.dead && !o.gone && o.seen) ? 3 : Math.max(0, (_wb.keep || 0) - dt); _wb.on = _wb.keep > 0;");
rep("let nd = 1e9; if(active && !pstat.dead){ for(const o of onis){ if(o.dead || o.gone) continue; const d = Math.hypot(o.x - player.pos.x, o.z - player.pos.z); if(d < nd) nd = d; } }\n  if(!_bgm.on && nd < 40) _bgm.on = true; else if(_bgm.on && nd > 54) _bgm.on = false;",
  "const can = active && !pstat.dead;\n  _bgm.keep = !can ? 0 : onis.some(o=> !o.dead && !o.gone && o.tgt && o.tgt.p) ? 3 : Math.max(0, (_bgm.keep || 0) - dt); _bgm.on = _bgm.keep > 0;");
fs.writeFileSync(f, t); console.log('OK');
