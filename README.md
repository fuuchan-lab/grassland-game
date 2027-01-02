# レイメイ紡険譚（grassland-game）

Three.js (r128) で作った、1ファイル完結の3Dブラウザゲームです。

## 遊び方
`index.html` をブラウザで開きます（three.js を cdnjs から読むのでネット接続が必要）。`#seed=32` のように URL に付けると、同じ世界に入れます。

## 公開
公開先は https://reimei.doitmyself.net/ （GitHub Pages、`gh-pages` ブランチ）。`gh-pages` には `index.html` `testworld.html` `CNAME` `.nojekyll` `robots.txt` `sitemap.xml`（元は `webroot/`）と紹介サイト `info/` を置きます。
- `CNAME`（中身は `reimei.doitmyself.net`）を消すと、独自ドメインが外れます。公開のたびに必ず残してください。
- ドメインを変えるときは、旧ドメインに `move/` の引っ越しページを置く（端末内のセーブが新しいドメインへ移る。手順は `move/README.md`）。
- ゲーム紹介・遊び方・プライバシーポリシー・利用規約は https://reimei.doitmyself.net/info/ （WordPress とは別の独立した HTML。元ファイルは `site/`、`gh-pages` の `info/` に置く。タイトル画面からリンク、patch121）。扱う情報や接続先、権限を変えたら、内容と最終更新日も直します。

## ビルド（index.html の作り方）
`index.html` は生成物です。土台の `index_before_v1_6.html` に、`patch10.js` 〜 `patchNN.js` を番号順に当てて作ります。

```powershell
./build.ps1
```

- 各 patch は、書き換え前の文字列がちょうど1回だけ見つかる場合にだけ書き換え、見つからなければエラーで止まります。
- `*_life.js`（村人・鬼・睡眠・クモなど）は、patch が index.html にそのまま取り込む機能ごとのモジュールです。
- 村人・鬼などのモデル（`man.glb` `wom.glb`）は patch42 が base64 で埋め込みます。
- 新しい更新は `patchNN.js` を足し、`build.ps1` の範囲（最終番号）を上げます。
- 新要素は、まず `testpatchNN.js` に書きます（`testworld.html` にだけ入ります）。公開の許可が出たら `patchNN.js` に名前を変えます。

## Google ログインとドライブへの保存（v7.1〜）
タイトル画面とキャラクター作成の画面の「Google でログインして保存」から、Google アカウントでログインします（`cloud_life.js`、patch119 が取り込む）。
ログインすると、そのアカウントのドライブの「レイメイ紡険譚」フォルダー（改名前の「異世界冒険譚」フォルダーがあれば、名前を変えて引き継ぐ）に `isekai-save.json` を作り、アバター・保存したデザイン・ハイスコア・F5 のセーブ（つづきから）が変わるたびに自動で上書きします。別の端末で同じアカウントにログインすれば、同じキャラクター・同じ続きから始められます。
- 方式は LeadLog と同じ（Google Identity Services のトークン方式、スコープは `drive.file`）。OAuth クライアントは、Google Cloud のプロジェクト isekai-adventure の「レイメイ紡険譚 Web」。「承認済みの JavaScript 生成元」に登録した `https://reimei.doitmyself.net` で動きます（登録していないドメインや `file://` ではログインできません）。
- ログイン中は、LeadLog と同じ「アカウントの画像＋Google 接続中」のボタンになり、つながっている間は緑の縁が光ります。押すと、ログアウトするか聞きます（v7.4、patch122）。
- ログインしなくても、これまでどおり端末（localStorage）に保存されます。
- 端末とドライブの両方に別のデータがあるときは、ログインのときに「ドライブのデータを使う／この端末のデータで上書きする」を選びます。
- 保存するキーは `cloud_life.js` の `SAVE_KEYS`。

