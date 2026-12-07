# Preparación para Futura Integración Android con Capacitor (TeoNotas 2.0)

> **Estado:** Arquitectura preparada y compatible con Web PWA + futuro empaquetado Android mediante Capacitor, **sin compilación Android todavía**.

---

## 1. Decisiones de Compatibilidad Aplicadas

- **Rutas 100% relativas y sin dependencias CDN externas:** `index.html`, `css/*.css` y `js/**/*.js` operan con rutas relativas y tipografías locales/fallback, compatibles con el origen `https://localhost` / `capacitor://localhost` de Capacitor WebView y con operación **100% offline**.
- **Sin diálogos bloqueantes del navegador:** Se evitaron `window.alert()`, `window.confirm()` y `window.prompt()`; toda interacción usa modales accesibles (`ModalManager`) y notificaciones (`ToastManager`).
- **Capa de abstracción de plataforma (`js/core/platform.js`):**
  - Centraliza `PlatformBridge` para detectar entorno nativo (`isNative()`), barra de estado (`setStatusBarTheme()` → `@capacitor/status-bar`), portapapeles (`copyText()` → `@capacitor/clipboard`), compartir (`shareText()` → `@capacitor/share`), impresión (`printDocument()`) y botón físico Atrás de Android (`registerBackHandler()` → `@capacitor/app`).
- **Persistencia lista para SQLite (`js/core/notes-repository.js`):**
  - `NotesRepository` desacopla la lógica de notas del adaptador de almacenamiento (`LocalStorageAdapter` en web).
  - Incluye el esquema relacional `SQLITE_NOTES_SCHEMA` y los mappers `noteToSQLiteRow()` / `sqliteRowToNote()` para conectar en una fase posterior un `SQLiteAdapter` basado en `@capacitor-community/sqlite` sin cambiar la UI.

---

## 2. Pasos Futuros (cuando la estructura principal esté completa)

1. Inicializar Capacitor apuntando `webDir` a la carpeta raíz de `TeoNotas-2.0` (o carpeta de distribución estática).
2. Instalar plugins nativos opcionales según necesidad: `@capacitor/app`, `@capacitor/status-bar`, `@capacitor/clipboard`, `@capacitor/share`, `@capacitor/filesystem` y `@capacitor-community/sqlite`.
3. Implementar `SQLiteAdapter` implementando el contrato del repositorio y migrar automáticamente las notas existentes en `LocalStorageAdapter` al primer arranque nativo.
4. Añadir `npx cap add android` y compilar APK/AAB en Android Studio cuando todas las fases funcionales estén finalizadas.
