// ===== 魔女の戦闘BGMと笑い声（patch68 が差し込む。Web Audio で作るオリジナル）=====
// 作り: 女声コーラス（造語の母音唱法）・合唱が中心（4声の和音・旋律・造語の刻み）。弦とピアノ・鐘・打楽器は支え・四つ打ちと太鼓。
// ホ短調、150BPM、36小節のくり返し: 前奏（和音）→ A（女声と造語の刻み）→ B（大合唱）→ C（呼びかけと応え）→ D（大合唱、1音上へ転調）
const _wb = {on:false, level:0, T:0, idx:0, ctx:null, out:null, bus:null, vow:null};
const _WB_STEP = 60/150/4, _WB_LEN = 36*16;
const _wbHz = n=> 440*Math.pow(2, (n - 69)/12);                                   // MIDI番号 → 周波数
const _WB_C = {Em:[40,52,55,59], C:[36,48,52,55], D:[38,50,54,57], Am:[33,45,48,52], B:[35,47,51,54], G:[43,55,59,62], F:[41,53,57,60]};
const _WB_PROG = ('Em C Am B ' + 'Em C D Em Em C Am B ' + 'C D Em G C D B B ' + 'Am Em F B Am Em F B ' + 'C D Em G C D Em B').split(' ');
// 旋律 [開始(16分), MIDI, 長さ(16分)]
const _WB_INTRO = [[[0,71,8],[8,76,8]], [[0,79,12],[12,76,4]], [[0,81,8],[8,72,4],[12,76,4]], [[0,75,8],[8,71,8]]];
const _WB_VN = [
  [[0,71,2],[2,76,2],[4,78,2],[6,79,6],[12,78,2],[14,76,2]], [[0,79,8],[8,76,4],[12,72,4]], [[0,78,2],[2,81,2],[4,86,6],[10,85,2],[12,81,4]], [[0,83,12],[14,79,2]],
  [[0,76,3],[3,79,3],[6,83,2],[8,88,6],[14,86,2]], [[0,84,6],[6,83,2],[8,79,8]], [[0,81,3],[3,84,3],[6,83,2],[8,81,4],[12,76,4]], [[0,75,4],[4,78,4],[8,83,8]]];
const _WB_CH = [
  [[0,76,6],[6,79,2],[8,84,8]], [[0,83,4],[4,81,4],[8,78,8]], [[0,79,6],[6,78,2],[8,76,8]], [[0,74,4],[4,79,4],[8,83,8]],
  [[0,84,6],[6,83,2],[8,79,8]], [[0,81,4],[4,86,4],[8,81,8]], [[0,83,8],[8,87,8]], [[0,83,4],[4,81,2],[6,78,2],[8,75,8]]];
const _WB_LEAD = [
  [[0,76,8],[8,81,8]], [[0,79,4],[4,78,2],[6,76,2],[8,71,8]], [[0,72,4],[4,77,4],[8,81,6],[14,79,2]], [[0,78,8],[8,75,8]],
  [[0,81,3],[3,83,1],[4,84,4],[8,88,8]], [[0,86,2],[2,83,6],[8,79,8]], [[0,81,4],[4,84,4],[8,89,8]], [[0,87,8],[8,90,8]]];
