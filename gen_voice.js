// witch_voice.vvproj（VOICEVOX:後鬼 人間ver.）から witch_voice.js を作る。VOICEVOX を起動した状態で: node gen_voice.js
const fs = require('fs');
const ENGINE = 'http://127.0.0.1:50021';
const talk = JSON.parse(fs.readFileSync('witch_voice.vvproj', 'utf8')).talk;
const mora = m=> m && {text:m.text, consonant:m.consonant ?? null, consonant_length:m.consonantLength ?? null, vowel:m.vowel, vowel_length:m.vowelLength, pitch:m.pitch};
const SCENE = [[/^あら/, 'spot'], [/眠りなさい/, 'cast'], [/^あはは/, 'aha'], [/^ほら/, 'aha'], [/^きゃっ/, 'hurt'], [/^痛い/, 'hurt'], [/^うそ/, 'death']];
(async ()=>{
  const out = {};
  for(const key of talk.audioKeys){
    const a = talk.audioItems[key], hit = SCENE.find(s=> s[0].test(a.text)); if(!hit) throw new Error('場面が分からない台詞: ' + a.text);
    const {accentPhrases, ...q} = a.query;
    q.accent_phrases = accentPhrases.map(p=>({moras:p.moras.map(mora), accent:p.accent, pause_mora:mora(p.pauseMora) || null, is_interrogative:!!p.isInterrogative}));
    q.outputSamplingRate = 24000; q.outputStereo = false;
    const res = await fetch(ENGINE + '/synthesis?speaker=' + a.voice.styleId, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(q)});
    if(!res.ok) throw new Error(res.status + ' ' + await res.text());
    const wav = Buffer.from(await res.arrayBuffer());
    (out[hit[1]] = out[hit[1]] || []).push(wav.toString('base64'));
    console.log(hit[1], a.text, ((wav.length - 44)/48000).toFixed(1) + 's');
  }
  fs.writeFileSync('witch_voice.js', '// gen_voice.js が作る魔女の声（VOICEVOX:後鬼）。手で編集しない\nconst _WV = ' + JSON.stringify(out) + ';\n');
})();
