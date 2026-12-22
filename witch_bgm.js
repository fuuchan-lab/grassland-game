// ===== 魔女の戦闘BGM（patch68 が差し込む。Web Audio で作るオリジナル曲）=====
// 雰囲気: 造語の女声ソロとコーラスの掛け合い・打ち込みの強いビート・駆ける弦・ヴァイオリン。ホ短調（終盤は1音上へ転調）、150BPM、24小節のくり返し。
const _wb = {on:false, level:0, T:0, idx:0, ctx:null, out:null, bus:null};
const _WB_STEP = 60/150/4, _WB_LEN = 24*16;
const _wbHz = n=> 440*Math.pow(2, (n - 69)/12);                                   // MIDI番号 → 周波数
const _WB_V = {a:[[800,6,1],[1200,8,.75],[2900,11,.3]], e:[[500,6,1],[1800,10,.6],[2600,11,.3]], i:[[330,5,1],[2300,11,.55],[3100,12,.3]], o:[[450,5,1],[820,7,.65],[2800,10,.12]]};
const _WB_SYL = ['a','i','a','e','o','a','e','a','i','o'];
//              Em            C             D             Bm     ／ B部: C D Em Em, Am B
const _WB_A = [[40,52,55,59],[36,48,52,55],[38,50,54,57],[35,47,50,54]];
const _WB_B = [[36,48,52,55],[38,50,54,57],[40,52,55,59],[40,52,55,59],[36,48,52,55],[38,50,54,57],[33,45,48,52],[35,47,51,54]];
// 旋律 [開始(16分), MIDI, 長さ(16分)]
const _WB_SOLO = [[[0,71,6],[6,76,2],[8,74,4],[12,71,4]], [[0,72,8],[8,76,4],[12,79,4]], [[0,78,6],[6,76,2],[8,74,8]], [[0,74,4],[4,73,4],[8,71,8]]];
const _WB_AM = [
  [[0,71,3],[3,74,3],[6,76,2],[8,76,4],[12,74,2],[14,76,2]], [[0,79,6],[6,76,2],[8,72,4],[12,76,4]], [[0,78,3],[3,81,3],[6,78,2],[8,74,8]],        [[0,73,2],[2,74,2],[4,73,2],[6,71,2],[8,71,6],[14,74,2]],
  [[0,76,3],[3,79,3],[6,83,2],[8,83,4],[12,81,2],[14,79,2]], [[0,84,6],[6,83,2],[8,79,8]], [[0,81,3],[3,78,3],[6,81,2],[8,86,4],[12,81,4]], [[0,83,12],[12,78,2],[14,79,2]]];
const _WB_BM = [
  [[0,79,4],[4,84,8],[12,83,4]], [[0,81,4],[4,86,8],[12,84,4]], [[0,83,6],[6,79,2],[8,76,4],[12,79,4]], [[0,83,8],[8,81,2],[10,79,2],[12,78,4]],
  [[0,79,4],[4,84,6],[10,86,2],[12,88,4]], [[0,86,6],[6,81,2],[8,86,4],[12,90,4]], [[0,88,6],[6,84,2],[8,81,8]], [[0,87,8],[8,90,8]]];
