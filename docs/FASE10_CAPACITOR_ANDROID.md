# FASE 10 — Integración Android con Capacitor (TeoNotas 2.0)

## 1. Diagnóstico e Integración Realizada

TeoNotas 2.0 opera como PWA de ES Modules puros sin bundler (`index.html`, `css/*.css`, `js/**/*.js`). Para integrarlo limpiamente en Android con Capacitor 9 sin reescribir la app ni duplicar bases de datos:

- Se incorporó un empaquetado web mínimo (`scripts/build-web.mjs` -> `www/`) que copia únicamente los archivos estáticos de producción (`index.html`, `manifest.json`, `sw.js`, `assets/`, `css/`, `js/`), manteniendo fuera `node_modules/`, `android/` y `docs/`.
- Se instalaron dependencias alineadas en Capacitor 9 (`@capacitor/core@9.2.1`, `@capacitor/cli@9.2.1`, `@capacitor/android@9.2.1`, `@capacitor-community/sqlite@9.0.0`, `@capacitor/app@9.0.3`, `@capacitor/browser@9.0.3`, `@capacitor/filesystem@9.0.0`, `@capacitor/keyboard@9.0.0`, `@capacitor/share@9.0.3`, `@capacitor/status-bar@9.0.4`).
- Se generó el proyecto nativo en `android/` con paquete `com.teonotas.app` y nombre `TeoNotas`.

## 2. Almacenamiento y Funcionalidades Nativas

- **SQLite nativo (`js/core/storage/sqlite-driver.js`):** adaptado al API real de `@capacitor-community/sqlite@9.0.0` (`addUpgradeStatement`, `createConnection`, `isDBOpen`, `open`, `execute('PRAGMA foreign_keys = ON;')`, `beginTransaction`, `run(..., transaction: false)`, `query`, `commitTransaction`, `rollbackTransaction`), preservando el esquema de 8 tablas + migraciones y la migración segura desde Web.
- **Exportación PDF y Excel en Android (`js/core/platform.js`):** `saveAndShareFile()` guarda en `Documents/TeoNotas/<archivo>` (con respaldo seguro en `Directory.DATA` si aplica) y abre `@capacitor/share` mediante `FileProvider` (`res/xml/file_paths.xml`).
- **Navegación, Teclado y Barra de Estado:**
  - Botón Atrás físico (`ViewsController` + `@capacitor/app`): cierra modales/menús, guarda el borrador pendiente (`editor.flush()`) al salir de una nota, vuelve a Inicio desde secciones secundarias y minimiza la app desde Inicio (`minimizeApp()`).
  - Teclado (`ThemeViewportController` + `@capacitor/keyboard` + `adjustResize` en `AndroidManifest.xml`): ajusta la altura visible y desplaza el campo activo sin tapar botones ni perder el cursor.
  - Barra de estado (`StatusBar`): colores sincronizados con temas claro, oscuro y sepia sin solapar el WebView (`overlaysWebView: false`).
- **Permisos y Seguridad:** `AndroidManifest.xml` solicita únicamente `android.permission.INTERNET` (necesario para abrir pasajes oficiales en `jw.org` mediante Chrome Custom Tabs / `@capacitor/browser`), sin permisos de contactos, cámara ni ubicación.

## 3. Guía para Ejecutar, Depurar y Generar APK / AAB

### A. Sincronizar cambios web hacia Android
Cada vez que edites `index.html`, `css/` o `js/`:
```bash
npm run cap:sync
```

### B. Abrir en Android Studio y ejecutar en emulador o dispositivo
```bash
npm run cap:open
```
1. En Android Studio, espera a que Gradle finalice la sincronización.
2. Selecciona un emulador (por ejemplo `Pixel_6`) o un teléfono físico con Depuración USB activada y pulsa **Run (`Shift + F10`)**.

### C. Generar APK de depuración (Debug APK)
- **Desde Android Studio:** menú `Build -> Build Bundle(s) / APK(s) -> Build APK(s)`.
- **Desde terminal** (dentro de `TeoNotas-2.0/android`):
  ```bat
  gradlew.bat assembleDebug
  ```
- **Ubicación del APK generado:**
  `TeoNotas-2.0/android/app/build/outputs/apk/debug/app-debug.apk`

### D. Configurar firma de lanzamiento y generar APK Release / AAB (Google Play)
1. **Crear keystore privado FUERA del código fuente** (nunca subir `.jks` ni contraseñas al repositorio; `.gitignore` ya bloquea `*.keystore`, `*.jks` y `keystore.properties`):
   ```bat
   keytool -genkey -v -keystore C:\ruta-segura\teonotas-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias teonotas
   ```
2. **Crear `TeoNotas-2.0/android/keystore.properties` (local, sin versionar):**
   ```properties
   storeFile=C:/ruta-segura/teonotas-release.jks
   storePassword=TU_CLAVE_STORE
   keyAlias=teonotas
   keyPassword=TU_CLAVE_ALIAS
   ```
3. Cargar `keystore.properties` en `signingConfigs { release { ... } }` dentro de `android/app/build.gradle` cuando vayas a firmar.
4. **Generar Android App Bundle (`.aab`) para Google Play:**
   - En Android Studio: `Build -> Generate Signed Bundle / APK... -> Android App Bundle`.
   - O vía Gradle: `gradlew.bat bundleRelease` -> `android/app/build/outputs/bundle/release/app-release.aab`.
   - APK Release firmado: `gradlew.bat assembleRelease` -> `android/app/build/outputs/apk/release/app-release.apk`.
