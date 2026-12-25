// patch99: 村人の肌を少し薄く / 立ち話の間隔を縮めて会話を吹き出しで表示 / 小魚を増やす (v6.6.1 -> v6.6.2)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8'); function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("GAME_VERSION = '6.6.1'", "GAME_VERSION = '6.6.2'");

// 1. 村人の肌を少し薄く
rep("l.color.setRGB(1, .81, .65); l.emissive.setHex(0x2b190f);", "l.color.setRGB(1, .85, .71); l.emissive.setHex(0x342115);");

// 2. 立ち話は少し近くに寄る。プレイヤーが近づいても、2.2mまでは話し続ける
rep("r = m.length === 2 ? .85 : 1.05,", "r = m.length === 2 ? .46 : .66,");
rep("if(o.chat && o.chat.on && pd >= 3.6 && o.scared <= 0){", "if(o.chat && o.chat.on && pd >= 2.2 && o.scared <= 0){");
rep("if(o.mode === 'day' && pd < 3.6 && !o.job &&", "if(o.mode === 'day' && pd < (o.chat && o.chat.on ? 2.2 : 3.6) && !o.job &&");

// 3. 会話の内容を吹き出しで出す。1行ごとに話し手が交代し、身ぶりも話し手に合わせる
rep("const spk = Math.sin(t*.55 + o.idx*2.3) > -.15,", "const spk = o.chat && o.chat.g.spk ? o.chat.g.spk === o : Math.sin(t*.55 + o.idx*2.3) > -.15,");
rep("updateVillagers(dt); updateSl", "updateVillagers(dt); _vlBubbles(dt); updateSl");
rep("function _vlStartChat(o){", `const _VL_TALK = [
  ['今年のニンジンは甘いねえ', 'うちの畑のもね、よく太ったよ', 'じゃあ今夜は煮物だ'],
  ['ゆうべの足音、聞いたかい', '鬼だろう。戸をしっかり閉めておいたよ', '朝が来てほっとしたねえ'],
  ['川に小魚がたくさんいたよ', 'ほう、網を持っていこうか', '子どもたちも喜ぶだろうね'],
  ['鍛冶屋の音が朝から響いてるな', 'いい刀を打ってるらしい', '金貨がいくつあっても足りないね'],
  ['井戸の水が冷たくてうまいよ', '汗をかいた後は格別だ'],
  ['旅の人を見かけたかい', '剣を持った若い人だろう', 'モンスターを追い払ってくれるといいね'],
  ['森の方で光るものを見たんだ', '魔女かもしれないよ', 'おお怖い。近づかないでおこう', '笑い声がしたら逃げるんだよ'],
  ['腰が痛くてねえ', '焚き火で温めるといいよ'],
  ['草原にヒツジが寝ていたよ', '帽子をかぶったやつかい', 'トウモロコシをやると付いてくるんだとさ'],
  ['明日は晴れそうだね', '洗濯日和だ'],
  ['海の深い所には近づくなよ', 'タコの足を持つ魚が出るんだろう', 'あれは足が長いからねえ'],
  ['隣の家、屋根をふき替えたね', '立派な茅葺きになったよ'],
  ['おなかがすいたなあ', 'さっき食べたばかりじゃないか', 'トウモロコシは別腹だよ']];
let _vlBub = [], _vlBv = null;
function _vlBubbles(dt){
  const groups = [], seen = new Set(), show = playing && !bagOpen && !talkOpen && !pstat.dead;
  for(const o of villagers){ const c = o.chat; if(!c || !c.on || o.dead || o.gone || seen.has(c.g)) continue; const G = c.g; seen.add(G); if(G.end) continue;
    const talkers = G.m.filter(q=> q.chat && q.chat.g === G && q.chat.on && !q.dead && !q.gone); if(talkers.length < 2) continue;
    if(!G.lines){ G.lines = _VL_TALK[Math.floor(Math.random()*_VL_TALK.length)]; G.li = -1; G.lt = 0; G.t = Math.max(G.t, G.lines.length*3 + 1); }
    G.lt -= dt; if(G.lt <= 0){ G.li++; G.lt = 3; if(G.li > G.lines.length){ G.lines = _VL_TALK[Math.floor(Math.random()*_VL_TALK.length)]; G.li = 0; } }   // 話し終えたら、ひと呼吸おいて次の話題
    G.spk = G.li < G.lines.length ? talkers[G.li % talkers.length] : null;
    if(G.spk && G.spk.talking){ const d = Math.hypot(G.spk.x - player.pos.x, G.spk.z - player.pos.z); if(d < 18) groups.push({o:G.spk, text:G.lines[G.li], d}); } }
  groups.sort((a, b)=> a.d - b.d);
  if(!_vlBv) _vlBv = new THREE.Vector3();
  for(let i=0;i<3;i++){ const q = show ? groups[i] : null; let el = _vlBub[i];
    if(q){ _vlBv.set(q.o.x, q.o.g.position.y + 1.85*q.o.g.scale.y, q.o.z).project(camera); }
    if(!q || _vlBv.z > 1 || Math.abs(_vlBv.x) > 1 || Math.abs(_vlBv.y) > 1.1){ if(el) el.style.display = 'none'; continue; }
    if(!el){ el = _vlBub[i] = document.createElement('div'); el.className = 'vlbub'; el.style.cssText = 'position:fixed;transform:translate(-50%,-100%);max-width:250px;padding:5px 11px;background:rgba(255,250,238,.93);color:#3a2a18;border:1px solid #b8893a;border-radius:12px;font:14px/1.45 sans-serif;pointer-events:none;z-index:6;text-align:center;width:max-content'; document.body.appendChild(el); }
    if(el.textContent !== q.text) el.textContent = q.text;
    el.style.display = 'block'; el.style.left = (_vlBv.x + 1)/2*innerWidth + 'px'; el.style.top = Math.max(46, (1 - _vlBv.y)/2*innerHeight) + 'px'; }
}
function _vlStartChat(o){`);

