// 公開用に、index.html・testworld.html から大きなデータを assets/ に分ける（publish_icons.sh が呼ぶ）。
// 使い方: node split_assets.js <gh-pagesのフォルダ>
//  ファイル名に中身のハッシュが入るので、変わらないデータは版が上がっても読み直されない。古い assets/ は、前の版を開いている人のために残す。
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const D = process.argv[2], A = path.join(D, 'assets'); fs.mkdirSync(A, {recursive:true});
const EXT = {'image/png':'png', 'image/jpeg':'jpg'};
// 配る前に、本体の空白と注釈を取りのぞく（名前と動きは変えない）。端末が読む量と、起動のときに調べる量が減る。
// esbuild があるときだけ行う（npm i -g esbuild。なければ、そのまま配る）。
let es = null; try{ es = require('esbuild'); }catch(e){ console.log('esbuild がないので、本体は縮めずに配ります（npm i -g esbuild で縮められます）'); }
const slim = h=> !es ? h : h.replace(/<script>([\s\S]*?)<\/script>/g, (m, js)=>{
  const r = es.transformSync(js, {minifyWhitespace:true, minifySyntax:false, minifyIdentifiers:false, charset:'utf8', legalComments:'inline', target:'esnext'}).code; return '<script>' + r.replace(/<\/script/gi, '<\\/script') + '</script>'; });
function split(file){
  let h = fs.readFileSync(path.join(D, file), 'utf8'); if(h.includes('window.__ASSETS = [')){ console.log(file + ' は分割済み'); return null; }
  const list = [];
  const save = (name, ext, buf)=>{ const hs = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12), u = `assets/${name}-${hs}.${ext}`;
    if(!fs.existsSync(path.join(D, u))) fs.writeFileSync(path.join(D, u), buf); if(!list.some(a=> a.u === u)) list.push({n:name + '.' + ext, u, h:hs, s:buf.length}); return u; };
  const once = (re, f)=>{ const m = h.match(new RegExp(re.source, 'gm')); if(!m || m.length !== 1) throw new Error(file + ': ' + re + ' が ' + (m ? m.length : 0) + ' 個'); h = h.replace(new RegExp(re.source, 'm'), f); };
  const pic = (name, s)=>{ const m = /^data:([^;]+);base64,(.+)$/.exec(s); return m ? save(name, EXT[m[1]], Buffer.from(m[2], 'base64')) : s; };
  const each = (o, f)=>{ for(const k in o) o[k] = f(k, o[k]); return JSON.stringify(o); };
  once(/<script src="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js"><\/script>/, ()=> `<script src="${save('three', 'js', fs.readFileSync(path.join(__dirname, 'three.min.js')))}"></script>`);
  for(const id of ['vrm_man', 'vrm_wom']) once(new RegExp(`<script type="text/plain" id="${id}">([^<]+)</script>`), (m, s)=> `<script type="text/plain" id="${id}" data-src="${save(id, 'glb', Buffer.from(s.trim(), 'base64'))}"></script>`);
  once(/^var GYM_TEX = (\{.*?\});/, (m, s)=> 'var GYM_TEX = ' + each(JSON.parse(s), (k, v)=> pic('gym_' + k, v)) + ';');
  once(/^const _WV = (\{.*?\});/, (m, s)=> 'const _WV = ' + each(JSON.parse(s), (k, v)=> v.map((x, i)=> save('voice_' + k + i, 'wav', Buffer.from(x, 'base64')))) + ';');
  if(h.includes('\nconst _YB_AAC = "')) once(/^const _YB_AAC = "([^"]+)";/, (m, s)=> 'const _YB_AAC = "' + save('music_yamabuki', 'aac', Buffer.from(s, 'base64')) + '";');
  once(/^const PLAYER_VRM_TEX = (\{.*?\});/, (m, s)=> 'const PLAYER_VRM_TEX = ' + each(JSON.parse(s), (k, v)=> pic('skin_' + k, v)) + ';');
  let core; once(/^const PLAYER_SKINS = \{.*\};?[^\n]*$/, m=>{ core = save('body', 'js', Buffer.from(m + '\n')); return ''; });
  once(/<script type="text\/plain" id="vrm_man"/, m=> `<script src="${core}"></script>\n` + m);
  return {file, h:slim(h), list};
}
const out = ['index.html', 'testworld.html'].filter(f=> fs.existsSync(path.join(D, f))).map(split).filter(Boolean);
if(out.length){
  const build = crypto.createHash('sha256').update(out.map(o=> o.h + JSON.stringify(o.list)).join()).digest('hex').slice(0, 10);          // 同じ版の番号のまま直しても、新しい中身が届くように
  for(const o of out){ o.h = o.h.replace('<meta charset="utf-8">', ()=> `<meta charset="utf-8">\n<script>window.__BUILD = '${build}'; window.__ASSETS = ${JSON.stringify(o.list)};</script>`);
    fs.writeFileSync(path.join(D, o.file), o.h); console.log(o.file, (o.h.length/1e6).toFixed(2) + 'M文字', 'assets', o.list.length, '個', (o.list.reduce((s, a)=> s + a.s, 0)/1e6).toFixed(1) + 'MB'); }
}
