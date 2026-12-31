package com.jota.pase;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.webkit.JavascriptInterface;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;

/** Lo que las pantallas le piden a Android. */
final class Bridge {
    private final MainActivity act;
    private final File copia;

    Bridge(MainActivity a) {
        act = a;
        copia = new File(a.getFilesDir(), "pase.json");
    }

    /** Copia de seguridad de los datos en la memoria privada de la app (además del almacenamiento de las pantallas). */
    @JavascriptInterface
    public synchronized void save(String json) {
        if (json == null || json.length() > 20_000_000) return;
        File tmp = new File(copia.getPath() + ".tmp");
        try (FileOutputStream o = new FileOutputStream(tmp)) {
            o.write(json.getBytes(StandardCharsets.UTF_8));
            o.getFD().sync();
        } catch (Exception e) { return; }
        //noinspection ResultOfMethodCallIgnored
        tmp.renameTo(copia);
    }

    @JavascriptInterface
    public synchronized String load() {
        if (!copia.isFile()) return "";
        try (FileInputStream in = new FileInputStream(copia)) {
            byte[] b = new byte[(int) copia.length()];
            int n = 0, r;
            while (n < b.length && (r = in.read(b, n, b.length - n)) > 0) n += r;
            return new String(b, 0, n, StandardCharsets.UTF_8);
        } catch (Exception e) { return ""; }
    }

    @JavascriptInterface public void share(String text) { act.share(text == null ? "" : text); }

    @JavascriptInterface
    public void copy(String text) {
        ClipboardManager cm = (ClipboardManager) act.getSystemService(Context.CLIPBOARD_SERVICE);
        if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("Pase", text == null ? "" : text));
    }

    @JavascriptInterface public void webReady() { act.webReady(); }
    @JavascriptInterface public void checkUpdate() { act.autoUpdate(true); }
    @JavascriptInterface public void installUpdate() { act.installUpdate(); }
    @JavascriptInterface public String pendingApk() { return Updater.prefs(act).getString("apkVersion", ""); }
    @JavascriptInterface public String version() { return Updater.appVersion(act) + " · pantallas " + Updater.webRun(act); }
    @JavascriptInterface public void setAvisos(String json) { Avisos.guardar(act, json); }
    @JavascriptInterface public boolean canNotify() { return act.puedeAvisar(); }
    @JavascriptInterface public void askNotify() { act.pedirAvisos(); }
    @JavascriptInterface
    public void probarAviso(String json) {
        try { Avisos.mostrar(act, new org.json.JSONObject(json).put("tipo", "libre"), 99); } catch (Exception ignored) {}
    }
    @JavascriptInterface public void imprimir(String html, String nombre) { act.imprimir(html, nombre == null ? "Project Mise" : nombre); }
    /** Recibe una imagen como data:image/png;base64,... y abre el menú de compartir. */
    @JavascriptInterface
    public void compartirImagen(String dataUrl) {
        try {
            int coma = dataUrl == null ? -1 : dataUrl.indexOf(',');
            if (coma < 0 || !dataUrl.startsWith("data:image/png;base64")) return;
            byte[] b = android.util.Base64.decode(dataUrl.substring(coma + 1), android.util.Base64.DEFAULT);
            if (b.length > 15_000_000) return;
            try (FileOutputStream o = new FileOutputStream(ImagenProvider.archivo(act))) { o.write(b); }
            act.compartirImagen();
        } catch (Exception e) { act.toast("No pude preparar la imagen"); }
    }

    @JavascriptInterface public String irA() { String t = act.irA; act.irA = ""; return t; }

    @JavascriptInterface public void vibrate(double ms) {
        try {
            android.os.Vibrator v = (android.os.Vibrator) act.getSystemService(Context.VIBRATOR_SERVICE);
            if (v != null) v.vibrate(android.os.VibrationEffect.createOneShot((long) Math.max(1, Math.min(200, ms)), android.os.VibrationEffect.DEFAULT_AMPLITUDE));
        } catch (Exception ignored) {}
    }
}
