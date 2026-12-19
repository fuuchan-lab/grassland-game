const fs=require('fs');
const g=process.argv[2], dM=process.argv[3], dF=process.argv[4];
let t=fs.readFileSync(g,'utf8');
const rep=(o,n)=>{ if(!t.includes(o)) throw new Error('missing: '+o.slice(0,80)); t=t.replace(o,()=>n); };
// ---- data ----
{ const lines=t.split('\n');
  const iA=lines.findIndex(l=>l.startsWith('const PLAYER_SKINS = ')), iT=lines.findIndex(l=>l.startsWith('const PLAYER_VRM_TEX = '));
  const tex={}, byData={}; let n=0;
  const key=(path)=>{ const du='data:image/'+(path.endsWith('.png')?'png':'jpeg')+';base64,'+fs.readFileSync(path).toString('base64'); if(!byData[du]){ byData[du]='v'+(n++); tex[byData[du]]=du; } return byData[du]; };
  const load=d=>{ const F=JSON.parse(fs.readFileSync(d+'/vrm_game.json','utf8')), tm=JSON.parse(fs.readFileSync(d+'/texmap.json','utf8'));
    for(const m of F.mats) m.t=key(tm[m.t]); for(const k in F.omats) F.omats[k].t=key(tm[F.omats[k].t]); return F; };
  const S={male:load(dM), female:load(dF)};
  lines[iA]='const PLAYER_SKINS = '+JSON.stringify(S)+';'; lines[iT]='const PLAYER_VRM_TEX = '+JSON.stringify(tex)+';'; t=lines.join('\n'); }
// ---- rig: pieces ----
rep("mesh.bind(new THREE.Skeleton(bones), mesh.matrixWorld);",
`const skel = new THREE.Skeleton(bones); mesh.bind(skel, mesh.matrixWorld); rig.D = D;
  // 衣装・装飾: 同じ骨格を共有する別メッシュ
  rig.pieces = {};
  const mkPiece = G=>{
    const pb = dec(G.p), ub = dec(G.u), nb = dec(G.n), sib = dec(G.si), swb = dec(G.sw), ib = dec(G.i), dp = new DataView(pb.buffer), du = new DataView(ub.buffer), di = new DataView(ib.buffer), nv = G.nv;
    const pos = new Float32Array(nv*3), uv = new Float32Array(nv*2), nor = new Float32Array(nv*3), sw = new Float32Array(nv*4), si = new Uint16Array(nv*4), idx = new Uint16Array(G.nf*3);
    for(let i=0;i<nv*3;i++){ pos[i] = dp.getInt16(i*2, true)/1e4; nor[i] = (nb[i] > 127 ? nb[i]-256 : nb[i])/127; }
    for(let i=0;i<nv*2;i++) uv[i] = du.getUint16(i*2, true)/65535;
    for(let i=0;i<nv*4;i++){ si[i] = sib[i]; sw[i] = swb[i]/255; }
    for(let i=0;i<G.nf*3;i++) idx[i] = di.getUint16(i*2, true);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos,3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor,3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv,2));
    geo.setAttribute('skinIndex', new THREE.BufferAttribute(si,4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw,4)); geo.setIndex(new THREE.BufferAttribute(idx,1));
    G.groups.forEach((gr,i)=> geo.addGroup(gr[0], gr[1], i));
    const mm = G.mn.map(nm=>{ const tx = ld.load(PLAYER_VRM_TEX[D.omats[nm].t]); tx.anisotropy = 4; return new THREE.MeshLambertMaterial({map:tx, emissive:0xffffff, emissiveMap:tx, emissiveIntensity:.22, skinning:true, side:THREE.DoubleSide}); });
    const pm = new THREE.SkinnedMesh(geo, mm); pm.frustumCulled = false; pm.visible = false; root.add(pm); pm.bind(skel, pm.matrixWorld);
    const piece = {mesh:pm, setBust:null};
    if(G.nb){
      const bI = new Uint16Array(dec(G.bi).buffer), bD = new Int16Array(dec(G.bd).buffer), p0 = pos.slice(), n0 = nor.slice();
      piece.setBust = s=>{ const k = s - 1; for(let n=0;n<bI.length;n++){ const i = bI[n]*3, d = n*6; pos[i] = p0[i] + k*bD[d]*1e-4; pos[i+1] = p0[i+1] + k*bD[d+1]*1e-4; pos[i+2] = p0[i+2] + k*bD[d+2]*1e-4; nor[i] = n0[i] + k*bD[d+3]*1e-3; nor[i+1] = n0[i+1] + k*bD[d+4]*1e-3; nor[i+2] = n0[i+2] + k*bD[d+5]*1e-3; } geo.attributes.position.needsUpdate = true; geo.attributes.normal.needsUpdate = true; };
    }
    return piece;
  };
  for(const k in (D.out||{})){ const p = mkPiece(D.out[k].g); p.hide = D.out[k].hide; p.outfit = true; rig.pieces[k] = p; }
  for(const k in (D.acc||{})) rig.pieces[k] = mkPiece(D.acc[k]);
  if(rig.setBust){ const sb0 = rig.setBust; rig.setBust = s=>{ sb0(s); for(const k in rig.pieces) if(rig.pieces[k].setBust) rig.pieces[k].setBust(s); }; }`);
