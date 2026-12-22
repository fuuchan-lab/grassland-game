// ===== 魔女の戦闘BGMと笑い声（patch68 が差し込む。Web Audio で作るオリジナル）=====
// 雰囲気: オーケストラ（弦・金管・木管・ハープ・ティンパニ・シンバル）。コーラスなし。ホ短調（終盤は1音上へ転調）、150BPM、24小節のくり返し。
const _wb = {on:false, level:0, T:0, idx:0, ctx:null, out:null, bus:null};
const _WB_STEP = 60/150/4, _WB_LEN = 24*16;
const _wbHz = n=> 440*Math.pow(2, (n - 69)/12);                                   // MIDI番号 → 周波数
//              Em            C             D             Bm     ／ B部: C D Em Em, C D Am B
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
    _wb.ctx = c; _wb.out = c.createGain(); _wb.out.gain.value = 0; const comp = c.createDynamicsCompressor(); comp.threshold.value = -18; comp.knee.value = 14; comp.ratio.value = 4; comp.attack.value = .008; comp.release.value = .22; comp.connect(_wb.out); _wb.out.connect(Snd.ctxGet().master);
    _wb.bus = c.createGain(); _wb.bus.connect(comp);
    const L = Math.floor(c.sampleRate*2.8), ir = c.createBuffer(2, L, c.sampleRate);                          // コンサートホールの残響
    for(let ch=0;ch<2;ch++){ const d = ir.getChannelData(ch); for(let i=0;i<L;i++){ const u = i/L; d[i] = (Math.random()*2 - 1)*Math.pow(1 - u, 2.6)*(u < .012 ? u/.012 : 1); } }
    const cv = c.createConvolver(); cv.buffer = ir; const wet = c.createGain(); wet.gain.value = .6; _wb.bus.connect(cv); cv.connect(wet); wet.connect(comp);
    _wb.lfo = c.createOscillator(); _wb.lfo.frequency.value = 5.6; _wb.lfo.start();
  }
  return true;
}
// 楽器: ずらした発振器の束 → 低域フィルター → 音量の山。o = {type, n, det, att, rel, lp0, lp, vib}
function _wbInst(t, midi, dur, vol, o){
  const c = _bgm.ctx, f = _wbHz(midi), g = c.createGain(), lp = c.createBiquadFilter(), n = o.n || 2, att = Math.min(o.att || .02, dur*.5), rel = o.rel || .08;
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.setValueAtTime(vol, t + Math.max(att, dur - .02)); g.gain.exponentialRampToValueAtTime(.0001, t + dur + rel); g.connect(_wb.bus);
  lp.type = 'lowpass'; lp.Q.value = .5; lp.frequency.setValueAtTime(o.lp0 || o.lp, t); if(o.lp0) lp.frequency.linearRampToValueAtTime(o.lp, t + att*1.3); lp.connect(g);
  let lg = null; if(o.vib){ lg = c.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(o.vib, t + Math.min(.4, dur)); _wb.lfo.connect(lg); }
  for(let k=0;k<n;k++){ const os = c.createOscillator(); os.type = o.type || 'sawtooth'; os.frequency.value = f; os.detune.value = n === 1 ? 0 : (k/(n - 1) - .5)*(o.det || 14);
    if(lg) lg.connect(os.detune); os.connect(lp); os.start(t); os.stop(t + dur + rel + .05); if(k === 0) os.onended = ()=>{ if(lg) _wb.lfo.disconnect(lg); g.disconnect(); }; }
}
const _wbStr   = (t, m, d, v, a)=> _wbInst(t, m, d, v, {n:3, det:18, att:a || .09, rel:.16, lp0:900, lp:3400, vib:9});              // 弦の合奏（のばし）
const _wbSpicc = (t, m, d, v)=> _wbInst(t, m, d, v, {n:2, det:12, att:.008, rel:.05, lp:3000});                                        // 弦の刻み
const _wbViolin= (t, m, d, v)=> _wbInst(t, m, d, v, {n:2, det:8, att:.05, rel:.09, lp0:1400, lp:4600, vib:24});                        // ヴァイオリン独奏
const _wbHorn  = (t, m, d, v)=> _wbInst(t, m, d, v, {n:2, det:7, att:.07, rel:.14, lp0:300, lp:1500, vib:5});                          // ホルン
const _wbBrass = (t, m, d, v)=> _wbInst(t, m, d, v, {n:3, det:11, att:.035, rel:.09, lp0:500, lp:3200});                               // トランペット・トロンボーン
const _wbOboe  = (t, m, d, v)=> _wbInst(t, m, d, v, {type:'square', n:1, att:.05, rel:.08, lp:2100, vib:16});                          // オーボエ
const _wbFlute = (t, m, d, v)=> _wbInst(t, m, d, v, {type:'triangle', n:1, att:.05, rel:.09, lp:5000, vib:18});                        // フルート
const _wbCello = (t, m, d, v)=> _wbInst(t, m, d, v, {n:2, det:9, att:.012, rel:.07, lp:900});                                          // チェロ・コントラバス
function _wbTimp(t, midi, vol){                                                                                                       // ティンパニ: 音程のある深い太鼓
  const c = _bgm.ctx, f = _wbHz(midi); for(const [m, v, d] of [[1,1,.9],[1.5,.35,.5],[1.98,.18,.3]]){ const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f*m*1.06, t); o.frequency.exponentialRampToValueAtTime(f*m, t + .08); g.gain.setValueAtTime(vol*v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(_wb.bus); o.start(t); o.stop(t + d + .05); }
  _bgNoise(t, .05, vol*.3, 'lowpass', 900);
}
function _wbBeat(i, t){
  i %= _WB_LEN; const bar = Math.floor(i/16), s = i % 16, S = _WB_STEP;
  const intro = bar < 4, secA = bar >= 4 && bar < 12, secB = bar >= 12, up = bar >= 20 ? 2 : 0;
  const ch = (secB ? _WB_B[(bar - 12) % 8] : _WB_A[bar % 4]).map(n=> n + up);
  if(intro){                                                                                             // 前奏: 弦の弱奏・ハープ・オーボエ独奏
    if(s === 0){ _wbStr(t, ch[0], S*16, .05, .5); for(let k=1;k<4;k++) _wbStr(t, ch[k] + 12, S*16, .022 + bar*.005, .6); }
    if(s % 2 === 0) _bgPluck(_wbHz(ch[[1,2,3,2,1,3,2,3][s/2]] + 24), t, 1.0, .05, 2800, 0);
    for(const m of _WB_SOLO[bar]) if(m[0] === s) _wbOboe(t, m[1], m[2]*S*.97, .07);
    if(bar === 3 && s >= 4) _wbTimp(t, 40, .08 + (s - 4)*.035);                                          // ティンパニのロール
    if(bar === 3 && s === 8) _bgNoise(t, S*8, .09, 'highpass', 5000);
    return;
  }
  // ティンパニ・小太鼓・シンバル
  if(s === 0) _wbTimp(t, ch[0] < 38 ? ch[0] + 12 : ch[0], .55); if(s === 6 || s === 8) _wbTimp(t, ch[0] + 7, .32); if(secB && s === 14) _wbTimp(t, ch[0], .3);
  if(s === 4 || s === 12) _bgNoise(t, .12, .17, 'bandpass', 2200); if(secB && (s === 14 || s === 15)) _bgNoise(t, .06, .1, 'bandpass', 2400);
  if(s === 0 && (bar === 4 || bar === 12 || bar === 16 || bar === 20)) _bgCymbal(t, .26, 2.4);
  if(bar % 4 === 3 && s >= 12) _wbTimp(t, ch[0] + 7, .18 + (s - 12)*.09);
  // 低弦の刻み（8分）
  if(s % 2 === 0) _wbCello(t, ch[0] + (s % 8 === 6 ? 12 : 0), S*1.5, s % 8 === 0 ? .13 : .085);
  // ヴィオラ・第2ヴァイオリンの16分（3・3・2 のアクセント）
  const acc = (s === 0 || s === 3 || s === 6 || s === 8 || s === 11 || s === 14), pat = [1,2,3,1, 2,3,1,2, 3,2,1,3, 2,1,3,2][s];
  _wbSpicc(t, ch[pat] + 12, S*.8, acc ? .052 : .022);
  if(bar % 4 === 3 && s >= 8){ const sc = [64,66,67,69,71,72,74,76]; _wbStr(t, sc[s - 8] + 12 + up, S*1.1, .045, .01); }      // 区切りで弦が駆け上がる
  // 和音: 弦の支え ＋ ホルン
  if(s === 0){ for(let k=1;k<4;k++) _wbStr(t, ch[k] + 12, S*15, secB ? .026 : .018); if(secA) for(let k=1;k<3;k++) _wbHorn(t, ch[k], S*14, .035); }
  if(s === 0 && secB) for(let k=1;k<4;k++) _wbHorn(t, ch[k], S*5, .045);
  // 金管の合いの手
  if(bar % 2 === 1 && (s === 10 || s === 13 || s === 14)) for(let k=1;k<4;k++) _wbBrass(t, ch[k] + 12, S*(s === 14 ? 1.8 : .9), secB ? .045 : .03);
  // 主旋律: A部はヴァイオリン独奏（後半はフルートが重なる）、B部は弦の全奏＋トランペット
  const mel = secA ? _WB_AM[bar - 4] : _WB_BM[(bar - 12) % 8];
  for(const m of mel) if(m[0] === s){ const d = m[2]*S*.96, n = m[1] + up;
    if(secA){ _wbViolin(t, n, d, .1); if(bar >= 8) _wbFlute(t, n + 12, d, .035); }
    else { _wbViolin(t, n, d, .075); _wbStr(t, n, d, .06, .04); _wbStr(t, n - 12, d, .045, .04); _wbBrass(t, n - 12, d, .055); if(bar >= 16) _wbFlute(t, n + 12, d, .03); } }
  if(secB && s % 4 === 2) _bgPluck(_wbHz(ch[1 + (s >> 2) % 3] + 24), t, .6, .04, 3200, 0);
}
function _wbSchedule(i, t){ const b = _bgm.bus; _bgm.bus = _wb.bus; try{ _wbBeat(i, t); } finally{ _bgm.bus = b; } }   // 共通の打楽器・弦を、魔女用の出口に向けて鳴らす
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
// ---------- 魔女の笑い声（女性らしい「お姉さん」の声の「ウフフ」「アハハッ」を合成）----------
// 高めで澄んだ声に息を混ぜる。共鳴は女性の声道に合わせて高め。1音 = [開始秒, 長さ, はじめの高さ, 山の高さ, おわりの高さ(Hz), 音量, 息の強さ, 母音]
const _WL_F = {u:[[430,6,1],[1500,9,.4],[2900,11,.2],[4100,10,.1]], a:[[950,6,1],[1500,8,.75],[3100,11,.3],[4200,10,.14]]};
const _WL = {
  ufu:[[0,.36,370,450,430,.7,.3,'u'],[.47,.15,480,500,420,.95,.85,'u'],[.67,.46,440,460,310,.85,.85,'u']],
  aha:[[0,.26,470,620,590,.95,.3,'a'],[.34,.15,600,640,540,.95,.85,'a'],[.54,.07,570,660,680,1,1,'a']]};      // 最後は短く跳ね上げて「ハッ」
