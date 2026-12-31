package com.jota.pase;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;

/** Entrega, solo para leer, la última imagen que compartiste (por ejemplo, los horarios de la semana). */
public class ImagenProvider extends ContentProvider {

    static final String AUTORIDAD = "com.jota.pase.imagenes";
    static final Uri IMAGEN = Uri.parse("content://" + AUTORIDAD + "/compartir.png");

    static File archivo(android.content.Context c) { return new File(c.getCacheDir(), "compartir.png"); }

    @Override public boolean onCreate() { return true; }

    @Override
    public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        if (!"/compartir.png".equals(uri.getPath()) || getContext() == null || mode.contains("w")) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(archivo(getContext()), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override
    public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
        if (getContext() == null) return null;
        MatrixCursor c = new MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE});
        c.addRow(new Object[]{"horarios.png", archivo(getContext()).length()});
        return c;
    }

    @Override public String getType(Uri uri) { return "image/png"; }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
