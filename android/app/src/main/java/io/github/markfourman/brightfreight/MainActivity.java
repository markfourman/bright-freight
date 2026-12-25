package io.github.markfourman.brightfreight;

import android.annotation.SuppressLint;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.graphics.Color;
import android.graphics.Rect;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.util.AtomicFile;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.activity.ComponentActivity;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.SystemBarStyle;
import androidx.annotation.NonNull;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewCompat;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

/** One screen that shows the game. Every file of the game is inside the app, so it opens without a connection. */
public class MainActivity extends ComponentActivity {
    // The game's address inside the app. Saves belong to this address, so it must never change.
    private static final String HOST = WebViewAssetLoader.DEFAULT_DOMAIN, HOME = "https://" + HOST + "/index.html";
    private static final int OLDEST_WEB = 105;   // the oldest web view that knows everything the page uses

    private FrameLayout root;
    private WebView web;
    private float density = 1;
    private volatile String safe = "0,0,0,0";
    private Saves saves;
    private OnBackPressedCallback back;
    private long lastLoss;
    private int losses;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        EdgeToEdge.enable(this, SystemBarStyle.dark(Color.TRANSPARENT), SystemBarStyle.dark(Color.TRANSPARENT));
        root = new FrameLayout(this);
        setContentView(root);
        saves = new Saves(new File(getFilesDir(), "save.json"));
        ViewCompat.setOnApplyWindowInsetsListener(root, (v, all) -> { measure(all); return WindowInsetsCompat.CONSUMED; });
        // Back closes what is open in the game, or goes from an order to the title. On the title Android does what it always does.
        back = new OnBackPressedCallback(true) { @Override public void handleOnBackPressed() { goBack(); } };
        getOnBackPressedDispatcher().addCallback(this, back);
        if (oldWeb()) return;
        open();
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void open() {
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(11, 26, 46));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);   // the game has its own bigger text, which it starts with if the phone's is large
        web.addJavascriptInterface(new Bridge(), "BFNative");   // only the app's own pages ever load here
        WebViewAssetLoader.AssetsPathHandler files = new WebViewAssetLoader.AssetsPathHandler(this);
        WebViewAssetLoader loader = new WebViewAssetLoader.Builder().addPathHandler("/", path -> files.handle(path.isEmpty() ? "index.html" : path)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) { return loader.shouldInterceptRequest(q.getUrl()); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) { return leave(q.getUrl()); }
            @Override public void onPageFinished(WebView v, String url) { tellSafe(); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {   // Android took the page's memory back: open it again from the save
                root.removeView(v); v.destroy(); web = null;
                long now = SystemClock.elapsedRealtime();
                losses = now - lastLoss < 60_000 ? losses + 1 : 1; lastLoss = now;
                if (losses > 3) finish(); else open();   // a web view that keeps failing must not be reopened for ever
                return true;
            }
        });
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.loadUrl(HOME);
    }

    /** The game's own pages open here, mail opens the mail app, and everything else opens in the browser. */
    private boolean leave(Uri to) {
        if (HOST.equals(to.getHost())) return false;
        boolean mail = "mailto".equals(to.getScheme());
        if (!mail && !"https".equals(to.getScheme())) return true;
        try { startActivity(new Intent(mail ? Intent.ACTION_SENDTO : Intent.ACTION_VIEW, to)); }
        catch (ActivityNotFoundException e) { if (mail) Toast.makeText(this, R.string.no_mail, Toast.LENGTH_LONG).show(); }
        return true;
    }

    private void goBack() {
        if (web == null) { leaveApp(); return; }
        // "null" comes from the privacy page, which has no BFback. Back goes from there to the game.
        web.evaluateJavascript("window.BFback ? BFback() : null", done -> {
            if ("null".equals(done)) web.loadUrl(HOME); else if (!"true".equals(done)) leaveApp();
        });
    }

    private void leaveApp() { back.setEnabled(false); getOnBackPressedDispatcher().onBackPressed(); }

    /** Cameras, the status bar and the gesture bar: the game keeps its buttons clear of them, and paints behind them. */
    private void measure(WindowInsetsCompat all) {
        density = getResources().getDisplayMetrics().density;
        Insets in = all.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
        int keys = all.isVisible(WindowInsetsCompat.Type.ime()) ? all.getInsets(WindowInsetsCompat.Type.ime()).bottom : 0;
        root.setPadding(0, 0, 0, keys);   // the page makes room for the keyboard
        int[] px = {in.top, in.right, keys > 0 ? 0 : in.bottom, in.left};
        StringBuilder b = new StringBuilder();
        for (int i = 0; i < 4; i++) b.append(i > 0 ? "," : "").append(String.format(Locale.ROOT, "%.1f", px[i] / density));
        safe = b.toString();
        tellSafe();
    }

    private void tellSafe() {
        if (web == null) return;
        web.evaluateJavascript("(q => { if (window.BFsafe) BFsafe(q); else if (document.documentElement) ['--st','--sr','--sb','--sl'].forEach((k, i) => document.documentElement.style.setProperty(k, q.split(',')[i] + 'px')); })('" + safe + "')", null);
    }

    /** The page uses features that very old web views don't have. Say so, instead of showing a blank screen. */
    private boolean oldWeb() {
        PackageInfo p = WebViewCompat.getCurrentWebViewPackage(this);
        int version = 0;
        try { if (p != null && p.versionName != null) version = Integer.parseInt(p.versionName.split("\\.")[0]); } catch (NumberFormatException e) { return false; }
        if (p != null && version >= OLDEST_WEB) return false;
        String id = p == null ? "com.google.android.webview" : p.packageName;
        new AlertDialog.Builder(this).setMessage(R.string.old_web).setCancelable(false)
                .setPositiveButton(R.string.update, (d, w) -> { leave(Uri.parse("https://play.google.com/store/apps/details?id=" + id)); finish(); })
                .setNegativeButton(R.string.close, (d, w) -> finish()).show();
        return true;
    }

    @Override protected void onResume() { super.onResume(); back.setEnabled(true); if (web != null) web.onResume(); }
    @Override protected void onPause() { if (web != null) web.onPause(); super.onPause(); }   // the page hears that it is hidden, saves, and stops the music
    @Override protected void onDestroy() { if (web != null) { root.removeView(web); web.destroy(); web = null; } saves.close(); super.onDestroy(); }

    /** What the page can ask the app for. The page finds it as window.BFNative. */
    private final class Bridge {
        @JavascriptInterface public String safe() { return safe; }
        @JavascriptInterface public boolean big() { return getResources().getConfiguration().fontScale >= 1.3f; }
        @JavascriptInterface public String load() { return saves.read(); }
        @JavascriptInterface public void save(String all) { saves.write(all); }

        /** times: milliseconds on, off, on and so on, such as "30,60,30". */
        @JavascriptInterface public void vibrate(String times) {
            Vibrator v = getSystemService(Vibrator.class);
            if (v == null || !v.hasVibrator()) return;
            String[] q = times.split(",");
            long[] on = new long[Math.min(q.length, 20) + 1];   // Android's list starts with a wait
            try { for (int i = 1; i < on.length; i++) on[i] = Math.max(0, Math.min(1000, Long.parseLong(q[i - 1].trim()))); } catch (NumberFormatException e) { return; }
            long sum = 0;
            for (long n : on) sum += n;
            if (sum > 0) v.vibrate(VibrationEffect.createWaveform(on, -1));
        }

        /** The strip that holds the hand, in the page's own units. A swipe that starts there drags a card and is never Android's Back. 0 and 0: none. */
        @JavascriptInterface public void edges(int top, int bottom) {
            runOnUiThread(() -> {
                if (web == null) return;
                List<Rect> keep = bottom > top ? Collections.singletonList(new Rect(0, Math.round(top * density), web.getWidth(), Math.round(bottom * density))) : Collections.emptyList();
                ViewCompat.setSystemGestureExclusionRects(web, keep);
            });
        }
    }

    /** A second copy of the saves, written at once. The web view can take a minute to write its own. */
    static final class Saves {
        private final AtomicFile file;
        private final ExecutorService line = Executors.newSingleThreadExecutor();
        private Future<?> last;

        Saves(@NonNull File f) { file = new AtomicFile(f); }

        synchronized void write(String all) {
            if (all == null || all.length() > 4_000_000 || line.isShutdown()) return;
            last = line.submit(() -> {
                FileOutputStream out = null;
                try { out = file.startWrite(); out.write(all.getBytes(StandardCharsets.UTF_8)); file.finishWrite(out); }
                catch (IOException e) { if (out != null) file.failWrite(out); }
            });
        }

        synchronized String read() {
            try { if (last != null) last.get(); return new String(file.readFully(), StandardCharsets.UTF_8); } catch (Exception e) { return ""; }
        }

        void close() { line.shutdown(); }
    }
}
