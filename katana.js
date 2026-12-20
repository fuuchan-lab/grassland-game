// 刀（日本刀）のモデル。剣（buildSword）と同じ向き・大きさの約束: 刃は +y 方向、柄は原点から -y 方向。刃の幅は x、厚みは z。刃先（切る側）は +x。
// 見た目: ゆるやかに反った刃・波うつ刃文・紺の円い鍔に金のふち・紺に銀のひし形を巻いた柄・金の鎺と柄頭
function buildKatana(){
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({color:0xa9b3bd, metalness:1, roughness:.24, envMap:swordEnv, envMapIntensity:1.2});
  const hamonM = new THREE.MeshStandardMaterial({color:0xf3f5f7, metalness:.55, roughness:.3, envMap:swordEnv, side:THREE.DoubleSide, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2});
  const gold = new THREE.MeshStandardMaterial({color:0xd4a63a, metalness:1, roughness:.3, envMap:swordEnv});
  const navy = new THREE.MeshStandardMaterial({color:0x1c2058, metalness:.4, roughness:.5, envMap:swordEnv});
  const L = .86, SORI = .04, N = 28, y0 = .02;
  const cxAt = t => SORI*t*t, wAt = t => .0175*(1 - .3*t);
  // 刀身（反りのある細長い形。先は切先へ向かってとがる）
  const bl = new THREE.Shape(), TT = .93;
  bl.moveTo(cxAt(0) - wAt(0), y0);
  for(let i=1;i<=N;i++){ const t = i/N*TT; bl.lineTo(cxAt(t) - wAt(t), y0 + L*t); }
  bl.lineTo(cxAt(1) + .002, y0 + L);                                                               // 切先
  for(let i=N;i>=0;i--){ const t = i/N*TT; bl.lineTo(cxAt(t) + wAt(t), y0 + L*t); }
  g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(bl, {depth:.006, bevelEnabled:true, bevelThickness:.0035, bevelSize:.003, bevelSegments:2}).translate(0, 0, -.003), steel));
  // 刃文（刃のそばの、波うつ白い帯）
  const hm = new THREE.Shape(), T0 = .05, T1 = .9, M = 40;
  const lo = t => cxAt(t) + wAt(t)*(.1 + .22*(.5 + .5*Math.sin(t*46)) + .08*Math.sin(t*113));
  hm.moveTo(lo(T0), y0 + L*T0);
  for(let i=1;i<=M;i++){ const t = T0 + (T1 - T0)*i/M; hm.lineTo(lo(t), y0 + L*t); }
  for(let i=M;i>=0;i--){ const t = T0 + (T1 - T0)*i/M; hm.lineTo(cxAt(t) + wAt(t)*.96, y0 + L*t); }
  for(const sg of [1, -1]){ const m = new THREE.Mesh(new THREE.ShapeGeometry(hm), hamonM); m.position.z = sg*.0066; g.add(m); }
  // 鎺（はばき）
  const hab = new THREE.Mesh(new THREE.CylinderGeometry(.021, .023, .04, 14), gold); hab.scale.set(1.15, 1, .55); hab.position.set(0, .018, 0); g.add(hab);
  // 鍔: 紺の円盤に金のふち
  const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(.056, .056, .009, 28), navy); tsuba.position.y = -.004; g.add(tsuba);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.056, .0048, 8, 28).rotateX(Math.PI/2), gold); rim.position.y = -.004; g.add(rim);
  // 柄: 紺の糸に、銀色のひし形の菱巻き
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = '#1b1f5a'; c.fillRect(0, 0, 64, 256);
  for(let r=0;r<11;r++){ for(let k=0;k<3;k++){ const cx = k*21.33 + (r%2 ? 10.7 : 0), cy = r*24 + 12; c.fillStyle = '#c9cfdc'; c.beginPath(); c.moveTo(cx, cy - 10); c.lineTo(cx + 7, cy); c.lineTo(cx, cy + 10); c.lineTo(cx - 7, cy); c.closePath(); c.fill(); c.strokeStyle = '#1b1f5a'; c.lineWidth = 1.5; c.stroke(); } }
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  const tsuka = new THREE.Mesh(new THREE.CylinderGeometry(.0185, .0165, .27, 16), new THREE.MeshStandardMaterial({map:tex, roughness:.7, metalness:.05})); tsuka.scale.set(1.15, 1, .85); tsuka.position.y = -.14; g.add(tsuka);
  const fuchi = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .014, 16), gold); fuchi.scale.set(1.15, 1, .85); fuchi.position.y = -.016; g.add(fuchi);
  const kashira = new THREE.Mesh(new THREE.CylinderGeometry(.021, .019, .02, 16), gold); kashira.scale.set(1.15, 1, .85); kashira.position.y = -.28; g.add(kashira);
  g.scale.set(-1.3, 1.3, 1.3);                                                                        // 刃を -x 側（峰を +x 側）にする：刃文が下を向く                                                                          // 刀身も柄も大きめに（両手で握れる長さ）
  const out = new THREE.Group(); out.add(g); return out;
}