// 母音の共鳴（女声）: [周波数, 鋭さ, 強さ]
const _WB_VOW = {a:[[800,6,1],[1150,8,.6],[2900,10,.22]], e:[[450,6,1],[1900,11,.45],[2700,11,.2]], i:[[330,5,1],[2300,12,.35],[3000,12,.18]], o:[[470,6,1],[820,8,.55],[2830,10,.1]], u:[[370,6,1],[700,8,.35],[2700,10,.06]]};
function _wbInit(){
  if(!_bgInit()) return false;
  const c = _bgm.ctx;
  if(_wb.ctx !== c){
    _wb.ctx = c; _wb.out = c.createGain(); _wb.out.gain.value = 0; const comp = c.createDynamicsCompressor(); comp.threshold.value = -18; comp.knee.value = 14; comp.ratio.value = 4; comp.attack.value = .008; comp.release.value = .22; comp.connect(_wb.out); _wb.out.connect(Snd.ctxGet().master);
    _wb.bus = c.createGain(); _wb.bus.gain.value = .68; _wb.bus.connect(comp);
    const L = Math.floor(c.sampleRate*3.2), ir = c.createBuffer(2, L, c.sampleRate);                          // 聖堂のような長い残響
    for(let ch=0;ch<2;ch++){ const d = ir.getChannelData(ch); for(let i=0;i<L;i++){ const u = i/L; d[i] = (Math.random()*2 - 1)*Math.pow(1 - u, 2.5)*(u < .012 ? u/.012 : 1); } }
    const cv = c.createConvolver(); cv.buffer = ir; const wet = c.createGain(); wet.gain.value = .65; _wb.bus.connect(cv); cv.connect(wet); wet.connect(comp);
    _wb.lfo = c.createOscillator(); _wb.lfo.frequency.value = 5.6; _wb.lfo.start();
    _wb.vow = {};
    for(const v in _WB_VOW){ const inp = c.createGain(); _wb.vow[v] = inp; for(const [f, q, a] of _WB_VOW[v]){ const b = c.createBiquadFilter(), g = c.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q*.4; g.gain.value = a*1.9; inp.connect(b).connect(g).connect(_wb.bus); } }
  }
  return true;
}
// 楽器: ずらした発振器の束 → 低域フィルター → 音量の山。o = {type, n, det, att, rel, lp0, lp, vib, out, grace}
function _wbInst(t, midi, dur, vol, o){
  const c = _bgm.ctx, f = _wbHz(midi), g = c.createGain(), n = o.n || 2, att = Math.min(o.att || .02, dur*.5), rel = o.rel || .08;
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.setValueAtTime(vol, t + Math.max(att, dur - .02)); g.gain.exponentialRampToValueAtTime(.0001, t + dur + rel); g.connect(o.out || _wb.bus);
  let into = g;
  if(o.lp){ const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .5; lp.frequency.setValueAtTime(o.lp0 || o.lp, t); if(o.lp0) lp.frequency.linearRampToValueAtTime(o.lp, t + att*1.3); lp.connect(g); into = lp; }
  let lg = null; if(o.vib){ lg = c.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(o.vib, t + Math.min(.4, dur)); _wb.lfo.connect(lg); }
  for(let k=0;k<n;k++){ const os = c.createOscillator(); os.type = o.type || 'sawtooth'; os.frequency.value = f; os.detune.value = n === 1 ? 0 : (k/(n - 1) - .5)*(o.det || 14);
    if(o.grace){ os.frequency.setValueAtTime(f*1.122, t); os.frequency.setValueAtTime(f, t + .045); }                  // 装飾音（笛の指さばき）
    if(lg) lg.connect(os.detune); os.connect(into); os.start(t); os.stop(t + dur + rel + .05); if(k === 0) os.onended = ()=>{ if(lg) _wb.lfo.disconnect(lg); g.disconnect(); }; }
}
const _wbStr   = (t, m, d, v, a)=> _wbInst(t, m, d, v, {n:3, det:18, att:a || .09, rel:.16, lp0:900, lp:3400, vib:9});              // 弦の合奏（のばし）
const _wbSpicc = (t, m, d, v)=> _wbInst(t, m, d, v, {n:2, det:12, att:.008, rel:.05, lp:3000});                                        // 弦の刻み
const _wbViolin= (t, m, d, v)=> _wbInst(t, m, d, v, {n:2, det:8, att:.05, rel:.09, lp0:1400, lp:4600, vib:28});                        // ヴァイオリン独奏
const _wbCello = (t, m, d, v)=> _wbInst(t, m, d, v, {n:2, det:9, att:.012, rel:.07, lp:900});                                          // 低弦
const _wbSing  = (t, m, d, v, vw, a)=>{ while(m > 79) m -= 12; v *= m >= 60 ? 1.7 : .85;                                                     // 女声（高い音は笛に聞こえるので下げる）
  _wbInst(t, m, d, v, {n:3, det:34, att:a || .07, rel:.18, vib:14, out:_wb.vow[vw]}); _wbInst(t, m, d, v*.22, {n:2, det:26, att:a || .07, rel:.18, lp:1500, vib:14}); };   // 共鳴の声＋胸の響き
