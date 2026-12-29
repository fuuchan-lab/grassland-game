// index.html と testworld.html を作る。使い方: node tools/build.js  （全部の patch を1つのプロセスで、メモリの中で当てるので速い）
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), OUT = path.join(R, 'index.html'); process.chdir(R);
let html = fs.readFileSync('index_before_v1_6.html', 'utf8'); const rd = fs.readFileSync, wr = fs.writeFileSync, is = p=> typeof p === 'string' && path.resolve(p) === OUT;
fs.readFileSync = (p, ...a)=> is(p) ? (a[0] ? html : Buffer.from(html)) : rd(p, ...a); fs.writeFileSync = (p, d, ...a)=>{ if(is(p)) html = mask(String(d)); else wr(p, d, ...a); };
const B = [], mask = s=> s.replace(/[A-Za-z0-9+/=]+/g, m=> m.length < 20000 ? m : '@@B' + (B.push(m) - 1) + '@@'), open = s=> s.replace(/@@B(\d+)@@/g, (m, i)=> B[i]);      // 大きな埋め込みは、印に置きかえておく（毎回なめると遅い）
html = mask(html);
const log = console.log; process.argv[2] = 'index.html';
for(const n of fs.readdirSync(R).map(f=> +(/^patch(\d+)\.js$/.exec(f) || [])[1]).filter(n=> n >= 10).sort((a, b)=> a - b)){ console.log = ()=>{}; const P = path.join(R, 'patch' + n + '.js'); try{ try{ require(P); }catch(e){ html = open(html); delete require.cache[P]; require(P); html = mask(html); } }catch(e){      /* 埋め込みの中身を使う patch は、元に戻して当てる */  console.log = log; log('FAIL patch' + n, e.message); process.exit(1); } }
console.log = log; html = open(html); require(path.join(R, 'make_testworld.js')); wr(OUT, html); log('index.html', (html.length/1e6).toFixed(1) + 'M文字');