function _wbInit(){
  if(!_bgInit()) return false;
  const c = _bgm.ctx;
  if(_wb.ctx !== c){
    _wb.ctx = c; _wb.out = c.createGain(); _wb.out.gain.value = 0; const comp = c.createDynamicsCompressor(); comp.threshold.value = -18; comp.knee.value = 12; comp.ratio.value = 6; comp.attack.value = .005; comp.release.value = .18; comp.connect(_wb.out); _wb.out.connect(Snd.ctxGet().master);
    _wb.bus = c.createGain(); _wb.bus.connect(comp);
    const L = Math.floor(c.sampleRate*2.6), ir = c.createBuffer(2, L, c.sampleRate);                          // 聖堂のような長い残響
    for(let ch=0;ch<2;ch++){ const d = ir.getChannelData(ch); for(let i=0;i<L;i++){ const u = i/L; d[i] = (Math.random()*2 - 1)*Math.pow(1 - u, 2.5)*(u < .012 ? u/.012 : 1); } }
    _wb.lfo = c.createOscillator(); _wb.lfo.frequency.value = 5.4; _wb.lfo.start(); _wb.vow = {};
    for(const v in _WB_V){ const inp = c.createGain(); _wb.vow[v] = inp; for(const [fq, q, a] of _WB_V[v]){ const b = c.createBiquadFilter(), bg = c.createGain(); b.type = 'bandpass'; b.frequency.value = fq; b.Q.value = q; bg.gain.value = a; inp.connect(b).connect(bg).connect(_wb.bus); } }
    const cv = c.createConvolver(); cv.buffer = ir; const wet = c.createGain(); wet.gain.value = .6; _wb.bus.connect(cv); cv.connect(wet); wet.connect(comp);
  }
  return true;
}
// 女声: ずらした声の束を母音の共鳴に通す。共鳴とビブラートの波は使い回して、処理を軽くする。o = {n:声の数, from:前の音(なめらかに移る), att, vib}
function _wbVoice(t, midi, dur, vol, vow, o){
  o = o || {}; const c = _bgm.ctx, f = _wbHz(midi), g = c.createGain(), att = o.att || Math.min(.05, dur*.25), n = o.n || 3, lp = c.createBiquadFilter(), lg = c.createGain();
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.setValueAtTime(vol, t + Math.max(att, dur - .08)); g.gain.exponentialRampToValueAtTime(.0001, t + dur + .09); g.connect(_wb.vow[vow]);
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(600, t); lp.frequency.exponentialRampToValueAtTime(7000, t + .06); lp.connect(g);                 // こもった音から開いて、「ラ」「ヤ」のように立ち上がる
  lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(o.vib || 14, t + Math.min(.35, dur)); _wb.lfo.connect(lg);
  for(let k=0;k<n;k++){ const os = c.createOscillator(); os.type = 'sawtooth'; os.detune.value = n === 1 ? 0 : (k/(n - 1) - .5)*26;
    os.frequency.setValueAtTime(o.from ? _wbHz(o.from) : f*.985, t); os.frequency.exponentialRampToValueAtTime(f, t + .07); lg.connect(os.detune); os.connect(lp); os.start(t); os.stop(t + dur + .15);
    if(k === 0) os.onended = ()=>{ _wb.lfo.disconnect(lg); g.disconnect(); }; }
}
function _wbKick(t, vol){ const c = _bgm.ctx, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(46, t + .11); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + .24); o.connect(g).connect(_bgm.bus); o.start(t); o.stop(t + .26); }
function _wbBeat(i, t){
  i %= _WB_LEN; const bar = Math.floor(i/16), s = i % 16, S = _WB_STEP;
  const intro = bar < 4, secA = bar >= 4 && bar < 12, secB = bar >= 12, up = bar >= 20 ? 2 : 0;          // 最後の4小節は1音上へ
  const ch = (secB ? _WB_B[(bar - 12) % 8] : _WB_A[bar % 4]).map(n=> n + up);
  if(intro){                                                                                             // 前奏: ピアノの分散和音と、ソロの声
    if(s % 2 === 0){ const nt = ch[[1,2,3,2,1,3,2,3][s/2]] + 12; _bgPluck(_wbHz(nt), t, 1.1, .07, 2600, 0); }
    if(s === 0){ _bgTone(_wbHz(ch[0]), t, S*16, .08, 'sine', 500, .2); for(let k=1;k<4;k++) _wbVoice(t, ch[k] + 12, S*15.5, .03, 'o', {att:.5}); }
    let prev = 0; for(const m of _WB_SOLO[bar]){ if(m[0] === s) _wbVoice(t, m[1], m[2]*S, .2, _WB_SYL[(bar + s) % 10], {n:2, from:prev || 0, vib:24}); prev = m[1]; }
    if(bar === 3 && s >= 8){ _bgNoise(t, .09, .05 + (s - 8)*.028, 'bandpass', 1800); if(s % 2 === 0) _bgTaiko(t, .15 + (s - 8)*.05, 70 + s*3); }
    return;
  }
  // ビート: 4つ打ちの低音・2拍4拍の手打ち/スネア・裏のハイハット
  if(s % 4 === 0) _wbKick(t, .75); if(secB && s === 14) _wbKick(t, .5);
  if(s === 4 || s === 12){ _bgNoise(t, .14, .3, 'bandpass', 1700); _bgNoise(t, .09, .16, 'highpass', 4000); }
  _bgNoise(t, s % 4 === 2 ? .09 : .025, s % 4 === 2 ? .1 : .035, 'highpass', 8000);
  if(s === 6 || (secB && s === 10)) _bgTaiko(t, .3, 84);
  if(bar % 4 === 3 && s >= 12) _bgTaiko(t, .2 + (s - 12)*.1, 62 + (s - 12)*9);
  if(s === 0 && (bar === 4 || bar === 12 || bar === 20)) _bgCymbal(t, .24, 2.2);
  // 8分で刻むシンセ低音
  if(s % 2 === 0) _bgTone(_wbHz(ch[0] + (s % 4 === 2 ? 12 : 0)), t, S*1.7, .11, 'sawtooth', 520, .006);
  // 駆ける弦: 16分の分散和音（3・3・2 のアクセント）
  const acc = (s === 0 || s === 3 || s === 6 || s === 8 || s === 11 || s === 14), pat = [1,2,3,1, 2,3,1,2, 3,2,1,3, 2,1,3,2][s];
  _bgTone(_wbHz(ch[pat] + 24), t, S*.95, acc ? .034 : .016, 'sawtooth', acc ? 4200 : 2200, .006);
  if(bar % 4 === 3 && s >= 8){ const sc = [64,66,67,69,71,72,74,76]; _bgTone(_wbHz(sc[s - 8] + 12 + up), t, S, .05, 'sawtooth', 4800, .006); }      // 区切りで駆け上がる
  // ハーモニーの持続コーラス
  if(s === 0) for(let k=1;k<4;k++) _wbVoice(t, ch[k] + 12, S*15, secB ? .04 : .024, secB ? 'a' : 'o', {att:.12});
  // 主旋律: A部はソロの声＋合いの手、B部は重ねたコーラス＋ヴァイオリン
  const mel = secA ? _WB_AM[bar - 4] : _WB_BM[(bar - 12) % 8]; let prev = 0;
  for(const m of mel){ if(m[0] === s){ const d = m[2]*S*.96, n = m[1] + up, v = _WB_SYL[(bar*3 + s) % 10];
      if(secA) _wbVoice(t, n, d, .2, v, {n:2, from:prev && prev + up, vib:20});
      else { _wbVoice(t, n, d, .19, v, {n:4, from:prev && prev + up}); _wbVoice(t, n - 12, d, .09, 'a'); if(m[2] >= 4) _bgTone(_wbHz(n + .12), t - .0, d, .04, 'sawtooth', 3800, .05, {vib:28, lp0:1200}); _bgTone(_wbHz(n + 2), t - S*.4 < 0 ? t : t - S*.4, S*.4, .02, 'sawtooth', 3800, .005); } }
    prev = m[1]; }
  if(secA && bar % 2 === 1 && (s === 10 || s === 13 || s === 14)) for(const k of [1,2,3]) _wbVoice(t, ch[k] + 24, S*(s === 14 ? 2 : 1.2), .075, s === 14 ? 'a' : 'e', {att:.012});       // 合いの手「ヘッ、ヘッ、ハッ」
  if(secB && s % 4 === 2) _wbVoice(t, ch[1 + (s >> 2) % 3] + 12, S*1.6, .06, ['e','a','i','a'][s >> 2], {att:.012});                              // 裏拍で刻むコーラス
}
function _wbSchedule(i, t){ const b = _bgm.bus; _bgm.bus = _wb.bus; try{ _wbBeat(i, t); } finally{ _bgm.bus = b; } }   // 共通の楽器を、魔女用の出口に向けて鳴らす
function _witchBgm(dt, active){
  let nd = 1e9; if(active && !pstat.dead){ for(const o of witches){ if(o.dead || o.gone) continue; const d = Math.hypot(o.x - player.pos.x, o.z - player.pos.z); if(d < nd) nd = d; } }
  if(!_wb.on && nd < 45) _wb.on = true; else if(_wb.on && nd > 62) _wb.on = false;
  _wb.level += ((_wb.on ? 1 : 0) - _wb.level)*Math.min(1, dt*(_wb.on ? 1.1 : .7));
  if(_wb.level < .01 && !_wb.on){ if(_wb.out && _wb.out.gain.value > 0) _wb.out.gain.setValueAtTime(0, _wb.ctx.currentTime); _wb.T = 0; return; }
  if(!_wbInit()) return;
  const c = _bgm.ctx; _wb.out.gain.setTargetAtTime(_wb.level*1.3, c.currentTime, .06);
  if(c.state === 'suspended') return;
  if(!_wb.T){ _wb.T = c.currentTime + .08; _wb.idx = 0; } else if(_wb.T < c.currentTime - .4){ _wb.T = c.currentTime + .08; }
  while(_wb.T < c.currentTime + .6){ _wbSchedule(_wb.idx, _wb.T); _wb.T += _WB_STEP; _wb.idx++; }
}
