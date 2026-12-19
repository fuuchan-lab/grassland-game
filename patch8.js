const fs=require('fs'); const g=process.argv[2]; let t=fs.readFileSync(g,'utf8');
const rep=(o,n)=>{ if(!t.includes(o)) throw new Error('missing: '+o.slice(0,90)); t=t.replace(o,()=>n); };
const row=(label,k,extra)=>`<div class="crow"${extra||''}><span>${label}</span><input type="color" data-k="${k}"></div>`;
rep('<div id="cvdone">',`<div class="row2"><button id="opendesign">👗 衣装デザインを編集・管理</button></div>\n  <div id="cvdone">`);
rep('<div id="gamever"></div>',`<div id="designer"><div class="cpanel dpanel"><h2>衣装デザイン</h2>
  <div class="dtabs"><button data-t="blazer">ブレザー</button><button data-t="hoodie">赤パーカー</button><button data-t="dress" data-fem="1">ワンピース</button><button data-t="acc">装飾</button></div>
  <div class="dsec" data-t="blazer">${row('上着','blazer.jacket')}${row('リボン','blazer.ribbon')}${row('ボタン','blazer.button')}
    <div class="crow" data-fem="1"><span>スカートの柄</span><select data-k="blazer.pattern"><option value="check">チェック</option><option value="stripe">ストライプ</option><option value="plain">無地</option></select></div>
    ${row('スカート地','blazer.skirtBase',' data-fem="1"')}${row('スカートの線','blazer.skirtLine',' data-fem="1"')}${row('スカートの差し色','blazer.skirtAccent',' data-fem="1"')}</div>
  <div class="dsec" data-t="hoodie">${row('本体','hoodie.color')}${row('ひも','hoodie.string')}</div>
  <div class="dsec" data-t="dress">${row('ワンピース','dress.color')}${row('帯','dress.sash')}${row('スカート','dress.skirt')}</div>
  <div class="dsec" data-t="acc">${row('ヘッドホン本体','acc.hpBody')}${row('ヘッドホン飾り','acc.hpAccent')}${row('眼鏡フレーム','acc.frame')}</div>
  <div class="crow"><button id="dreset">この衣装を標準に戻す</button></div>
  <h3>保存したデザイン</h3>
  <div class="crow"><input id="dname" placeholder="デザイン名" maxlength="20"><button id="dsave">💾 現在のデザインを保存</button></div>
  <div id="dlist"></div>
  <div id="ddone">← キャラクター作成に戻る</div>
  <div class="cvhint">右側をドラッグで回転 ／ 色の変更はすぐ反映・自動保存されます</div></div></div>\n<div id="gamever"></div>`);
rep('  #cvdone{',`  #designer{position:fixed;inset:0;display:none;z-index:21;color:#fff;pointer-events:none}
  #designer .cpanel{position:absolute;left:0;top:0;bottom:0;width:min(460px,94vw);overflow-y:auto;padding:22px 22px 30px;background:linear-gradient(90deg,rgb(10,18,30),rgb(10,18,30));box-sizing:border-box;text-shadow:0 1px 3px #0008;pointer-events:auto}
  #designer h2{margin:0 0 10px;font-size:22px;letter-spacing:.12em}
  #designer h3{margin:18px 0 6px;font-size:15px;letter-spacing:.1em;opacity:.9;border-top:1px solid #fff3;padding-top:12px}
  #designer .dtabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
  #designer button,#creator .row2 button{font:inherit;font-size:13px;color:#fff;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.55);border-radius:16px;padding:4px 12px;cursor:pointer}
  #designer button.on{background:rgba(255,255,255,.88);color:#234;font-weight:700}
  #designer .crow{display:flex;align-items:center;gap:10px;margin:7px 0;font-size:14px}
  #designer .crow>span{min-width:8em;text-align:right;opacity:.9}
  #designer input[type=color]{width:42px;height:28px;padding:0;border:1px solid #fff8;border-radius:6px;background:none;cursor:pointer}
  #designer select,#designer input#dname{font:inherit;font-size:13px;padding:4px 8px;border-radius:8px;border:1px solid #fff8;background:rgba(0,0,0,.35);color:#fff}
  #designer input#dname{width:9em}
  #designer .dsec{display:none}#designer .dsec.on{display:block}
  #dlist .it{display:flex;align-items:center;gap:6px;margin:5px 0;font-size:14px}
  #dlist .it b{flex:1;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #dlist .empty{font-size:13px;opacity:.7}
  #ddone{margin:16px 0 6px;display:inline-block;padding:9px 22px;border-radius:30px;background:linear-gradient(#7ac143,#4f9a2a);font-size:15px;font-weight:700;cursor:pointer;box-shadow:0 4px 14px #0006}
  #creator .row2{margin:10px 0 2px}
  #cvdone{`);
