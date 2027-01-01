package com.ogiyyy.topraksaha;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import java.io.*;
import java.util.Collections;

/** Oyunu paketin içindeki dosyalardan açar; dışarıya hiçbir istek gitmez. */
public class Ana extends Activity {
    private static final String KOK = "https://appassets.androidplatform.net/";
    private WebView web;
    private ValueCallback<Uri[]> bekleyen;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.setBackgroundColor(0xFF9C4526);
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        WebSettings a = web.getSettings();
        a.setJavaScriptEnabled(true);
        a.setDomStorageEnabled(true);
        a.setMediaPlaybackRequiresUserGesture(false);
        a.setTextZoom(100);
        a.setAllowFileAccess(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                String u = r.getUrl().toString();
                if (u.startsWith("blob:") || u.startsWith("data:")) return null;
                if (u.startsWith(KOK)) {
                    String ad = r.getUrl().getPath().substring(1);
                    try { return new WebResourceResponse(tur(ad), "utf-8", getAssets().open(ad)); }
                    catch (IOException e) { /* aşağıda 404 */ }
                }
                return new WebResourceResponse("text/plain", "utf-8", 404, "Yok", Collections.<String, String>emptyMap(), new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !r.getUrl().toString().startsWith(KOK);
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) {
                if (bekleyen != null) bekleyen.onReceiveValue(null);
                bekleyen = c;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*");
                try { startActivityForResult(i, 1); return true; }
                catch (ActivityNotFoundException e) { bekleyen = null; return false; }
            }
        });
        setContentView(web);
        web.loadUrl(KOK + "index.html");
    }

    private static String tur(String ad) {
        return ad.endsWith(".html") ? "text/html" : ad.endsWith(".css") ? "text/css" : ad.endsWith(".js") ? "text/javascript" : ad.endsWith(".woff2") ? "font/woff2" : "application/octet-stream";
    }

    @Override protected void onActivityResult(int k, int s, Intent i) {
        if (k != 1 || bekleyen == null) return;
        bekleyen.onReceiveValue(s == RESULT_OK && i != null && i.getData() != null ? new Uri[]{i.getData()} : null);
        bekleyen = null;
    }

    @Override protected void onPause() { super.onPause(); web.onPause(); web.pauseTimers(); }
    @Override protected void onResume() { super.onResume(); web.resumeTimers(); web.onResume(); }
    @Override public void onBackPressed() { moveTaskToBack(true); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
