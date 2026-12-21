// ===== セーラー服（白・黒）: ブレザーと同じ型紙に、セーラーカラー・スカーフ・紺のスカートを塗る（patch58 が差し込む）=====
const SAILOR_COL = {sailorW:{top:[.96,.96,.98], col:[.10,.14,.34], line:[.96,.96,.98], sk:'#1a2040', rib:null},
                    sailorB:{top:[.06,.06,.08], col:[.95,.95,.97], line:[.10,.10,.12], sk:'#16161c', rib:null}};
function sailorFront(v){ const C = SAILOR_COL[v];
  return paintTex(256, 256, (U,V)=>{ const X = U*.6-.3, Z = .80+V*.72, ax = Math.abs(X); let c = C.top;
    const vw = .09*(Z - 1.25)/.22, d = ax - vw;                                    // V の字のえり：Vの外側へ幅の帯
    if(Z > 1.25 && Z < 1.52){ if(d > 0 && d < .048) c = C.col; if(d > .026 && d < .031) c = C.line; if(d > .036 && d < .041) c = C.line; }
    if(Z < 1.27 && Z > 1.21 && ax < .02 && Z > 1.21 + ax*.9) c = C.col;           // えりの合わせ目（Vの下）
    const RB = hx3(sailorRibbon), bx = X*X/(.026*.026) + (Z-1.265)*(Z-1.265)/(.02*.02); if(bx < 1) c = RB;                          // スカーフの結び目
    if(Z < 1.265 && Z > 1.16 && ax < .035*(1.265-Z)/.1 + .004) c = RB;                                        // 垂れ
    if(ax < .0015 && Z < 1.16) c = mulC(C.top, .8);
    return c; }); }
function sailorInit(rig){
  for(const k of ['sailorW', 'sailorB']){
    const p = rig.pieces && rig.pieces[k]; if(!p || p._sl) continue; p._sl = true; const C = SAILOR_COL[k], g = p.mesh.geometry, P = g.attributes.position, nv = P.count, col = new Float32Array(nv*3);
    for(let i=0;i<nv;i++){ const x = P.getX(i), y = P.getY(i), z = P.getZ(i), ax = Math.abs(x); let c = C.top;
      const hw = .08 + (1.47 - y)*.55;                                                                                        // 背中の四角いえり: 首もとが狭く、下へ広がる（面が粗いので、ぼかしを含めて広めに塗る）
      if(y > 1.35 && y < 1.50 && z < .03 && ax < hw) c = C.col;
      else if(y > 1.38 && y < 1.52 && ax > .045 && ax < .17) c = C.col;                                                      // 肩から前のえりへ
      col[i*3] = c[0]; col[i*3+1] = c[1]; col[i*3+2] = c[2]; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const m = p.mats.BLAZER_PLAIN; if(m){ m.vertexColors = true; m.emissiveIntensity = .1; m.needsUpdate = true; }
  }
}
function applySailorDesign(rig){
  for(const k of ['sailorW', 'sailorB']){
    const p = rig.pieces && rig.pieces[k]; if(!p) continue; sailorInit(rig); const m = p.mats;
    setTex(m.BLAZER_FRONT, sailorFront(k)); if(m.BLAZER_PLAIN){ m.BLAZER_PLAIN.map = m.BLAZER_PLAIN.emissiveMap = null; m.BLAZER_PLAIN.color.setHex(0xffffff); m.BLAZER_PLAIN.emissive.setHex(0xffffff); m.BLAZER_PLAIN.needsUpdate = true; }
    if(m.TARTAN) setTex(m.TARTAN, DPAINT.tartan({skirtBase:SAILOR_COL[k].sk, skirtLine:SAILOR_COL[k].sk, skirtAccent:SAILOR_COL[k].sk, pattern:'plain'}));
  }
}
