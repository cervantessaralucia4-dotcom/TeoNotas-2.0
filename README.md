<div align="center">

<img src="assets/icon-192.png" alt="TeoNotas Logo" width="88" height="88" />

# TeoNotas 2.0 — App Android

**Tu cuaderno digital sereno, privado y 100 % offline para reuniones, discursos, asambleas y estudio bíblico personal.**

`v2.0.0` · `com.teonotas.app` · **Android Nativo (Capacitor 9 + SQLite)** · **66 Libros TNM** · **Exportación PDF y Excel Offline** · **© 2026 Sara Cervantes**

<br />

<img src="docs/play-store/feature-graphic-1024x500.png" alt="Banner TeoNotas 2.0" width="760" />

</div>

---

## ¿Qué es TeoNotas 2.0?

**TeoNotas 2.0** es una aplicación nativa para **Android** (compilada con **Capacitor 9** sobre HTML5, CSS3 modular y JavaScript ES Modules puro, sin frameworks externos) diseñada para acompañar cada reunión y sesión de estudio sin distracciones ni dependencia de Internet.

> [!NOTE]
> **Arquitectura de dos proyectos:** este repositorio (`TeoNotas-2.0`) está dedicado exclusivamente a la **aplicación Android instalable (`.apk` / `.aab` para Google Play)**. La versión **Web / PWA** (desplegada en Vercel para navegador e iPhone/iPad) se mantiene de forma independiente en `apuntes-reuniones` (`TeoNotas`).

---

## Vistas reales de la aplicación (`app-release.apk`)

| Inicio y SQLite | Mi biblioteca | Consultar Biblia (TNM) | Editor estructurado |
| :---: | :---: | :---: | :---: |
| <img src="docs/play-store/screenshots/01-inicio.png" alt="Inicio TeoNotas" width="190" /> | <img src="docs/play-store/screenshots/02-biblioteca.png" alt="Biblioteca TeoNotas" width="190" /> | <img src="docs/play-store/screenshots/03-biblia.png" alt="Consultar Biblia TNM" width="190" /> | <img src="docs/play-store/screenshots/04-editor.png" alt="Editor de notas" width="190" /> |

---

## Lo que puedes hacer en TeoNotas

| Módulo | Qué ofrece |
| :--- | :--- |
| **Dashboard de Inicio** | Saludo dinámico según la hora, fecha en español, estado del almacenamiento **SQLite**, accesos rápidos, buscador instantáneo, estadísticas reales y notas recientes. |
| **Editor en 4 Secciones** | **1) Encabezado** (título, tipo de reunión, orador, fecha, ubicación, texto base) · **2) Desarrollo** con formato (negrita, cursiva, subrayado, listas, deshacer/rehacer) · **3) Resumen** · **4) Aplicación personal**, con autoguardado continuo. |
| **Citas Bíblicas Automáticas** | Detecta y valida sin conexión citas de los **66 libros** (`Mateo 5:3`, `Salmos 23`, `1 Corintios 13:4-7`, `Mt. 5:3`, `mateo:5:3`), resaltándolas visualmente sin alterar el texto guardado. |
| **Consulta Bíblica (TNM 2019)** | Selector de 66 libros, buscador directo por referencia e historial local. Enlaza con la edición oficial y de estudio de la *Traducción del Nuevo Mundo (rev. 2019)* en `jw.org` cuando hay Internet, sin almacenar ni redistribuir texto protegido. |
| **Mi Biblioteca** | Carpetas con color, categorías personalizadas, etiquetas múltiples, favoritos, tarjetas o filas y búsqueda avanzada insensible a mayúsculas y tildes. |
| **Exportación PDF y Excel** | Genera archivos **PDF 1.4** y libros **Excel (`.xlsx`)** 100 % offline desde una nota, selección múltiple, carpeta o favoritas, guardando y compartiendo mediante el menú nativo de Android. |
| **Temas y Ergonomía** | Temas **Claro**, **Oscuro** y **Sepia**, tipografías *Inter*, *Merriweather* y *Roboto*, ajuste de tamaño de lectura, manejo del botón *Atrás* y adaptación automática al teclado virtual. |

---

## Stack técnico y plugins nativos

