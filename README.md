# Project Mise

Project Mise (antes Pase): app Android de Jota para la cocina: tareas por turno con quién y a qué hora, conteo de porciones con mínimos que crea tareas de producción solas, aviso de faltantes en pleno servicio y pase de turno listo para WhatsApp. La guía es Chispa.

- `app/src/main/assets/www/`: las pantallas (HTML, CSS y JS). Abrir `index.html` en el navegador muestra la app con datos de ejemplo.
- `app/src/main/java/com/jota/pase/`: el armazón Android (WebView, guardado, compartir y actualizaciones).
- `.github/workflows/build-apk.yml`: GitHub arma el APK firmado, firma las pantallas y publica la versión en Releases.
- `llaves/`: llaves de firma cifradas, creadas por GitHub la primera vez. La clave vive en el secreto `FIRMA_CLAVE` del repositorio.

## Actualizaciones
La app revisa la última versión publicada. Si solo cambiaron las pantallas, baja `pantallas.zip`, comprueba su firma con la llave pública incluida en la app y la aplica sin instalar nada. Si cambió el código de Android, ofrece instalar el APK nuevo encima del anterior.
