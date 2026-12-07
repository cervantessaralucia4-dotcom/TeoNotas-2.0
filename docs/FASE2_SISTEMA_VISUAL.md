# FASE 2 — Sistema Visual, Diseño UI/UX y Navegación (TeoNotas 2.0)

> **Estado:** Primera versión visual navegable implementada en `TeoNotas-2.0/`.  
> **Proyecto base (`apuntes-reuniones/`):** Intacto.

---

## 1. Identidad Visual y Sistema de Temas

Se centralizó todo el sistema de diseño en `css/tokens.css` mediante variables CSS (`--bg-main`, `--bg-surface`, `--color-primary`, `--color-secondary`, `--color-accent`, `--text-primary`, `--text-secondary`, `--border-color`, radios, espaciados y sombras):

- **Tema claro (`[data-theme="light"]`):** `#F7F8FA` / `#FFFFFF` / `#263B57` / `#65758B` / `#C49A62` / `#202938` / `#788394` / `#E5E9EF`.
- **Tema oscuro (`[data-theme="dark"]`):** `#111827` / `#1B2637` / `#8FA9CA` / `#D2AA72` / `#F1F4F8` / `#A6B1C2` / `#344154`.
- **Tema sepia (`[data-theme="sepia"]`):** `#F2E8D5` / `#FAF3E6` / `#70563D` / `#A47B4F` / `#45382D` / `#887764`.
- **Tipografía offline-safe:** `Inter` para interfaz y navegación (`--font-ui`), `Merriweather` para lectura y contenido de notas (`--font-reading`), y `Roboto` como alternativa de compatibilidad (`--font-compat`), sin llamadas externas a CDN que puedan fallar sin conexión.

---

## 2. Arquitectura CSS y JS Modular

### Hojas de estilo (`css/`)
- `tokens.css`: paleta de 3 temas, escalas tipográficas, espaciados, radios, sombras y z-index.
- `base.css`: reset, accesibilidad (`:focus-visible`), utilidades y clases de lectura.
- `components.css`: botones (`.btn-primary`, `.btn-secondary`, `.btn-accent`, `.btn-ghost`, `.btn-danger`, `.btn-icon`), campos (`.input-control`, `.select-control`, `.textarea-control`, `.search-field`), tarjetas (`.card`, `.card-subtle`), encabezados (`.page-header`, `.section-header`), etiquetas/chips (`.badge`, `.chip`), `.save-indicator`, `.dropdown`, `.modal-backdrop`/`.modal-dialog` (bottom-sheet en móvil), `.empty-state`, `.segmented-control`, `.toggle-switch` y `.toast`.
- `layout.css`: shell responsive con barra lateral en escritorio/tablet, cabecera contextual, barra inferior fija de 5 accesos en móvil (`<= 768px`), adaptación `keyboard-open` y `focus-mode`.
- `views.css`: estilos específicos de las 5 pantallas.
- `print.css`: reglas limpias de impresión y exportación PDF.

### Módulos JavaScript (`js/`)
- `js/ui/icons.js`: librería SVG unificada e hidratación automática mediante `hydrateIcons()`.
- `js/core/ui-state.js`: persistencia local de preferencias visuales (`teonotas_v2_ui_prefs`) y nombre opcional (`teonotas_user_name_v1`) sin datos ficticios.
- `js/core/theme-viewport.js`: aplicación dinámica de temas, fuente, tamaño de texto (`13px–24px`), modo enfoque y `visualViewport` móvil.
- `js/ui/components.js`: `ToastManager`, `ModalManager`, `DropdownManager` y `SaveIndicator`.
- `js/bible/bible-catalog.js`: catálogo de los 66 libros canónicos y `getVerseCount()` para la pantalla de consulta bíblica.
- `js/ui/views.js`: `ViewsController` con navegación e interacciones de las 5 pantallas.
- `js/app.js`: inicialización modular.

---

## 3. Pantallas Implementadas

1. **Inicio (`#view-home`):** Saludo por hora del día (personalizable opcionalmente), fecha actual, accesos directos a Nueva nota y Consultar Biblia, contador real de notas guardadas localmente (`0`), accesos a Favoritas/Mis notas/Configuración, estado vacío de notas recientes y plantillas rápidas por tipo de reunión.
2. **Nueva nota (`#view-editor`):** Barra superior con estado de guardado y menú de acciones (enfoque, impresión, limpiar borrador), encabezado de reunión, texto bíblico principal, área amplia de escritura con barra de formato básica, resumen y aplicación personal.
3. **Mis notas (`#view-notes`):** Buscador con botón de limpiar, filtros por categoría, fecha y favoritas, ordenamiento, alternancia tarjetas/filas y estado vacío contextual.
4. **Consultar Biblia (`#view-bible`):** Búsqueda de libros, filtro Hebreas/Griegas/Todos, selección de los 66 libros y capítulos exactos, y navegación Anterior/Siguiente entre capítulos.
5. **Configuración (`#view-settings`):** Cambio visual de temas (claro, oscuro, sepia), selector de fuente y tamaño con vista previa, interruptores de preferencias del editor, acciones de respaldo con modal informativo e información técnica de la app.
