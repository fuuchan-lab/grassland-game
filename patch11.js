// patch11: 水中でSpaceを押すと浮上 / 泳ぐモーション(クロール) / ヒラメを大きく  (v1.6 -> v1.7)
// 使い方: node patch11.js index.html   ※patch10適用済み(v1.6)に対して実行。ヒラメの大型化は sea_life.js 側（patch10の再適用が必要）
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 70)); h = h.replace(a, () => b); }

rep("const GAME_VERSION = '1.6';", "const GAME_VERSION = '1.7';");
rep("<span><kbd>Space</kbd>ジャンプ</span>", "<span><kbd>Space</kbd>ジャンプ（水中では浮上）</span>");

// ---- 水中: Space で少しずつ浮上（深い所では水面まで。離すとゆっくり沈む）----
rep("const bedY = heightAt(player.pos.x, player.pos.z), deepW = WATER - bedY > 1.8 && sprint;",
    "const bedY = heightAt(player.pos.x, player.pos.z), deepW = WATER - bedY > 1.8 && sprint, swimUp = keys.Space && !ride.horse && WATER - bedY > 1.0 && (player.pos.y - EYE) < WATER + .2;");
rep("  if(keys.Space && player.onGround){ player.vy = 8; player.onGround = false; }\n  player.vy -= 22*dt;\n  player.pos.y += player.vy*dt;",
    "  if(swimUp){ player.vy = 2.6; player.onGround = false; } else if(keys.Space && player.onGround){ player.vy = 8; player.onGround = false; }\n" +
    "  player.vy -= 22*dt; if((player.pos.y - EYE) < WATER && player.vy < -2.5) player.vy = -2.5;                 // 水中ではゆっくり沈む\n" +
    "  player.pos.y += player.vy*dt;\n" +
    "  if(swimUp && player.pos.y > WATER + .15 + EYE){ player.pos.y = WATER + .15 + EYE; player.vy = 0; }          // 水面で止まる");

// ---- 泳ぐモーション（クロール: 体を水平にして腕で水をかき、足でバタ足）----
rep("function updatePlayerRig(dt, t){", "let swimBlend = 0, swimPh = 0;\nfunction updatePlayerRig(dt, t){");
rep("  R.sword.visible = armed;\n",
`  { const feetY = player.pos.y - EYE, bed2 = heightAt(player.pos.x, player.pos.z);
    const swimT = (!riding && !pstat.dead && WATER - bed2 > 1.2 && feetY > bed2 + .5 && feetY < WATER + .35) ? 1 : 0;
    swimBlend += (swimT - swimBlend)*Math.min(1, dt*6);
    const mv = Math.min(1, .3 + spdS/4); swimPh += dt*(3.2 + 2.2*mv);
    R.hips.rotation.x = 1.38*swimBlend;
    if(swimBlend > .01){
      const sb = swimBlend, a = swimPh, W = (o, k, v)=>{ o.rotation[k] = o.rotation[k]*(1 - sb) + v*sb; };
      W(R.torso,'x', -.1); W(R.torso,'y', Math.sin(a)*.18*mv); W(R.torso,'z', 0); W(R.head,'x', -1.05 + Math.sin(a*.5)*.05); W(R.head,'y', 0);
      W(R.upperArmR,'x', -2.25 + Math.sin(a)*.85*mv); W(R.upperArmL,'x', -2.25 + Math.sin(a + Math.PI)*.85*mv);          // 左右の腕が交互に前へ伸び、後ろへかく
      W(R.foreArmR,'x', -.25 - .6*Math.max(0, Math.cos(a))*mv); W(R.foreArmL,'x', -.25 - .6*Math.max(0, -Math.cos(a))*mv);
      W(R.upperArmR,'z', -.1); W(R.upperArmL,'z', .1);
      W(R.thighR,'x', Math.sin(a*2)*.32*mv + .05); W(R.thighL,'x', -Math.sin(a*2)*.32*mv + .05);                         // バタ足
      W(R.shinR,'x', .18 + .16*Math.max(0, Math.sin(a*2 + 1))); W(R.shinL,'x', .18 + .16*Math.max(0, -Math.sin(a*2 + 1)));
    }
  }
  R.sword.visible = armed;
`);
rep("root.position.set(player.pos.x, player.pos.y - EYE + .6*seatBlend + .12*deadLay + bob - Math.max(0, lunge)*.06, player.pos.z);",
    "root.position.set(player.pos.x, player.pos.y - EYE + .6*seatBlend + .12*deadLay + bob - Math.max(0, lunge)*.06 - 1.0*swimBlend + Math.sin(swimPh*.5)*.025*swimBlend, player.pos.z);");

fs.writeFileSync(f, h);
console.log('patch11 OK');