const _wbSolo  = (t, m, d, v)=> _wbInst(t, m, d, v, {n:2, det:7, att:.07, rel:.14, lp0:600, lp:2200, vib:26});                        // チェロ独奏
const _wbPizz  = (t, m, d, v)=> _wbInst(t, m, d, v, {n:2, det:9, att:.004, rel:.18, lp:1800});                                          // ピッツィカート
function _wbTone(t, f, dur, vol, type, f1){ const c = _bgm.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if(f1) o.frequency.exponentialRampToValueAtTime(f1, t + .09);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(_wb.bus); o.start(t); o.stop(t + dur + .05); }
const _wbPiano = (t, m, v)=>{ const f = _wbHz(m); _wbTone(t, f, .7, v, 'triangle'); _wbTone(t, f*2, .3, v*.35); _wbTone(t, f*3, .14, v*.15); };
const _wbBell  = (t, m, v)=>{ const f = _wbHz(m); _wbTone(t, f, 2.4, v); _wbTone(t, f*2.76, 1.2, v*.4); _wbTone(t, f*5.4, .5, v*.2); };
const _wbKick  = (t, v)=> _wbTone(t, 140, .26, v, 'sine', 46);
function _wbBeat(i, t){
  i %= _WB_LEN; const bar = Math.floor(i/16), s = i % 16, S = _WB_STEP;
  const sec = bar < 4 ? 'I' : bar < 12 ? 'A' : bar < 20 ? 'B' : bar < 28 ? 'C' : 'D';
  const up = sec === 'D' && bar < 35 ? 2 : 0, ch = _WB_C[_WB_PROG[bar]].map(n=> n + up), full = sec === 'B' || sec === 'D';
  // ピアノの反復音形（3・3・2 の区切り）
  const ost = [1,3,2, 1,3,2, 3,2, 1,3,2, 1,3,2, 3,2][s], head = (s === 0 || s === 3 || s === 6 || s === 8 || s === 11 || s === 14);
  _wbPiano(t, ch[ost] + 24, (head ? .042 : .022)*(sec === 'I' ? .9 : 1));
  // 合唱の4声（和音を低い順に: バス・テノール・アルト・ソプラノ）。pad = 和音を長く伸ばす
  const pad = (vw, v, len, att)=>{ [ch[0] + 12, ch[1], ch[2], ch[3] + 12].forEach((n, k)=> _wbSing(t + k*.012, n, len, v*[1.15, 1, .9, .85][k], vw, att)); };
  const chant = (v, vw)=>{ _wbSing(t, ch[1], S*1.7, v, vw, .018); _wbSing(t, ch[2], S*1.7, v*.8, vw, .018); _wbSing(t, ch[0] + 12, S*1.7, v, vw, .018); _bgNoise(t, .025, v*.5, 'bandpass', 2800); };   // 造語の刻み（子音を少し添える）
  const word = {0:'a', 3:'e', 6:'i', 8:'o', 11:'a', 14:'e'}[s];
  if(sec === 'I'){                                                                                       // 前奏: 合唱の和音と旋律。ピアノと鐘を添える
    if(s === 0){ pad(bar < 2 ? 'o' : 'a', .022 + bar*.004, S*15.5, .35); _wbStr(t, ch[0], S*16, .03, .5); _wbBell(t, ch[1] + 24, .045); }
    for(const m of _WB_INTRO[bar]) if(m[0] === s){ const d = m[2]*S; _wbSing(t, m[1], d, .048, 'a', .2); _wbSing(t + .045, m[1], d - .045, .026, 'a', .22); _wbSing(t + .02, m[1] - 12, d - .02, .03, 'o', .22); }
    if(bar === 3 && s >= 8){ _bgTaiko(t, .1 + (s - 8)*.04, 70); if(s === 8) _bgNoise(t, S*8, .1, 'highpass', 5000); }
    return;
  }
  // 打楽器: 四つ打ち・太鼓・タンバリン
  if(sec !== 'C' || bar >= 24){ if(s % 4 === 0) _wbKick(t, full ? .4 : .28); if(s === 4 || s === 12) _bgNoise(t, .1, full ? .13 : .08, 'bandpass', 2100); }
  _bgNoise(t, .025, s % 4 === 2 ? .045 : .015, 'highpass', 8000);
  if(sec === 'C' && (s === 0 || s === 3 || s === 6 || s === 10 || s === 12)) _bgTaiko(t, s === 0 ? .42 : .2, s === 0 ? 72 : 110);
  if(full && (s === 0 || s === 6 || s === 8)) _bgTaiko(t, s === 0 ? .48 : .28, 62);
  if(bar % 4 === 3 && s >= 12) _bgTaiko(t, .13 + (s - 12)*.07, 90);
  if(s === 0 && (bar === 4 || bar === 12 || bar === 20 || bar === 28)){ _bgCymbal(t, .22, 2.4); _wbBell(t, ch[1] + 24, .06); }
  // 弦と低音は合唱の支え
  if(s % 2 === 0) _wbCello(t, ch[0] + (s % 4 === 2 ? 12 : 0), S*1.4, s % 4 === 0 ? .095 : .06);
  if(sec !== 'C' || bar >= 24) _wbSpicc(t, ch[[1,2,3,1,2,3,1,2,3,2,1,3,2,1,3,2][s]] + 12, S*.8, head ? .026 : .009);
  if(s === 0) for(let k=1;k<4;k++) _wbStr(t, ch[k] + 12, S*15, .012, .1);
  if(sec === 'A'){                                                                                       // A: 女声が旋律、低い声が造語を刻む
    for(const m of _WB_VN[bar - 4]) if(m[0] === s){ const d = m[2]*S*.97; _wbSing(t, m[1] - 12, d, .06, 'a', .05); _wbSing(t + .03, m[1] - 12, d - .03, .03, 'e', .07); _wbViolin(t, m[1], d, .028); }
    if(word) chant(bar % 2 ? .03 : .022, word);
  } else if(sec === 'B' || sec === 'D'){                                                                  // B・D: 全員の大合唱
    for(const m of _WB_CH[(bar - (sec === 'B' ? 12 : 28)) % 8]) if(m[0] === s){ const d = m[2]*S*.98, n = m[1] + up - 12, vw = ['a','e','a','o','i','a','e','o'][(bar + (s >> 2)) % 8];
      _wbSing(t, n, d, .068, vw); _wbSing(t + .03, n, d - .03, .036, vw); _wbSing(t + .015, n - 12, d, .04, vw); _wbViolin(t, m[1] + up, d, .03); if(sec === 'D') _wbSing(t + .045, n + 12, d - .045, .028, vw); }
    if(s === 0) pad(bar % 2 ? 'o' : 'a', sec === 'D' ? .024 : .019, S*15, .12);
    if(word && s !== 0) chant(sec === 'D' ? .026 : .02, word);
    if(bar % 8 === 3 && s >= 8) _wbStr(t, [64,66,67,69,71,72,74,76][s - 8] + 12 + up, S*1.1, .03, .01);
  } else {                                                                                               // C: 合唱の呼びかけと応え
    for(const m of _WB_LEAD[bar - 20]) if(m[0] === s){ const d = m[2]*S*.96; _wbSing(t, m[1] - 12, d, .065, bar % 2 ? 'o' : 'a', .09); _wbSing(t + .035, m[1] - 12, d - .035, .032, 'o', .1); _wbSolo(t, m[1] - 24, d, .05); }
    if(bar % 2 === 1 && (s === 10 || s === 12 || s === 14)) chant(.036, s === 14 ? 'a' : 'e');             // 低い声の応え
    if(s === 0){ _wbSing(t, 52, S*15.5, .03, 'o', .3); _wbSing(t, 59, S*15.5, .022, 'o', .3); }              // 持続する男声
    if(bar >= 26){ const w = {0:'a', 4:'e', 8:'i', 12:'a'}[s]; if(w) pad(w, .014 + (bar - 26)*.009 + s*.0006, S*3.4, .03); }   // 全員が戻ってくる
  }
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
// ブラウザに日本語の女性の読み上げ音声（AI音声）があれば、台詞を読ませる。なければ上の合成音（笑い声だけ）。
function _wlVoice(){
  if(!window.speechSynthesis) return null;
  const L = speechSynthesis.getVoices().filter(v=> /^ja/i.test(v.lang) && !/Ichiro|Keita|Otoya|Hattori|Daichi|Naoki/i.test(v.name));
  for(const re of [/Nanami/i, /Aoi|Mayu|Shiori/i, /Google/i, /Kyoko|O-?ren/i, /Ayumi|Haruka|Sayaka/i]){ const v = L.find(v=> re.test(v.name)); if(v) return v; }
  return L[0] || null;
}
if(window.speechSynthesis) speechSynthesis.getVoices();                        // 一覧の読み込みを先に始めておく
// 場面ごとの台詞。1つの台詞 = 区切りごとの [言葉, 高さ, 速さ, 音量] で、高さと速さを変えて感情を出す。低め・ゆっくりで艶っぽく
const _WL_LINES = {
  spot: [[['あら……', .92, .66, .85], ['可愛いお客さんね。', 1.08, .8, 1]], [['ふふ……', 1.0, .7, .8], ['私に会いに来たの？', 1.14, .82, 1]]],
  ufu:  [[['うふふ……', 1.08, .7, .9]], [['ねぇ、', 1.02, .72, .9], ['もっと近くにいらっしゃい。', .94, .76, .9]], [['いい子ね……', .9, .66, .85]]],
  cast: [[['忘れさせて……', .88, .64, .85], ['あげる。', 1.16, .7, 1]], [['眠りなさい、', .94, .7, .9], ['坊や。', 1.12, .68, 1]]],
  aha:  [[['あはは、', 1.34, 1.02, 1], ['あはははっ！', 1.5, 1.14, 1]], [['ほら、', 1.14, .9, 1], ['踊りなさい！', 1.36, 1.02, 1]]],
  hit:  [[['つかまえた。', .98, .74, 1]], [['ふふ、', 1.06, .8, .9], ['油断したわね。', .94, .8, 1]]],
  hurt: [[['きゃっ……！', 1.55, 1.2, 1]], [['あぁっ……', 1.38, .85, 1]], [['痛いじゃない……！', .9, 1.0, 1]]],
  death:[[['うそ……', 1.2, .62, .9], ['この私が……', 1.02, .56, .8], ['また、会いましょう……', .86, .52, .65]]]
};
let _wlUrg = 0, _wlHold = 0;                                                   // いま話している台詞の強さと、終わる目安の時刻
function witchLaugh(kind, vol){
  const s = Snd.ctxGet && Snd.ctxGet(); if(!s || vol <= .02 || s.ctx.state === 'suspended' || s.master.gain.value === 0) return;    // 音OFF（N）のときは鳴らさない
  const urg = kind === 'death' ? 3 : kind === 'hurt' ? 2 : kind === 'spot' || kind === 'cast' ? 1 : 0, now = performance.now();
  if(now < _wlHold && urg <= _wlUrg) return;                                    // 話している途中は、より大事な台詞だけが割り込む
  const synth = ()=>{ if(kind !== 'hurt' && kind !== 'death') _wlSynth(s.ctx, s.master, kind === 'aha' || kind === 'cast' ? 'aha' : 'ufu', s.ctx.currentTime + .03, vol*1.6); }, voice = _wlVoice();
  if(!voice){ _wlUrg = urg; _wlHold = now + 1200; synth(); return; }
  const list = _WL_LINES[kind] || _WL_LINES.ufu, line = list[Math.floor(Math.random()*list.length)];
  _wlUrg = urg; _wlHold = now + line.reduce((n, p)=> n + 350 + p[0].length*190/p[2], 0);
  speechSynthesis.cancel();
  line.forEach(([text, pitch, rate, v], k)=>{ const u = new SpeechSynthesisUtterance(text);
    u.voice = voice; u.lang = 'ja-JP'; u.pitch = pitch; u.rate = rate; u.volume = Math.min(1, vol*1.3*v);
    if(k === 0) u.onerror = e=>{ if(e.error !== 'interrupted' && e.error !== 'canceled') synth(); };      // 読み上げに失敗したら合成音
    speechSynthesis.speak(u); });
}