function _wlSynth(c, out, kind, t, vol){
  const bus = c.createGain(), hp = c.createBiquadFilter(), lp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 260; lp.type = 'lowpass'; lp.frequency.value = 6500; bus.gain.value = vol; bus.connect(hp).connect(lp).connect(out);
  const dl = c.createDelay(.5), fb = c.createGain(), wet = c.createGain(); dl.delayTime.value = .19; fb.gain.value = .24; wet.gain.value = .22; lp.connect(dl); dl.connect(fb).connect(dl); dl.connect(wet).connect(out);      // ほのかな余韻
  const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = nb.getChannelData(0); for(let i=0;i<nd.length;i++) nd[i] = Math.random()*2 - 1;
  const vows = {}; for(const v in _WL_F){ const inp = c.createGain(); vows[v] = inp; for(const [fq, q, a] of _WL_F[v]){ const b = c.createBiquadFilter(), g = c.createGain(); b.type = 'bandpass'; b.frequency.value = fq; b.Q.value = q; g.gain.value = a; inp.connect(b).connect(g).connect(bus); } }
  for(const [at, d, f0, fm, f1, v, br, vw] of _WL[kind]){ const s = t + at + .1, short = d < .1, g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(v, s + (short ? .012 : .045)); g.gain.setValueAtTime(v*(short ? 1 : .85), s + d*(short ? .8 : .55)); g.gain.exponentialRampToValueAtTime(.001, s + d); g.connect(vows[vw]);      // 短い音は、ぱっと切る（「ッ」）
    lfo.frequency.value = 5.8; lg.gain.setValueAtTime(0, s); lg.gain.linearRampToValueAtTime(30, s + d*.75); lfo.connect(lg); lfo.start(s); lfo.stop(s + d);
    for(const [type, det, a] of [['sawtooth', -5, .22], ['triangle', 5, 1], ['sine', 0, .65]]){ const o = c.createOscillator(), og = c.createGain(); o.type = type; og.gain.value = a; o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(fm, s + d*.35); o.frequency.exponentialRampToValueAtTime(f1, s + d); o.detune.value = det; lg.connect(o.detune); o.connect(og).connect(g); o.start(s); o.stop(s + d + .02); }
    const n = c.createBufferSource(), ng = c.createGain(); n.buffer = nb; n.loop = true;                       // 息（やわらかい「フ」「ハ」と、吐息）
    ng.gain.setValueAtTime(.0001, s - .07); ng.gain.linearRampToValueAtTime(.8*br*v, s); ng.gain.linearRampToValueAtTime(.3*v, s + (short ? .03 : .08)); ng.gain.exponentialRampToValueAtTime(.001, s + d + (short ? .015 : .09)); n.connect(ng).connect(vows[vw]); n.start(s - .07, Math.random()*.4); n.stop(s + d + .12); }
}
// ブラウザに日本語の女性の読み上げ音声（AI音声）があれば、それを使う。なければ上の合成音。
function _wlVoice(){
  if(!window.speechSynthesis) return null;
  const L = speechSynthesis.getVoices().filter(v=> /^ja/i.test(v.lang) && !/Ichiro|Keita|Otoya|Hattori|Daichi|Naoki/i.test(v.name));
  for(const re of [/Nanami/i, /Aoi|Mayu|Shiori/i, /Google/i, /Kyoko|O-?ren/i, /Ayumi|Haruka|Sayaka/i]){ const v = L.find(v=> re.test(v.name)); if(v) return v; }
  return L[0] || null;
}
if(window.speechSynthesis) speechSynthesis.getVoices();                        // 一覧の読み込みを先に始めておく
function witchLaugh(kind, vol){
  const s = Snd.ctxGet && Snd.ctxGet(); if(!s || vol <= .02 || s.ctx.state === 'suspended' || s.master.gain.value === 0) return;    // 音OFF（N）のときは鳴らさない
  const synth = ()=> _wlSynth(s.ctx, s.master, kind, s.ctx.currentTime + .03, vol*1.6), voice = _wlVoice();
  if(!voice){ synth(); return; }
  const u = new SpeechSynthesisUtterance(kind === 'aha' ? 'アハハッ' : 'ウフフ');
  u.voice = voice; u.lang = 'ja-JP'; u.pitch = kind === 'aha' ? 1.3 : 1.1; u.rate = kind === 'aha' ? 1.05 : .8; u.volume = Math.min(1, vol*1.2);
  u.onerror = e=>{ if(e.error !== 'interrupted' && e.error !== 'canceled') synth(); };      // 読み上げに失敗したら合成音
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}
