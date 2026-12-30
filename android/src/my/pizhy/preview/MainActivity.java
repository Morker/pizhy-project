package my.pizhy.preview;

import android.app.Activity;
import android.content.*;
import android.content.pm.ActivityInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.*;
import android.provider.*;
import android.util.Base64;
import android.view.*;
import android.webkit.*;
import java.io.*;
import java.util.*;

/** Shows the design preview (assets/www) full screen, and gives it the phone's back button, turning, sharing and saving. */
public class MainActivity extends Activity {
    static final String HOST = "pizhy.preview.invalid", HOME = "https://" + HOST + "/room-phone.html";
    WebView web;
    OrientationEventListener tilt;
    int locked = 0; // 0 follows the phone, 1 upright, 2 on its side

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(5, 26, 46));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setUseWideViewPort(true); s.setLoadWithOverviewMode(true);
        s.setTextZoom(100); s.setSupportZoom(false); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setMediaPlaybackRequiresUserGesture(false);
        web.addJavascriptInterface(new Phone(), "PizhyPhone");
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
                Uri u = q.getUrl(); if ("data".equals(u.getScheme()) || "blob".equals(u.getScheme())) return null;
                String p = u.getPath();
                try {
                    if (!HOST.equals(u.getHost()) || p == null || p.contains("..")) throw new IOException();
                    boolean text = p.matches(".*\\.(html|js|css)");
                    String t = p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "text/javascript" : p.endsWith(".css") ? "text/css" : p.endsWith(".png") ? "image/png" : p.endsWith(".woff2") ? "font/woff2" : "application/octet-stream";
                    return new WebResourceResponse(t, text ? "utf-8" : null, getAssets().open("www" + p));
                } catch (IOException e) {
                    return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", Collections.<String, String>emptyMap(), new ByteArrayInputStream(new byte[0]));
                }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) { return !HOST.equals(q.getUrl().getHost()); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
        });
        setContentView(web);
        if (Build.VERSION.SDK_INT >= 28) getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_DEFAULT;
        web.loadUrl(HOME);

        /* after a turn by button, let the phone's own rotation take over again once it is held that way */
        tilt = new OrientationEventListener(this) {
            @Override public void onOrientationChanged(int d) {
                if (locked == 0 || d == ORIENTATION_UNKNOWN) return;
                if (Settings.System.getInt(getContentResolver(), Settings.System.ACCELEROMETER_ROTATION, 0) == 0) return;
                boolean upright = d < 25 || d > 335, side = (d > 65 && d < 115) || (d > 245 && d < 295);
                if (locked == 1 ? upright : side) { locked = 0; setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_USER); }
            }
        };
    }

    void fullScreen() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) { c.hide(WindowInsets.Type.systemBars()); c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); }
        } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
    @Override public void onWindowFocusChanged(boolean on) { super.onWindowFocusChanged(on); if (on) fullScreen(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); if (tilt.canDetectOrientation()) tilt.enable(); }
    @Override protected void onPause() { tilt.disable(); web.onPause(); super.onPause(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    /* the page closes whatever is open; with nothing open, Pizhy goes to the background so nothing is lost */
    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        web.evaluateJavascript("window.pizhyBack ? pizhyBack() : false", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
    }

    /** What the page may ask of the phone. */
    class Phone {
        @JavascriptInterface public void turned(boolean side) {
            runOnUiThread(() -> {
                boolean now = getResources().getConfiguration().orientation == android.content.res.Configuration.ORIENTATION_LANDSCAPE;
                if (now == side && locked == 0) return;
                locked = side ? 2 : 1;
                setRequestedOrientation(side ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
            });
        }
        @JavascriptInterface public boolean share(String png, String text) {
            try (OutputStream o = new FileOutputStream(PictureProvider.file(MainActivity.this))) { o.write(Base64.decode(png, Base64.DEFAULT)); }
            catch (Exception e) { return false; }
            runOnUiThread(() -> {
                Uri u = Uri.parse("content://my.pizhy.preview.pictures/pizhy.png");
                Intent i = new Intent(Intent.ACTION_SEND).setType("image/png").putExtra(Intent.EXTRA_STREAM, u).putExtra(Intent.EXTRA_TEXT, text).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                i.setClipData(ClipData.newRawUri("", u));
                startActivity(Intent.createChooser(i, null));
            });
            return true;
        }
        /** Saves to Pictures/Pizhy. Android 8 and 9 need a storage permission for that, so there the share menu opens instead. */
        @JavascriptInterface public boolean save(String png, String name) {
            if (Build.VERSION.SDK_INT < 29) return share(png, "");
            ContentValues v = new ContentValues();
            v.put(MediaStore.Images.Media.DISPLAY_NAME, name); v.put(MediaStore.Images.Media.MIME_TYPE, "image/png"); v.put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/Pizhy");
            Uri u = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v); if (u == null) return false;
            try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(Base64.decode(png, Base64.DEFAULT)); return true; }
            catch (Exception e) { getContentResolver().delete(u, null, null); return false; }
        }
    }
}