## 設定画面・日本語/English・スマホ（縦画面）用の操作（v7.2〜）
タイトル画面・一時停止の画面の「⚙ 設定」から開きます（`settings_life.js`、patch120 が取り込む）。
- **アカウント**: ログイン・アカウントの切り替え（別のアカウントに替えると、この端末のデータは「未保存」として扱い、ドライブのデータと照らし合わせて選べる）・ログアウト。
- **言語**（`i18n_life.js`、保存キー `grass_lang`）: 画面の文字・メッセージ・バッグ・HUD などを辞書で英語に置き換える。辞書にない文章（村人の会話・本・クエスト・キャンバスに描いた文字）は日本語のまま。日本語に戻すと元の文字に戻る。辞書は `EXACT`（文字列まるごと）と `SUB`（一部）。
- **画面**（`touch_life.js`、保存キー `grass_ui` = `pc` | `phone`）: 「横画面のPC用」は今までどおり。「縦画面のスマホ用」は、左下のスティックで歩き（大きく倒すとダッシュ）、右側をなぞって見回し、右下に攻撃・ジャンプ・調べる(F)・必殺技(R)、右上にバッグ・地図・一時停止・音、下にスロット 1〜5・G・T のボタンが出る。キーボード・マウスと同じイベントを送るだけなので、ゲーム本体の処理は PC と同じ。タッチ端末で初めて開いたときは、スマホ用になる。

## 紹介サイト（site/ → https://reimei.doitmyself.net/info/）
`site/` の html と `site/theme/` は生成物。直接直さず、`site_src/` を直して作り直す。
```
python3 site_src/build.py      （Windows は  py site_src/build.py）
```
| 直したいもの | 直すファイル | 変わる出力 |
|---|---|---|
| 色・書体・余白など見た目 | `site_src/theme/theme.css`（色は先頭の `:root`） | `theme/theme.css` の1つだけ |
| 火の粉・目次・しぼり込みの動き | `site_src/theme/theme.js` | `theme/theme.js` の1つだけ |
| 上のバー・フッター・head | `site_src/theme/layout.html`、項目名は `site_src/site.json` | 全ページ（自動で作り直される） |
| 文章 | `site_src/pages/ja/` と `site_src/pages/en/` | そのページ |
| 生物図鑑 | `site_src/zukan.json`（日英が並ぶ）、絵は `site/img/zukan/` | `zukan.html` と `en/zukan.html` |

- 紹介ページの「更新履歴」はゲーム内の履歴と同じもの。版を上げたら `index.html` を作ったあとに `build.py` を実行すると取り込まれる（控えは `site_src/history.json`）。
- 公開するには、作り直した `site/`（`.htaccess` 以外）を `gh-pages` の `info/` にコピーして push する。
- 旧 https://www.doitmyself.net/reimei/ は `server/redirect/.htaccess`（バリューサーバー）で転送する。
- 日本語の文章を直したら、`pages/en/` の同じ所も直す。プライバシーポリシーと利用規約の英文は `pages/en/` が元で、日本語ページの下にも自動で入る。
- 見出しに新しい漢字を使うときは `pip install fonttools brotli` をしておくと、見出しの書体も自動で作り直される。日本語の見出しは筆文字の Yuji Syuku、英字は Zen Antique（どちらも SIL OFL 1.1、`site_src/theme/font/`）。書体を替えるときは `heading-source.woff2` を差し替えて作り直す。
- モチーフ: 黎明・冒険・日本・和の心・魂。考え方は `theme.css` の先頭に書いてある。

## 高速化の記録（v7.7〜v1.3）と測り方
見た目・動き・世界の生成結果を変えずに、無駄な計算だけを省いてきた。主なもの:
- 地形(`heightAt`・`relief`・`fbm`)の区画ごとのメモ化、`computeVertexNormals` の高速版(v8.2)、岩・魚・イルカの判定のキャッシュ(v8.3〜8.4)
- 鯉・人魚の形づくり(v8.5)、VRMモデルの頂点デコードとテクスチャの使い回し(v8.7)、鳥・ウサギ・ザリガニの足もとの高さの使い回し(v8.8〜8.9)
- 使っていないコードの削除(v8.0)。乱数は同じ回数だけ消費して、同じ種(`#seed=`)なら同じ世界になる
- 画面の外の植え込みを描かない(v1.3、patch144)。画面は画素まで同じで、描く三角形が約1〜3割減る。`tools/perf/culleq.js` で確かめる
- CPU と GPU の分担(v2.2.4、patch162)。スカートのゆれと足よけは GPU（`skirt_gpu.js`、頂点シェーダー）、当たり判定と生き物は CPU。60m より遠い草花・木は軽い形（`lod_life.js`）、枝と石は区画ごとに1回で描く。描く三角形が約45%、描画命令が約25%減る
- `lod_life.js` の注意: three.js の部品を作ると、番号づけで `Math.random` を4回使う。世界を作る前に作る部品は `_quiet()` で包まないと、地形が変わる
- 髪を動かす処理（`hair_cut.js`）は、名前が `hair` のメッシュと本体の髪だけを動かす。服のメッシュに `hair` と名付けない

