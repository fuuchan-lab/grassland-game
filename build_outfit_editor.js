// 衣装ペイント＆パーツ削除エディタを組み立てる: outfit_editor_src.html + ゲームのモデルデータ -> ../outfit-editor/index.html
const fs = require('fs'), path = require('path');
const L = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').split('\n');
const a = L.find(l => l.startsWith('const PLAYER_SKINS = ')), b = L.find(l => l.startsWith('const PLAYER_VRM_TEX = '));
if(!a || !b) throw new Error('model data not found');
const src = fs.readFileSync(path.join(__dirname, 'outfit_editor_src.html'), 'utf8');
const out = path.join(__dirname, '..', 'outfit-editor'); fs.mkdirSync(out, {recursive:true});
const three = fs.readFileSync(path.join(__dirname, 'three.min.js'), 'utf8');   // three.js を中に入れて、ネットなしでも開けるようにする
const html = src.replace('/*__DATA__*/', () => a.trimEnd() + '\n' + b.trimEnd()).replace(/<script src="[^"]*three[^"]*"><\/script>/, () => '<script>' + three + '</script>');
fs.writeFileSync(path.join(out, 'index.html'), html);
if(process.argv[2]){ const three = fs.readFileSync(process.argv[2], 'utf8'); fs.writeFileSync(process.argv[3], html.replace(/<script src="[^"]*three[^"]*"><\/script>/, () => '<script>' + three + '</script>')); }
console.log('OK', (html.length/1048576).toFixed(1) + 'MB');
