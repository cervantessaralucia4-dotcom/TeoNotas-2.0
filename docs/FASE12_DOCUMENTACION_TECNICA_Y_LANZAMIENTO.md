# FASE 12 — Documentación Técnica y Procedimiento de Lanzamiento (TeoNotas 2.0)

## 1. Tecnologías Utilizadas

- **Frontend / PWA:** HTML5, CSS3 modular (`css/tokens.css`, `base.css`, `components.css`, `layout.css`, `views.css`, `print.css`), JavaScript ES Modules nativo (sin frameworks externos), Service Worker (`sw.js`) y Web Manifest (`manifest.json`).
- **Persistencia:** IndexedDB (`IndexedDBDriver`) en Web/PWA y SQLite nativo (`@capacitor-community/sqlite@9.0.0`) en Android mediante un esquema relacional único de 8 tablas + `schema_migrations`, con migración transaccional idempotente (`MigrationService`).
- **Exportación local:** generadores nativos 100 % offline de **PDF 1.4** (`js/export/pdf-generator.js`) y **Excel OOXML `.xlsx`** (`js/export/xlsx-generator.js` + `zip-store.js`).
- **Empaquetado móvil Android:** **Capacitor 9** (`@capacitor/core@9.2.1`, `@capacitor/cli@9.2.1`, `@capacitor/android@9.2.1`).

## 2. Arquitectura General y Dependencias Principales

- **Capa Core (`js/core/`):** `EventBus`, `NotesRepository`, `CollectionsRepository`, `UIState`, `PlatformBridge`, `ThemeViewportController` y motores de persistencia en `js/core/storage/`.
- **Motor Bíblico TNM (`js/bible/`):** catálogo de 66 libros, normalizador, analizador, validador, historial y enlaces oficiales a `jw.org`.
- **Editor y Biblioteca (`js/editor/`, `js/ui/`):** `NoteEditorController`, `EditorFormattingController`, `BibleReferenceHighlighter`, `LibraryViewController`, `BibleViewController`, `ExportModalController`.
- **Plugins Android instalados:**
  - `@capacitor-community/sqlite` (`^9.0.0`)
  - `@capacitor/app` (`^9.0.3`)
  - `@capacitor/browser` (`^9.0.3`)
  - `@capacitor/filesystem` (`^9.0.0`)
  - `@capacitor/keyboard` (`^9.0.0`)
  - `@capacitor/share` (`^9.0.3`)
  - `@capacitor/status-bar` (`^9.0.4`)

## 3. Configuración de Capacitor y Android

- **Archivo `capacitor.config.json`:** `appId: "com.teonotas.app"`, `appName: "TeoNotas"`, `webDir: "www"`, `webContentsDebuggingEnabled: false`, `StatusBar.overlaysWebView: false`, `Keyboard.resize: "native"`.
- **Versionado (`android/app/build.gradle`):** `minSdkVersion 26`, `compileSdkVersion 37`, `targetSdkVersion 37`, `versionCode 1`, `versionName "2.0.0"`, `minifyEnabled true`, `shrinkResources true`.
- **Seguridad Android (`AndroidManifest.xml`):** `android:allowBackup="false"`, permiso único `android.permission.INTERNET`, `FileProvider` restringido en `res/xml/file_paths.xml`.

## 4. Procedimiento para Compilar y Generar Nuevas Versiones

1. **Actualizar archivos web y sincronizar Android:**
   ```bash
   cd TeoNotas-2.0
   npm run cap:sync
   ```
2. **Incrementar versión para futuras actualizaciones en Google Play** (en `package.json` y `android/app/build.gradle`):
   - Incrementar `versionCode` en `+1` (`2`, `3`, ... — obligatorio e irreversible en Play Store).
   - Actualizar `versionName` (ej. `"2.0.1"`, `"2.1.0"`).
3. **Compilar APK de lanzamiento y AAB:**
   ```bat
   cd android
   gradlew.bat assembleRelease
   gradlew.bat bundleRelease
   ```
4. **Ubicación exacta de los artefactos generados:**
   - **APK Debug:** `TeoNotas-2.0/android/app/build/outputs/apk/debug/app-debug.apk`
   - **APK Release:** `TeoNotas-2.0/android/app/build/outputs/apk/release/app-release.apk` (o `app-release-unsigned.apk` si no hay firma configurada)
   - **AAB Release (Google Play):** `TeoNotas-2.0/android/app/build/outputs/bundle/release/app-release.aab`

## 5. Procedimiento de Firma y Protección de Claves

1. **Nunca guardar archivos `.jks`, `.keystore` ni contraseñas dentro del repositorio.** (`.gitignore` excluye `*.keystore`, `*.jks` y `keystore.properties`).
2. **Generar tu keystore oficial de lanzamiento en una carpeta privada segura (con copia de respaldo offline):**
   ```bat
   keytool -genkey -v -keystore C:\ruta-privada\teonotas-upload-key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias teonotas
   ```
3. **Inyectar credenciales al compilar** usando variables de entorno (`TEONOTAS_STORE_FILE`, `TEONOTAS_STORE_PASSWORD`, `TEONOTAS_KEY_ALIAS`, `TEONOTAS_KEY_PASSWORD`) o un archivo local no versionado `TeoNotas-2.0/android/keystore.properties`.
4. **Actualizaciones futuras:** conservar exactamente el **mismo keystore y alias** (o activar *Play App Signing* en Google Play Console usando el certificado como *Upload Key*); si pierdes la clave sin *Play App Signing*, Google Play no permitirá publicar actualizaciones sobre el mismo `com.teonotas.app`.

## 6. Recomendaciones de Mantenimiento

- Ejecutar siempre `npm run cap:sync` tras cualquier edición de HTML/CSS/JS antes de abrir Android Studio o compilar Gradle.
- Mantener la batería de pruebas (`scratch/validate-v2.mjs` y `test-fase3..12.mjs`) y `npm audit` antes de cada nuevo `versionCode`.
- En futuras versiones con cambios de esquema SQLite, añadir el paso incremental correspondiente en `SQLITE_UPGRADES` incrementando `DB_VERSION` en `js/core/storage/database-schema.js` sin borrar datos del usuario.
