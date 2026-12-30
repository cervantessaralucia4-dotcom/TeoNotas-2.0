# TeoNotas 2.0

**TeoNotas 2.0** (`v2.0.0` · `com.teonotas.app`) es una aplicación web progresiva (PWA) y aplicación Android instalable mediante **Capacitor 9**, diseñada para tomar apuntes organizados durante reuniones, discursos, asambleas y estudio bíblico personal con funcionamiento **100 % offline** para notas, organización y exportación.

El proyecto se desarrolló de forma independiente en `TeoNotas-2.0` tomando como referencia la versión original (`apuntes-reuniones`) sin modificarla.

---

## Funcionalidades principales

- **Dashboard de inicio dinámico:** saludo contextual según la hora del dispositivo, fecha en español, estado real del motor de almacenamiento local, accesos rápidos, buscador instantáneo, estadísticas reales y notas recientes.
- **Editor estructurado en 4 secciones:**
  1. *Encabezado de la nota* (título, tipo de reunión o estudio, predicador/expositor, fecha, ubicación y texto bíblico principal libre).
  2. *Desarrollo* con barra de formato (negrita, cursiva, subrayado, listas con viñetas, listas numeradas, deshacer/rehacer), preservación de cursor y sanitización segura.
  3. *Resumen*.
  4. *Aplicación personal*.
  Incluye guardado automático con indicador de estado (`Guardando...`, `Guardado`, `Cambios pendientes`, `Error al guardar`), duplicación, favoritos y confirmación al eliminar o salir.
- **Reconocimiento automático de referencias bíblicas (offline):** detecta y valida citas en español de los **66 libros** (nombres completos, variantes con o sin tilde, ordinales y abreviaturas como `Mateo 5:3`, `Salmos 23`, `1 Corintios 13:4-7`, `Mt. 5:3`, `mateo:5:3`) mediante capa visual no destructiva, sin alterar el texto guardado del usuario.
- **Consulta bíblica oficial (TNM rev. 2019):** buscador por cita o selector por libro/capítulo, soporte para *Traducción del Nuevo Mundo (revisión de 2019)* y *Edición de estudio* mediante enlaces oficiales a `jw.org` cuando existe conexión, más historial local de consultas. No redistribuye ni almacena textos bíblicos protegidos.
- **Mi biblioteca y organización avanzada:** carpetas con color, categorías personalizables, etiquetas múltiples, favoritos, tarjetas o filas, búsqueda insensible a mayúsculas/acentos y filtros combinables con ordenamiento múltiple.
- **Exportación local a PDF y Excel (`.xlsx`):** genera documentos **PDF 1.4** y libros **Excel OOXML `.xlsx`** completamente offline a partir de una nota, selección múltiple, carpeta, categoría o favoritas, con soporte para descarga web y guardado/compartido nativo en Android.
- **Persistencia local robusta:** arquitectura única mediante repositorio centralizado (`NotesRepository` / `CollectionsRepository`) sobre **IndexedDB** (`teonotas_v2_db`) en Web/PWA y **SQLite nativo** (`@capacitor-community/sqlite`) en Android, con esquema relacional de 8 tablas + migraciones versionadas idempotentes.
- **Diseño adaptable y temas:** temas **Claro**, **Oscuro** y **Sepia** mediante variables CSS, tipografías *Inter*, *Merriweather* y *Roboto*, navegación inferior en móvil y optimización para teclado virtual y áreas seguras en Android.

---

## Stack tecnológico y dependencias

- **Frontend / PWA:** HTML5, CSS3 modular y JavaScript ES Modules nativo (sin frameworks ni librerías externas de UI).
- **Servidor de desarrollo local:** Node.js HTTP estático (`server.js`) con bloqueo de *path traversal* y cabeceras de seguridad (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`).
- **Empaquetado móvil Android:** Capacitor `9.2.1` (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`).
- **Plugins Capacitor instalados:**
  - `@capacitor-community/sqlite` (`^9.0.0`)
  - `@capacitor/app` (`^9.0.3`)
  - `@capacitor/browser` (`^9.0.3`)
  - `@capacitor/filesystem` (`^9.0.0`)
  - `@capacitor/keyboard` (`^9.0.0`)
  - `@capacitor/share` (`^9.0.3`)
  - `@capacitor/status-bar` (`^9.0.4`)

---

## Estructura del proyecto

```text
TeoNotas-2.0/
├── index.html                  # Documento principal SPA / PWA
├── manifest.json               # Manifiesto PWA (TeoNotas, temas e iconos)
├── sw.js                       # Service Worker para funcionamiento offline
├── server.js                   # Servidor HTTP local seguro (127.0.0.1:3000)
├── iniciar.bat                 # Arranque rápido en Windows
├── package.json                # Scripts y dependencias Capacitor
├── capacitor.config.json       # Configuración de producción Capacitor (com.teonotas.app)
├── scripts/
│   └── build-web.mjs           # Copia limpia de producción hacia www/
├── assets/                     # Iconos PNG (192x192, 512x512, apple-touch-icon)
├── css/
│   ├── tokens.css              # Variables de diseño y temas (Claro, Oscuro, Sepia)
│   ├── base.css                # Reset y tipografía base
│   ├── layout.css              # Estructura responsive y navegación
│   ├── components.css          # Botones, tarjetas, modales, etiquetas y toasts
│   ├── views.css               # Vistas de Inicio, Editor, Biblioteca, Biblia y Ajustes
│   └── print.css               # Reglas de impresión
├── js/
│   ├── app.js                  # Arranque, enrutamiento e integración Capacitor
│   ├── bible/                  # Catálogo (66 libros), normalizador, parser, validador, TNM e historial
│   ├── core/                   # EventBus, repositorios, plataforma, sanitización y UI state
│   │   └── storage/            # Esquema SQL, drivers IndexedDB/SQLite, StorageEngine y migración
│   ├── editor/                 # Controlador del editor, formato y resaltado de referencias
│   ├── export/                 # Generadores nativos PDF 1.4, XLSX y ZIP (offline)
│   └── ui/                     # Vistas, componentes, tarjetas, biblioteca, Biblia y modales
├── android/                    # Proyecto nativo Android Studio / Gradle (Capacitor)
└── docs/                       # Documentación por fases (1–12) y recursos de Google Play
    ├── CAPACITOR_ANDROID_GUIA.md
    ├── FASE1_DIAGNOSTICO_Y_ARQUITECTURA.md ... FASE12_DOCUMENTACION_TECNICA_Y_LANZAMIENTO.md
    └── play-store/             # Ficha, Política de privacidad, icono 512px, banner y capturas
```

