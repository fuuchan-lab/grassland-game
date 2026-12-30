// v2.4: ボラを逆輸入（港のボラひっかけから）。海を群れで泳ぐ体力3の魚。竿で釣れて、バッグの枠32に入る
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('FAIL patch171 anchor count ' + n + ' ' + a.slice(0,80)); t = t.replace(a, ()=> b); }
rep("const GAME_VERSION = '2.3.4';", "const GAME_VERSION = '2.4';");
rep("['2.3.4','2026-12-30',", "['2.4','2026-12-30','海にボラの群れが現れるようになった。釣り竿でも釣れる','Schools of mullet now swim in the sea and can be caught with a fishing rod'],\n    ['2.3.4','2026-12-30',");

// ---- 体の形・模様・ひれ・泳ぎ方
rep("  hirame: [[0,.006,.006,.03],", "  bora:   [[0,.026,.026,.012],[.08,.034,.034,.018],[.16,.046,.046,.028],[.26,.064,.064,.044],[.38,.086,.088,.062],[.5,.1,.104,.074],[.62,.102,.108,.078],[.72,.096,.1,.076],[.82,.082,.084,.068],[.9,.062,.062,.055],[.96,.04,.038,.038],[1,.012,.014,.022]],\n  hirame: [[0,.006,.006,.03],");
rep("const SEA_SPEC = {\n", `const SEA_SPEC = {
  // ボラ: 背は暗い灰緑、腹は銀白。体側に何本もの縦じま。大きなうろこ
  bora: {L:.45, col:(s,c,t,v)=>{
    let k = _mix([.95,.96,.95], [.74,.78,.78], _sst(-.45,.05,s)); k = _mix(k, [.42,.5,.5], _sst(.15,.55,s)); k = _mix(k, [.13,.19,.19], _sst(.55,.95,s));
    if(t < .76 && s > -.35 && s < .6 && Math.abs(Math.sin(s*24)) > .82) k = _dk(k, .74);
    k = _dk(k, 1 - .16*_scl(t, v, 55, 50)*(t < .8 ? 1 : 0));
    const gx = .762 + .035*s*s; if(Math.abs(t-gx) < .006 && s < .6) k = _dk(k, .62);
    if(t > .91 && Math.abs(s + .12 - (t-.91)*1.4) < .03) k = _dk(k,.45);
    return k; }},
`);
rep("const SEA_FINS = {\n", "const SEA_FINS = {\n  bora:   {soft:{base:[.52,.56,.54], ray:[.24,.28,.28], rays:12}, spiny:{base:[.44,.5,.5], ray:[.12,.16,.17], rays:4, notch:.3}, tail:{base:[.46,.5,.46], ray:[.16,.2,.2], rays:18, alpha:.85}},\n");
rep("const SEA_GAIT = {\n", "const SEA_GAIT = {\n  bora:{e:[.2,-.825,1.625], k:6.6, amp:[.042,.052], burst:[1.4,3], coast:[.2,.5]},\n");
rep("{aji:'#8fa79f', saba:'#7f9c9c', tai:'#dd8f88', hirame:'#6b5236'}[sp]", "{aji:'#8fa79f', saba:'#7f9c9c', tai:'#dd8f88', hirame:'#6b5236', bora:'#8b989a'}[sp]");
rep("tai:{h:.2, l:.23, f:.52}}[sp];", "tai:{h:.2, l:.23, f:.52}, bora:{h:.17, l:.22, f:.42}}[sp];");
rep("    } else if(sp === 'saba'){\n      dorsal(.68, .52,", `    } else if(sp === 'bora'){
      dorsal(.62, .53, u=> .09*(1 - .55*u), .7, SP, 4);                                                       // 第1背びれ(小さく4本)
      dorsal(.34, .24, u=> .07*(1 - .6*u), .9, SF, 7); anal(.34, .22, u=> .068*(1 - .6*u), .9, SF, 7);
      for(const sg of [-1,1]){ pect(.74, sg, .13, .2, .045, .0); pect(.62, sg, .085, .7, .024, .8); }
    } else if(sp === 'saba'){
      dorsal(.68, .52,`);
rep("sp === 'saba' ? 0xdfe0b4 : sp === 'tai' ? 0xd8b060 : 0xdde4e6", "sp === 'saba' ? 0xdfe0b4 : sp === 'tai' ? 0xd8b060 : sp === 'bora' ? 0xe0d08a : 0xdde4e6");

// ---- 名前・群れ・出現・倒したとき
rep("saba:'サバ'};", "saba:'サバ', bora:'ボラ'};");
rep("saba:.34, hirame:.4}", "saba:.34, hirame:.4, bora:.34}");
rep("hirame:12, saba:8}", "hirame:12, saba:8, bora:8}");
rep("const SCHOOLERS = {aji:1, saba:1};", "const SCHOOLERS = {aji:1, saba:1, bora:1};");
rep("r0 < .46 ? 'aji' : r0 < .78 ? 'saba'", "r0 < .34 ? 'aji' : r0 < .56 ? 'bora' : r0 < .78 ? 'saba'");
rep("const n = c.sp === 'aji' || c.sp === 'saba' ?", "const n = c.sp === 'aji' || c.sp === 'saba' || c.sp === 'bora' ?");

// ---- 釣り・バッグ(枠32)
rep("'saba','koi','hirame','tai']; }", "'saba','koi','hirame','tai','bora']; }");
rep("saba:'サバ', koi:'コイ',", "saba:'サバ', bora:'ボラ', koi:'コイ',");
rep("const sp = fsKinds()[i - 19]; return sp ? 'f_' + sp : undefined; }", "const sp = i === 32 ? 'bora' : i <= 26 ? fsKinds()[i - 19] : undefined; return sp ? 'f_' + sp : undefined; }");
rep("f.sp === 'aji' || f.sp === 'saba' || (rod === 'rod2'", "f.sp === 'aji' || f.sp === 'saba' || f.sp === 'bora' || (rod === 'rod2'");
rep("f_hirame:0, f_tai:0,", "f_hirame:0, f_tai:0, f_bora:0,");
rep("const SLOT_COUNT = 32;", "const SLOT_COUNT = 33;");
rep("  if(i >= 30) return vgBagSlot(i);\n", "  if(i === 32) return fsBagSlot(i);\n  if(i >= 30) return vgBagSlot(i);\n");
rep("  if(i >= 30) return vgBagDetail(i);\n", "  if(i === 32) return fsBagDetail(i);\n  if(i >= 30) return vgBagDetail(i);\n");
rep("selSlot >= 30 ? vgSlotId(selSlot)", "selSlot === 32 ? fsSlotId(32) : selSlot >= 30 ? vgSlotId(selSlot)");
fs.writeFileSync(f, t); console.log('OK');
