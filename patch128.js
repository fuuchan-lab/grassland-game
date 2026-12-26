// patch128: 使っていないコード（どこからも呼ばれない関数・定数）を消す（v7.9 -> v8.0）
//  ・馬の胴の元データ HT_V / HT_F（約330KB の base64）と、それを使う HORSE_TORSO。どこからも使われていなかったが、起動のたびに読み込んでいた
//  ・使われていない関数（_oldBuildBird など旧版の作りかけ・置き換え済みの関数）、使われていない定数（材質・形・色の表）
//  ・同じ内容で2回定義されていた mulberry / withChunkRng の2つ目
//  three.js の材質・形・テクスチャは、作るたびに UUID のために乱数（世界の種から作った並び）を4回ずつ使う。
//  消した定数のぶんは、その場所で同じ回数だけ Math.random() を呼んで、乱数の並びを変えない
//  （同じ #seed の世界・保存した遊びの続きが、これまでと同じになる）。
//  消す範囲は「先頭の文字列・長さ・ハッシュ」で厳密に照合し、1文字でも違えばビルドを止める。
// 使い方: node patch128.js index.html   ※patch127 適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 80)); t = t.replace(a, () => b); }
const fnv = s=>{ let h = 2166136261 >>> 0; for(let i=0;i<s.length;i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; };
rep("const GAME_VERSION = '7.9';", "const GAME_VERSION = '8.0';");
// [名前, 先頭の文字列, 同じ先頭が何番目か, 長さ, ハッシュ, 乱数を呼ぶ回数]
const CUTS = [
  ["mulberry(2つ目の同じ定義)", "function mulberry(a){ return ()=>{ a = a+0x6D2B79F5|0; let t = Math.im", 1, 163, 909336211, 0],
  ["withChunkRng(2つ目の同じ定義)", "function withChunkRng(cx, cz, salt, fn){                              ", 1, 277, 3070455209, 0],
  ["scaleTex", "const scaleTex = (()=>{                                               ", 0, 716, 820238241, 4],
  ["twineMat", "const twineMat = new THREE.MeshPhongMaterial({color:0xcbb98a, shinines", 0, 76, 2899147410, 4],
  ["fMats", "const fMats = FLOWER_VAR.map(v=>({p1:new THREE.MeshPhongMaterial({colo", 0, 298, 2512569277, 24],
  ["fGreen+fGreenD+fRoot", "const fGreen = new THREE.MeshPhongMaterial({color:0x3f8a2e, shininess:", 0, 213, 1498860686, 12],
  ["COATG", "const COATG = (()=>{                                                  ", 0, 547, 3262326888, 4],
  ["hCoatV", "const hCoatV = new THREE.MeshPhongMaterial({color:0x8e4f29, map:horseH", 0, 161, 2392910285, 4],
  ["hCoatTorso", "const hCoatTorso = new THREE.MeshPhongMaterial({color:0x8e4f29, map:ho", 0, 166, 2270312485, 4],
  ["hCoatDV", "const hCoatDV = new THREE.MeshPhongMaterial({color:0x683a20, map:horse", 0, 162, 2998389654, 4],
  ["hIris+hGlint+hHoofTop", "const hIris = new THREE.MeshPhongMaterial({color:0x3a2210, shininess:1", 0, 222, 1251149695, 12],
  ["HSTRAND", "const HSTRAND = new THREE.ConeGeometry(.016,1,4).translate(0,-.5,0);", 0, 68, 3950907437, 4],
  ["HT_V+HT_F", "const HT_V = \"QfN9K2MUQfMWLN0UfvNALM4TbPMzLZoUnPNzLe4TIPOZKvYTcPNpK1MT", 0, 335795, 2757121230, 0],
  ["HORSE_TORSO", "const HORSE_TORSO = (()=>{\n  const dec = t=>{ const b = atob(t), u = n", 0, 1095, 1451565477, 4],
  ["flameMats", "const flameMats = [new THREE.MeshBasicMaterial({color:0xff5a10, transp", 0, 473, 172268601, 12],
  ["FLAME_GEO", "const FLAME_GEO = new THREE.ConeGeometry(.3,1,10,1,true).translate(0,.", 0, 75, 4108531697, 4],
  ["GSPH", "const GSPH = (()=>{ const g = new THREE.SphereGeometry(1,16,12), p = g", 0, 299, 1981299763, 4],
  ["seaBodyMat", "const seaBodyMat = new THREE.MeshPhongMaterial({vertexColors:true, shi", 0, 124, 1540788625, 4],
  ["seaFinMat", "const seaFinMat = new THREE.MeshPhongMaterial({vertexColors:true, tran", 0, 153, 2714293872, 4],
  ["_oldBuildHatMesh", "function _oldBuildHatMesh(kind, hm){\n  const g = new THREE.Group(), R ", 0, 3283, 1964577484, 0],
  ["_oldApplyHat", "function _oldApplyHat(rig){\n  if(!rig || !rig.by || !rig.by.head) retu", 0, 283, 2915734743, 0],
  ["_cv", "const _cv = (W, H, fn)=>{ const cv = document.createElement('canvas');", 0, 242, 3115379423, 0],
  ["_grooves", "const _grooves = (c, col, lw)=>{ c.strokeStyle = col; c.lineWidth = lw", 0, 790, 1141303239, 0],
  ["_fingCol", "const _fingCol = t=> t > .8 ? _cm([1, .8, .6], [1.05, .98, .85], (t - ", 0, 100, 770513689, 0],
  ["_apHint", "let _apHint = false;", 0, 20, 3085385496, 0],
  ["_vlMat", "const _vlMat = {};", 0, 18, 85742413, 0],
  ["_vlM", "function _vlM(c){ return _vlMat[c] || (_vlMat[c] = new THREE.MeshLambe", 0, 95, 2705751840, 0],
  ["_VL_SKIN", "const _VL_SKIN = [0xf0cfae, 0xe6bd98, 0xd9a77e, 0xc48f68];", 0, 58, 3373464302, 0],
  ["_VL_HAIR", "const _VL_HAIR = [0x2a1c14, 0x3b2a1c, 0x5a3b22, 0x1a1a1c, 0x7a5a32, 0x", 0, 78, 755255648, 0],
  ["_VL_TOP_M", "const _VL_TOP_M = [0x6a4a30, 0x4a5a3a, 0x5a6a80, 0x8a7a58, 0x7a3a2a, 0", 0, 79, 3239413934, 0],
  ["_VL_TOP_F", "const _VL_TOP_F = [0xa85a4a, 0x6a7a4a, 0x7a6a9a, 0xb89a58, 0x4a7a7a, 0", 0, 79, 1066213298, 0],
  ["_VL_PANT", "const _VL_PANT = [0x4a3a2a, 0x3a3a44, 0x5a4a38, 0x35402e];", 0, 58, 394446638, 0],
  ["_vlPick", "function _vlPick(a){ return a[Math.floor(Math.random()*a.length)]; }", 0, 68, 1630268347, 0],
  ["_vlHL", "const _vlHL = new THREE.MeshBasicMaterial({color:0xffffff});", 0, 60, 2518590061, 4],
  ["_wbPizz", "const _wbPizz  = (t, m, d, v)=> _wbInst(t, m, d, v, {n:2, det:9, att:.", 0, 94, 2267625412, 0],
  ["_faReplant", "function _faReplant(f, kind){                                         ", 0, 826, 1972050543, 0],
  ["_oldFaHat", "function _oldFaHat(g, bones){                                         ", 0, 1042, 2833313537, 0],
  ["hideTorsoSkin", "function hideTorsoSkin(rig, on){\n  const m = rig.root.children.find(c=", 0, 1016, 1198943369, 0],
  ["cone", "function cone(par, r, len, hex, x,y,z, rotX=0, shin=30){ const m = new", 0, 239, 1962192812, 0],
  ["leg", "function leg(par, r, len, hex, x,y,z){ const m = new THREE.Mesh(new TH", 0, 186, 2549280416, 0],
  ["wingPivot", "function wingPivot(par, sg, px,py,pz, L, th, ch, hex, patches){\n  cons", 0, 298, 4291560330, 0],
  ["_oldBuildBird", "function _oldBuildBird(kind){\n  const g = new THREE.Group(), b = new T", 0, 3574, 3355601749, 0],
];
for(const [name, head, occ, len, hash, burn] of CUTS){
  let i = -1; for(let k=0;k<=occ;k++){ i = t.indexOf(head, i + 1); if(i < 0) throw new Error('cut: not found ' + name); }
  const sl = t.substr(i, len); if(sl.length !== len || fnv(sl) !== hash) throw new Error('cut: mismatch ' + name);
  t = t.slice(0, i) + (burn ? 'for(let _i=0;_i<' + burn + ';_i++) Math.random();   // (使っていない定義を消した分。乱数の並びを変えない)' : '') + t.slice(i + len);
}
fs.writeFileSync(f, t);
