package net.doitmyself.reimei;

import android.widget.ImageView;

import androidx.annotation.NonNull;

import com.google.androidbrowserhelper.trusted.LauncherActivity;

/** ゲームのページを全画面で開く。設定は AndroidManifest.xml、セーブと「戻る」ボタンはゲーム側（app_life.js）。 */
public class MainActivity extends LauncherActivity {
    @NonNull
    @Override
    protected ImageView.ScaleType getSplashImageScaleType() {
        return ImageView.ScaleType.CENTER;
    }
}
