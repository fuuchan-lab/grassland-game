// ---------- 日本語 / English の切り替え ----------
// 画面の文字（HTML・HUD・メッセージ・バッグなど）を、辞書で英語に置き換える。切り替えは設定画面から（保存キー grass_lang）。
// 辞書にない文（村人の会話・本・クエストの文章・キャンバスに描いた文字）は、日本語のまま表示される。
// 日本語に戻したときは、置き換え前の文字を WeakMap に覚えておいて、そのまま戻す。
(function(){
  const LANG_KEY = 'grass_lang';
  // 文字列まるごとが一致したときだけ使う（短い語が、別の語の一部を壊さないように）
  const EXACT = {
    '異世界冒険譚':'Isekai Adventure', '⚔ 異世界冒険譚':'⚔ Isekai Adventure', 'はじめる':'Start', '再開する':'Resume', 'つづきから':'Continue',
    '性別を選ぶ':'Choose gender', '🧑 男性':'🧑 Male', '👩 女性':'👩 Female', '男性':'Male', '女性':'Female',
    '🎒 バッグ':'🎒 Bag', 'バッグ':'Bag', '✕ 閉じる (B)':'✕ Close (B)', '金貨':'Gold', 'F キーで宝箱を開ける':'Press F to open the chest',
    'キャラクター作成':'Character Creator', '目の色':'Eye color', '髪の色':'Hair color', '目の形':'Eye shape', '標準':'Standard', 'つり目':'Upturned', 'たれ目':'Droopy', '丸目':'Round', '細目':'Narrow', '大きめ':'Large',
    '胸の大きさ':'Bust size', '髪型':'Hairstyle', '標準（既存）':'Standard (current)', 'ショート':'Short', 'ツインテール':'Twin tails', 'ストレートロング':'Long straight', '三つ編み':'Braid',
    'セーラー服のリボン':'Sailor uniform ribbon', '服装':'Outfit', 'ブレザー':'Blazer', 'ジャケット':'Jacket', 'パーカー':'Hoodie', 'ワンピース':'Dress', 'セーラー服(白)':'Sailor uniform (white)', 'セーラー服(黒)':'Sailor uniform (black)',
    '体操着':'Gym wear', 'ブルマ':'Bloomers', '道着':'Martial arts gi', 'シャツ':'Shirt', 'スカート':'Skirt', 'ズボン':'Trousers', 'スカート丈':'Skirt length', '靴下':'Socks', '装飾':'Accessories',
    '🎧 ヘッドホン':'🎧 Headphones', '👓 眼鏡':'👓 Glasses', '🎩 ハット':'🎩 Hat', '🧢 キャップ':'🧢 Cap', '🎅 サンタ帽':'🎅 Santa hat', '保存':'Save', '呼出':'Load',
    '📤 ファイルに書き出し':'📤 Export to file', '📥 ファイルから読み込み':'📥 Import from file', 'クラウド':'Cloud', '表示':'View', '全身':'Full body', '上半身':'Upper body', '顔':'Face',
    '👗 衣装デザインを編集・管理':'👗 Edit / manage outfit designs', '✔ 決定してタイトルへ':'✔ Done — back to title', '衣装デザイン':'Outfit designer', '上着':'Jacket', 'リボン':'Ribbon', 'ボタン':'Buttons',
    'スカートの柄':'Skirt pattern', 'チェック':'Plaid', 'ストライプ':'Stripes', '無地':'Plain', 'スカート地':'Skirt fabric', 'スカートの線':'Skirt lines', 'スカートの差し色':'Skirt accent',
    '本体':'Body', 'ひも':'Cord', '帯':'Sash', 'ブルマの色':'Bloomers color', 'シャツの縁取り（袖・襟）':'Shirt trim (sleeves/collar)',
    'ヘッドホン本体':'Headphones', 'ヘッドホン飾り':'Headphone decoration', '眼鏡フレーム':'Glasses frame', 'この衣装を標準に戻す':'Reset this outfit', '保存したデザイン':'Saved designs',
    '💾 現在のデザインを保存':'💾 Save current design', '📥 スタジオのデザインを取り込む':'📥 Import studio designs', '← キャラクター作成に戻る':'← Back to character creator',
    '移動':'Move', 'ダッシュ':'Dash', 'ジャンプ（水中では浮上）':'Jump (swim up in water)', 'マウスカーソル':'Mouse cursor', '視点（左右は端ほど速く回転）':'Look (turns faster near the screen edge)', '回転':'Turn',
    '一時停止':'Pause', '地図（まわりの地形と村）':'Map (terrain and villages)', '音のON/OFF':'Sound ON/OFF', '左クリック':'Left click', '攻撃':'Attack', '右クリック':'Right click', '必殺技（武器装備時）':'Special attack (weapon equipped)',
    '宝箱を開ける':'Open chest', '馬に乗る／降りる':'Ride / dismount horse', '持ち替え（食べ物はもう一度で食べる）':'Switch item (press again to eat)', '持っている焚き火を置く（バッグで作成）':'Place held campfire (craft in the bag)',
    '武器の持ちかえ（剣/弓）':'Switch weapon (sword/bow)', '強制終了（タイトルへ）':'Force quit (to title)',
    '茶（標準）':'Brown (standard)', '黒':'Black', '青':'Blue', '緑':'Green', '赤':'Red', '紫':'Purple', 'ピンク':'Pink', '金':'Gold', '好きな色':'Custom color', 'もとの色':'Original color', '茶':'Brown', '金茶':'Golden brown', '白・銀':'White / silver', 'デザイン名':'Design name',
    '剣':'Sword', '弓':'Bow', '刀':'Katana', '焚き火':'Campfire', '矢':'Arrow', '石':'Stone', '糸':'String', '獣皮':'Hide', '卵':'Egg', '岩':'Rock', '村':'Village', '馬':'Horse', '干し肉':'Dried meat', '魚肉':'Fish meat', '回復薬':'Potion', 'リンゴ':'Apple', 'ニンジン':'Carrot', 'トウモロコシ':'Corn', '焼き魚':'Grilled fish',
    'タコ足':'Octopus leg', 'ヘルメット':'Helmet', '毛皮の服':'Fur clothes', '普通の剣':'Plain sword', '普通の釣り竿':'Fishing rod', '素朴な釣り竿':'Simple fishing rod',
    'スライム':'Slime', '骸骨':'Skeleton', 'イノシシ':'Boar', 'ウサギ':'Rabbit', '花のモンスター':'Flower monster', 'ゴブリン':'Goblin', 'ゴブリン（弓）':'Goblin (archer)', '魔女':'Witch', '赤鬼':'Red oni', '茶鬼':'Brown oni', 'クマ':'Bear', '人食い熊':'Man-eating bear', 'タランチュラ':'Tarantula',
    'クモの巣':'Spider web', 'ウミガメ':'Sea turtle', 'イルカ':'Dolphin', 'ピンクイルカ':'Pink dolphin', 'フライングレイ':'Flying ray', 'ジャイアントクラブ':'Giant crab', 'ザリガニ':'Crayfish', 'マタンゴ':'Matango', '人魚':'Mermaid', 'ベッドヒツジ':'Bed sheep',
    'めんどり':'Hen', 'おんどり':'Rooster', '鯉':'Koi', 'アジ':'Horse mackerel', 'タイ':'Sea bream', 'ヒラメ':'Flounder', 'サバ':'Mackerel', 'コイ':'Carp', 'フナ':'Crucian carp', 'ウグイ':'Dace', 'オイカワ':'Pale chub', 'タコフグ':'Octopus-puffer',
    '外す':'Remove', '腕に着ける':'Wear on arm', 'はずす':'Unequip', '装備する':'Equip', '飲む':'Drink', '食べる':'Eat', '竹林':'Bamboo grove',
    '広範囲斬撃':'Wide slash', '居合斬り':'Iaijutsu', '標準（既存）':'Standard (current)',
    '体力':'HP', 'スコア':'Score', '強化ポイント':'Upgrade points', 'B: バッグ':'B: Bag', '（空）':'(empty)', '🫧 息':'🫧 Breath', '装備中':'Equipped', '作る':'Craft', 'リーチ':'Reach', '必殺技':'Special',
    '💧 水のマナ':'💧 Water mana', '🔥 火のマナ':'🔥 Fire mana', '✨ 強化ポイント':'✨ Upgrade points', '❤ 最大体力':'❤ Max HP', '弓を作る':'Craft a bow', '矢を作る':'Craft arrows', '🔥 火矢を作る':'🔥 Craft a fire arrow', '焚き火を作る':'Craft a campfire',
    'ヘルメットを作る':'Craft a helmet', '毛皮の服を作る':'Craft fur clothes', '素朴な釣り竿を作る':'Craft a simple fishing rod', '普通の釣り竿を作る':'Craft a fishing rod', 'スロットに入れる':'Put in slot', 'v7.2　VOICEVOX:後鬼':'v7.2  VOICEVOX: Goki', '　VOICEVOX:後鬼':'  VOICEVOX: Goki',
    '男性・Standard':'Male · Standard', '女性・Standard':'Female · Standard',
    '⚙ 設定':'⚙ Settings', '設定':'Settings', 'アカウント':'Account', '言語':'Language', '画面':'Screen', '閉じる':'Close', '日本語':'日本語',
    'ログアウト':'Log out', '接続中':'connected', 'ログアウトしますか？':'Log out?', 'この端末のデータはそのまま残ります。':'Data on this device is kept.', 'キャンセル':'Cancel', '☁ 今すぐ保存':'☁ Save now', '☁ Google でログインして保存':'☁ Log in with Google to save',
  };
  // 文のなかの一部（長いものから順に置き換える。動的な文は、数字などの前後で区切ってある）
  const SUB = [
    ['平らな草原','Flat grassland'], ['なだらかな丘','Gentle hills'], ['山岳地帯','Mountains'], ['丘陵','Hills'], ['砂浜','Beach'], ['竹林','Bamboo grove'], ['標高','Elev.'],
    ['M: 地図','M: Map'], ['N: 音のON/OFF','N: Sound ON/OFF'], ['👁 一人称視点','👁 First person'], ['🧍 三人称視点（背後）','🧍 Third person (behind)'], ['🧍 三人称視点（正面）','🧍 Third person (front)'], ['F3で切り替え','F3 to switch'],
    ['ワールド番号','World no. '], ['（同じ世界に入るには、URLの末尾に','(To enter the same world, add '], ['を付ける）',' to the end of the URL)'], ['現在のキャラ:','Current character:'], ['標準','Standard'],
    ['はじめから（セーブを消す）','New game (delete save)'], ['別の世界のセーブがあるので、この世界は自動でセーブしません','Another world is already saved, so this world is not saved automatically'], ['セーブして終了しました。このまま閉じても大丈夫です。','Saved and quit. You can safely close this page.'], ['セーブできませんでした（ブラウザの保存領域を確認してください）','Could not save (check the browser storage).'],
    ['💀 力尽きた…','💀 You collapsed…'], ['新しい世界で再挑戦','Try again in a new world'],
    ['⬆ 強化ポイントが貯まった！ B キーのバッグで強化できる','⬆ Upgrade points gained! Upgrade in the bag (B)'], ['　⬆ 強化できます（B）','  ⬆ Upgrade available (B)'],
    ['馬がなついた！ 鞍をつけた  G キーで乗れる','The horse trusts you! Saddle on. Press G to ride'], ['馬はニンジンをぽりぽり食べた…  まだ警戒している','The horse munched the carrot… still wary'], ['馬に蹴られた！  ニンジン（1〜5個）をあげるとなつく','Kicked by the horse! Give it 1–5 carrots to tame it'],
    ['イルカから降りた（泳いで浮くには Space）','Got off the dolphin (Space to float)'], ['馬から降りた','Dismounted the horse'], ['イルカに乗った','Riding the dolphin'], ['馬に乗った','Riding the horse'], ['フライングレイに乗った','Riding the flying ray'],
    ['W で泳ぐ・Shift で加速・Space で浮上、C で潜る・水面で W+Shift+Space でジャンプ  G で降りる','W swim, Shift boost, Space up, C dive; W+Shift+Space at the surface to jump. G to dismount'], ['W で進む・Shift で加速・視線を上げ下げで上昇・下降（Space/C も可）  G で降りる','W forward, Shift boost, look up/down to climb/descend (Space/C too). G to dismount'], ['W で走る・Shift で全速力  G で降りる','W run, Shift full speed. G to dismount'],
    ['近くにすでに薪がある','There is already firewood nearby'], ['焚き火を組んだ。近くで','Campfire built. Nearby, press '], ['キー（火のマナ',' (fire mana '], ['）で着火できる',') to light it'], ['火のマナが足りない（','Not enough fire mana ('], ['）。夜に舞う火の粒子に触れよう','). Touch the fire sparks floating at night'],
    ['焚き火に火がついた！ このあたりにモンスターは湧かない','The campfire is lit! No monsters will spawn around here'], ['タコ足は腐って消えた','The octopus leg rotted away'], ['タコ足を外した','Took off the octopus leg'], ['タコ足を腕に着けた','Wore the octopus leg on your arm'],
    ['まだ眠れない（あと約','Not sleepy yet (about '], ['時間）',' h left)'], ['ぐっすり眠った（','Slept soundly ('], ['時間経過・体力が回復）',' h passed, HP restored)'], ['F キーで眠る（7時間）','Press F to sleep (7 h)'],
    ['矢がない（バッグで 棒4本と石4個から作れる）','No arrows (craft from 4 sticks and 4 stones in the bag)'], ['火矢を1本作った','Made 1 fire arrow'], ['弓を作った！ バッグで装備できる','Made a bow! Equip it in the bag'], ['矢を5本作った','Made 5 arrows'], ['弓を手に入れた！','Got a bow!'],
    ['落下ダメージ -','Fall damage -'], ['m 落下）','m fall)'], ['魚肉がない  魚肉をあげるとなつくことがある','No fish meat. Giving fish meat may tame it'], ['体力は満タンです','HP is full'],
    ['登っている！ 天面まで登ると上に立てる（離れると落ちる）','Climbing! Reach the top to stand on it (you fall if you let go)'], ['子ガメが','Baby turtles hatched: '], ['匹生まれた！',' ! '], ['翡翠を手に入れた','Got jade'], ['卵が壊されてしまった','The egg was destroyed'], ['卵を守っている間は眠れない','Cannot sleep while guarding the eggs'],
    ['刀を手に入れた！ B キーのバッグで装備できる','Got a katana! Equip it in the bag (B)'], ['クエスト受注「','Quest accepted: "'], ['クエスト達成「','Quest complete: "'], ['カニの群れ　残り','Crab swarm — remaining '], ['匹','' ], ['回復薬を作った','Made a potion'], ['回復薬を手に入れた！','Got a potion!'],
    ['息が続かない！ 水面へ','Out of breath! Head to the surface'], ['必殺技には武器の装備が必要（B キーのバッグ）','Special attack needs a weapon equipped (bag: B)'], ['焚き火を持った。G キーで置ける','Picked up a campfire. Press G to place it'], ['焚き火を作った！ スロットで持って G キーで置ける','Made a campfire! Hold it in a slot and press G to place'],
    ['を持った。もう一度','- picked up. Press '], ['キーで',' again to '], ['を作って身につけた',' made and worn'], ['攻撃力','Attack '], ['飛距離','Range '], ['（最大）',' (max)'], ['現在地','Position'], ['集落','Settlements'], ['表示幅','View width'], ['（ホイール・＋－で拡大縮小）','(wheel / + − to zoom)'],
    ['G キーで降りる','Press G to dismount'], ['G キーで馬から降りる','Press G to dismount'], ['G キーでイルカに乗る','Press G to ride the dolphin'], ['G キーで馬に乗る','Press G to ride the horse'], ['馬から降りて置こう','Dismount first to place it'], ['ここには置けない',"Can't place it here"],
    ['F キーで焼き魚を取る','Press F to take the grilled fish'], ['F キーで魚を焼く','Press F to grill a fish'], ['焼いている… あと','Grilling… '], ['クモの巣を壊した','Broke the spider web'], ['岩を壊した','Broke the rock'],
    ['体力は満タンです','HP is full'], ['食べると体力','Eating restores HP '], ['自然回復','natural regen'], ['干し肉 ×','Dried meat ×'], ['金貨 ×','Gold ×'], ['最終保存 ','Last saved '], ['保存中…','Saving…'],
    ['食べられてしまった…','It was eaten…'], ['逃げられた…','It got away…'], ['作成済み',' crafted'], ['腕に装備中','  equipped on arm'], ['素朴な釣り竿を作った！','Made a simple fishing rod!'], ['普通の釣り竿を作った！','Made a fishing rod!'], ['T: 剣/弓','T: sword/bow'],
    ['必殺技「広範囲斬撃」 右クリック / R','Special "Wide slash": right click / R'], ['✨ 呪文を唱えている…','✨ Casting a spell…'], ['素手','Bare hands'], ['リーチ長','long reach'],
    ['剣（','Sword ('], ['刀（','Katana ('], ['弓（','Bow ('], ['男性','Male'], ['女性','Female'], ['ハイスコア','High score'], ['スコア','Score'], ['強化ポイント','Upgrade points'], ['体力','HP'], ['回復薬','Potion'], ['干し肉','Dried meat'], ['魚肉','Fish meat'], ['焼き魚','Grilled fish'], ['矢','Arrow'],
    ['川や海の水面に漂う水の粒子に触れると増える','Increases when you touch the water particles drifting over rivers and the sea'], ['夜に舞う火の粒子（川や海の上には出ない）に触れると増える。','Increases when you touch the fire particles floating at night (not over rivers or the sea). '], ['薪の着火に','Lighting firewood costs '],
    ['スコアが増えるのと同じだけ増え、強化で消費します','Grows with your score and is spent on upgrades'], ['最大体力','Max HP'], ['に ',' for '], ['ポイント',' pts'], ['強化（','Upgrade ('], ['強化','Upgrade'], ['火のマナ','Fire mana'], ['水のマナ','Water mana'], ['所持','owned'], ['持って G で置く','hold it and press G to place'],
    ['頭へのダメージ20%減','-20% damage to the head'], ['胴へのダメージ20%減','-20% damage to the body'], ['素朴な釣り竿','Simple fishing rod'], ['木の棒','Sticks'], ['獣皮','Hide'], ['石','Stone'], ['再使用','cooldown'], ['秒','s'], ['必殺技','Special'], ['右クリック','Right click'], ['リーチ','Reach'],
    ['旅立ちのときから持っている、ごく普通の鋼の剣。使い込まれているが刃こぼれはない。','An ordinary steel sword you have carried since you set out. Well used, but not chipped.'], ['今後増える武器にも同じポイントを','The same points apply to future weapons'], ['武器の','Weapon '], ['スロットに入れる','Put in slot'],
    // 設定・クラウド
    ['Google でログインして保存','Log in with Google to save'], ['今すぐ保存','Save now'], ['同期中…','Syncing…'], ['ドライブに保存しました','Saved to Drive'], ['ドライブと同期済みです','Synced with Drive'], ['この端末のデータをドライブに保存しました','Saved this device\'s data to Drive'],
    ['ログインすると、アバターを Google ドライブに保存して、どの端末でも使えます','Log in to save your avatar and progress to Google Drive and use them on any device'], ['ログインの期限が切れました。もう一度ログインしてください','Your login expired. Please log in again'], ['ログインしてください','Please log in'],
    ['ログインの期限が切れました。ボタンでログインし直せます','Your login expired. Use the button to log in again'], ['クラウドのデータを読み込みました。画面を読み込み直します…','Loaded the cloud data. Reloading…'], ['ログアウトしました（この端末のデータはそのまま残ります）','Logged out (data on this device is kept)'],
    ['ログインがキャンセルされました','Login was cancelled'], ['ログインできませんでした（','Could not log in ('], ['Google のログイン部品を読み込めませんでした。ネットに繋がっているか確認してください','Could not load Google sign-in. Check your internet connection'],
    ['ネットに繋がっていません。繋がったら、もう一度「今すぐ保存」を押してください','Offline. When you are back online, press "Save now" again'], ['ドライブを使えませんでした（Google ドライブへのアクセスを許可してください）','Could not use Drive (please allow access to Google Drive)'],
    ['ドライブに保存できませんでした（','Could not save to Drive ('], ['Google ドライブへのアクセスが許可されていません。ログインし直して、チェックを入れてください','Access to Google Drive was not granted. Log in again and tick the box'], ['ログインの画面を開けませんでした（ポップアップを許可してください）','Could not open the login window (allow pop-ups)'],
    ['Google アカウント','Google account'], ['ログアウト','Log out'],
    ['Google ドライブに、保存済みのデータがあります。','There is saved data in Google Drive.'], ['OK：ドライブのデータを使う（この端末のアバターは置き換わります）','OK: use the Drive data (this device\'s avatar will be replaced)'], ['キャンセル：この端末のデータで、ドライブを上書きする','Cancel: overwrite Drive with this device\'s data'],
    ['アカウントを切り替える','Switch account'], ['でログイン中','(logged in)'], ['ログインしていません。ログインすると、アバターとセーブを Google ドライブに保存できます。','Not logged in. Log in to save your avatar and progress to Google Drive.'],
    ['縦画面のスマホ用','Portrait smartphone'], ['横画面のPC用','Landscape PC'], ['アバターは自動で保存され、バージョンが変わっても引き継がれます','The avatar is saved automatically and carries over between versions'], ['右側をドラッグで回転 ／ 変更はすぐ反映・自動保存されます','Drag the right side to rotate / changes apply and save automatically'], ['右側をドラッグで回転 ／ 色の変更はすぐ反映・自動保存されます','Drag the right side to rotate / color changes apply and save automatically'],
    ['初期色は男性が青、女性が赤。「初期化」で元にもどります','Default colors: blue for men, red for women. "Reset" restores them'], ['スマホは、画面の左下の円をなぞると歩き、右側をなぞると見回します','On a phone: slide the circle at the lower left to walk, drag the right side to look around'],
    ['Google でログインすると、次のことができます','Logging in with Google lets you:'], ['セーブとアバターがドライブに残り、端末の故障や機種変更のあとも引き継げます','Keep your save and avatar on Drive, so they survive a broken or replaced device'],
    ['スマホと PC など、別の端末で続きから遊べます','Continue your game on another device, such as phone and PC'], ['人物モデルなどの大きなデータの予備もドライブに置き、速いときだけ読み込みに使います','Keep a spare copy of large data such as character models on Drive, used only when it is fast'],
    ['ゲームから見えるのは、ゲームが作ったファイルだけです','The game can only see files that it created'],
    ['画質','Graphics'], ['自動','Auto'], ['軽い','Light'], ['標準','Standard'], ['高画質','High'], ['自動は、端末の速さに合わせて影や細かさを調整します','Auto adjusts shadows and detail to match the speed of your device'],
    ['この設定は、この端末に保存されます','This setting is saved on this device'], ['日本語・English を切り替えます。辞書にない文章（村人の会話など）は日本語のままです','Switches between 日本語 and English. Text not in the dictionary (villager chat etc.) stays Japanese'],
  ];
  const RX = [
    [/木の棒(\d+)本/g, '$1 sticks'], [/糸(\d+)個/g, '$1 string'], [/石(\d+)個/g, '$1 stones'], [/獣皮(\d+)枚/g, '$1 hides'], [/矢(\d+)本/g, '$1 arrow(s)'], [/(\d+)本/g, '$1'], [/＋/g, '+'],
    [/（棒(\d+)・糸(\d+)）/g, '(sticks $1 · string $2)'], [/（棒(\d+)・石(\d+)）/g, '(sticks $1 · stones $2)'], [/（棒(\d+)・所持 (\d+)）/g, '(sticks $1 · owned $2)'], [/（所持 (\d+)）/g, '(owned $1)'], [/（矢(\d+)・火のマナ(\d+)・所持 (\d+)）/g, '(arrows $1 · fire mana $2 · owned $3)'],
    [/(\d+) stonesで (\d+)/g, '$1 stones → $2'], [/(\d+)時間/g, '$1 h'], [/(\d+)分/g, '$1 min'], [/(\d+)匹/g, '$1'], [/(\d+)個/g, '$1'], [/(\d+)枚/g, '$1'],
  ];
  const PUNCT = [['（', ' ('], ['）', ') '], ['・', ' · '], ['、', ', '], ['。', '. '], ['　', ' '], ['／', ' / ']];
  const subs = SUB.filter(p=>p[0].length >= 1).sort((a, b)=> b[0].length - a[0].length);
  const JP = /[\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef]/;
  const cache = new Map();
  function tr(s){
    if(!JP.test(s)) return s;
    const lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0], core = s.trim();
    let r = cache.get(core); if(r !== undefined) return lead + r + trail;
    if(EXACT[core] !== undefined) r = EXACT[core];
    else {
      r = core; for(const x of RX) r = r.replace(x[0], x[1]);
      for(const p of subs) if(r.indexOf(p[0]) >= 0) r = r.split(p[0]).join(p[1]);
      if(r !== core){ for(const p of PUNCT) if(r.indexOf(p[0]) >= 0) r = r.split(p[0]).join(p[1]); r = r.replace(/ {2,}/g, ' ').replace(/ \)/g, ')').replace(/\( /g, '(').trim(); }   // 辞書で置き換えたときだけ、全角の記号を直す
    }
    if(cache.size > 4000) cache.clear(); cache.set(core, r);
    return lead + r + trail;
  }
  let lang = 'ja'; try{ lang = localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'ja'; }catch(e){}
  const orig = new WeakMap(), shown = new WeakMap(), origAttr = new WeakMap();
  let busy = false;
  function text(n){
    const cur = n.data, prev = shown.get(n);
    const src = (prev !== undefined && cur === prev) ? orig.get(n) : cur;                  // ゲームが文字を書き換えていたら、その新しい文字を元にする
    const out = tr(src);
    if(out !== cur){ orig.set(n, src); shown.set(n, out); n.data = out; }
    else if(prev === undefined && out === src && JP.test(src)) { /* 辞書にない文 */ }
  }
  function attrs(el){
    for(const a of ['title', 'placeholder', 'aria-label']){
      const v = el.getAttribute && el.getAttribute(a); if(!v || !JP.test(v)) continue;
      let m = origAttr.get(el); if(!m){ m = {}; origAttr.set(el, m); }
      if(m[a] === undefined) m[a] = v; el.setAttribute(a, tr(m[a]));
    }
  }
  const SKIP = {SCRIPT:1, STYLE:1, CANVAS:1, TEXTAREA:1};
  function walk(root){
    if(root.nodeType === 3){ text(root); return; }
    if(root.nodeType !== 1 || SKIP[root.tagName]) return;
    attrs(root);
    for(let c = root.firstChild; c; c = c.nextSibling) walk(c);
  }
  function restore(root){
    if(root.nodeType === 3){ const o = orig.get(root); if(o !== undefined && root.data === shown.get(root)){ root.data = o; orig.delete(root); shown.delete(root); } return; }
    if(root.nodeType !== 1 || SKIP[root.tagName]) return;
    const m = origAttr.get(root); if(m){ for(const a in m) root.setAttribute(a, m[a]); origAttr.delete(root); }
    for(let c = root.firstChild; c; c = c.nextSibling) restore(c);
  }
  const mo = new MutationObserver(list=>{
    if(lang !== 'en') return;
    mo.disconnect();
    try{
      for(const m of list){
        if(m.type === 'characterData') text(m.target);
        else if(m.type === 'attributes') attrs(m.target);
        else for(const n of m.addedNodes) walk(n);
      }
    }finally{ observe(); }
  });
  function observe(){ mo.observe(document.body, {childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:['title', 'placeholder']}); }
  function set(l){
    lang = l === 'en' ? 'en' : 'ja'; try{ localStorage.setItem(LANG_KEY, lang); }catch(e){}
    document.documentElement.lang = lang;
    mo.disconnect();
    if(lang === 'en') walk(document.body); else restore(document.body);
    observe();
    if(window.I18N && I18N.onChange) I18N.onChange();
  }
  // confirm / alert の文も英語にする
  const _confirm = window.confirm.bind(window), _alert = window.alert.bind(window);
  window.confirm = s=> _confirm(lang === 'en' ? tr(String(s)) : s);
  window.alert = s=> _alert(lang === 'en' ? tr(String(s)) : s);
  window.I18N = {get lang(){ return lang; }, set, tr, onChange:null};
  document.documentElement.lang = lang; observe();
  if(lang === 'en') walk(document.body);
})();