// wiring
rep("let hurtFace",`{
  const $ = id=> document.getElementById(id), dz = $('designer');
  let dtab = 'blazer', raf = 0;
  const getK = k=>{ const [a,b] = k.split('.'); return design[a][b]; }, setK = (k,v)=>{ const [a,b] = k.split('.'); design[a][b] = v; };
  const applyAll = ()=>{ if(raf) return; raf = requestAnimationFrame(()=>{ raf = 0; for(const k in skinRigs) applyDesign(skinRigs[k]); }); saveAvatar(); };
  const designs = ()=>{ try{ const a = JSON.parse(localStorage.getItem(DS_KEY) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } };
  const putDesigns = a=>{ try{ localStorage.setItem(DS_KEY, JSON.stringify(a)); }catch(e){} };
  function showTab(){
    const fem = skinId === 'female'; if(dtab === 'dress' && !fem) dtab = 'blazer';
    dz.querySelectorAll('.dtabs button').forEach(b=>{ b.classList.toggle('on', b.dataset.t === dtab); if(b.dataset.fem) b.style.display = fem ? '' : 'none'; });
    dz.querySelectorAll('.dsec').forEach(s=> s.classList.toggle('on', s.dataset.t === dtab));
    dz.querySelectorAll('[data-fem]').forEach(e=>{ if(e.tagName !== 'BUTTON') e.style.display = fem ? '' : 'none'; });
    dz.querySelectorAll('[data-k]').forEach(i=>{ i.value = getK(i.dataset.k); });
    if(dtab === 'blazer' || dtab === 'hoodie' || dtab === 'dress'){ outfitId = dtab; cvView = 'half'; } else { accHP = true; accGL = true; cvView = 'face'; }
    for(const k in skinRigs) applyOutfit(skinRigs[k]); saveAvatar(); refreshAvatarUI();
  }
  function renderList(){
    const box = $('dlist'), L = designs(); box.innerHTML = '';
    if(!L.length){ box.innerHTML = '<div class="empty">（まだ保存したデザインはありません）</div>'; return; }
    L.forEach((it, i)=>{
      const r = document.createElement('div'); r.className = 'it'; r.innerHTML = '<b></b><button data-a="use">適用</button><button data-a="ren">名前変更</button><button data-a="del">削除</button>'; r.querySelector('b').textContent = it.name;
      r.querySelector('[data-a=use]').onclick = ()=>{ design = mergeDesign(it.design); for(const k in skinRigs) applyDesign(skinRigs[k]); saveAvatar(); showTab(); };
      r.querySelector('[data-a=ren]').onclick = ()=>{ const n = prompt('新しい名前', it.name); if(n && n.trim()){ const a = designs(); a[i].name = n.trim().slice(0,20); putDesigns(a); renderList(); } };
      r.querySelector('[data-a=del]').onclick = ()=>{ if(confirm('「' + it.name + '」を削除しますか？')){ const a = designs(); a.splice(i,1); putDesigns(a); renderList(); } };
      box.appendChild(r);
    });
  }
  dz.addEventListener('click', e=> e.stopPropagation());
  dz.querySelectorAll('.dtabs button').forEach(b=> b.addEventListener('click', ()=>{ dtab = b.dataset.t; showTab(); }));
  dz.querySelectorAll('[data-k]').forEach(i=>{ const ev = i.tagName === 'SELECT' ? 'change' : 'input'; i.addEventListener(ev, ()=>{ setK(i.dataset.k, i.value); applyAll(); }); });
  $('dreset').addEventListener('click', ()=>{ if(dtab === 'blazer' || dtab === 'hoodie' || dtab === 'dress' || dtab === 'acc'){ design[dtab] = JSON.parse(JSON.stringify(DESIGN_DEFAULT[dtab])); } for(const k in skinRigs) applyDesign(skinRigs[k]); saveAvatar(); showTab(); });
  $('dsave').addEventListener('click', ()=>{ const a = designs(); let n = $('dname').value.trim().slice(0,20) || ('デザイン' + (a.length + 1)); const j = a.findIndex(x=> x.name === n), it = {name:n, design:JSON.parse(JSON.stringify(design))}; if(j >= 0) a[j] = it; else a.push(it); putDesigns(a.slice(0,30)); $('dname').value = ''; renderList(); });
  $('opendesign').addEventListener('click', ()=>{ dtab = outfitId === 'default' ? 'blazer' : outfitId; dz.style.display = 'block'; showTab(); renderList(); });
  $('ddone').addEventListener('click', ()=>{ dz.style.display = 'none'; cvView = 'half'; refreshAvatarUI(); });
}
let hurtFace`);
rep("slots:slots()}, null, 1)","slots:slots(), designs:(()=>{ try{ return JSON.parse(localStorage.getItem(DS_KEY) || '[]'); }catch(e){ return []; } })()}, null, 1)");
rep("if(d.slots && Array.isArray(d.slots)) localStorage.setItem(AV_SLOTS, JSON.stringify(d.slots.slice(0,3)));","if(d.slots && Array.isArray(d.slots)) localStorage.setItem(AV_SLOTS, JSON.stringify(d.slots.slice(0,3))); if(Array.isArray(d.designs)) localStorage.setItem(DS_KEY, JSON.stringify(d.designs.slice(0,30)));");
fs.writeFileSync(g,t); console.log('p8 ok');
