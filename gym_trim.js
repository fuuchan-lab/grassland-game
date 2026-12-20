// ===== 体操着のシャツの縁取り（袖口と襟）（patch49 が index.html に差し込む）=====
// 資料: 日本の体操着の白い半そでシャツは、袖口と襟に色のラインが入る（学校の指定色）。
// シャツの面の「ふち」（ひとつの面にしか使われていない辺）をつないで輪を作り、袖口の2つの輪と襟の輪に細い管をそわせる。
// 色の初期値は男性が青、女性が赤。衣装デザインの「体操着」で変えられる。
function gymTrimDefault(rig){ return rig && rig.D && rig.D.nb ? '#d8232a' : '#2a56c6'; }
function _gtLoops(rig){
  if(rig._gtl !== undefined) return rig._gtl;
  const G = gymPrep(rig); if(!G || !G.tg || !G.torig) return rig._gtl = null;
  const D = rig.D, g = G.g, p = G.p, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, names = D.bones.map(b=>b.n), tri = G.torig;
  const key = v=> Math.round(p.getX(v)*1000) + '|' + Math.round(p.getY(v)*1000) + '|' + Math.round(p.getZ(v)*1000);
  const rep = new Map(), pos = [], dom = [], vote = [];                                              // 位置が同じ頂点（UVのつなぎ目で分かれたもの）を1つにまとめる
  const id = v=>{ const k = key(v); let i = rep.get(k); if(i === undefined){ i = pos.length; rep.set(k, i); pos.push(new THREE.Vector3(p.getX(v), p.getY(v), p.getZ(v))); vote.push({}); }
    let b = 0, w = 0; for(let q=0;q<4;q++) if(sw[v*4+q] > w){ w = sw[v*4+q]; b = si[v*4+q]; } vote[i][names[b]] = (vote[i][names[b]] || 0) + 1; return i; };
  const edges = new Map();
  for(let i=0;i<tri.length;i+=3){ const a = id(tri[i]), b = id(tri[i+1]), c = id(tri[i+2]); if(a === b || b === c || a === c) continue;
    for(const [u, w] of [[a,b],[b,c],[c,a]]){ const k = u < w ? u + '_' + w : w + '_' + u; edges.set(k, (edges.get(k) || 0) + 1); } }
  const adj = new Map(); for(const [k, n] of edges){ if(n !== 1) continue; const [u, w] = k.split('_').map(Number); (adj.get(u) || adj.set(u, []).get(u)).push(w); (adj.get(w) || adj.set(w, []).get(w)).push(u); }
  const seen = new Set(), loops = [];
  for(const s of adj.keys()){ if(seen.has(s)) continue; const comp = [], st = [s]; seen.add(s);
    while(st.length){ const u = st.pop(); comp.push(u); for(const w of adj.get(u)) if(!seen.has(w)){ seen.add(w); st.push(w); } }
    if(comp.length < 8) continue;
    const c = new THREE.Vector3(); comp.forEach(i=> c.add(pos[i])); c.multiplyScalar(1/comp.length);
    let ord = [s], prev = -1, cur = s; for(let n=0;n<comp.length+2;n++){ const nx = adj.get(cur).find(w=> w !== prev && !(ord.length > 1 && w === ord[ord.length-2])); if(nx === undefined || nx === s) break; if(ord.includes(nx)) break; ord.push(nx); prev = cur; cur = nx; }
    const bv = {}; comp.forEach(i=>{ for(const k in vote[i]) bv[k] = (bv[k] || 0) + vote[i][k]; });
    loops.push({c, n:comp.length, ord:ord.map(i=> pos[i].clone()), closed:ord.length >= comp.length*.9, bone:Object.keys(bv).sort((a,b)=> bv[b] - bv[a])[0]}); }
  return rig._gtl = loops;
}
function _gtPick(loops){                                                                              // 襟＝いちばん高い輪、袖口＝左右にはなれた高めの輪
  if(!loops || !loops.length) return null;
  const mid = loops.filter(l=> Math.abs(l.c.x) < .06).sort((a,b)=> b.c.y - a.c.y)[0], arms = loops.filter(l=> Math.abs(l.c.x) > .12 && (!mid || l.c.y > mid.c.y - .35));
  const out = []; if(mid) out.push(mid); for(const sx of [-1, 1]){ const a = arms.filter(l=> l.c.x*sx > 0).sort((x,y)=> Math.abs(y.c.x) - Math.abs(x.c.x))[0]; if(a) out.push(a); }
  return out;
}
function applyGymTrim(rig){
  if(!rig || !rig.by || !rig.D) return;
  if(rig.gtObjs){ for(const o of rig.gtObjs){ if(o.parent) o.parent.remove(o); o.geometry.dispose(); } rig.gtObjs = null; }
  if(outfitId !== 'gym' && outfitId !== 'bloomers') return;
  const sel = _gtPick(_gtLoops(rig)); if(!sel) return;
  const col = ((typeof design === 'object' && design && design.gym && design.gym.trim) || gymTrimDefault(rig)), mat = new THREE.MeshLambertMaterial({color:col, emissive:col, emissiveIntensity:.25, side:THREE.DoubleSide});
  rig.gtObjs = [];
  for(const L of sel){
    const b = rig.by[L.bone]; if(!b || L.ord.length < 6) continue;
    let hx = 0, hy = 0, hz = 0; for(let q = b; q && q !== rig.root; q = q.parent){ hx += q.position.x; hy += q.position.y; hz += q.position.z; }
    const pts = L.ord.map(v=>{ const d = v.clone().sub(L.c); const l = d.length() || 1; d.multiplyScalar(.004/l); return new THREE.Vector3(v.x - hx + d.x, v.y - hy + d.y, v.z - hz + d.z); });
    const curve = new THREE.CatmullRomCurve3(pts, L.closed), m = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.min(160, pts.length*2), .0075, 6, L.closed), mat);
    m.frustumCulled = false; b.add(m); rig.gtObjs.push(m);
  }
}
