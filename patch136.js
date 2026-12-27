// patch136: VRM モデル（buildPlayerRig）を作るたびの重複を省く（v8.6 -> v8.7）。見た目・形は1ビットも変わらない。
//  人魚が現れるたびに buildPlayerRig を1回呼ぶ（体＋全部の衣装パーツ）。毎回やっていたこと:
//   ・base64 をデコードして頂点（位置・UV・法線・骨の番号と重み・面）を作り直す  →  最初の1回だけ作り、あとは同じ中身のコピーを渡す
//   ・同じ画像（data URI）を TextureLoader で読み直し、別々のテクスチャとして GPU に送る  →  同じ画像は1つのテクスチャを共有する
// 使い方: node patch136.js index.html   ※patch135適用済みに対して実行
const fs = require('fs'); const f = process.argv[2]; let t = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = t.split(a).length - 1; if(n !== 1) throw new Error('anchor count ' + n + ': ' + a.slice(0, 80)); t = t.replace(a, () => b); }
rep("const GAME_VERSION = '8.6';", "const GAME_VERSION = '8.7';");
function cut(startMark, endMark, replacement){
  const a = t.indexOf(startMark); if(a < 0 || t.indexOf(startMark, a + 1) >= 0) throw new Error('cut start: ' + startMark.slice(0, 60));
  const b0 = t.indexOf(endMark, a); if(b0 < 0) throw new Error('cut end: ' + endMark.slice(0, 60)); const b = b0 + endMark.length;
  t = t.slice(0, a) + replacement + t.slice(b);
}
// --- 頂点のデコード（本体） ---
cut("  const pb = dec(D.p), ub = dec(D.u), nb = dec(D.n), sib = dec(D.si), swb = dec(D.sw), ib = dec(D.i);",
    "  for(let i=0;i<D.nf*3;i++) idx[i] = di.getUint16(i*2, true);\n",
    "  const nv = D.nv, {pos, uv, nor, sw, si, idx} = _vrmDecode(D);\n");
// --- 頂点のデコード（衣装パーツ） ---
cut("    const pb = dec(G.p), ub = dec(G.u), nb = dec(G.n), sib = dec(G.si), swb = dec(G.sw), ib = dec(G.i), dp = new DataView(pb.buffer)",
    "    for(let i=0;i<G.nf*3;i++) idx[i] = di.getUint16(i*2, true);\n",
    "    const nv = G.nv, {pos, uv, nor, sw, si, idx} = _vrmDecode(G);\n");
// --- 共有する部品 ---
rep("function buildPlayerRig(D){",
`const _vrmDecC = new WeakMap(), _vrmTxC = new Map();
function _vrmDecode(G){                                            // 頂点の元データは最初の1回だけデコードし、あとは同じ中身のコピーを渡す（呼び出し側が書き換えるため）
  let c = _vrmDecC.get(G);
  if(!c){
    const dec = s => { const bin = atob(s), u = new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i] = bin.charCodeAt(i); return u; };
    const pb = dec(G.p), ub = dec(G.u), nb = dec(G.n), sib = dec(G.si), swb = dec(G.sw), ib = dec(G.i), dp = new DataView(pb.buffer), du = new DataView(ub.buffer), di = new DataView(ib.buffer), nv = G.nv;
    const pos = new Float32Array(nv*3), uv = new Float32Array(nv*2), nor = new Float32Array(nv*3), sw = new Float32Array(nv*4), si = new Uint16Array(nv*4), idx = new Uint16Array(G.nf*3);
    for(let i=0;i<nv*3;i++){ pos[i] = dp.getInt16(i*2, true)/1e4; nor[i] = (nb[i] > 127 ? nb[i]-256 : nb[i])/127; }
    for(let i=0;i<nv*2;i++) uv[i] = du.getUint16(i*2, true)/65535;
    for(let i=0;i<nv*4;i++){ si[i] = sib[i]; sw[i] = swb[i]/255; }
    for(let i=0;i<G.nf*3;i++) idx[i] = di.getUint16(i*2, true);
    _vrmDecC.set(G, c = {pos, uv, nor, sw, si, idx});
  }
  return {pos:c.pos.slice(), uv:c.uv.slice(), nor:c.nor.slice(), sw:c.sw.slice(), si:c.si.slice(), idx:c.idx.slice()};
}
function _vrmTex(ld, src){                                         // 同じ画像は1つのテクスチャを共有する（読み込み・GPUへの送信を1回に）
  let tx = _vrmTxC.get(src); if(!tx){ tx = ld.load(src); tx.anisotropy = 4; _vrmTxC.set(src, tx); } return tx;
}
function buildPlayerRig(D){`);
rep("const tx = ld.load(PLAYER_VRM_TEX[m.t]); tx.anisotropy = 4;", "const tx = _vrmTex(ld, PLAYER_VRM_TEX[m.t]);");
rep("const tx = ld.load(PLAYER_VRM_TEX[D.omats[nm].t]); tx.anisotropy = 4;", "const tx = _vrmTex(ld, PLAYER_VRM_TEX[D.omats[nm].t]);");
fs.writeFileSync(f, t);
