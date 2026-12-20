// patch49: 体操着の縁取り（袖口・襟、色変更可）・モンスターが家を通り抜けない・金棒の横なぎをさらに速く・村長のセリフ追加 (v3.5 -> v3.6)
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
const gt = fs.readFileSync(path.join(__dirname, 'gym_trim.js'), 'utf8');
rep("const GAME_VERSION = '3.5';", "const GAME_VERSION = '3.6';");
rep("  bloomers:{color:'#101012'},\n", "  bloomers:{color:'#101012'},\n  gym:{trim:''},\n");
rep("<button data-t=\"bloomers\" data-fem=\"1\">ブルマ</button>", "<button data-t=\"bloomers\" data-fem=\"1\">ブルマ</button><button data-t=\"gym\">体操着</button>");
rep("<div class=\"dsec\" data-t=\"bloomers\" data-fem=\"1\"><div class=\"crow\"><span>ブルマの色</span><input type=\"color\" data-k=\"bloomers.color\"></div></div>",
    "<div class=\"dsec\" data-t=\"bloomers\" data-fem=\"1\"><div class=\"crow\"><span>ブルマの色</span><input type=\"color\" data-k=\"bloomers.color\"></div><div class=\"crow\"><span>シャツの縁取り（袖・襟）</span><input type=\"color\" data-k=\"gym.trim\"></div></div>\n  <div class=\"dsec\" data-t=\"gym\"><div class=\"crow\"><span>シャツの縁取り（袖・襟）</span><input type=\"color\" data-k=\"gym.trim\"></div><div class=\"crow\"><span style=\"opacity:.7;font-size:.85em\">初期色は男性が青、女性が赤。「初期化」で元にもどります</span></div></div>");
rep("const getK = k=>{ const [a,b] = k.split('.'); return design[a][b]; }", "const getK = k=>{ const [a,b] = k.split('.'); return design[a][b] || (k === 'gym.trim' ? gymTrimDefault(playerRig) : ''); }");
rep("if(dtab === 'blazer' || dtab === 'hoodie' || dtab === 'dress' || dtab === 'bloomers'){ outfitId = dtab; cvView = dtab === 'bloomers' ? 'full' : 'half'; }", "if(dtab === 'blazer' || dtab === 'hoodie' || dtab === 'dress' || dtab === 'bloomers' || dtab === 'gym'){ outfitId = dtab; cvView = dtab === 'bloomers' ? 'full' : 'half'; }");
rep("if(dtab === 'blazer' || dtab === 'hoodie' || dtab === 'dress' || dtab === 'bloomers' || dtab === 'acc'){ design[dtab] =", "if(dtab === 'blazer' || dtab === 'hoodie' || dtab === 'dress' || dtab === 'bloomers' || dtab === 'gym' || dtab === 'acc'){ design[dtab] =");
rep("dtab = (outfitId === 'blazer' || outfitId === 'hoodie' || outfitId === 'dress' || (outfitId === 'bloomers' && skinId === 'female')) ? outfitId : 'blazer'; dz.style.display", "dtab = (outfitId === 'blazer' || outfitId === 'hoodie' || outfitId === 'dress' || outfitId === 'gym' || (outfitId === 'bloomers' && skinId === 'female')) ? outfitId : 'blazer'; dz.style.display");
rep("applyHat(rig); applyGym(rig);\n  const hide =", "applyHat(rig); applyGym(rig); applyGymTrim(rig);\n  const hide =");
rep("if(typeof applyGym === 'function' && outfitId === 'bloomers') applyGym(rig);", "if(typeof applyGym === 'function' && outfitId === 'bloomers') applyGym(rig);\n  if(typeof applyGymTrim === 'function') applyGymTrim(rig);");
rep("// ===== 道着（男性）・新しいヘッドホン", gt + "\n// ===== 道着（男性）・新しいヘッドホン");
fs.writeFileSync(f, h);
