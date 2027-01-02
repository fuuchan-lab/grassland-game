// テストワールドの「サバイバル」切りかえ。ON: 生物がプレイヤーに気づいて襲い、ダメージを受け、倒れる。OFF: これまでどおり
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const n=t.split(a).length-1; if(n!==1) throw new Error('anchor x'+n+': '+a.slice(0,70)); t=t.replace(a,()=>b); }
rep("const TW = {see:false,", "const TW = {survival:false, see:false,");
rep("hurtPlayer = function(d){ if(!TW.see", "const _twHurt = hurtPlayer;\nhurtPlayer = function(d, from, raw){ if(TW.survival) return _twHurt.call(this, d, from, raw); if(!TW.see");
rep("  pstat.hp = pstat.maxHp; pstat.dead = false; pstat.inv = Math.max(pstat.inv, .3); inv.arrow", "  if(!TW.survival){ pstat.hp = pstat.maxHp; pstat.dead = false; pstat.inv = Math.max(pstat.inv, .3); renderHp(); }\n  inv.arrow");
rep("<small>あなたは襲われず、生物はあなたに気づきません</small>", "<small id=\"twNote\">あなたは襲われず、生物はあなたに気づきません</small><div class=\"row\"><button id=\"twSurv\">サバイバル: OFF</button></div>");
rep("p.querySelector('#twClr').onclick = twClear;", `p.querySelector('#twClr').onclick = twClear;
  // サバイバルと「生物が気づく」の表示をそろえる。気づくを OFF にしたら、サバイバルも終わる
  const sv = p.querySelector('#twSurv'), se = p.querySelector('#twSee'), seeClick = se.onclick;
  const paint = ()=>{ sv.textContent = 'サバイバル: ' + (TW.survival ? 'ON' : 'OFF'); sv.classList.toggle('on', TW.survival); se.textContent = '生物が気づく: ' + (TW.see ? 'ON' : 'OFF'); se.classList.toggle('on', TW.see);
    p.querySelector('#twNote').textContent = TW.survival ? '生物はあなたに気づいて襲います。体力が減り、倒れます' : 'あなたは襲われず、生物はあなたに気づきません'; };
  sv.onclick = ()=>{ TW.survival = !TW.survival; TW.see = TW.survival; pstat.inv = 1; paint(); };
  se.onclick = e=>{ seeClick(e); if(!TW.see) TW.survival = false; paint(); };`);
// テストワールドの体力は 100（本編は変えない）
rep("  if(!TW.survival){ pstat.hp = pstat.maxHp;", "  if(pstat.maxHp < TW_HP){ pstat.maxHp = pstat.hp = TW_HP; renderHp(); }\n  if(!TW.survival){ pstat.hp = pstat.maxHp;");
rep("const TW = {survival:false,", "const TW_HP = 100;\nconst TW = {survival:false,");
fs.writeFileSync(f,t); console.log('OK');
