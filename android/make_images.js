// アプリのアイコン・起動画面・Play ストア用のアイコンと見出し画像を、icons/ の SVG から作る。使い方: node android/make_images.js（Playwright が必要）
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..'),RES=path.join(__dirname,'app/src/main/res'),ST=path.join(__dirname,'store');
const svg=n=>fs.readFileSync(path.join(R,'icons',n),'utf8'),any=svg('icon.svg'),mask=svg('icon-maskable.svg'),fg=mask.replace('viewBox="0 0 512 512"','viewBox="-128 -128 768 768"');   // 見えるのは中央 72/108
(async()=>{const b=await chromium.launch(),p=await b.newPage();
const shot=async(html,w,h,out,alpha=true)=>{fs.mkdirSync(path.dirname(out),{recursive:true});await p.setViewportSize({width:w,height:h});await p.setContent('<style>*{margin:0}body{width:'+w+'px;height:'+h+'px;overflow:hidden}svg{display:block;width:100%;height:100%}</style>'+html);await p.waitForTimeout(150);await p.screenshot({path:out,omitBackground:alpha});};
for(const [d,k] of Object.entries({mdpi:1,hdpi:1.5,xhdpi:2,xxhdpi:3,xxxhdpi:4})){await shot(any,48*k,48*k,RES+'/mipmap-'+d+'/ic_launcher.png');await shot(fg,108*k,108*k,RES+'/mipmap-'+d+'/ic_launcher_foreground.png');}
for(const [d,k] of Object.entries({hdpi:1.5,xhdpi:2,xxhdpi:3}))await shot(any,160*k,160*k,RES+'/drawable-'+d+'/splash.png');
await shot(mask,512,512,ST+'/icon_512.png',false);
const hero='data:image/jpeg;base64,'+fs.readFileSync(path.join(R,'site/img/hero.jpg')).toString('base64');
for(const [l,t,s] of [['ja','レイメイ紡険譚','紡げ、あなたの物語　紡げ、この世界の謎'],['en','Reimei Chronicle','Spin your story. Unravel the mystery of this world.']])
 await shot(`<div style="position:relative;width:1024px;height:500px;background:#2a2170 url(${hero}) center/cover"><div style="position:absolute;inset:0;background:linear-gradient(90deg,#1a1450e6,#1a145000 75%)"></div><div style="position:absolute;left:64px;top:150px;color:#fff;font-family:'Noto Sans CJK JP','IPAGothic','IPAPGothic',sans-serif"><div style="font-size:72px;font-weight:700;line-height:1.2">${t}</div><div style="font-size:27px;margin-top:22px">${s}</div></div></div>`,1024,500,ST+'/feature_'+l+'.png',false);
await b.close();})();
