# FASE 11 — Auditoría Integral, Optimización y Seguridad (TeoNotas 2.0)

## 1. Hallazgos y Correcciones de Seguridad

1. **`server.js` (ESM y endurecimiento HTTP local):**
   - Tenía sintaxis CommonJS (`require`) incompatible con `"type": "module"` en `package.json`, `decodeURI` sin `try/catch` y validación de recorrido de directorios sin separador final (`startsWith(dir)`).
   - **Solución:** migrado a ES Modules (`node:http`, `node:fs`, `node:path`), validado `decodeURIComponent` con respuesta `400`, bloqueado path traversal con `ROOT_WITH_SEP` (`403`), enlazado a `127.0.0.1` y añadidos encabezados `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` y `Referrer-Policy: no-referrer`.
2. **Privacidad en Android (`AndroidManifest.xml`):**
   - Cambiado `android:allowBackup="true"` a `android:allowBackup="false"` para evitar copias no cifradas automáticas de la base SQLite privada mediante ADB/respaldo en la nube.
   - Confirmado permiso único `INTERNET` (sin contactos, cámara ni ubicación).
3. **Validación de colores en colecciones (`collections-repository.js` y `note-card.js`):**
   - Incorporadas `sanitizeCollectionColor()` y `safeHexColor()` (`/^#[0-9a-f]{3,8}$/i`) para impedir inyección CSS mediante colores de carpetas/categorías manipulados.
4. **Auditoría de dependencias (`npm audit`):**
   - `0` vulnerabilidades reportadas (`info: 0`, `low: 0`, `moderate: 0`, `high: 0`, `critical: 0` sobre 124 paquetes).

## 2. Optimizaciones de Rendimiento Aplicadas

1. **Resaltado incremental de referencias (`js/editor/reference-highlighter.js`):**
   - Corregido `getProcessableBlocks()` para cubrir también elementos `<li>` dentro de listas `<ul>`/`<ol>` mezcladas con párrafos.
   - Añadida memoización por bloque (`_lastHighlightText`) para omitir en $O(1)$ los párrafos no modificados al escribir en notas largas.
2. **Caché de búsqueda y eliminación de lecturas duplicadas (`js/core/notes-repository.js`):**
   - Añadida `searchIndexCache` por nota (invalidada en mutaciones) para evitar repetir `stripHtml()` y normalización completa en cada pulsación durante búsquedas.
   - `RelationalNotesAdapter.readAll()` evita re-sanitizar registros ya normalizados al leer en caché.
   - `getStats(preloadedNotes)` reutiliza las notas ya cargadas por el Dashboard sin volver a leer ni reordenar la lista.
3. **Renderizado diferido entre vistas (`views.js`, `library-view.js`, `bible-view.js`):**
   - Agregado debounce de `140 ms` en la búsqueda rápida del Dashboard (`#home-search-input`).
   - Cuando el usuario escribe en el editor, las vistas ocultas (`Home`, `Mi biblioteca`, `Consultar Biblia`) se marcan como pendientes y solo reconstruyen su DOM al activarse, eliminando reconstrucciones innecesarias durante el auto-guardado.
