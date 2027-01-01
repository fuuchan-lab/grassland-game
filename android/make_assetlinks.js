// アプリとサイトが同じ持ち主だと示すファイル webroot/.well-known/assetlinks.json を作る。これがないと、アプリの上に住所の帯が出る。
// 使い方: node android/make_assetlinks.js <SHA-256> [<SHA-256> ...]
//   Play Console の「アプリの署名」に出る「アプリ署名鍵の証明書」の SHA-256 を渡す（手もとで試すなら、アップロード鍵の SHA-256 も並べる）
// 公開（publish_icons.sh）のときに、サイトの直下へ置かれる。
const fs=require('fs'),path=require('path');const a=process.argv.slice(2).map(s=>s.trim().toUpperCase());
if(!a.length||a.some(s=>!/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(s))){console.error('SHA-256 は AA:BB:… の形（32組）で渡してください');process.exit(1);}
const d=path.join(__dirname,'../webroot/.well-known');fs.mkdirSync(d,{recursive:true});
fs.writeFileSync(path.join(d,'assetlinks.json'),JSON.stringify([{relation:['delegate_permission/common.handle_all_urls'],target:{namespace:'android_app',package_name:'net.doitmyself.reimei',sha256_cert_fingerprints:[...new Set(a)]}}],null,2)+'\n');console.log('OK');