---

## Ejecución en modo Web / PWA

Requisitos: **Node.js** (v18 o superior recomendado).

```bash
cd TeoNotas-2.0
npm install
npm start
```

Luego abre `http://127.0.0.1:3000` en el navegador (en Windows también puedes usar `iniciar.bat`).

---

## Uso en iPhone / iPad (PWA vía Safari + GitHub Pages)

TeoNotas 2.0 incluye configuración PWA para iOS (`manifest.json`, `apple-touch-icon.png`, metaetiquetas Apple y Service Worker `sw.js` con rutas relativas) y un flujo de publicación automática en `.github/workflows/deploy-pages.yml`.

1. En el repositorio de GitHub (`Settings → Pages`), selecciona **Build and deployment → Source: GitHub Actions**.
2. Tras ejecutarse el workflow, la app quedará disponible por HTTPS en:  
   `https://cervantessaralucia4-dotcom.github.io/TeoNotas-2.0/`
3. Abre esa dirección en **Safari** desde tu iPhone o iPad, pulsa **Compartir** y selecciona **«Agregar a pantalla de inicio»**.
4. Las notas se guardarán localmente en el dispositivo (`IndexedDB`) y la aplicación abrirá y funcionará sin conexión *(recuerda realizar respaldos periódicos en JSON/PDF/Excel desde Ajustes o Biblioteca)*.

---

## Compilación Android y generación de APK / AAB

### 1. Sincronizar activos web con Android

```bash
cd TeoNotas-2.0
npm run cap:sync
```

*(Genera la copia limpia de producción en `www/` con `npm run build:web` y sincroniza el proyecto Android mediante Capacitor).*

Para abrir el proyecto nativo en Android Studio:

```bash
npm run cap:open
```

### 2. Compilar APK de depuración

```bat
cd TeoNotas-2.0\android
gradlew.bat assembleDebug
```

### 3. Compilar APK y AAB de lanzamiento (Release)

No guardes archivos `.jks`, `.keystore` ni `keystore.properties` dentro del repositorio (están excluidos en `.gitignore`). Configura tu firma mediante variables de entorno (`TEONOTAS_STORE_FILE`, `TEONOTAS_STORE_PASSWORD`, `TEONOTAS_KEY_ALIAS`, `TEONOTAS_KEY_PASSWORD`) o un archivo local no versionado `android/keystore.properties`, y ejecuta:

```bat
cd TeoNotas-2.0\android
gradlew.bat assembleRelease
gradlew.bat bundleRelease
```

Los artefactos generados quedan en:
- **APK Debug:** `android/app/build/outputs/apk/debug/app-debug.apk`
- **APK Release:** `android/app/build/outputs/apk/release/app-release.apk`
- **AAB Release (Google Play):** `android/app/build/outputs/bundle/release/app-release.aab`

Consulta la guía completa de actualización de `versionCode`, firma y mantenimiento en [docs/FASE12_DOCUMENTACION_TECNICA_Y_LANZAMIENTO.md](docs/FASE12_DOCUMENTACION_TECNICA_Y_LANZAMIENTO.md).

---

## Privacidad y seguridad

- **Almacenamiento local sin servidores propios:** TeoNotas no requiere cuentas, no envía notas a la nube ni recopila telemetría.
- **Consultas externas:** únicamente abre enlaces oficiales de `jw.org` cuando el usuario decide consultar un pasaje bíblico.
- **Permisos Android:** `AndroidManifest.xml` declara `android.permission.INTERNET` y `android:allowBackup="false"`. (`USE_FINGERPRINT` y `USE_BIOMETRIC` pueden aparecer fusionados en el APK por dependencia de `@capacitor-community/sqlite`, aunque la app no solicita acceso biométrico).
- **Política de privacidad completa:** [docs/play-store/POLITICA_DE_PRIVACIDAD.md](docs/play-store/POLITICA_DE_PRIVACIDAD.md).

---

## Documentación adicional y Google Play

- **Índice técnico completo (Fases 1 a 12):** carpeta [`docs/`](docs/)
- **Guía de integración Android / Capacitor:** [docs/CAPACITOR_ANDROID_GUIA.md](docs/CAPACITOR_ANDROID_GUIA.md)
- **Ficha de Google Play Store:** [docs/play-store/FICHA_GOOGLE_PLAY.md](docs/play-store/FICHA_GOOGLE_PLAY.md)
- **Documentación de lanzamiento:** [docs/FASE12_DOCUMENTACION_TECNICA_Y_LANZAMIENTO.md](docs/FASE12_DOCUMENTACION_TECNICA_Y_LANZAMIENTO.md)

---

## Estado del proyecto

Fases **1 a 12 completadas**. La aplicación web, PWA y los compilados Android Release (`APK` y `AAB` con `minifyEnabled` y `shrinkResources`) se encuentran preparados y verificados para proceder con la firma definitiva del titular y el envío manual a **Google Play Console**.
