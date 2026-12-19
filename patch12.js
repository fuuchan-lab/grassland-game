// patch12: 鯉が海に入らないように (v1.7 -> v1.8)。海の生き物の群れ・ウミガメの作り直しは sea_life.js 側（patch10 を再適用）
// 使い方: node patch12.js index.html   ※patch11適用済み(v1.7)に対して実行
const fs = require('fs'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 70)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '1.7';", "const GAME_VERSION = '1.8';");
// 鯉は川・池の淡水だけ。海（と海に近い河口）には出さない・入らせない
rep("if(WATER - heightAt(x,z) > 1.5) pts.push({x,z}); }", "if(WATER - heightAt(x,z) > 1.5 && seaD(x,z) < -30) pts.push({x,z}); }");
rep("if(WATER - heightAt(tx,tz) > 1.3){ f.tx = tx; f.tz = tz; f.tt = rndW(5,12); return; }", "if(WATER - heightAt(tx,tz) > 1.3 && seaD(tx,tz) < -25){ f.tx = tx; f.tz = tz; f.tt = rndW(5,12); return; }");
rep("if(WATER - heightAt(nx,nz) > .9){ f.x = nx; f.z = nz; } else { f.h += 2.4;", "if(WATER - heightAt(nx,nz) > .9 && seaD(nx,nz) < -25){ f.x = nx; f.z = nz; } else { f.h += 2.4;");
rep("if(WATER - heightAt(f.tx,f.tz) < 1.1){ f.tx = L.x; f.tz = L.z; }", "if(WATER - heightAt(f.tx,f.tz) < 1.1 || seaD(f.tx,f.tz) > -25){ f.tx = L.x; f.tz = L.z; }");
fs.writeFileSync(f, h); console.log('patch12 OK');
