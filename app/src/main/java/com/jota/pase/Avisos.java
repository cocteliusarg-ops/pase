package com.jota.pase;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.nio.charset.StandardCharsets;
import java.util.Calendar;
import java.util.Locale;

/**
 * Avisos del turno en el teléfono: temperaturas, conteo y pase de turno.
 * Antes de avisar mira los datos guardados y no molesta si eso ya está hecho.
 */
public class Avisos extends BroadcastReceiver {

    static final String CHANNEL = "turno";
    static final String ACTION = "com.jota.pase.AVISO";

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("avisos", Context.MODE_PRIVATE); }

    static JSONArray lista(Context c) {
        try { return new JSONArray(prefs(c).getString("lista", "[]")); } catch (Exception e) { return new JSONArray(); }
    }

    static void guardar(Context c, String json) {
        try { new JSONArray(json); } catch (Exception e) { return; }
        prefs(c).edit().putString("lista", json).apply();
        programar(c);
    }

    @Override
    public void onReceive(Context c, Intent intent) {
        String a = intent == null ? null : intent.getAction();
        if (ACTION.equals(a)) {
            int i = intent.getIntExtra("i", -1);
            JSONObject av = lista(c).optJSONObject(i);
            if (av != null && av.optBoolean("on", true)) mostrar(c, av, i);
        }
        programar(c); // siempre deja programado el próximo
    }

    static void canal(Context c) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = c.getSystemService(NotificationManager.class);
            if (nm.getNotificationChannel(CHANNEL) == null) {
                NotificationChannel ch = new NotificationChannel(CHANNEL, "Avisos del turno", NotificationManager.IMPORTANCE_HIGH);
                ch.setDescription("Temperaturas, conteo y pase de turno");
                nm.createNotificationChannel(ch);
            }
        }
    }

    /** Programa la alarma del próximo aviso activo. */
    static void programar(Context c) {
        JSONArray l = lista(c);
        Calendar ahora = Calendar.getInstance();
        long mejor = Long.MAX_VALUE; int cual = -1;
        for (int i = 0; i < l.length(); i++) {
            JSONObject a = l.optJSONObject(i);
            if (a == null || !a.optBoolean("on", true)) continue;
            String[] hm = a.optString("hora", "").split(":");
            if (hm.length != 2) continue;
            Calendar t = (Calendar) ahora.clone();
            try {
                t.set(Calendar.HOUR_OF_DAY, Integer.parseInt(hm[0]));
                t.set(Calendar.MINUTE, Integer.parseInt(hm[1]));
            } catch (Exception e) { continue; }
            t.set(Calendar.SECOND, 0); t.set(Calendar.MILLISECOND, 0);
            if (t.getTimeInMillis() <= ahora.getTimeInMillis() + 30_000) t.add(Calendar.DAY_OF_MONTH, 1);
            if (t.getTimeInMillis() < mejor) { mejor = t.getTimeInMillis(); cual = i; }
        }
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        Intent i = new Intent(c, Avisos.class).setAction(ACTION).putExtra("i", cual);
        PendingIntent pi = PendingIntent.getBroadcast(c, 21, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        am.cancel(pi);
        if (cual < 0) return;
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, mejor, pi);
    }

    // ---------- leer los datos guardados por las pantallas ----------

    static JSONObject datos(Context c) {
        File f = new File(c.getFilesDir(), "pase.json");
        if (!f.isFile()) return null;
        try (FileInputStream in = new FileInputStream(f)) {
            byte[] b = new byte[(int) f.length()];
            int n = 0, r;
            while (n < b.length && (r = in.read(b, n, b.length - n)) > 0) n += r;
            return new JSONObject(new String(b, 0, n, StandardCharsets.UTF_8));
        } catch (Exception e) { return null; }
    }

    /** El día de cocina cambia a las 6:00, igual que en las pantallas. */
    static String diaDe(long ts) {
        Calendar d = Calendar.getInstance();
        d.setTimeInMillis(ts - 6 * 3600_000L);
        return String.format(Locale.ROOT, "%04d-%02d-%02d", d.get(Calendar.YEAR), d.get(Calendar.MONTH) + 1, d.get(Calendar.DAY_OF_MONTH));
    }

    static String turnoDe(long ts) {
        Calendar d = Calendar.getInstance();
        d.setTimeInMillis(ts);
        int h = d.get(Calendar.HOUR_OF_DAY);
        return h >= 6 && h < 16 ? "AM" : "PM";
    }

    static void mostrar(Context c, JSONObject av, int id) {
        long ahora = System.currentTimeMillis();
        String hoy = diaDe(ahora), turno = turnoDe(ahora);
        String tipo = av.optString("tipo", "libre");
        String titulo = av.optString("t", "Project Mise"), texto = av.optString("b", "");
        JSONObject d = datos(c);
        if (d != null) {
            try {
                if ("pase".equals(tipo)) {
                    JSONArray ps = d.optJSONArray("pases");
                    if (ps != null) for (int i = 0; i < ps.length(); i++) {
                        JSONObject p = ps.optJSONObject(i);
                        if (p != null && hoy.equals(p.optString("dia")) && turno.equals(p.optString("turno"))) return; // ya lo dejaron
                    }
                } else if ("temp".equals(tipo)) {
                    JSONObject t = d.optJSONObject("temp");
                    JSONArray eq = t == null ? null : t.optJSONArray("equipos");
                    JSONArray le = t == null ? null : t.optJSONArray("lecturas");
                    if (eq == null || eq.length() == 0) return;
                    int faltan = 0;
                    for (int i = 0; i < eq.length(); i++) {
                        String eid = eq.optJSONObject(i).optString("id");
                        boolean ok = false;
                        if (le != null) for (int k = le.length() - 1; k >= 0 && !ok; k--) {
                            JSONObject l = le.optJSONObject(k);
                            ok = l != null && eid.equals(l.optString("eq")) && turno.equals(l.optString("turno")) && hoy.equals(diaDe(l.optLong("ts")));
                        }
                        if (!ok) faltan++;
                    }
                    if (faltan == 0) return;
                    texto = faltan == 1 ? "Falta anotar 1 equipo en este turno." : "Faltan anotar " + faltan + " equipos en este turno.";
                } else if ("conteo".equals(tipo)) {
                    JSONArray cs = d.optJSONArray("conteos");
                    if (cs != null) for (int i = cs.length() - 1; i >= 0; i--) {
                        JSONObject x = cs.optJSONObject(i);
                        if (x != null && turno.equals(x.optString("turno")) && hoy.equals(diaDe(x.optLong("ts")))) return;
                    }
                }
            } catch (Exception ignored) {}
        }
        canal(c);
        Intent open = new Intent(c, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        open.putExtra("ir", "pase".equals(tipo) ? "pase" : "conteo".equals(tipo) ? "conteo" : "temp".equals(tipo) ? "mod:temperaturas" : "turno");
        PendingIntent pi = PendingIntent.getActivity(c, 100 + Math.max(0, id), open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CHANNEL) : new Notification.Builder(c);
        b.setSmallIcon(R.drawable.ic_notif).setContentTitle(titulo).setContentText(texto)
                .setStyle(new Notification.BigTextStyle().bigText(texto))
                .setColor(0xFFCFA75E).setContentIntent(pi).setAutoCancel(true);
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        try { nm.notify(200 + Math.max(0, id), b.build()); } catch (SecurityException ignored) {}
    }
}
