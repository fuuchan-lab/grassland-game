// v2.4.5: クマ・イノシシ・ウサギの姿を、スナッグ・マスターと同じ毛並みのあるものに（beast_look.js）。クマの月の輪が毛皮から浮いていたのを直す
const fs=require('fs'), path=require('path'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
function rep(a,b){ const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL patch194 anchor count ' + c + ' ' + a.slice(0,80)); t = t.split(a).join(b); }
function cut(a,b){ const i = t.indexOf(a), j = t.indexOf(b, i); if(i < 0 || j < 0 || t.split(a).length !== 2) throw new Error('FAIL patch194 ' + a.slice(0,80)); t = t.slice(0, i) + t.slice(j); }
// --- 前の姿を外し、新しい姿に差しかえる ---
cut("function buildBoar(){", "function makeBoar(x, z){"); cut("function buildRabbit(v){", "function makeRabbit(x, z){"); cut("function buildBear(){", "function makeBear(x, z){");
rep("function makeBoar(x, z){", fs.readFileSync(path.join(__dirname, 'beast_look.js'), 'utf8') + "function makeBoar(x, z){");
rep("const {g, P} = buildBoar(), sc", "const {g, P} = _look.boar(), sc"); rep("{g, P} = buildRabbit(v), sc", "{g, P} = _look.hare(v), sc"); rep("const {g, P} = buildBear(), sc", "const {g, P} = _look.bear(), sc");
// --- 動きに姿を合わせる ---
rep("  const sc = b.flash > 0 ? b.baseScale*1.05 : b.baseScale; b.g.scale.setScalar(sc);\n}", "  const sc = b.flash > 0 ? b.baseScale*1.05 : b.baseScale; b.g.scale.setScalar(sc); _look.lkBoar(b, dt, t);\n}");
rep("  r.g.scale.setScalar(r.flash > 0 ? r.baseScale*1.06 : r.baseScale);\n}", "  r.g.scale.setScalar(r.flash > 0 ? r.baseScale*1.06 : r.baseScale); _look.lkRabbit(r, dt, t);\n}");
rep("  b.g.scale.setScalar(b.flash > 0 ? b.baseScale*1.04 : b.baseScale);\n}\nfunction spawnBearNear", "  b.g.scale.setScalar(b.flash > 0 ? b.baseScale*1.04 : b.baseScale); _look.lkBear(b, dt, t);\n}\nfunction spawnBearNear");
rep("b.rear *= Math.max(0, 1 - dt*5); P.body.rotation.x = -1.1*b.rear;", "b.rear *= Math.max(0, 1 - dt*5); b.v = 0; _look.lkBear(b, dt, t);");
rep("  b.g.children.forEach(c=>{ if(c !== P.body) c.position.y = .64 + (gallop ? Math.abs(Math.sin(b.gph))*.04 : 0); });\n", "");
// --- 版 ---
rep("const GAME_VERSION = '2.4.4';", "const GAME_VERSION = '2.4.5';");
rep("['2.4.4','2027-01-01',", "['2.4.5','2027-01-02','クマ・イノシシ・ウサギの姿を、毛並みのある本物らしいものに作り直した。クマの胸の月の輪が毛皮から浮いて見えたのを直した','Bears, boars and rabbits now have realistic furry bodies. The crescent on the bear\\'s chest no longer floats off its fur'],\n    ['2.4.4','2027-01-01',");
fs.writeFileSync(f, t); console.log('OK');
