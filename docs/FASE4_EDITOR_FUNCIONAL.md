# FASE 4 — Editor de Notas Funcional (TeoNotas 2.0)

> **Carpeta de trabajo:** `TeoNotas-2.0/`  
> **Proyecto base (`apuntes-reuniones/`):** Intacto.

---

## 1. Módulos del Editor Implementados

- **`js/editor/formatting.js`:**
  - `HistoryStack`: pila acotada de historial (hasta 80 estados) para **Deshacer** (`Ctrl+Z`) y **Rehacer** (`Ctrl+Y` / `Ctrl+Shift+Z`) independiente de las inconsistencias de `execCommand('undo'/'redo')` en móviles/WebViews.
  - `EditorFormattingController`: gestiona formato (`bold`, `italic`, `underline`, `insertUnorderedList`, `insertOrderedList`, `formatBlock` H2/H3/P), preservación de cursor/selección (`saveSelection`/`restoreSelection`), sincronización de estado activo en la barra y pegado seguro sanitizado.
- **`js/editor/note-editor.js`:**
  - `NoteEditorController`: controla las 4 secciones (Encabezado con referencia bíblica libre, Desarrollo, Resumen y Aplicación personal), autoguardado con debounce (`600ms`), guardado manual, *flush* al salir, duplicado independiente y eliminación con confirmación modal.
- **`js/core/sanitize.js`:**
  - `sanitizeRichHtml()`: limpia etiquetas peligrosas (`<script>`, `<iframe>`, `<style>`, `<svg>`, etc.) y atributos de evento (`on*`), preservando formato seguro y acentos/caracteres especiales en español.
- **`js/core/notes-repository.js`:**
  - Añade `duplicateNote(id)` y sanitiza `content` en `normalizeNoteRecord()` manteniendo el repositorio único (`LocalStorageAdapter` sobre `teonotas_app_data_v3`, compatible con v1 y preparado para SQLite).

---

## 2. Estados del Guardado Automático

1. **`idle` (`Listo`):** Estado inicial sin cambios sin guardar.
2. **`pending` (`Cambios pendientes`):** Al escribir o modificar cualquier campo, mientras corre el debounce (`600ms`) para evitar escrituras por cada pulsación.
3. **`saving` (`Guardando...`):** Al ejecutarse la persistencia en `NotesRepository`.
4. **`saved` (`Guardado`):** Persistencia confirmada en `localStorage`.
5. **`error` (`Error al guardar`):** Si falla el almacenamiento (ej. `QuotaExceededError`), mostrando notificación visual al usuario.
