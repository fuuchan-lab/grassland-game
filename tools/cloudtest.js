// Google ドライブへの保存を、偽のドライブで確かめる（F5・送信中の保存・オフライン・ファイルの削除・別の端末の続き）。使い方: node tools/cloudtest.js （index.html を作ってから）
const {chromium}=require('playwright');const fs=require('fs');const R=require('path').join(__dirname,'..');let bad=0;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const html=fs.readFileSync(R+'/index.html'),three=fs.readFileSync(R+'/three.min.js');const ok=(n,v,x)=>{if(!v)bad=1;console.log(v?'ok ':'NG ',n,x===undefined?'':JSON.stringify(x).slice(0,300));};
const drive={file:null,folder:true,id:'f1',delay:0,down:false,log:[]};const dialogs=[];
const ctx=await b.newContext({viewport:{width:320,height:240}});
await ctx.addInitScript(()=>{window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),500);if(!localStorage.getItem('grass_cloud_sess'))localStorage.setItem('grass_cloud_sess',JSON.stringify({token:'x',exp:Date.now()+36e5,email:'a@example.com',name:'a',picture:null}));});
await ctx.route(/^https?:/,async r=>{const q=r.request(),u=decodeURIComponent(q.url()),H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*'};const J=(o,s)=>r.fulfill({status:s||200,headers:H,contentType:'application/json',body:JSON.stringify(o)});
 if(u.startsWith('http://game.test/')) return /version|sw\.js/.test(u)?r.fulfill({status:404}):r.fulfill({body:html,contentType:'text/html; charset=utf-8'});
 if(u.includes('three.min')) return r.fulfill({body:three,contentType:'application/javascript'});
 if(!u.includes('googleapis.com/')) return r.abort(); if(drive.down) return r.abort();
 if(q.method()==='OPTIONS') return r.fulfill({status:204,headers:H});
 drive.log.push(q.method()+' '+u.slice(28,90));
 if(u.includes('/upload/')){const body=q.postDataBuffer().toString();if(drive.delay)await new Promise(z=>setTimeout(z,drive.delay));
  if(q.method()==='PATCH'){const id=u.match(/files\/([^?]+)/)[1];if(!drive.file||id!==drive.id)return J({},404);drive.file=body;return J({id});}
  const s=body.lastIndexOf('{"game"');drive.file=body.slice(s,body.lastIndexOf('\r\n--'));drive.id='n'+Date.now();return J({id:drive.id});}
 if(u.includes('alt=media'))return drive.file?r.fulfill({headers:H,contentType:'application/json',body:drive.file}):J({},404);
 if(u.includes('mimeType'))return J({files:[{id:'folder1'}]});if(u.includes('reimeiCache'))return J({files:[]});
 return J({files:drive.file?[{id:drive.id}]:[]});});
const p=await ctx.newPage();p.on('dialog',d=>{dialogs.push(d.message().slice(0,40));d.accept();});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const idle=async()=>{await p.waitForFunction(()=>typeof cloudApi!=='undefined'&&!cloudApi.info().busy,null,{timeout:30000,polling:100});await p.waitForTimeout(300);};
const open=async()=>{await p.goto('http://game.test/#seed=32',{waitUntil:'load'});await idle();};
const data=()=>JSON.parse(drive.file).data,ev=(f,a)=>p.evaluate(f,a);
await open();ok('初回に保存',!!drive.file);
// 1. F5
await ev(()=>{inv.stone=11;});drive.delay=300;await ev(()=>{saveGame();location.reload();});await p.waitForTimeout(1500);await p.waitForLoadState('load');await idle();drive.delay=0;await p.waitForTimeout(600);
ok('F5 のあと、確認の窓が出ない',dialogs.length===0,dialogs);ok('F5 の続きがドライブにある',JSON.parse(data().grass_save).inv.stone===11);dialogs.length=0;
await idle();
// 2. 送っている間の保存
drive.delay=1200;await ev(()=>{inv.stone=12;saveGame();});await p.waitForTimeout(300);await ev(()=>{inv.stone=13;saveGame();});await p.waitForTimeout(1600);
const d1=await ev(()=>localStorage.getItem('grass_cloud_dirty'));const s1=JSON.parse(data().grass_save).inv.stone;drive.delay=0;ok('送信中の保存は未保存のまま残る',d1==='1'||s1===13,{d1,s1});await p.waitForTimeout(4500);ok('送信中の保存も届く',JSON.parse(data().grass_save).inv.stone===13,JSON.parse(data().grass_save).inv.stone);await idle();
// 3. オフライン
drive.down=true;await ev(()=>{inv.stone=14;saveGame();});await p.waitForTimeout(500);drive.down=false;await ev(()=>dispatchEvent(new Event('online')));for(let i=0;i<30&&JSON.parse(data().grass_save).inv.stone!==14;i++)await p.waitForTimeout(500);ok('つながったら自動で送り直す',JSON.parse(data().grass_save).inv.stone===14);await idle();
// 4. ドライブのファイルが消された
drive.file=null;await ev(()=>{inv.stone=15;saveGame();});await p.waitForTimeout(1200);ok('ファイルが消えていても作り直す',!!drive.file&&JSON.parse(data().grass_save).inv.stone===15,(await ev(()=>cloudApi.info())).msg);
if(!drive.file){await p.reload();await idle();}await idle();
// 5. 別の端末で進んだ
const o=JSON.parse(drive.file);const sv=JSON.parse(o.data.grass_save);sv.inv.stone=77;o.data.grass_save=JSON.stringify(sv);o.savedAt=Date.now()+5000;drive.file=JSON.stringify(o);
await ev(()=>{const D=Date.now;const vis=v=>{Object.defineProperty(document,'visibilityState',{value:v,configurable:true});document.dispatchEvent(new Event('visibilitychange'));};vis('hidden');Date.now=()=>D()+70000;vis('visible');Date.now=D;});
await p.waitForTimeout(2500);await p.waitForLoadState('load');await idle();ok('置いていた端末に、別の端末の続きが届く',await ev(()=>inv.stone)===77,await ev(()=>inv.stone));
ok('確認の窓',dialogs.length===0,dialogs);ok('エラーなし',!errs.length,errs);await b.close();process.exitCode=bad;})();
