// v2.5.2: 水の跳ね方を動きごとに変え（water_life.js の WTR_KIND）、水の音を作る。ヤマブキのBGMを大きく（yamabuki_life.js の YB_BGM_VOL）
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b,n=1){ const c = t.split(a).length - 1; if(c !== n) throw new Error('FAIL patch206 anchor count ' + c + ' ' + a.slice(0,80)); t = t.split(a).join(b); }
rep("function splashFx(x, z, k){ wtrSplash(x, z, k); }", "function splashFx(x, z, k, type, dir){ wtrSplash(x, z, k, type, dir); }\nconst _fwdA = ()=> Math.atan2(-Math.cos(player.yaw), -Math.sin(player.yaw));      // 進む向き（x を cos、z を sin にとった角度）");
// --- 動きごとの呼び分け ---
rep("splashFx(player.pos.x, player.pos.z, inW ? 1 : .55);", "splashFx(player.pos.x, player.pos.z, !inW ? .6 : Math.min(1, .45 - Math.min(0, player.vy)*.1), !inW ? 'out' : player.vy < -3.5 ? 'in' : 'run', inW && player.vy >= -3.5 ? _fwdA() : undefined);");
rep("keys.ShiftLeft ? .55 : .3);", "keys.ShiftLeft ? .55 : .3, keys.ShiftLeft ? 'run' : 'step', _fwdA());");
rep("dolJump = true; player.vy = 8.5; splashFx(player.pos.x, player.pos.z, 1);", "dolJump = true; player.vy = 8.5; splashFx(player.pos.x, player.pos.z, 1, 'jump', _fwdA());");
rep("dolJump = false; player.vy = -2; splashFx(player.pos.x, player.pos.z, 1);", "dolJump = false; player.vy = -2; splashFx(player.pos.x, player.pos.z, 1, 'dive');");
rep("c.air = false; splashFx(c.x, c.z, 1);", "c.air = false; splashFx(c.x, c.z, 1, 'dive');");
rep("splashFx(c.x, c.z, .8); c.jumpT = rndS(9, 30);", "splashFx(c.x, c.z, .8, 'jump', Math.PI/2 - c.h); c.jumpT = rndS(9, 30);");
rep("splashFx(h.x, h.z, .8);", "splashFx(h.x, h.z, .6, 'plop');");
// --- 音だけの所も、場面に合わせる ---
rep("Snd.sfx('splash', Math.max(0, 1 - d/25)*.45, 0);", "Snd.sfx('wPlop', Math.max(0, 1 - d/25)*.45, 0);");                                          // 跳ねるザリガニなど
rep("if(c.y < WATER + .15) Snd.sfx('splash', .5);", "if(c.y < WATER + .15) splashFx(c.x, c.z, .45, 'hit');");                                          // 海の生き物を打つ
rep("Snd.sfx(inW ? 'splash' : 'hit');", "Snd.sfx(inW ? 'wHit' : 'hit');");
rep("if(c.kind === 'koi'){ Snd.sfx('splash');", "if(c.kind === 'koi'){ splashFx(c.x, c.z, .5, 'hit');");
rep("Snd.sfx('splash', .6); burst(new THREE.Vector3(f.x, WATER, f.z), 0xdff4ff, 10, 2.2);", "splashFx(f.x, f.z, .35, 'hit');");                          // 川魚を打つ
rep("Snd.sfx('splash'); for(let i=0, n=2+Math.floor(Math.random()*3)", "Snd.sfx('wIn'); for(let i=0, n=2+Math.floor(Math.random()*3)");                 // タコを倒す
rep("Snd.sfx('splash'); for(let i=0;i<3;i++) dropItem('fish'", "Snd.sfx('wIn'); for(let i=0;i<3;i++) dropItem('fish'");                                   // イルカを倒す
rep("Snd.sfx('splash'); dropItem('fish', c.x, WATER, c.z, true); }", "Snd.sfx('wPlop'); dropItem('fish', c.x, WATER, c.z, true); }");                       // ザリガニを倒す
rep("Snd.sfx('splash'); o.singing = false;", "splashFx(o.x, o.z, .9, 'in'); o.singing = false;");                                                          // 人魚
rep("bambooSlash(W); Snd.sfx('slash'); Snd.sfx('splash'); return;", "bambooSlash(W); Snd.sfx('slash'); Snd.sfx('wSpin'); return;");                          // 渦潮斬
// --- 釣り ---
rep("Snd.sfx('splash', .8); burst(new THREE.Vector3(s.x, WATER + .05, s.z), 0xdff4ff, 14, 2);", "splashFx(s.x, s.z, .4, 'hit');");                          // 食いつき
rep("Snd.sfx('splash'); Snd.sfx('coin'); burst(new THREE.Vector3(s.x, WATER + .1, s.z), 0xdff4ff, 24, 3.5);", "splashFx(s.x, s.z, .8, 'jump'); Snd.sfx('coin');");   // 釣り上げ
rep("else { Snd.sfx('splash', .6); s.zc", "else { Snd.sfx('wRun', .6); s.zc");                                                                             // 引き合い
rep("inv[id]--; Snd.sfx('splash'); burst(new THREE.Vector3(p.x, WATER + .1, p.z), 0xdff4ff, 18, 2.6);", "inv[id]--; splashFx(p.x, p.z, .5, 'plop');");           // 放す・まく
rep("s.mode = 'wait'; s.t = 0; Snd.sfx('splash', .5); burst(new THREE.Vector3(s.x, WATER + .05, s.z), 0xdff4ff, 8, 1.4);", "s.mode = 'wait'; s.t = 0; splashFx(s.x, s.z, .35, 'plop');");   // ウキが落ちる
// --- 水の音 ---
rep("      else if(kind === 'squish'){", `      else if(kind === 'wStep'){ burst(.12, 2400, .2, 'bandpass', 0, .8); burst(.1, 900, .12, 'lowpass', .03); tone(rnd(600, 800), 340, .07, .04, 'sine', .02); }     // ぱしゃ
      else if(kind === 'wRun'){ burst(.16, 2800, .28, 'bandpass'); burst(.24, 1300, .2, 'bandpass', .05); burst(.12, 4500, .09, 'highpass', .1); }                                  // バシャッ
      else if(kind === 'wIn'){ tone(180, 55, .28, .26, 'sine'); burst(.5, 700, .34, 'lowpass'); burst(.6, 2600, .18, 'bandpass', .06); for(let i=0;i<5;i++){ const f = rnd(260, 620); tone(f, f*2.1, .05, .05, 'sine', .22 + i*.08); } }      // ザブン
      else if(kind === 'wOut'){ burst(.45, 1500, .24, 'bandpass'); for(let i=0;i<7;i++){ const f = rnd(700, 1500); tone(f, f*1.7, .035, .06, 'sine', .15 + i*.1 + rnd(0, .05)); } }                 // ザバァ（しずく）
      else if(kind === 'wJump'){ burst(.35, 900, .32, 'bandpass'); burst(.5, 2200, .28, 'bandpass', .08); burst(.6, 5000, .11, 'highpass', .16); }                                    // ザバーッ
      else if(kind === 'wDive'){ tone(130, 38, .55, .36, 'sine'); burst(.8, 500, .42, 'lowpass'); burst(.9, 2200, .22, 'bandpass', .12); tone(220, 90, .22, .13, 'sine', .34); for(let i=0;i<8;i++){ const f = rnd(200, 520); tone(f, f*2.3, .06, .05, 'sine', .4 + i*.09); } }      // ドボーン
      else if(kind === 'wHit'){ burst(.08, 3500, .34, 'bandpass'); burst(.25, 1200, .22, 'lowpass', .02); tone(300, 120, .1, .11, 'triangle'); }                                     // バシッ
      else if(kind === 'wPlop'){ tone(420, 900, .09, .16, 'sine'); tone(700, 300, .12, .08, 'sine', .08); burst(.08, 1800, .08, 'bandpass'); }                                       // ぽちゃん
      else if(kind === 'wSpin'){ burst(.9, 1100, .26, 'bandpass', 0, 1.5); burst(.8, 2600, .18, 'bandpass', .15, 2); burst(.6, 700, .22, 'lowpass', .3); }                              // ザァァ
      else if(kind === 'squish'){`);
// --- 版 ---
rep("const GAME_VERSION = '2.5.1';", "const GAME_VERSION = '2.5.2';");
rep("['2.5.1','2027-01-02',", "['2.5.2','2027-01-02','水しぶきの跳ね方を、歩く・走る・飛びこむ・跳ぶ・打つなどの動きごとに変え、水の音を作った。ヤマブキ戦のBGMを大きくした','Water now splashes differently for each action (wading, running, diving, leaping, striking) with new water sounds. Louder Yamabuki battle music'],\n['2.5.1','2027-01-02',");
fs.writeFileSync(f, t); console.log('OK');
