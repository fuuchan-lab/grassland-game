// patch9: 衣服デザインスタジオ(outfit-studio)のJSONを、衣装デザイン画面に取り込む  (v1.3 -> v1.4)
// 使い方: node patch9.js index.html   ※patch8適用済みのindex.htmlに対して実行
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 60)); h = h.replace(a, () => b); }

rep("const GAME_VERSION = '1.3';", "const GAME_VERSION = '1.4';");

// ボタン + ファイル入力
rep('<div id="dlist"></div>',
  '<div class="crow"><button id="dstudio">📥 スタジオのデザインを取り込む</button><input type="file" id="dstudiofile" accept=".json,application/json" style="display:none"></div>\n  <div class="note" id="dstudiomsg"></div>\n  <div id="dlist"></div>');

// 取り込み処理
rep("  $('ddone').addEventListener('click'", `  // ---- 衣服デザインスタジオ(JSON)の取り込み ----
  const HEX = /^#[0-9a-fA-F]{6}$/, hx = (v, d)=> (typeof v === 'string' && HEX.test(v)) ? v.toLowerCase() : d;
  function studioToGame(s){
    const base = JSON.parse(JSON.stringify(design)), t = s.type;
    if(t === 'jacket'){
      const pat = (s.bPattern === 'solid') ? 'plain' : (s.bPattern === 'stripeH' || s.bPattern === 'stripeV') ? 'stripe' : 'check';
      Object.assign(base.blazer, {jacket:hx(s.baseColor, base.blazer.jacket), ribbon:hx(s.accent, base.blazer.ribbon), pattern:pat,
        skirtBase:hx(s.bColor, base.blazer.skirtBase), skirtLine:hx(s.bPatColor, base.blazer.skirtLine), skirtAccent:hx(s.accent, base.blazer.skirtAccent)});
    } else if(t === 'hoodie'){
      Object.assign(base.hoodie, {color:hx(s.baseColor, base.hoodie.color), string:hx(s.patColor, base.hoodie.string)});
    } else if(t === 'dress'){
      Object.assign(base.dress, {color:hx(s.baseColor, base.dress.color), sash:hx(s.accent, base.dress.sash), skirt:hx(s.baseColor, base.dress.skirt)});
    } else return null;
    return base;
  }
  $('dstudio').addEventListener('click', ()=> $('dstudiofile').click());
  $('dstudiofile').addEventListener('change', e=>{
    const fl = e.target.files[0]; e.target.value = ''; if(!fl) return;
    const r = new FileReader();
    r.onload = ()=>{
      const msg = $('dstudiomsg');
      try{
        const j = JSON.parse(r.result); if(j.format !== 'isekai-outfit-design' || !Array.isArray(j.designs)) throw 0;
        const a = designs(); let ok = 0, skip = 0, last = null;
        for(const s of j.designs){
          const g = s && studioToGame(s); if(!g){ skip++; continue; }
          const name = String(s.name || 'スタジオ').slice(0, 20), it = {name:name, design:g}, k = a.findIndex(x=> x.name === name);
          if(k >= 0) a[k] = it; else a.push(it);
          ok++; last = {s:s, g:g};
        }
        if(!ok) throw 1;
        putDesigns(a.slice(0, 30));
        design = mergeDesign(last.g); dtab = ({jacket:'blazer', hoodie:'hoodie', dress:'dress'})[last.s.type];
        for(const k in skinRigs) applyDesign(skinRigs[k]); saveAvatar(); showTab(); renderList();
        msg.textContent = ok + '件を取り込みました' + (skip ? '（対応していない種類 ' + skip + '件は除外）' : '') + '。「' + last.s.name + '」を適用中です。';
      }catch(err){ msg.textContent = err === 1 ? '取り込める種類（ブレザー・パーカー・ワンピース）がありませんでした' : '読み込めませんでした（スタジオで書き出したJSONを選んでください）'; }
    };
    r.readAsText(fl);
  });
  $('ddone').addEventListener('click'`);

fs.writeFileSync(f, h); console.log('p9 ok');
