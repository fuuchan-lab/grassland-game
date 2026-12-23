// patch78: 描画を軽くする (v5.8 -> v5.9)
const fs = require('fs'), path = require('path'); const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8');
function rep(a, b){ const n = h.split(a).length - 1; if(n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); }
rep("const GAME_VERSION = '5.8';", "const GAME_VERSION = '5.9';");
rep("renderer.setPixelRatio(Math.min(devicePixelRatio, 2));", "renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));");
rep("  renderer.render(scene, camera);", "  perfRender();");
const mods = fs.readFileSync(path.join(__dirname, 'perf.js'), 'utf8');
const k = h.lastIndexOf('</script>'); h = h.slice(0, k) + mods + '\n' + h.slice(k);
fs.writeFileSync(f, h);