// 4. 小魚を増やす（川の群れ・海のアジとサバ）
rep("if(rfish.length > 90) return;", "if(rfish.length > 140) return;");
rep("groups = pts.length > 14 ? 2 : 1, a0 = Math.floor(Math.random()*3);", "groups = pts.length > 14 ? 3 : 2, a0 = Math.floor(Math.random()*3);");
rep("list[(a0 + g) % 3], 5 + Math.floor(Math.random()*4), key);", "list[(a0 + g) % 3], 7 + Math.floor(Math.random()*4), key);");
rep("sp = r0 < .12 ? 'turtle' : r0 < .38 ? 'aji' : r0 < .6 ? 'saba' : r0 < .8 ? 'tai' : 'hirame';", "sp = r0 < .1 ? 'turtle' : r0 < .46 ? 'aji' : r0 < .78 ? 'saba' : r0 < .9 ? 'tai' : 'hirame';");
rep("if(n > 1 && nfNow + n > 112) return;", "if(n > 1 && nfNow + n > 136) return;");
rep("(nf < 104 || nt < 6)", "(nf < 128 || nt < 6)");
// 5. ベッドヒツジの背中に青い布団（胴の形に沿わせた掛け布団。前は白い折り返し）
rep("const bodyG = _bsMergeColored([trunk, neck,", `const futon = (()=>{ const NZ = 40, M = 40, pos = [], col = [], idx = [], S = trunk.userData.surf, blue = new THREE.Color("#2f5fc4"), white = new THREE.Color("#f4f1e8"), c = new THREE.Color();
    for(let i=0;i<=NZ;i++) for(let j=0;j<=M;j++){ const u = i/NZ, v = j/M, z = -.5 + .76*u, th = -.2 + v*(Math.PI + .4), p = S(z, th), out = new THREE.Vector3(p.x, p.y - .66, 0).normalize();
      const q = Math.abs(Math.sin(u*Math.PI*4))*Math.abs(Math.sin(v*Math.PI*6)), edge = Math.min(1, Math.min(u, 1 - u)*14, Math.min(v, 1 - v)*14), fold = u > .83;
      p.addScaledVector(out, .022 + edge*(.034 + .03*Math.sqrt(q) + (fold ? .012 : 0))); pos.push(p.x, p.y, p.z);
      c.copy(fold ? white : blue).multiplyScalar(.78 + .26*Math.min(1, Math.sqrt(q)*1.6)); if(!fold && edge < 1) c.copy(blue).multiplyScalar(.65); col.push(c.r, c.g, c.b); }
    for(let i=0;i<NZ;i++) for(let j=0;j<M;j++){ const a = i*(M+1) + j, d = a + M + 1; idx.push(a, a+1, d, a+1, d+1, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
  const bodyG = _bsMergeColored([futon, trunk, neck,`);
rep("if(dd < .35){ if(o.mode === \x27goHome\x27){", "if(dd < (o.chat ? .12 : .35)){ if(o.mode === \x27goHome\x27){");
// 村長のセリフの刀の値段を、今の値段（金貨200枚）に合わせる
rep('金貨を百枚持っていくがええ', '金貨を二百枚持っていくがええ');
fs.writeFileSync(f, h);