| Capa | Tecnología |
| :--- | :--- |
| **Interfaz y lógica** | HTML5, CSS3 modular (variables de diseño) y JavaScript ES Modules puro |
| **Empaquetado móvil** | **Capacitor 9.2.1** (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`) |
| **Base de datos** | **SQLite nativo** (`@capacitor-community/sqlite`) con 8 tablas relacionales + migraciones; fallback `IndexedDB` en vista previa web |
| **Plugins Capacitor** | `@capacitor/app`, `@capacitor/browser`, `@capacitor/filesystem`, `@capacitor/keyboard`, `@capacitor/share`, `@capacitor/status-bar` |
| **Documentos offline** | Generadores nativos en JS de **PDF 1.4** y **OOXML `.xlsx` / ZIP** sin librerías externas |

<details>
<summary><strong>Ver estructura completa del proyecto</strong></summary>

```text
TeoNotas-2.0/
├── index.html                  # Documento principal SPA
├── manifest.json               # Metadatos y paleta de la aplicación
├── sw.js                       # Service Worker para caché local de activos
├── server.js                   # Servidor HTTP local seguro (solo vista previa de desarrollo)
├── iniciar.bat                 # Arranque rápido de vista previa en Windows
├── package.json                # Scripts y dependencias Capacitor 9
├── capacitor.config.json       # Configuración de producción (com.teonotas.app)
├── scripts/
│   └── build-web.mjs           # Empaquetado limpio de producción hacia www/
├── assets/                     # Iconos PNG (192x192, 512x512, apple-touch-icon)
├── css/                        # tokens.css, base.css, components.css, layout.css, views.css, print.css
├── js/
│   ├── app.js                  # Arranque, migración e integración Capacitor
│   ├── bible/                  # Catálogo (66 libros), normalizador, parser, validador, TNM e historial
│   ├── core/                   # EventBus, repositorios, PlatformBridge, sanitización y UIState
│   │   └── storage/            # Esquema SQL, drivers SQLite/IndexedDB, StorageEngine y MigrationService
│   ├── editor/                 # Controlador del editor, formato y resaltado no destructivo de citas
│   ├── export/                 # Generadores offline PDF 1.4, XLSX y ZIP
│   └── ui/                     # Vistas, componentes, tarjetas, biblioteca, Biblia y modales
├── android/                    # Proyecto nativo Android Studio / Gradle
└── docs/                       # Documentación técnica (Fases 1–12) y recursos de Google Play
```

</details>

---

## Compilación y desarrollo Android

### Requisitos
- **Node.js** (v18 o superior)
- **Android Studio / Android SDK** + **JDK 17+** (incluye JDK 21 en Android Studio)

### 1. Instalar dependencias y sincronizar con Android
```bash
cd TeoNotas-2.0
npm install
npm run cap:sync
```

> [!TIP]
> Si quieres previsualizar rápidamente cambios de diseño en el navegador antes de compilar en Android, ejecuta `npm start` (o `iniciar.bat`) y abre `http://127.0.0.1:3000`.

### 2. Abrir en Android Studio o compilar APK / AAB
```bash
# Abrir proyecto nativo en Android Studio
npm run cap:open
```

```bat
cd TeoNotas-2.0\android

:: APK de depuración
gradlew.bat assembleDebug

:: APK y AAB de lanzamiento (Release con ProGuard/R8)
gradlew.bat assembleRelease
gradlew.bat bundleRelease
```

| Artefacto | Ruta generada |
| :--- | :--- |
| **APK Debug** | `android/app/build/outputs/apk/debug/app-debug.apk` |
| **APK Release** | `android/app/build/outputs/apk/release/app-release.apk` |
| **AAB Release (Google Play)** | `android/app/build/outputs/bundle/release/app-release.aab` |

> [!IMPORTANT]
> **Firma de lanzamiento segura:** nunca guardes `.jks`, `.keystore` ni `keystore.properties` dentro de Git (están bloqueados en `.gitignore`). Configura tus credenciales de firma por variables de entorno (`TEONOTAS_STORE_FILE`, `TEONOTAS_STORE_PASSWORD`, `TEONOTAS_KEY_ALIAS`, `TEONOTAS_KEY_PASSWORD`) o mediante `android/keystore.properties` local fuera del repositorio.

---

## Privacidad y documentación

- **100 % privada y local:** sin cuentas, sin nube propia, sin analíticas y `android:allowBackup="false"`.
- **Permiso mínimo en manifiesto:** `android.permission.INTERNET` únicamente para abrir enlaces oficiales a `jw.org` cuando el usuario lo solicita *(las dependencias nativas de SQLite fusionan permisos opcionales de biometría que la app no utiliza)*.
- **Documentación técnica completa:**
  - [Guía técnica y procedimiento de lanzamiento (Fase 12)](docs/FASE12_DOCUMENTACION_TECNICA_Y_LANZAMIENTO.md)
  - [Ficha para Google Play Store](docs/play-store/FICHA_GOOGLE_PLAY.md)
  - [Política de privacidad](docs/play-store/POLITICA_DE_PRIVACIDAD.md)
  - [Guía Capacitor Android](docs/CAPACITOR_ANDROID_GUIA.md) e informes de Fases 1–11 en [`docs/`](docs/)

---

## Autoría, propiedad y licencia

- **Autora y propietaria:** **Sara Cervantes** (`@cervantessaralucia4-dotcom`)
- **Derechos:** **Copyright © 2026 Sara Cervantes. Todos los derechos reservados.**
- El código fuente, diseño, arquitectura y compilados de **TeoNotas 2.0** pertenecen exclusivamente a su autora y no cuentan con licencia de redistribución ni republicación por terceros sin permiso expreso. Consulta el archivo completo en [LICENSE](LICENSE).
