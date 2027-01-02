// ---------- ヤマブキ戦のBGM（オリジナル曲。gen_yb_bgm.html が yamabuki_bgm.aac に書き出す。ゲームはその録音を再生する）----------
// 編成は狩猟ものの管弦楽にならう: ピッコロ・フルート・オーボエ・クラリネット・ファゴット、ホルン4・トランペット3・トロンボーン3・テューバ、
// ティンパニ・小太鼓・大太鼓・シンバル・チャイム、ハープ、弦5部。音はすべて Web Audio で作る（録音は使わない）
// 4/4拍子、144、ニ短調。前奏6小節（森の異変）のあと、A（弦の刻み）・B（ホルンの主題）・C（総奏）・間奏の28小節をくり返す
const YB_STEP = 60/144/4, YB_INTRO = 6*16, YB_LOOP = 28*16;
const _ybHz = m=> 440*Math.pow(2, (m - 69)/12);
// 楽器: h=倍音の強さ(n)、f=胴の響き [中心Hz, 幅, 強さ]、a=立ち上がり、r=余韻、vib=ゆれ(セント)、uni=重ねる数とずれ、lp=明るさ（高さの何倍まで）、air=息の音、pan=並ぶ位置
const _YB_INST = {
  picc:  {h:n=> [0,1,.16,.05,.02][n] || 0, a:.04, r:.08, vib:14, uni:[0], air:.05, pan:-.15},
  flute: {h:n=> [0,1,.32,.12,.05,.02][n] || 0, a:.06, r:.12, vib:16, uni:[-4,4], air:.07, pan:-.2},
  oboe:  {h:n=> 1/Math.pow(n, .7), f:[1250, 600, 3.5], a:.04, r:.1, vib:18, uni:[0], pan:-.05},
  clar:  {h:n=> (n % 2 ? 1 : .08)/Math.pow(n, 1.1), f:[1500, 900, 1.3], a:.05, r:.1, vib:6, uni:[0], pan:.1},
  bsn:   {h:n=> 1/Math.pow(n, .8), f:[480, 260, 3.5], a:.05, r:.1, vib:8, uni:[-3,3], lp:12, pan:.2},
  horn:  {h:n=> 1/Math.pow(n, 1.25), f:[430, 320, 2.6], a:.07, r:.22, vib:7, uni:[-8,-2,4,9], lp:7, swell:1, pan:-.35},
  tpt:   {h:n=> 1/Math.pow(n, .75), f:[1500, 1100, 2.4], a:.03, r:.12, vib:10, uni:[-6,1,7], lp:10, swell:1, pan:.25},
  tbn:   {h:n=> 1/Math.pow(n, .9), f:[650, 420, 2.4], a:.045, r:.14, vib:5, uni:[-7,0,7], lp:9, swell:1, pan:.4},
  tuba:  {h:n=> 1/Math.pow(n, 1.6), f:[230, 160, 2], a:.06, r:.18, vib:0, uni:[-3,3], lp:8, swell:1, pan:.35},
  vln:   {h:n=> 1/n, f:[2600, 1800, 1], a:.07, r:.18, vib:20, uni:[-13,-4,5,12], lp:9, pan:-.5},
  vla:   {h:n=> 1/n, f:[1100, 900, 1], a:.07, r:.18, vib:16, uni:[-11,0,11], lp:8, pan:.15},
  vc:    {h:n=> 1/n, f:[550, 500, 1.4], a:.05, r:.16, vib:13, uni:[-10,0,10], lp:10, pan:.45},
  cb:    {h:n=> 1/Math.pow(n, 1.1), f:[240, 220, 1.4], a:.05, r:.16, vib:0, uni:[-8,8], lp:9, pan:.55},
  harp:  {h:n=> 1/Math.pow(n, 1.9), a:.004, r:.1, vib:0, uni:[0], pluck:1, pan:-.55}
};
function _ybWave(A, I, f){                                                // 高さごとに、胴の響きを反映した波形
  const c = A.ctx, N = Math.max(3, Math.min(40, Math.floor(9000/f))), re = new Float32Array(N + 1), im = new Float32Array(N + 1);
  for(let n=1;n<=N;n++){ let v = I.h(n); if(I.f){ const d = (n*f - I.f[0])/I.f[1]; v *= 1 + I.f[2]*Math.exp(-d*d); } im[n] = v; }
  return c.createPeriodicWave(re, im);
}
function _ybCh(A, name){                                                  // 楽器ごとの出口（位置とゆれは使い回す）
  let C = A.ch[name]; if(C) return C;
  const c = A.ctx, I = _YB_INST[name] || {pan:0, vib:0}, g = c.createGain(); C = A.ch[name] = {in:g};
  if(c.createStereoPanner){ const p = c.createStereoPanner(); p.pan.value = I.pan || 0; g.connect(p).connect(A.bus); } else g.connect(A.bus);
  if(I.vib){ const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5 + Math.random(); lg.gain.value = I.vib; l.connect(lg); l.start(); C.vib = lg; }
  return C;
}
// 1音: 楽器名、音の高さ(MIDI)、時刻、長さ、大きさ
function _ybN(A, name, m, t, dur, vol){
  const c = A.ctx, I = _YB_INST[name], C = _ybCh(A, name), f = _ybHz(m), key = name + m, g = c.createGain();
  const w = A.waves[key] || (A.waves[key] = _ybWave(A, I, f));
  t = Math.max(0, t + (Math.random() - .5)*.008);
  const end = t + dur + I.r;
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + I.a);
  if(I.pluck) g.gain.exponentialRampToValueAtTime(.0001, end + .5);
  else { if(I.swell && dur > .5){ g.gain.linearRampToValueAtTime(vol*.72, t + dur*.3); g.gain.linearRampToValueAtTime(vol, t + Math.max(dur*.9, I.a)); } else g.gain.setValueAtTime(vol*.9, t + Math.max(I.a, dur - .02)); g.gain.exponentialRampToValueAtTime(.0001, end); }
  let n = g;
  if(I.lp){ const q = c.createBiquadFilter(); q.type = 'lowpass'; const top = Math.min(9000, f*I.lp + 500); q.frequency.setValueAtTime(I.swell ? top*.25 : top, t); if(I.swell) q.frequency.linearRampToValueAtTime(top, t + I.a*1.5); g.connect(q); n = q; }
  n.connect(C.in);
  const k = 1/Math.sqrt(I.uni.length);
  let mix = g; if(I.uni.length > 1){ mix = c.createGain(); mix.gain.value = k; mix.connect(g); }
  for(const d of I.uni){ const o = c.createOscillator(); o.setPeriodicWave(w); o.frequency.value = f; o.detune.value = d + (Math.random() - .5)*3; if(C.vib) C.vib.connect(o.detune); o.connect(mix); o.start(t); o.stop(I.pluck ? end + .55 : end + .02); }
  if(I.air) _ybHiss(A, name, t, dur, vol*I.air, 'bandpass', Math.min(9000, f*3), 1, I.a);
}
function _ybHiss(A, ch, t, dur, vol, type, f, q, att){
  const c = A.ctx, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = A.noise; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q || .7;
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + (att || .002)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(fl).connect(g).connect(_ybCh(A, ch).in); s.start(t, Math.random()*.5); s.stop(t + dur + .02);
}
function _ybThump(A, ch, t, f0, f1, dur, vol){
  const c = A.ctx, s = c.createOscillator(), g = c.createGain(); s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + Math.min(.12, dur));
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(g).connect(_ybCh(A, ch).in); s.start(t); s.stop(t + dur + .02);
}
const _ybTimp = (A, m, t, v)=>{ const f = _ybHz(m); _ybThump(A, 'timp', t, f*1.06, f, 1.1, .5*v); _ybThump(A, 'timp', t, f*1.52, f*1.5, .5, .16*v); _ybHiss(A, 'timp', t, .12, .14*v, 'lowpass', 900); };
const _ybBass = (A, t, v)=>{ _ybThump(A, 'bd', t, 90, 42, .9, .55*v); _ybHiss(A, 'bd', t, .2, .2*v, 'lowpass', 300); };
const _ybSnare = (A, t, v)=>{ _ybHiss(A, 'sn', t, .13, .17*v, 'highpass', 1600); _ybThump(A, 'sn', t, 240, 180, .08, .09*v); };
const _ybCym = (A, t, v, att)=>{ _ybHiss(A, 'cym', t, att ? att + 1.2 : 2.2, .16*v, 'highpass', 5200, .7, att); _ybHiss(A, 'cym', t, att ? att + .8 : 1.4, .07*v, 'bandpass', 3200, 1.2, att); };
function _ybChime(A, m, t, vol){ const c = A.ctx, f = _ybHz(m); for(const [r, v, d] of [[1, 1, 3], [2.76, .5, 1.6], [5.4, .25, .8], [8.9, .12, .4]]){ const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f*r; g.gain.setValueAtTime(vol*v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(_ybCh(A, 'chime').in); o.start(t); o.stop(t + d + .02); } }
// ---- 譜面 ----
const _YB_CH = [[38,62,65,69],[34,62,65,70],[36,60,64,67],[38,62,65,69],[31,62,67,70],[34,62,65,70],[36,60,65,67],[33,61,64,69]];   // [低音, 和音3音]: Dm Bb C Dm Gm Bb Csus A
const _YB_MEL = [                                                          // [16分の位置, 高さ, 長さ]
  [[0,62,2],[2,62,1],[3,62,1],[4,69,6],[10,67,2],[12,65,2],[14,67,2]], [[0,65,6],[6,62,2],[8,70,8]], [[0,72,4],[4,70,2],[6,69,2],[8,67,4],[12,64,4]], [[0,69,12],[12,62,2],[14,64,2]],
  [[0,65,4],[4,67,2],[6,70,2],[8,74,6],[14,72,2]], [[0,70,4],[4,69,2],[6,70,2],[8,65,8]], [[0,67,3],[3,69,3],[6,70,2],[8,72,4],[12,76,4]], [[0,73,8],[8,69,4],[12,61,4]]];
function ybScoreStep(A, idx, t){
  const S = YB_STEP;
  if(idx < YB_INTRO){                                                      // 前奏: 森の異変
    const bar = Math.floor(idx/16), s = idx % 16;
    if(idx === 0){ _ybN(A, 'cb', 26, t, S*95, .09); _ybN(A, 'vc', 38, t, S*95, .05); _ybN(A, 'vc', 39, t + S*16, S*79, .045); }
    if(s === 0){ _ybTimp(A, 38, t, .5 + bar*.09); if(bar < 4){ _ybN(A, 'vln', 81 + (bar & 1), t, S*15, .012 + bar*.006); _ybN(A, 'vla', 68, t, S*15, .014 + bar*.006); } }
    if(bar === 1 && (s === 0 || s === 6)) _ybN(A, 'harp', s ? 56 : 50, t, S*5, .11);
    if(bar === 1 && s === 8){ _ybN(A, 'oboe', 75, t, S*5, .05); _ybN(A, 'oboe', 74, t + S*5, S*3, .045); }
    if(bar === 2 && s === 2){ _ybN(A, 'horn', 57, t, S*6, .09); _ybN(A, 'horn', 63, t + S*6, S*7, .11); }
    if(bar === 2 && s === 10) _ybChime(A, 75, t, .05);
    if(bar === 3 && (s === 0 || s === 4 || s === 8)) _ybN(A, 'bsn', s === 8 ? 44 : 45 - s/4, t, S*3.5, .09);
    if(bar === 3 && s === 8){ _ybN(A, 'clar', 68, t, S*3, .055); _ybN(A, 'clar', 62, t + S*3, S*4, .055); }
    if(bar === 4 && s % 4 === 0){ _ybN(A, 'tbn', 45 + s/4, t, S*3, .09); _ybN(A, 'tuba', 33 + s/4, t, S*3, .1); _ybTimp(A, 33, t, .7); }
    if(bar === 5){ if(s % 2 === 0 || s >= 8) _ybTimp(A, 33, t, .25 + s*.045); if(s >= 8) _ybSnare(A, t, .2 + (s - 8)*.09);
      if(s === 0){ for(const m of [57, 61, 64]) _ybN(A, 'horn', m, t, S*15.5, .07); _ybCym(A, t, .8, S*15); }
      if(s >= 8) _ybN(A, 'vln', [61,64,67,69,73,76,79,81][s - 8], t, S, .06); }
    return;
  }
  const i = (idx - YB_INTRO) % YB_LOOP, bar = Math.floor(i/16), s = i % 16;
  const sec = bar < 8 ? 'A' : bar < 16 ? 'B' : bar < 24 ? 'C' : 'D';
  if(sec === 'D'){                                                         // 間奏: 気配を探る
    const b = bar - 24, root = [38, 39, 38, 33][b];
    if(s === 0){ _ybN(A, 'cb', root - 12, t, S*15, .1); _ybN(A, 'vc', root, t, S*15, .06); _ybTimp(A, root, t, .55); if(b < 3){ _ybN(A, 'vln', b === 1 ? 82 : 81, t, S*15, .02); } }
    if(b < 3 && s % 2 === 0) _ybN(A, 'harp', [50, 57, 62, 65, 68, 65, 62, 57][s/2] + (b === 1 ? 1 : 0), t, S*2, .07);
    const w = [[[4,'oboe',74,6],[10,'oboe',80,6]], [[2,'clar',70,4],[6,'clar',68,10]], [[4,'flute',86,4],[8,'flute',81,8]], []][b];
    for(const n of w) if(n[0] === s) _ybN(A, n[1], n[2], t, S*n[3], .06);
    if(b === 1 && s === 12) _ybN(A, 'bsn', 41, t, S*4, .09);
    if(b === 3){ _ybTimp(A, 33, t, .2 + s*.05); if(s >= 8) _ybSnare(A, t, .15 + (s - 8)*.1); if(s === 0){ for(const m of [49, 52, 57]) _ybN(A, 'tbn', m, t, S*15.5, .07); _ybCym(A, t, .9, S*15); }
      if(s >= 8) _ybN(A, 'flute', [73,74,76,77,79,81,83,85][s - 8], t, S, .06); }
    return;
  }
  const ch = _YB_CH[bar % 8], low = ch[0], tutti = sec === 'C', last = bar % 8 === 7;
  // 打楽器
  if(s === 0 || s === 8) _ybBass(A, t, s ? .7 : 1);
  if(s === 0 || s === 6 || s === 8) _ybTimp(A, low < 36 ? low + 12 : low, t, s ? .55 : .85);
  if(s === 4 || s === 12) _ybSnare(A, t, 1); if(s === 14 || s === 15 || (tutti && (s === 7 || s === 10))) _ybSnare(A, t, .45);
  if(last && s >= 8) _ybTimp(A, 33, t, .3 + (s - 8)*.09);
  if(s === 0 && (bar === 0 || bar === 8 || bar === 16 || bar === 20)) _ybCym(A, t, 1);
  if(tutti && s % 4 === 0) _ybHiss(A, 'cym', t, .2, .035, 'highpass', 7000);
  // 低弦とビオラの刻み
  const r = low < 36 ? low + 12 : low, ost = [0,0,7,0, 0,7,0,0, 3,0,7,0, 0,7,5,7];
  _ybN(A, 'vc', r + ost[s], t, S*.75, s % 4 === 0 ? .1 : .062);
  if(s % 2 === 0) _ybN(A, 'vla', ch[1 + (s/2 % 3)], t, S*1.4, s % 8 === 0 ? .055 : .035);
  if(s === 0 || s === 8){ _ybN(A, 'cb', r - 12, t, S*7, .11); _ybN(A, 'tuba', r - 12, t, S*(s ? 5 : 7), .09); }
  if(sec === 'A'){                                                         // A: 金管の一撃と、木管の合いの手
    if(s === 0 || s === 6 || (bar % 2 && s === 10)){ for(const m of ch.slice(1)) _ybN(A, 'tbn', m - 12, t, S*1.6, .07); _ybN(A, 'tpt', ch[3], t, S*1.6, .055); }
    if(bar >= 4 && s === 0) for(const m of ch.slice(1, 3)) _ybN(A, 'horn', m, t, S*15, .06);
    if(bar % 2 === 1 && s >= 12){ const up = [ch[1], ch[2], ch[3], ch[1] + 12][s - 12] + 12; _ybN(A, 'flute', up, t, S, .06); _ybN(A, 'clar', up - 12, t, S, .05); }
    if(bar >= 2 && s === 0) _ybN(A, 'bsn', r, t, S*6, .075);
    if(bar === 7 && s === 8) for(const m of [57, 61, 64]) _ybN(A, 'horn', m, t, S*8, .09);
    return;
  }
  // B・C: 主題
  for(const n of _YB_MEL[bar % 8]) if(n[0] === s){ const d = S*n[2]*.93;
    _ybN(A, 'horn', n[1], t, d, tutti ? .13 : .16);
    if(tutti){ _ybN(A, 'tpt', n[1] + (n[1] < 67 ? 12 : 0), t, d, .085); _ybN(A, 'vln', n[1] + 12, t, d, .075); _ybN(A, 'oboe', n[1] + 12, t, d, .035); }
    else if(bar >= 12){ _ybN(A, 'vln', n[1] + 12, t, d, .06); }
  }
  if(s === 0){ if(tutti){ for(const m of ch.slice(1)) _ybN(A, 'tbn', m - 12, t, S*7, .06); _ybChime(A, ch[1] + 12, t, .035); }
    else for(const m of ch.slice(1)) _ybN(A, 'vln', m + 12, t, S*15.5, .018); }
  if(s === 8) for(const m of ch.slice(1)) _ybN(A, 'tbn', m - 12, t, S*1.6, .065);
  if(!tutti && s === 0 && bar % 2 === 0) for(let k=0;k<6;k++) _ybN(A, 'harp', [ch[1], ch[2], ch[3]][k % 3] + 12*Math.floor(k/3), t + k*.035, S*3, .07);
  if(tutti){                                                               // 高い木管が走り、4小節ごとに駆け上がる
    if(bar % 4 === 3 && s >= 8){ const run = [74,76,77,79,81,82,84,86][s - 8]; _ybN(A, 'picc', run, t, S, .05); _ybN(A, 'flute', run - 12, t, S, .05); _ybN(A, 'clar', run - 12, t, S, .04); }
    else if(s % 2 === 0) _ybN(A, 'picc', ch[1 + (s/2 % 3)] + 24, t, S*1.2, .022);
  }
}
// ---- 出力 ----
function ybAudio(ctx, dest){                                               // 圧縮とホールの残響をつけた出口を作る
  const out = ctx.createGain(), comp = ctx.createDynamicsCompressor(), bus = ctx.createGain(), cv = ctx.createConvolver(), wet = ctx.createGain(), pre = ctx.createDelay(.1), lp = ctx.createBiquadFilter();
  comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = .005; comp.release.value = .25;
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = noise.getChannelData(0); for(let i=0;i<d.length;i++) d[i] = Math.random()*2 - 1;
  const L = Math.floor(ctx.sampleRate*2.4), ir = ctx.createBuffer(2, L, ctx.sampleRate);
  for(let c=0;c<2;c++){ const q = ir.getChannelData(c); for(let i=0;i<L;i++){ const u = i/L; q[i] = (Math.random()*2 - 1)*Math.pow(1 - u, 2.8)*(u < .01 ? u*100 : 1); } }
  cv.buffer = ir; wet.gain.value = .38; pre.delayTime.value = .025; lp.type = 'lowpass'; lp.frequency.value = 6000;
  bus.connect(comp); bus.connect(pre); pre.connect(lp).connect(cv); cv.connect(wet); wet.connect(comp); comp.connect(out); out.connect(dest);
  return {ctx, bus, out, noise, ch:{}, waves:{}};
}