測定スクリプトは `tools/perf/`（Playwright 必要。`GAME_DIR` は three.min.js のあるフォルダ。省略時はカレント）:
`NODE_PATH=$(npm root -g) node tools/perf/fp.js <index.htmlの絶対パス> 32` で世界の指紋（変えてはいけない）、`cpu5.js` で歩行中の処理時間、`*eq.js` / `simeq.js` で旧版と動きが一致するかを調べる。
最適化の条件: 指紋と動きのハッシュが旧版と完全に一致すること。

## 負担の分担（v1.9）
ゲームのサーバーはない。GitHub Pages はファイルを配るだけで、計算はすべて遊ぶ人の端末で動く。人数が増えて増えるのは通信量だけ。
- **端末に保存**: 公開時に `split_assets.js`（`publish_icons.sh` が呼ぶ）が、人物モデル・画像・声を `assets/` に分ける。`sw.js` が本体と `assets/` を端末に置き、2回目からは端末から起動する。`assets/` の古いファイルは、前の版を開いている人のために消さない
- **本体を縮める**: 公開時に `split_assets.js` が esbuild で空白と注釈を取りのぞく（名前は変えない。約1.87MB→1.40MB、圧縮後 634KB→495KB）。`npm i -g esbuild` が入っていて、`NODE_PATH=$(npm root -g)` のときだけ働く。なければ、そのまま配る
- **読む順番**（`asset_life.js`）: 端末 → Google ドライブ（ログイン中で、回線が速いとき。100KB以上のモデル・声・画像だけ）→ サイト。ドライブが遅い・壊れているときはサイトから読み、遅ければ1週間使わない
- **画質**（`quality_life.js`、保存キー `grass_quality`・`grass_qauto`）: 実際の速さで6段階を上げ下げする。段階3が、これまでと同じ画質
- `version.json` の `build` は中身の印。版の番号を上げ忘れても、中身が変われば届く
- 作る: `node tools/build.js`。確かめる: `publish_icons.sh` 済みのフォルダーに `node tools/devicetest.js <フォルダ> store` と `drive`

## スマホとAndroidアプリ
- **自動セーブと「戻る」**（`app_life.js`、patch192）: スマホ画面では、一時停止したときと別のアプリに移ったときに保存する。「戻る」は、開いている画面を閉じる → 一時停止 → 終了。`node tools/apptest.js` で確かめる
- **Android アプリ**（`android/`）: 公開中のページを Chrome の機能で全画面に開く（TWA）。作り方と Play ストアに出す手順は `android/README.md`
- **近くの木だけを調べる**（`near_life.js`、patch192）: 木の当たり判定は `trees` を回さず `_treesNear(x, z)` を使う。`tools/perf/walkeq.js` で、生き物の動きが旧版と同じかを確かめる
- **使い終わった形を手放す**（`gc_life.js`、patch195）: 世界のどこにも使われなくなった形を、30秒ほどで GPU から手放す。生き物や家を消すときに、形を自分で dispose しなくてよい。`tools/perf/leak.js` で、歩き続けても増え続けないことを確かめる
- **ドライブへの保存の確認**: `node tools/cloudtest.js`（偽のドライブで、F5・オフライン・ファイルの削除などを試す）

## ルール
- バージョンは index.html 内の `GAME_VERSION`（patch が書き換える）。
- 版を上げる patch では、更新履歴（patch145 の `HISTORY`）の先頭に1行（日本語・英語）を足す。
- 画面に出す文章は、必ず日本語と英語の両方を用意する（辞書は patch146。`tools/i18ncheck.js` で確かめる）。
- 公開するときは、`index.html` を置いたあとに `sh publish_icons.sh <gh-pages>` を必ず実行する（`version.json` が更新され、開いたままの人にも新しい版が届く）。
- 保存データの localStorage キー（`grass_avatar` `grass_avatar_slots` `grass_designs` `grass_skin` `grass_eye` `grass_bust`）は変更しない。
