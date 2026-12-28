# FASE 8 — Almacenamiento Avanzado, SQLite y Funcionamiento Offline (TeoNotas 2.0)

## 1. Tecnología de Almacenamiento Seleccionada y Evaluación Técnica

- **Web / PWA:** **IndexedDB** (`IndexedDBDriver`, base `teonotas_v2_db` v1) con respaldo automático en `LocalStorage` para entornos restringidos.
- **Android / Capacitor:** **SQLite nativo** mediante el contrato de **`@capacitor-community/sqlite`** (`CapacitorSQLiteDriver`).
- **Por qué no se instaló `node_modules` de `@capacitor-community/sqlite` todavía:**
  - La carpeta `TeoNotas-2.0` funciona aún como PWA estática sin bundler ni proyecto `android/` inicializado (`npx cap add android` pertenece a la fase de empaquetado nativo).
  - Evaluación de requisitos para la compilación Android: `@capacitor-community/sqlite` es compatible con Capacitor 6 (Node 18+) y Capacitor 7 (Node 20+, Android Studio Ladybug, JDK 21), utiliza SQLCipher internamente, requiere apertura asíncrona fuera del hilo principal para evitar ANR, soporta migraciones incrementales vía `addUpgradeStatements()` y transacciones nativas mediante `beginTransaction()` / `commitTransaction()` / `rollbackTransaction()`.
  - El código en `js/core/storage/sqlite-driver.js` implementa exactamente ese contrato de API oficial con consultas parametrizadas (`?`) y `PRAGMA foreign_keys = ON;`.

## 2. Arquitectura Centralizada (Capa de Acceso a Datos)

La interfaz (`views.js`, `note-editor.js`, `library-view.js`, `bible-view.js`) nunca interactúa directamente con IndexedDB ni con SQLite:
- `StorageEngine` (`js/core/storage/storage-engine.js`) selecciona automáticamente `CapacitorSQLiteDriver` en entorno nativo Capacitor o `IndexedDBDriver` en navegador/PWA, mantiene caché hidratada en memoria al iniciar y serializa las escrituras en cola secuencial (`enqueueWrite`) para evitar condiciones de carrera.
- `NotesRepository` (`RelationalNotesAdapter`), `CollectionsRepository`, `BibleHistoryRepository` y `UIState` consumen `StorageEngine` preservando compatibilidad con `LocalStorageAdapter`.

## 3. Estructura Relacional de la Base de Datos (8 Tablas + Migraciones)

Definida en `js/core/storage/database-schema.js`:

1. `notes` (`id` PK, metadatos de reunión, `main_bible_ref`, `main_bible_text`, `content`, `summary`, `personal_application`, `references_json`, `is_favorite`, `folder_id` FK -> `folders(id) ON DELETE SET NULL`, `created_at`, `updated_at`) + índices en `updated_at`, `meeting_date`, `folder_id`, `is_favorite`, `meeting_type`.
2. `folders` (`id` PK, `name`, `color`, `created_at`, `updated_at`) + índice en `name`.
3. `categories` (`id` PK, `name`, `color`, `created_at`, `updated_at`) + índice en `name`.
4. `note_categories` (`note_id` FK CASCADE, `category_id` FK CASCADE, PK compuesta `(note_id, category_id)`).
5. `tags` (`id` PK, `name`, `normalized_name UNIQUE`, `color`, `created_at`).
6. `note_tags` (`note_id` FK CASCADE, `tag_id` FK CASCADE, PK compuesta `(note_id, tag_id)`).
7. `bible_history` (`id` PK, `reference`, `book_id`, `chapter`, `verse_start`, `verse_end`, `verse_label`, `translation`, `edition_label`, `consulted_at`) + índice en `consulted_at`.
8. `app_settings` (`key` PK, `value_json`, `updated_at`).
9. `schema_migrations` (`version` PK, `name`, `applied_at`).

## 4. Sistema de Migración Segura e Idempotente

`MigrationService` (`js/core/storage/migration-service.js`):
1. Detecta notas legadas (`teonotas_app_data_v3`, `v2`, `v1`), colecciones (`teonotas_v2_collections`), historial (`teonotas_v2_bible_history`) y preferencias (`teonotas_v2_ui_prefs`, `teonotas_user_name_v1`).
2. Normaliza IDs, fechas, favoritos y relaciones `note_categories` / `tags` / `note_tags` sin duplicar.
3. Ejecuta la importación dentro de una transacción atómica (`writeAllRelationalSnapshot`).
4. Verifica los registros y conteos leyendo de vuelta del motor destino antes de registrar la migración.
5. **No elimina el `localStorage` previo** y es **idempotente** (re-ejecutar usa upsert por clave primaria sin duplicar). Si la transacción falla, se revierte el destino y la aplicación continúa operativa con el respaldo legado.

## 5. Funcionamiento Offline y Blindaje de Guardado

- **Service Worker (`sw.js`):** pre-cachea toda la shell estática de `TeoNotas-2.0` (`index.html`, `manifest.json`, CSS, JS e iconos) para abrir y trabajar 100% sin conexión en navegador PWA.
- **Consulta bíblica:** el reconocimiento offline de referencias (Fase 5) funciona completamente sin Internet; intentar abrir `jw.org` sin conexión muestra aviso claro al usuario sin romper la nota ni descargar la Biblia completa.
- **Editor (`note-editor.js` + `notes-repository.js`):** evita escrituras redundantes mediante huella del payload, protege frente a sobrescritura concurrente con `_loadedUpdatedAt` y conserva los cambios pendientes en pantalla si ocurre un error de almacenamiento.

## 6. Preparación para Futuras Copias de Seguridad

`StorageEngine.exportRelationalSnapshot()` entrega una instantánea JSON íntegra y coherente de las tablas relacionales (`notes`, `folders`, `categories`, `note_categories`, `tags`, `note_tags`, `bible_history`, `app_settings`), lista para conectarse en la siguiente fase con exportación/importación de archivos JSON y `@capacitor/filesystem`.