// ---- state / helpers ----
rep("function recolorIris(rig, hex){",
`const GAME_VERSION = '1.0';   // 更新のたびに 0.1 ずつ上げる（1.0 → 1.1 → 1.2 …）
let outfitId = 'default', accHP = false, accGL = false;
const AV_KEY = 'grass_avatar', AV_SLOTS = 'grass_avatar_slots';     // ← 保存キー。バージョンが変わっても変更しない（引き継ぎのため）
try{ const a = JSON.parse(localStorage.getItem(AV_KEY) || 'null'); if(a){ if(a.skin === 'male' || a.skin === 'female') skinId = a.skin; if(typeof a.eye === 'string') eyeHex = a.eye; if(a.bust >= 0 && a.bust <= 1.6) bustS = +a.bust; outfitId = a.outfit || 'default'; accHP = !!a.hp; accGL = !!a.gl; } }catch(e){}
function getAvatar(){ return {skin:skinId, eye:eyeHex, bust:bustS, outfit:outfitId, hp:accHP, gl:accGL}; }
function saveAvatar(){ try{ localStorage.setItem(AV_KEY, JSON.stringify(getAvatar())); localStorage.setItem('grass_skin', skinId); localStorage.setItem('grass_eye', eyeHex); localStorage.setItem('grass_bust', String(bustS)); }catch(e){} }
function applyOutfit(rig){
  if(!rig.pieces) return;
  const o = (outfitId !== 'default' && rig.pieces[outfitId]) ? outfitId : 'default';
  for(const k in rig.pieces){ const p = rig.pieces[k]; p.mesh.visible = p.outfit ? k === o : (k === 'headphones' ? accHP : accGL); }
  const hide = o === 'default' ? [] : rig.pieces[o].hide;
  rig.D.mats.forEach((m,i)=>{ rig.mats[i].visible = !hide.some(h=> m.n.includes('_' + h + '_')); });
}
function setAvatar(a){
  if(!a) return;
  eyeHex = typeof a.eye === 'string' ? a.eye : 'default'; bustS = (a.bust >= 0 && a.bust <= 1.6) ? +a.bust : 1; outfitId = a.outfit || 'default'; accHP = !!a.hp; accGL = !!a.gl;
  if((a.skin === 'male' || a.skin === 'female') && a.skin !== skinId) setSkin(a.skin);
  for(const k in skinRigs) applyLook(skinRigs[k]);
  saveAvatar(); refreshAvatarUI();
}
function refreshAvatarUI(){
  const q = s=> document.querySelectorAll(s), fem = skinId === 'female';
  q('#skinsel button').forEach(b=> b.classList.toggle('on', b.dataset.skin === skinId));
  q('#eyesel button').forEach(b=> b.classList.toggle('on', b.dataset.c === eyeHex));
  if(/^#[0-9a-f]{6}$/i.test(eyeHex)) document.getElementById('eyecustom').value = eyeHex;
  const bi = document.getElementById('bustrange'); bi.value = Math.round(bustS*100); document.getElementById('bustval').textContent = bi.value + '%'; document.getElementById('bustrow').style.display = fem ? '' : 'none';
  const eo = (outfitId === 'dress' && !fem) ? 'default' : outfitId;
  q('#outfitsel button').forEach(b=>{ b.classList.toggle('on', b.dataset.o === eo); if(b.dataset.o === 'dress') b.style.display = fem ? '' : 'none'; });
  q('#accsel button').forEach(b=> b.classList.toggle('on', b.dataset.acc === 'hp' ? accHP : accGL));
  let sl = []; try{ sl = JSON.parse(localStorage.getItem(AV_SLOTS) || '[]'); }catch(e){}
  q('#slotsel .slot').forEach(el=>{ const i = +el.dataset.i, s = sl[i]; el.querySelector('.load').disabled = !s; el.querySelector('.sum').textContent = s ? ((s.skin === 'female' ? '女性' : '男性') + '・' + ({default:'標準',blazer:'ブレザー',hoodie:'パーカー',dress:'ワンピース'}[s.outfit] || '標準')) : '（空）'; });
}
function recolorIris(rig, hex){`);
rep("function applyLook(rig){ if(rig.setBust) rig.setBust(bustS); recolorIris(rig, eyeHex); }","function applyLook(rig){ if(rig.setBust) rig.setBust(bustS); recolorIris(rig, eyeHex); applyOutfit(rig); }");
rep("=== id));\n  document.getElementById('bustrow').style.display = id === 'female' ? '' : 'none';","=== id));\n  document.getElementById('bustrow').style.display = id === 'female' ? '' : 'none';\n  applyOutfit(playerRig); saveAvatar(); refreshAvatarUI();");
rep("try{ localStorage.setItem('grass_eye', hex); }catch(e){} mark();","try{ localStorage.setItem('grass_eye', hex); }catch(e){} mark(); saveAvatar();");
rep("try{ localStorage.setItem('grass_bust', String(bustS)); }catch(err){} for(const k in skinRigs)","saveAvatar(); for(const k in skinRigs)");
// ---- UI wiring ----
rep("let hurtFace",`{
  const stop = el=> el.addEventListener('click', e=> e.stopPropagation());
  document.querySelectorAll('#outfitsel button').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); outfitId = b.dataset.o; for(const k in skinRigs) applyOutfit(skinRigs[k]); saveAvatar(); refreshAvatarUI(); }));
  document.querySelectorAll('#accsel button').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); if(b.dataset.acc === 'hp') accHP = !accHP; else accGL = !accGL; for(const k in skinRigs) applyOutfit(skinRigs[k]); saveAvatar(); refreshAvatarUI(); }));
  const slots = ()=>{ try{ return JSON.parse(localStorage.getItem(AV_SLOTS) || '[]'); }catch(e){ return []; } };
  document.querySelectorAll('#slotsel .slot').forEach(el=>{
    const i = +el.dataset.i;
    el.querySelector('.save').addEventListener('click', e=>{ e.stopPropagation(); const s = slots(); s[i] = getAvatar(); try{ localStorage.setItem(AV_SLOTS, JSON.stringify(s)); }catch(err){} refreshAvatarUI(); });
    el.querySelector('.load').addEventListener('click', e=>{ e.stopPropagation(); const s = slots()[i]; if(s) setAvatar(s); });
  });
  document.getElementById('avexport').addEventListener('click', e=>{ e.stopPropagation();
    const blob = new Blob([JSON.stringify({game:'isekai', version:GAME_VERSION, avatar:getAvatar(), slots:slots()}, null, 1)], {type:'application/json'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'isekai_avatar.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=> URL.revokeObjectURL(a.href), 2000); });
  const fin = document.getElementById('avfile'); stop(fin);
  document.getElementById('avimport').addEventListener('click', e=>{ e.stopPropagation(); fin.click(); });
  fin.addEventListener('change', ()=>{ const f = fin.files[0]; if(!f) return; const r = new FileReader(); r.onload = ()=>{ try{ const d = JSON.parse(r.result); if(d.slots && Array.isArray(d.slots)) localStorage.setItem(AV_SLOTS, JSON.stringify(d.slots.slice(0,3))); setAvatar(d.avatar || d); }catch(err){ alert('アバターファイルを読み込めませんでした'); } fin.value = ''; }; r.readAsText(f); });
  document.getElementById('gamever').textContent = 'v' + GAME_VERSION;
  refreshAvatarUI();
}
let hurtFace`);
// ---- HTML/CSS ----
rep('<b id="bustval">100%</b></div>',`<b id="bustval">100%</b></div>
    <div class="row"><span>服装</span><div class="btns" id="outfitsel"><button data-o="default">標準</button><button data-o="blazer">ブレザー</button><button data-o="hoodie">赤パーカー</button><button data-o="dress">ワンピース</button></div></div>
    <div class="row"><span>装飾</span><div class="btns" id="accsel"><button data-acc="hp">🎧 ヘッドホン</button><button data-acc="gl">👓 眼鏡</button></div></div>
    <div class="row"><span>保存</span><div id="slotsel"><div class="slot" data-i="0"><i>①</i><button class="save">保存</button><button class="load">呼出</button><em class="sum"></em></div><div class="slot" data-i="1"><i>②</i><button class="save">保存</button><button class="load">呼出</button><em class="sum"></em></div><div class="slot" data-i="2"><i>③</i><button class="save">保存</button><button class="load">呼出</button><em class="sum"></em></div></div></div>
    <div class="row filebtns"><button id="avexport">📤 ファイルに書き出し</button><button id="avimport">📥 ファイルから読み込み</button><input type="file" id="avfile" accept=".json,application/json" style="display:none"></div>
    <div class="note">アバターは自動で保存され、バージョンが変わっても引き継がれます</div>`);
