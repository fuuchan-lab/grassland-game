// patch37: 洞窟の地形バグ修正 (v3.0.4 -> v3.0.5)
//  地形メッシュは洞窟の道ぞいを3m掘り下げ、岩の殻で上をおおっていた。曲がりの内側で殻が折り重なって穴があき、地面の下が透けて見えた。
//  → 地形メッシュは、口から約3.5mより奥は掘らず（山の表面のまま）、殻は口まわりの7区画だけにする。判定（heightAt）は変えない。
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 90)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '3.0.4';", "const GAME_VERSION = '3.0.5';");
rep("h += (caveFloorAt(c, f.s) - (f.s < (c.sm || 0) ? 0 : (self._ctd || 0)) - h) * w * (f.s < 0 ? smooth(-10,-2,f.s) : 1);",
    "const S0c = Math.floor(c.sm || 0), cw = self._ctd ? 1 - smooth(S0c + 1.5, S0c + 3.5, f.s) : 1; h += (caveFloorAt(c, f.s) - (f.s < (c.sm || 0) ? 0 : (self._ctd || 0)) - h) * w * cw * (f.s < 0 ? smooth(-10,-2,f.s) : 1);");
rep("for(let i=0;i<N+2;i++) quadStrip(outerRings[i], outerRings[i+1], idxO);", "for(let i=0;i<Math.min(N+2, 7);i++) quadStrip(outerRings[i], outerRings[i+1], idxO);");
rep("cv.width = 128; cv.height = 128; const c = cv.getContext('2d');\n  c.fillStyle = '#8a8277'; c.fillRect(0,0,128,128);", "cv.width = 512; cv.height = 512; const c = cv.getContext('2d');\n  c.fillStyle = '#8a8277'; c.fillRect(0,0,512,512);");
rep("for(let i=0;i<420;i++){ const v = rndS(70,150)|0; c.fillStyle = `rgba(${v},${v-4},${v-10},${rndS(.1,.35)})`; c.beginPath(); c.arc(rndS(0,128), rndS(0,128), rndS(1,9), 0, 6.3); c.fill(); }", "for(let i=0;i<4200;i++){ const v = rndS(70,150)|0; c.fillStyle = `rgba(${v},${v-4},${v-10},${rndS(.08,.3)})`; c.beginPath(); c.arc(rndS(0,512), rndS(0,512), rndS(2,16), 0, 6.3); c.fill(); }       // 近づいてもブロック状にならないよう、512pxで細かく");
rep("c.strokeStyle = 'rgba(30,26,22,.55)'; c.lineWidth = 1.4;", "c.strokeStyle = 'rgba(30,26,22,.5)'; c.lineWidth = 2;");
rep("for(let i=0;i<16;i++){ let x = rndS(0,128), y = rndS(0,128); c.beginPath(); c.moveTo(x,y); for(let k=0;k<5;k++){ x += rndS(-16,16); y += rndS(-16,16); c.lineTo(x,y); } c.stroke(); }", "for(let i=0;i<40;i++){ let x = rndS(0,512), y = rndS(0,512); c.beginPath(); c.moveTo(x,y); for(let k=0;k<7;k++){ x += rndS(-34,34); y += rndS(-34,34); c.lineTo(x,y); } c.stroke(); }");
rep("map:caveTex, bumpMap:caveTex, bumpScale:3, shininess:6", "map:caveTex, bumpMap:caveTex, bumpScale:1.1, shininess:6");fs.writeFileSync(f, h); console.log('OK');

