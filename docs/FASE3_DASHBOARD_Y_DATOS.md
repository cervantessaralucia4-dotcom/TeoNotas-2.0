# FASE 3 — Dashboard Funcional y Persistencia Local (TeoNotas 2.0)

> **Carpeta de trabajo:** `TeoNotas-2.0/`  
> **Proyecto base (`apuntes-reuniones/`):** Intacto.

---

## 1. Arquitectura de Datos Implementada

- **`js/core/notes-repository.js`:**
  - Fuente única de almacenamiento local mediante `LocalStorageAdapter` sobre `teonotas_app_data_v3` (retrocompatible con notas previas de v1 mediante `normalizeNoteRecord()`).
  - Modelo de nota v2 completo: `id`, `title`, `meetingType`, `speaker`, `meetingDate`, `location`, `mainBibleText`, `content`, `summary`, `personalApplication`, `references`, `isFavorite`, `createdAt`, `updatedAt`.
  - Gestión explícita de errores de lectura/escritura y `QuotaExceededError`.
- **`js/core/event-bus.js`:** Sincronización automática entre Dashboard, Editor y Biblioteca cuando cambian notas o favoritos.
- **`js/core/meeting-types.js`:** Catálogo centralizado de tipos de reunión.
- **`js/core/sanitize.js`:** `escapeHtml()`, `stripHtml()`, `normalizeText()`, `generateNoteId()` y formateadores de fechas en español.

---

## 2. Funcionalidades del Dashboard (`#view-home`)

- **Encabezado dinámico:** Saludo automático según la hora del día (con actualización periódica y al recuperar visibilidad), fecha actual en español, insignia `TeoNotas 2.0`, estado de almacenamiento local (`Local activo · X KB`) y acceso directo a Configuración.
- **Acción principal *Nueva nota*:** Genera ID único, crea nota vacía con fecha actual, la guarda en el repositorio, abre el editor y conserva automáticamente cualquier dato escrito al regresar al Dashboard (`flushPendingEditorSave()` al cambiar de vista o cerrar pestaña).
- **Accesos rápidos:** *Nueva nota*, *Mis notas*, *Consultar Biblia* y *Favoritos* (abre la biblioteca filtrada por favoritas).
- **Estadísticas en tiempo real:** Total de notas, notas del mes actual, notas favoritas y última nota modificada.
- **Buscador rápido local:** Filtra por título, contenido en texto plano, tipo de reunión y referencias bíblicas, mostrando resultados directos con apertura en editor y control de favorito.
- **Notas recientes y favoritos:** Listado ordenado por `updatedAt` descendente con extracto limpio, fecha, tipo de reunión, botón directo de favorito y estado vacío cuando no hay apuntes.
- **Confirmaciones seguras:** Modal `#modal-confirm` (`ModalManager.confirm()`) para acciones importantes como eliminar notas o limpiar campos.
