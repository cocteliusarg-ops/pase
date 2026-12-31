package com.jota.pase;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import java.io.InputStream;

/** Pase: las pantallas son HTML locales dentro de un WebView; Android solo guarda, comparte y actualiza. */
public class MainActivity extends Activity {

    static final int BG = 0xFF0C0B0D;
    static final String HOST = "appassets.androidplatform.net";
    private static final Handler main = new Handler(Looper.getMainLooper());

    WebView web;
    static final int REQ_FOTO = 51;
    volatile String irA = "";
    private WebView impresion;
    private android.webkit.ValueCallback<Uri[]> elegir;
    private volatile boolean webOk = false;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        leerIr(getIntent());
        Window w = getWindow();
        w.setStatusBarColor(BG);
        w.setNavigationBarColor(BG);
        if (Build.VERSION.SDK_INT >= 30) w.setDecorFitsSystemWindows(false);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(BG);
        web = new WebView(this);
        web.setBackgroundColor(BG);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);

        root.setOnApplyWindowInsetsListener((v, insets) -> {
            int top, bottom;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets s = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                android.graphics.Insets ime = insets.getInsets(WindowInsets.Type.ime());
                top = s.top;
                bottom = Math.max(s.bottom, ime.bottom);
            } else {
                top = insets.getSystemWindowInsetTop();
                bottom = insets.getSystemWindowInsetBottom();
            }
            v.setPadding(0, top, 0, bottom);
            return insets;
        });

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true); // para leer la foto que elijas en la galería
        s.setGeolocationEnabled(false);
        s.setSaveFormData(false);
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(true);
        WebView.setWebContentsDebuggingEnabled(false);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                return !HOST.equals(req.getUrl().getHost());
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                return serve(req.getUrl());
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, android.webkit.ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (elegir != null) elegir.onReceiveValue(null);
                elegir = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*");
                try {
                    startActivityForResult(Intent.createChooser(i, "Elegir una foto"), REQ_FOTO);
                } catch (Exception e) {
                    elegir = null;
                    return false;
                }
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(this), "PaseNativo");
        loadApp();
        Avisos.programar(this);
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        leerIr(i);
        js("window.__onResume && window.__onResume()");
    }

    /** Un aviso puede pedir abrir una pantalla (el pase, el conteo o las temperaturas). */
    private void leerIr(Intent i) {
        String t = i == null ? null : i.getStringExtra("ir");
        if (t != null && t.matches("turno|conteo|pase|mas|mod:[a-z]+")) irA = t;
    }

    boolean puedeAvisar() {
        if (Build.VERSION.SDK_INT < 33) return true;
        return checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) == android.content.pm.PackageManager.PERMISSION_GRANTED;
    }

    void pedirAvisos() {
        main.post(() -> { if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS}, 9); });
    }

    @Override
    public void onRequestPermissionsResult(int req, String[] perms, int[] res) {
        super.onRequestPermissionsResult(req, perms, res);
        js("window.__onPermiso && window.__onPermiso(" + puedeAvisar() + ")");
    }

    /** Imprimir o guardar en PDF una planilla o un reporte. */
    void imprimir(String html, String nombre) {
        main.post(() -> {
            WebView w = new WebView(this);
            w.getSettings().setJavaScriptEnabled(false);
            w.setWebViewClient(new WebViewClient() {
                @Override
                public void onPageFinished(WebView v, String url) {
                    android.print.PrintManager pm = (android.print.PrintManager) getSystemService(PRINT_SERVICE);
                    android.print.PrintAttributes at = new android.print.PrintAttributes.Builder()
                            .setMediaSize(android.print.PrintAttributes.MediaSize.ISO_A4.asLandscape()).build();
                    if (pm != null) pm.print(nombre, v.createPrintDocumentAdapter(nombre), at);
                }
            });
            impresion = w; // que no se pierda mientras se imprime
            w.loadDataWithBaseURL(null, html, "text/html", "utf-8", null);
        });
    }

    void loadApp() {
        webOk = false;
        main.post(() -> web.loadUrl("https://" + HOST + "/index.html"));
        if (Updater.activeWebDir(this) != null) {
            main.postDelayed(() -> {
                if (!webOk && Updater.activeWebDir(this) != null) {
                    Updater.rollback(this);
                    toast("La actualización de pantallas falló; volví a la versión anterior");
                    loadApp();
                }
            }, 12000);
        }
    }

    void webReady() { webOk = true; }

    private WebResourceResponse serve(Uri uri) {
        if (!HOST.equals(uri.getHost())) {
            return new WebResourceResponse("text/plain", "utf-8", 403, "Bloqueado", null, new java.io.ByteArrayInputStream(new byte[0]));
        }
        String path = uri.getPath() == null || uri.getPath().equals("/") ? "/index.html" : uri.getPath();
        if (path.contains("..")) return null;
        String mime = mime(path);
        try {
            java.io.File dir = Updater.activeWebDir(this);
            InputStream in;
            if (dir != null && new java.io.File(dir, path).isFile()) in = Updater.open(new java.io.File(dir, path));
            else in = getAssets().open("www" + path);
            WebResourceResponse r = new WebResourceResponse(mime, mime.startsWith("text") || mime.contains("javascript") ? "utf-8" : null, in);
            java.util.Map<String, String> h = new java.util.HashMap<>();
            h.put("Cache-Control", "no-store");
            h.put("Content-Security-Policy", "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'none'; frame-src 'none'");
            r.setResponseHeaders(h);
            return r;
        } catch (Exception e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "No existe", null, new java.io.ByteArrayInputStream(new byte[0]));
        }
    }

    private static String mime(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "application/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".json")) return "application/json";
        return "application/octet-stream";
    }

    /** Revisa GitHub cada 6 horas como mucho; si hay pantallas nuevas, las aplica. */
    void autoUpdate(boolean force) {
        long last = Updater.prefs(this).getLong("ultima", 0);
        if (!force && System.currentTimeMillis() - last < 6 * 3600_000L) return;
        new Thread(() -> {
            org.json.JSONObject r = Updater.check(this);
            if ("pantallas".equals(r.optString("estado"))) {
                toast("Project Mise se actualizó");
                loadApp();
            }
            js("window.__onUpdate && window.__onUpdate(" + org.json.JSONObject.quote(r.toString()) + ")");
        }).start();
    }

    void installUpdate() {
        if (Build.VERSION.SDK_INT >= 26 && !getPackageManager().canRequestPackageInstalls()) {
            toast("Permite que Project Mise instale sus actualizaciones y vuelve a tocar Instalar");
            main.post(() -> {
                try {
                    startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName())));
                } catch (Exception ignored) {}
            });
            return;
        }
        toast("Descargando la versión nueva…");
        new Thread(() -> {
            String r = Updater.installApk(this);
            if (!"ok".equals(r)) toast("No pude descargar la versión nueva. Prueba de nuevo más tarde.");
        }).start();
    }

    /** Compartir el pase: va directo a WhatsApp si está instalado, si no, al menú de compartir. */
    void share(String text) {
        main.post(() -> {
            Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
            for (String pkg : new String[]{"com.whatsapp", "com.whatsapp.w4b"}) {
                try {
                    getPackageManager().getPackageInfo(pkg, 0);
                    startActivity(new Intent(i).setPackage(pkg));
                    return;
                } catch (Exception ignored) {}
            }
            startActivity(Intent.createChooser(i, "Enviar el pase"));
        });
    }

    void compartirImagen() {
        main.post(() -> {
            Intent i = new Intent(Intent.ACTION_SEND).setType("image/png")
                    .putExtra(Intent.EXTRA_STREAM, ImagenProvider.IMAGEN)
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            i.setClipData(android.content.ClipData.newRawUri("horarios", ImagenProvider.IMAGEN));
            startActivity(Intent.createChooser(i, "Compartir los horarios").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
        });
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != REQ_FOTO || elegir == null) return;
        Uri u = res == RESULT_OK && data != null ? data.getData() : null;
        elegir.onReceiveValue(u == null ? null : new Uri[]{u});
        elegir = null;
    }

    @Override
    protected void onResume() {
        super.onResume();
        js("window.__onResume && window.__onResume()");
        autoUpdate(false);
    }

    void js(String code) {
        main.post(() -> { if (web != null) web.evaluateJavascript(code, null); });
    }

    void toast(String msg) {
        main.post(() -> Toast.makeText(this, msg, Toast.LENGTH_LONG).show());
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("window.__back ? window.__back() : false", value -> {
            if (!"true".equals(value)) MainActivity.super.onBackPressed();
        });
    }
}
