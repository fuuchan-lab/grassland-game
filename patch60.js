// patch60: 水中の呼吸ゲージ(30秒)、Shift の強制浮上を廃止 (v4.4 -> v4.5)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '4.4';", "const GAME_VERSION = '4.5';");
rep("deepW = !_cvDry && WATER - bedY > 1.8 && sprint,", "deepW = false,");
rep("  player.pos.y += player.vy*dt;\n  if(swimUp && player.pos.y > WATER + .15 + EYE)", `  player.pos.y += player.vy*dt;
  breathTick(dt);
  if(swimUp && player.pos.y > WATER + .15 + EYE)`);
rep("function hurtPlayer(dmg, from){", `// ---- 呼吸ゲージ: 頭まで水に潜ると30秒で息が切れ、切れると1秒ごとに1ダメージ ----
const BREATH_MAX = 30; let breath = BREATH_MAX, drownT = 0;
const airEl = document.createElement('div');
airEl.style.cssText = 'position:fixed;left:50%;bottom:92px;transform:translateX(-50%);width:240px;display:none;z-index:6;pointer-events:none;font:600 13px sans-serif;color:#dff4ff;text-shadow:0 1px 3px #000;text-align:center';
airEl.innerHTML = '<div>🫧 息 <b id="airnum"></b></div><div style="height:10px;border:1px solid rgba(255,255,255,.7);border-radius:6px;background:rgba(0,20,40,.55);overflow:hidden;margin-top:3px"><i id="airfill" style="display:block;height:100%;width:100%;background:linear-gradient(#9fe6ff,#3a9ee0)"></i></div>';
document.body.appendChild(airEl);
function breathTick(dt){
  const under = !_cvDry && !pstat.dead && player.pos.y < WATER - .08 && !(ride.horse && ride.horse.ray);
  if(under){ breath = Math.max(0, breath - dt); if(breath <= 0){ drownT -= dt; if(drownT <= 0){ drownT = 1; pstat.inv = 0; hurtPlayer(1); toast('息が続かない！ 水面へ'); } } }
  else { breath = Math.min(BREATH_MAX, breath + dt*(pstat.dead ? 30 : 12)); drownT = 0; }
  const show = breath < BREATH_MAX - .05; airEl.style.display = show ? 'block' : 'none';
  if(show){ document.getElementById('airfill').style.width = (breath/BREATH_MAX*100) + '%'; document.getElementById('airnum').textContent = Math.ceil(breath) + '秒'; document.getElementById('airfill').style.background = breath < 8 ? 'linear-gradient(#ffb0a0,#e04030)' : 'linear-gradient(#9fe6ff,#3a9ee0)'; }
}
function hurtPlayer(dmg, from){`);
fs.writeFileSync(f, h);
