// patch18: クモ少なめ・森の棒を多く・武器切替をTキー（薪はGキーへ） (v2.3 -> v2.4)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 70)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '2.3';", "const GAME_VERSION = '2.4';");
rep("sH(i,j,1) > .8 ||", "sH(i,j,1) > .6 ||");                                           // クモの巣（=クモ）の数を少し減らす
rep("for(let i=0, n=0; i<60 && n<12; i++){", "for(let i=0, n=0; i<170 && n<30; i++){");     // 森の棒を約2.5倍に
rep("      if(forestAt(x,z) < .38) continue;\n      const y = heightAt(x,z); if(y < WATER+.5 || nearRuin(x,z,10)) continue;\n      const id = c.cx", "      if(forestAt(x,z) < .3) continue;\n      const y = heightAt(x,z); if(y < WATER+.5 || nearRuin(x,z,10)) continue;\n      const id = c.cx");
// 薪は G キーへ
rep("function placeKey(e){ if(e.code === 'KeyT') placeFirewood(); }", "function placeKey(e){ if(e.code === 'KeyG') placeFirewood(); }");
rep("<span><kbd>T</kbd>薪を置く（木の棒5本）</span>", "<span><kbd>G</kbd>薪を置く（木の棒5本）</span><span><kbd>T</kbd>武器の持ちかえ（剣/弓）</span>");
rep("<kbd>T</kbd>薪を置く</span></div>", "<kbd>G</kbd>薪を置く</span></div>");
rep("（T キーで薪を置ける）", "（G キーで薪を置ける）");
// 武器切替: Q → T
rep("if(e.code === 'KeyQ' && playing && !bagOpen && inv.sword && inv.bow){", "if(e.code === 'KeyT' && playing && !bagOpen && inv.sword && inv.bow){");
rep("Q: 剣/弓", "T: 剣/弓");
rep("Q キーで剣と持ちかえ。", "T キーかバッグで剣と持ちかえ。");
fs.writeFileSync(f, h); console.log('patch18 OK');
