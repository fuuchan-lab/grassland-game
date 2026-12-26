// v6.8.2: クエスト「ウミガメの産卵」と新アイテム翡翠
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("function trySleep(){", fs.readFileSync(__dirname + '/quest_turtle.js', 'utf8') + "\nfunction trySleep(){");
// 毎コマの更新・F キー・画面の案内
rep("takoRot(dt, playing && !bagOpen);", "takoRot(dt, playing && !bagOpen); updateQuest(dt, playing && !bagOpen);");
rep("if(!tryBedSheep() && !trySleep()){", "if(!tryQuest() && !tryBedSheep() && !trySleep()){");
rep("sleepHint() || vilHint()", "questHint() || sleepHint() || vilHint()");
// 卵を守っている間は、布団でもベッドヒツジでも眠れない
rep("function startSleep(){\n", "function startSleep(){\n  if(questGuarding()){ toast('卵を守っている間は眠れない'); return; }\n");
// ウミガメ: クエスト中と子ガメは、決めた場所へ向かう。クエスト中は遠くても消えない
rep("if(c.tt <= 0 || Math.hypot(c.tx-c.x, c.tz-c.z) < 1.2){", "if(!c.crawl && (c.tt <= 0 || Math.hypot(c.tx-c.x, c.tz-c.z) < 1.2)){");
rep("if(turtle && c.onLand) vt *= .4 + .9*Math.abs(Math.sin(c.ph*.5));", "if(turtle && c.onLand) vt *= .4 + .9*Math.abs(Math.sin(c.ph*.5));\n  if(c.crawl) vt = c.rest > 0 ? 0 : vt*c.spdK;");
rep("else if(Math.hypot(c.x-player.pos.x, c.z-player.pos.z) > 185){ scene.remove(c.g); c.gone = true; }\n    else if(active) updateSea(c, dt, t);", "else if(!c.q && Math.hypot(c.x-player.pos.x, c.z-player.pos.z) > 185){ scene.remove(c.g); c.gone = true; }\n    else if(active) updateSea(c, dt, t);");
// バッグの翡翠
rep("function bagExtraSlot(i){\n", "function bagExtraSlot(i){\n  if(i === 29 && inv.jade > 0) return `<img src=\"${jadeIcon()}\" alt=\"翡翠\"><span class=\"cnt\">${inv.jade}</span>`;\n");
rep("function bagExtraDetail(i){\n", "function bagExtraDetail(i){\n  if(i === 29 && inv.jade > 0) return `<h3>翡翠 <small style=\"font-size:13px;opacity:.8\">×${inv.jade}</small></h3>`;\n");
rep("inv.tako = 0; inv.takoOn = 0;", "inv.tako = 0; inv.takoOn = 0; inv.jade = 0;");
fs.writeFileSync(f, h);
