// ---------- 計算のむだを省く（patch158 が index.html に差し込む）。見た目と結果は変えない ----------
// 位置・向き・大きさが前のコマと同じ部品は、行列を計算しなおさない（動かない家や木が大半なので、よく効く）
let _mwN = 0;
{ const P = THREE.Object3D.prototype;
  const sync = o=>{ const p = o.position, q = o.quaternion, s = o.scale; let c = o._mc;
    if(c !== undefined && c[0] === p.x && c[1] === p.y && c[2] === p.z && c[3] === q._x && c[4] === q._y && c[5] === q._z && c[6] === q._w && c[7] === s.x && c[8] === s.y && c[9] === s.z && o._mp === o.parent) return;
    if(c === undefined) c = o._mc = [.1,.1,.1,.1,.1,.1,.1,.1,.1,.1];
    c[0] = p.x; c[1] = p.y; c[2] = p.z; c[3] = q._x; c[4] = q._y; c[5] = q._z; c[6] = q._w; c[7] = s.x; c[8] = s.y; c[9] = s.z; o._mp = o.parent; o.updateMatrix(); };
  P.updateMatrixWorld = function(force){
    if(this.matrixAutoUpdate) sync(this);
    if(this.matrixWorldNeedsUpdate || force){ if(this.parent === null) this.matrixWorld.copy(this.matrix); else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix); this.matrixWorldNeedsUpdate = false; force = true; }
    if(this.isScene) _mwN++;
    const k = this.children; for(let i=0, n=k.length; i<n; i++){ const c = k[i]; if(c._pfH === true && !force && (_mwN + c.id & 7)) continue; c.updateMatrixWorld(force); }      // 画面の外や遠くて描かない生き物は、8コマに1回でよい
  };
  // 位置を1つ問い合わせるだけで、親をたどって世界全体が「動いた」ことになり、全部を計算しなおしていた
  P.updateWorldMatrix = function(up, down){
    if(up === true && this.parent !== null) this.parent.updateWorldMatrix(true, false);
    if(this.matrixAutoUpdate) sync(this);
    if(this.parent === null) this.matrixWorld.copy(this.matrix); else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix);
    if(down === true) for(const c of this.children) c.updateWorldMatrix(false, true);
  }; }
// 大きな模様は、1コマに少しずつ描く（初めて現れた瞬間に止まらないように）。描き終わるまでは下地の色
const _paintQ = [];
function paintLater(job, base){ if(base) for(const c of job.cvs){ const x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, c.width, c.height); } job.y = 0; job.im = job.cvs.map(c=> c.getContext('2d').createImageData(c.width, c.height)); _paintQ.push(job); }
function paintTick(){
  if(!_paintQ.length) return; const t0 = performance.now(); let n = 0;
  while(_paintQ.length && n < 40 && performance.now() - t0 < 3.5){ const j = _paintQ[0], H = j.cvs[0].height; j.row(j.y++, j.im.map(m=> m.data)); n++;
    if(j.y >= H){ j.cvs.forEach((c, i)=> c.getContext('2d').putImageData(j.im[i], 0, 0)); for(const t of j.tex) t.needsUpdate = true; _paintQ.shift(); } }
}
