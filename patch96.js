// patch96: 村長のひげ / 村人の身長をプレイヤーに合わせる / 女性を少し高く (v6.5.7 -> v6.5.8)
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '6.5.7';", "const GAME_VERSION = '6.5.8';");

// 村長の口ひげは鼻のすぐ下へ（これまでは口より下にあった）。はしを少し下げる
rep("for(const sg of [-1, 1]) chief.push({bone:'J_Bip_C_Head', geo:mk(.02*s, .008*s, .012*s, f.p.x + sg*.016*s, f.p.y + .02*s, f.p.z + .006*s), mat:white}); } }", "const u = hit(new V(hd.x, eye.y - .056*s, hd.z + 1.5), new V(0, 0, -1)) || f; for(const sg of [-1, 1]){ const g = new THREE.SphereGeometry(1, 10, 8).scale(.019*s, .0065*s, .01*s).rotateZ(-sg*.3).translate(u.p.x + sg*.0165*s, u.p.y - .001*s, u.p.z + .003*s); chief.push({bone:'J_Bip_C_Head', geo:toLocal(hb, g), mat:white}); } } }");
// 村人の背の高さ（頭のてっぺん）をプレイヤーと同じに: 男は男性、女は女性に合わせる
rep("const hr = female ? [1.2, .976] : [1.187, .98],", "const hr = female ? [1.2, 1.0375] : [1.187, 1.0305],");
// あごひげが首の下に浮いていたので、あごに付ける
rep("mk(.04*s, .05*s, .028*s, f.p.x, f.p.y - .05*s, f.p.z - .004*s)", "mk(.034*s, .022*s, .022*s, f.p.x, f.p.y + .001*s, f.p.z - .006*s)");
rep("mk(.026*s, .05*s, .02*s, f.p.x, f.p.y - .1*s, f.p.z - .016*s)", "mk(.022*s, .036*s, .016*s, f.p.x, f.p.y - .028*s, f.p.z - .01*s)");
// 女性はプレイヤーも村人も少し背を高く（約4%。男性よりは少し低いまま）。魔女・人魚はそのまま
rep("_headRatio(playerRig, skinId);", "_headRatio(playerRig, skinId); if(skinId === 'female') playerRig.root.scale.multiplyScalar(1.04);");
rep("_headRatio(r, id);", "_headRatio(r, id); if(id === 'female') r.root.scale.multiplyScalar(1.04);");
rep("const hr = female ? [1.2, 1.0375] : [1.187, 1.0305],", "const hr = female ? [1.2, 1.079] : [1.187, 1.0305],");
fs.writeFileSync(f, h);
