// 英語表示の確認: ゲーム内の日本語の文字列と、組み立て文の例を訳して、日本語が残るものを出す。
// 使い方: npm i acorn acorn-walk（どこか別のフォルダーで入れて NODE_PATH に足す）のあと、index.html を作ってから node tools/i18ncheck.js
// 「SAMPLES」がすべて ok であること。「LEFT」は組み立て前の断片・更新履歴の日本語・シェーダーの注記などで、新しい文章が混じっていたら訳を足す。
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),acorn=require('acorn'),walk=require('acorn-walk');
const R=path.join(__dirname,'..');
function strings(){ const html=fs.readFileSync(path.join(R,'index.html'),'utf8'),re=/<script(?:\s+type="module")?>([\s\S]*?)<\/script>/g,JP=/[\u3040-\u30ff\u4e00-\u9fff]/,all=[];let m;
  while((m=re.exec(html))){ if(m[1].length<50) continue; walk.simple(acorn.parse(m[1],{ecmaVersion:'latest'}),{Literal(n){if(typeof n.value==='string'&&JP.test(n.value))all.push([0,n.value])},TemplateElement(n){if(JP.test(n.value.cooked||''))all.push([0,n.value.cooked])}}); }
  return all; }
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>localStorage.setItem('grass_lang','en'));
await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(path.join(R,'three.min.js')),contentType:'application/javascript'}));
await p.route(/^https?:\/\/(?!.*three\.min)/,r=>r.abort());
await p.goto('file://'+path.join(R,'index.html')+'#seed=32');await p.waitForFunction(()=>window.I18N,null,{timeout:100000});
const all=strings();
const samples=['スライムを倒した！ +50','ゴブリンを倒した','鉄鉱石を手に入れた！（3個）','石 4個','イルカがなついた！  G キーで乗れる','イルカは魚肉を食べた…  まだなついていない','ベッドヒツジ　3分','+300 金貨　回復薬 +1','回復薬を飲んだ  体力 +9','干し肉を食べた  体力 +3','鯉を釣った！ 金貨+10','F キーで話す（鍛冶屋）','F キーで収穫（ニンジン）','F キーで着火（火のマナ 50）','着火には火のマナ 50 が必要（いま 3）','値下げ交渉（残り2回）','「しょうがないな。金貨150枚でいいよ」','「悪いが、まけられないね」','金貨30枚 → ニンジン15本','金貨40枚 → 干し肉10個','リンゴ10個 → 金貨50枚','刀を買う（金貨200枚）','鉄鉱石5個を売る → 金貨100枚（所持 7個）','（残り7匹）　報酬 500ポイント・鎧','報酬: 400ポイント・回復薬のレシピ','魔女の討伐を引き受ける','リンゴ10個＋水のマナ30（リンゴ3・水のマナ4・所持 1）','「いらっしゃい。ここは鍛冶場だ。刀が欲しいなら、金貨200枚で打ってやろう」','弓（攻撃力5〜15・矢 12・火矢 3）','刀（攻撃力12・攻撃と必殺技が速い）','剣（攻撃力10・リーチ長）','木の棒10本＋糸10個（棒3・糸4）　作成済み','木の棒4本＋石4個で 5本（棒3・石4）','矢1本＋火のマナ25（矢3・火のマナ4・所持 1）','木の棒5本（棒3・所持 1）持って G で置く','弓を作る','ヘルメットを作る','獣皮3枚（所持 1）頭へのダメージ20%減','ヘルメット（頭を20%減）耐久 30/30 外している','矢がない（バッグで 棒4本と石4個から作れる）','最終保存 12:00','鎧（頭・胴・腕を55%減）耐久 30/30','強化ポイント 300。武器の攻撃力 ＋1 に 200 ポイント。今後増える武器にも同じポイントを使えます。','＋2 に 200 ポイント','3件を取り込みました（対応していない種類 1件は除外）。「abc」を適用中です。','「abc」を削除しますか？','枚'];
const r=await p.evaluate(([a,s])=>{const JP=/[\u3040-\u30ff\u4e00-\u9fff]/;const segs=new Set();for(const [l,x] of a){ if(/uniform |attribute |void main/.test(x)) continue; for(const g of x.split(/<[^>]*>|<[^>]*$|^[^<]*?">/)){const t=g.replace(/^\s+|\s+$/g,'');if(t)segs.add(t)}}
return {left:[...segs].filter(x=>JP.test(I18N.tr(x))),samples:s.map(x=>[x,I18N.tr(x)])}},[all,samples]);
console.log('LEFT',r.left.length);r.left.forEach(x=>console.log(' ',x.slice(0,90).replace(/\n/g,'\\n')));console.log('SAMPLES');r.samples.forEach(([a,b])=>console.log(/[\u3040-\u30ff\u4e00-\u9fff]/.test(b)?'NG':'ok',b));console.log('errors',errs.join('|'));await b.close();})();
