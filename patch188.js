// 版の表示を 2.4.1 → 2.4 に戻したので、更新確認用の番号(version.json)は 2.4.1 以上にしてある（publish_icons.sh）。中身が同じなら更新しない
const fs=require('fs'); const f=process.argv[2]; let t=fs.readFileSync(f,'utf8');
const a = "if(!j || !j.version || !document.body || !(newer(", b = "if(!j || !j.version || !document.body || (window.__BUILD && j.build === window.__BUILD) || !(newer(";
const c = t.split(a).length - 1; if(c !== 1) throw new Error('FAIL patch188 anchor count ' + c);
fs.writeFileSync(f, t.split(a).join(b)); console.log('OK');
