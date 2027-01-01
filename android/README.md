# レイメイ紡険譚 Android アプリ

公開中のゲーム（https://reimei.doitmyself.net/）を、端末の Chrome の機能で全画面に開くアプリです（Trusted Web Activity、TWA）。

- **この方式の理由**: Google ログインは、アプリに埋め込んだ WebView では Google に拒否されます。TWA は本物の Chrome で動くので、ログイン・ドライブへの保存・端末への保存（`sw.js`）がブラウザーと同じに使えます。
- **ゲームの更新**: いままでどおりサイトを公開するだけで、アプリにも届きます。アプリの出し直しが要るのは、`android/` を変えたときと、Google が対象 API の引き上げを求めたとき（年1回）だけです。
- **セーブ**: Chrome で遊んだセーブと共通です。スマホでは、一時停止したときとアプリを離れたときに自動で保存します（`app_life.js`）。
- **初回の起動には通信が必要**です。

| 項目 | 値 | 場所 |
|---|---|---|
| アプリ ID | `net.doitmyself.reimei`（Play に出すと変えられない） | `app/build.gradle` |
| 対象 / 最低 | Android 16（API 36） / Android 7（API 24） | `app/build.gradle` |
| アプリの番号 | `appVersionCode`（Play に送るたびに +1） | `gradle.properties` |
| 権限 | なし | `app/src/main/AndroidManifest.xml` |

## 作る
Android Studio で `android/` フォルダーを開くか、Android SDK と JDK 17 以上のある環境で実行します。

```
./gradlew assembleDebug     # 試し用 APK（署名は試し用）
./gradlew lintRelease bundleRelease     # Play に出す .aab
```

パソコンに環境がなければ、GitHub の Actions →「Android」→ Run workflow でも作れます。

### 署名の鍵（最初の1回だけ）
```
keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```
`android/keystore.properties` を作ります。**鍵とこのファイルは Git に入れません**（このリポジトリは公開です。`.gitignore` 済み）。なくさないよう、別の場所にも控えてください。
```
storeFile=upload.jks
storePassword=…
keyAlias=upload
keyPassword=…
```
Actions で署名つきを作る場合は、リポジトリの Settings → Secrets and variables → Actions に `REIMEI_KEYSTORE_BASE64`（`base64 -w0 upload.jks` の結果）`REIMEI_KEYSTORE_PASSWORD` `REIMEI_KEY_ALIAS` `REIMEI_KEY_PASSWORD` を入れます。

## 公開の手順
1. Play Console の開発者アカウントを作り、本人確認を済ませる（登録料がかかる）。
2. 鍵を作り、`.aab` を作る。
3. Play Console でアプリを作り、**内部テスト**に `.aab` を送る。
4. Play Console の「アプリの署名」に出る、**アプリ署名鍵**の SHA-256 を使って `node android/make_assetlinks.js <SHA-256>` を実行し、コミットしてサイトを公開する。
   `https://reimei.doitmyself.net/.well-known/assetlinks.json` が開ければよい。これが済むまでは、アプリの上に住所の帯が出る。
5. 実機で確かめる: 帯が出ない／遊べる／Google ログイン／「戻る」／アプリを離れて戻るとセーブが残る。
6. `store/listing.md` の文章と `store/` の画像で、ストアの掲載情報を入れる。
7. 個人のアカウント（2023年11月13日より後に作ったもの）は、**12人以上が14日間続けて参加するクローズドテスト**のあとに、製品版の申請ができる。
   https://support.google.com/googleplay/android-developer/answer/14151465

## 画像を作り直す
- `node android/make_images.js` … アプリのアイコン・起動画面・ストアのアイコンと見出し画像（元は `icons/*.svg`）
- `node android/make_screens.js ja` / `en` … ストアのスマホ画面（先に `node tools/build.js`）