rep('  #bustval{min-width:3.4em;text-align:left}',`  #bustval{min-width:3.4em;text-align:left}
  #skinedit .btns{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-start}
  #skinedit button{font:inherit;font-size:13px;color:#fff;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.55);border-radius:16px;padding:3px 11px;cursor:pointer}
  #eyesel button{padding:0}
  #skinedit .btns button.on{background:rgba(255,255,255,.88);color:#234;font-weight:700}
  #skinedit button:disabled{opacity:.35;cursor:default}
  #slotsel{display:flex;flex-direction:column;gap:4px;align-items:flex-start}
  #slotsel .slot{display:flex;gap:6px;align-items:center}
  #slotsel i{font-style:normal;width:1.2em}
  #slotsel em{font-style:normal;font-size:12px;opacity:.8;min-width:9em;text-align:left}
  #skinedit .filebtns{margin-top:2px}
  #skinedit .note{font-size:11px;opacity:.7;margin-top:2px}
  #overlay .card{max-height:100vh;overflow-y:auto}
  #gamever{position:fixed;right:12px;bottom:8px;font-size:12px;letter-spacing:.1em;color:#fff;opacity:.75;text-shadow:0 1px 3px #0008;pointer-events:none;z-index:5}`);
rep('<div id="overlay"><div class="card">','<div id="gamever"></div>\n<div id="overlay"><div class="card">');
// ---- キャラクター作成ページ（性別選択後に開く） ----
{
  const note='<div class="note">アバターは自動で保存され、バージョンが変わっても引き継がれます</div>';
  const i0=t.indexOf('<div id="skinedit">'), i1=t.indexOf(note)+note.length;
  if(i0<0||i1<note.length) throw new Error('skinedit block not found');
  const j1=t.indexOf('</div>', i1)+6;                      // skinedit の閉じタグ
  const block=t.slice(i0,j1);
  t=t.slice(0,i0)+'<div id="avsum"></div>'+t.slice(j1);
  rep('<div id="gamever"></div>','<div id="creator"><div id="cvdrag"></div><div class="cpanel"><h2>キャラクター作成 <small id="cvgender"></small></h2>\n  '+block+'\n  <div class="cviews"><span>表示</span><button data-v="full">全身</button><button data-v="half">上半身</button><button data-v="face">顔</button></div>\n  <div id="cvdone">✔ 決定してタイトルへ</div>\n  <div class="cvhint">右側をドラッグで回転 ／ 変更はすぐ反映・自動保存されます</div></div></div>\n<div id="gamever"></div>');
  rep('<span>スキン</span>','<span>性別を選ぶ</span>');
  rep('  #gamever{',`  #creator{position:fixed;inset:0;display:none;z-index:20;color:#fff}
  #cvdrag{position:absolute;inset:0;cursor:grab}
  #cvdrag:active{cursor:grabbing}
  #creator .cpanel{position:absolute;left:0;top:0;bottom:0;width:min(460px,94vw);overflow-y:auto;padding:22px 22px 30px;background:linear-gradient(90deg,rgba(8,16,28,.88),rgba(8,16,28,.74));box-sizing:border-box;text-shadow:0 1px 3px #0008}
  #creator h2{margin:0 0 6px;font-size:22px;letter-spacing:.12em}
  #creator h2 small{font-size:14px;opacity:.85;margin-left:8px}
  #creator .cviews{display:flex;gap:8px;align-items:center;margin:12px 0 4px;font-size:14px}
  #creator .cviews span{opacity:.85;letter-spacing:.12em;min-width:5.5em;text-align:right}
  #creator .cviews button.on{background:rgba(255,255,255,.88);color:#234;font-weight:700}
  #creator #skinedit .row{justify-content:flex-start}
  #creator #skinedit .row>span{min-width:5.5em}
  #creator #skinedit .note{margin-top:8px}
  #cvdone{margin:18px 0 6px;display:inline-block;padding:10px 26px;border-radius:30px;background:linear-gradient(#7ac143,#4f9a2a);font-size:17px;font-weight:700;cursor:pointer;box-shadow:0 4px 14px #0006}
  #cvdone:hover{filter:brightness(1.1)}
  #creator .cvhint{font-size:12px;opacity:.7}
  #avsum{margin:6px 0 4px;font-size:13px;opacity:.9}
  #gamever{`);
  rep("setSkin(b.dataset.skin); });","setSkin(b.dataset.skin); openCreator(); });");
  rep("function recolorIris(rig, hex){",`let creatorOpen = false, cvBase = 0, cvView = 'half', cvPrevView = 0, cvDrag = null;
function openCreator(){ if(creatorOpen) return; creatorOpen = true; cvPrevView = viewMode; viewMode = 2; cvBase = 0; overlay.style.display = 'none'; document.getElementById('creator').style.display = 'block'; refreshAvatarUI(); }
function closeCreator(){ if(!creatorOpen) return; creatorOpen = false; viewMode = cvPrevView; document.getElementById('creator').style.display = 'none'; overlay.style.display = 'flex'; refreshAvatarUI(); }
function creatorCamera(t){
  playerRig.root.visible = true;
  const hp = new THREE.Vector3(); playerRig.by.head.getWorldPosition(hp);
  const P = {full:[3.7,.8], half:[2.1,.42], face:[.95,.02]}[cvView], ang = cvBase + Math.sin(t*.6)*.45;
  const f = new THREE.Vector3(Math.sin(ang), 0, Math.cos(ang)).applyQuaternion(playerRig.root.quaternion);
  camera.position.copy(hp).addScaledVector(f, P[0]); camera.position.y = hp.y - P[1]*.5 + .05;
  camera.lookAt(hp.x, hp.y - P[1], hp.z); camera.translateX(-P[0]*.24);
}
function recolorIris(rig, hex){`);
  rep("  q('#skinsel button').forEach(b=> b.classList.toggle('on', b.dataset.skin === skinId));\n  q('#eyesel","  q('#skinsel button').forEach(b=> b.classList.toggle('on', b.dataset.skin === skinId));\n  q('#cviews button, .cviews button').forEach(b=> b.classList.toggle('on', b.dataset.v === cvView));\n  const OL = {default:'標準',blazer:'ブレザー',hoodie:'赤パーカー',dress:'ワンピース'}, eo2 = (outfitId === 'dress' && !fem) ? 'default' : outfitId;\n  document.getElementById('cvgender').textContent = fem ? '👩 女性' : '🧑 男性';\n  document.getElementById('avsum').textContent = '現在のキャラ: ' + (fem ? '女性' : '男性') + '・' + OL[eo2] + (accHP ? '・ヘッドホン' : '') + (accGL ? '・眼鏡' : '');\n  q('#eyesel");
  rep("  document.getElementById('gamever').textContent","  document.getElementById('cvdone').addEventListener('click', e=>{ e.stopPropagation(); closeCreator(); });\n  document.querySelectorAll('.cviews button').forEach(b=> b.addEventListener('click', e=>{ cvView = b.dataset.v; refreshAvatarUI(); }));\n  { const dr = document.getElementById('cvdrag'); let lx = 0;\n    dr.addEventListener('pointerdown', e=>{ cvDrag = true; lx = e.clientX; dr.setPointerCapture(e.pointerId); });\n    dr.addEventListener('pointermove', e=>{ if(cvDrag){ cvBase -= (e.clientX - lx)*.01; lx = e.clientX; } });\n    dr.addEventListener('pointerup', ()=>{ cvDrag = null; });\n    dr.addEventListener('wheel', e=>{ cvView = e.deltaY > 0 ? (cvView === 'face' ? 'half' : 'full') : (cvView === 'full' ? 'half' : 'face'); refreshAvatarUI(); }); }\n  document.getElementById('gamever').textContent");
  rep("  if(viewMode === 0){ camera.position.copy(player.pos);","  if(creatorOpen) creatorCamera(t);\n  else if(viewMode === 0){ camera.position.copy(player.pos);");
}
fs.writeFileSync(g,t); console.log('ok');
