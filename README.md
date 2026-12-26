# 異世界冒険譚（grassland-game）

Three.js (r128) で作った、1ファイル完結の3Dブラウザゲームです。

## 遊び方
`index.html` をブラウザで開きます（three.js を cdnjs から読むのでネット接続が必要）。`#seed=32` のように URL に付けると、同じ世界に入れます。

## ビルド（index.html の作り方）
`index.html` は生成物です。土台の `index_before_v1_6.html` に、`patch10.js` 〜 `patchNN.js` を番号順に当てて作ります。

```powershell
./build.ps1
```

- 各 patch は、書き換え前の文字列がちょうど1回だけ見つかる場合にだけ書き換え、見つからなければエラーで止まります。
- `*_life.js`（村人・鬼・睡眠・クモなど）は、patch が index.html にそのまま取り込む機能ごとのモジュールです。
- 村人・鬼などのモデル（`man.glb` `wom.glb`）は patch42 が base64 で埋め込みます。
- 新しい更新は `patchNN.js` を足し、`build.ps1` の範囲（最終番号）を上げます。

## Google ログインとドライブへの保存（v7.1〜）
タイトル画面とキャラクター作成の画面の「Google でログインして保存」から、Google アカウントでログインします（`cloud_life.js`、patch119 が取り込む）。
ログインすると、そのアカウントのドライブの「異世界冒険譚」フォルダーに `isekai-save.json` を作り、アバター・保存したデザイン・ハイスコア・F5 のセーブ（つづきから）が変わるたびに自動で上書きします。別の端末で同じアカウントにログインすれば、同じキャラクター・同じ続きから始められます。
- 方式は LeadLog と同じ（Google Identity Services のトークン方式、スコープは `drive.file`）。OAuth クライアントも LeadLog の「LeadLog Web」を使い、「承認済みの JavaScript 生成元」の `https://fuuchan-lab.github.io` で動きます（別のドメインや `file://` ではログインできません）。
- ログインしなくても、これまでどおり端末（localStorage）に保存されます。
- 端末とドライブの両方に別のデータがあるときは、ログインのときに「ドライブのデータを使う／この端末のデータで上書きする」を選びます。
- 保存するキーは `cloud_life.js` の `SAVE_KEYS`。

## ルール
- バージョンは index.html 内の `GAME_VERSION`（patch が書き換える）。
- 保存データの localStorage キー（`grass_avatar` `grass_avatar_slots` `grass_designs` `grass_skin` `grass_eye` `grass_bust`）は変更しない。
