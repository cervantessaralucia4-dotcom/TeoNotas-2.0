# FASE 1 — Diagnóstico Técnico, Arquitectura y Plan de Migración (TeoNotas 2.0)

> **Proyecto base analizado:** `apuntes-reuniones/` (repositorio TeoNotas original, sin modificaciones).  
> **Carpeta destino:** `TeoNotas-2.0/`

---

## 1. Arquitectura Actual (`apuntes-reuniones`)

### Stack y Modelo de Ejecución
- **Frontend puro sin bundler ni dependencias de terceros:** HTML5 (`index.html`, 1,110 líneas), CSS3 (`css/style.css`, 3,896 líneas) y JavaScript con ES Modules nativos (`<script type="module" src="js/app.js">`).
- **Servidor de desarrollo local:** `server.js` (52 líneas, Node.js `http`/`fs`/`path`, puerto `3000`) + lanzador `iniciar.bat` para Windows.
- **PWA parcial:** `manifest.json` + iconos en `assets/` (`icon-192.png`, `icon-512.png`, `apple-touch-icon.png`), sin Service Worker (`sw.js`) y con carga externa de tipografías Google Fonts (`@import` en `css/style.css`).
- **Persistencia local:** `localStorage` bajo tres claves principales (`teonotas_app_data_v3`, `teonotas_app_settings_v3`, `teonotas_user_name_v1`) más caché de capítulos bíblicos (`teonotas_bible_chapters_v1`).

### Mapa de Módulos Actuales
| Archivo | Líneas | Responsabilidad principal |
|---|---|---|
| `index.html` | 1,110 | Shell completo: cabecera, sidebar, vista Inicio, editor de 4 secciones, barra de formato, bandeja de citas, navegación móvil y 6 modales/overlays (`guide-modal`, `app-splash`, `onboarding-modal`, `edit-name-modal`, `note-options-modal`, `mobile-more-modal`). |
| `css/style.css` | 3,896 | Tokens de diseño, 3 temas (`sepia`, `light`, `dark`), estilos de Home/Splash/Editor/Picker/Modales, responsive (`<=1100px`, `<=768px`, `<=380px`) y `@media print`. |
| `js/app.js` | 1,591 | Controlador monolítico `App`: ciclo de vida, vistas `home`/`editor`, catálogo lateral, filtros, 4 buscadores sincronizados, onboarding/splash, temas, fuentes, modo enfoque, `visualViewport` móvil, `IntersectionObserver` de pasos, impresión PDF, copia WhatsApp, exportación `.md` y backup `.json`. |
| `js/editor.js` | 860 | Clase `NoteEditor`: formulario en 4 secciones, edición rica `contenteditable` con `document.execCommand`, resaltado (`<mark class="note-highlight">`), callouts, tarjetas `.bible-quote-card` y `.scripture-inline-chip`, acordeones, bandeja de textos citados y autoguardado (debounce 500ms). |
| `js/bible-data.js` | 455 | `BIBLE_DIVISIONS`, `BIBLE_BOOKS` (66 libros con aliases), `VERSE_COUNTS` (1,189 capítulos), `getVerseCount`, `POPULAR_VERSES` (~43 citas TNM offline), `lookupVerseText`, `parseVerseSpec`, `getJwOrgLookupUrl`, `fetchVerseTextAsync` (con fallback remoto a `bolls.life/get-text/RV1960/...`) y `findBook`. |
| `js/bible-picker.js` | 604 | Clase `BiblePickerModal`: flujo guiado de 3 pasos (Libro → Capítulo → Versículo(s)), vista previa editable y enlace a JW.ORG. |
| `js/storage.js` | 215 | Clase `StorageService` y constante `MEETING_TYPES` (7 tipos de reunión). CRUD de notas, `togglePin`, settings, `userName` y `exportBackup`/`importBackup`. |
| `js/icons.js` | 364 | Objeto `ICONS` con iconos vectoriales SVG (`stroke="currentColor"`). |

---

## 2. Funcionalidades Existentes (Inventario a Preservar)

1. **Cuaderno estructurado en 4 secciones:**
   - Sección 1: Tipo de reunión (`MEETING_TYPES`), tema/título, discursante, fecha/hora, salón/lugar y acciones de nota.
   - Sección 2: Texto Clave o Base (referencia, texto bíblico, selector TNM, limpiar).
   - Sección 3: Desarrollo del discurso (`contenteditable` con negrita, cursiva, subrayado, H2, H3, párrafo, listas, paleta de 4 resaltadores + limpiar resaltado, tarjetas colapsables de citas `.bible-quote-card` con editar/copiar/quitar, ajuste de tamaño `13px–24px` y 3 familias tipográficas).
   - Sección 4: Resumen del discurso y aplicación personal.
2. **Selector bíblico TNM en 3 pasos (`BiblePickerModal`):** Filtro por testamento, búsqueda por libro/alias, selección exacta de capítulo y versículos (individual, rango, capítulo entero) con caché local y enlace externo a JW.ORG.
3. **Bandeja y nube de textos citados:** Lista de citas del apunte actual con salto suave (`scrollIntoView`) y copia rápida; nube global de los 8 textos más citados en el sidebar.
4. **Dashboard de Inicio (`home-view`) + Splash + Onboarding:** Saludo personalizado por hora y nombre del usuario, cita bíblica, accesos directos por tipo de reunión, buscador y últimos 6 apuntes recientes.
5. **Organización, búsqueda y exportación:** Catálogo lateral con filtros por categoría y fijadas (`pinned`), búsqueda simultánea en múltiples campos, modo Enfoque, 3 temas (`sepia`, `light`, `dark`), copia formateada para WhatsApp, exportación a `.md`, impresión/PDF (`@media print`) y respaldo/restauración `.json`.
6. **Experiencia Mobile-First:** Bottom navigation (4 botones), drawer lateral, bottom sheets para modales, barra de pasos con progreso, manejo de teclado virtual con `visualViewport` (`body.keyboard-open`) y barra de formato anclada sobre el teclado.

---

## 3. Componentes Reutilizables vs. Componentes a Modificar

### Reutilizables directamente (con ajustes menores)
- `js/icons.js` (`ICONS`): base sólida de iconografía SVG sin emojis.
- `js/bible-data.js`: `BIBLE_BOOKS`, `BIBLE_DIVISIONS`, `VERSE_COUNTS`, `getVerseCount`, `POPULAR_VERSES`, `getJwOrgLookupUrl` y la lógica base de `parseVerseSpec`.
- `assets/*`: iconos PWA (`icon-192.png`, `icon-512.png`, `apple-touch-icon.png`).
- Sistema de tokens CSS y paletas (`sepia`, `light`, `dark`) + reglas `@media print` de `css/style.css`.
- Estructura de datos de nota de 4 secciones y claves `localStorage` en `js/storage.js` (para garantizar compatibilidad retroactiva con notas existentes del usuario).

### Componentes que necesitan modificaciones / refactorización
- `js/app.js`: dividir la clase monolítica `App` en módulos de vista/estado (`router/views`, `sidebar/catalog`, `home`, `settings/themes`, `export`, `user-onboarding`).
- `js/editor.js`:
  - Integrar el **motor de reconocimiento automático de referencias bíblicas** dentro del flujo de escritura en Sección 3 y en el campo de Texto Base (Sección 2).
  - Reemplazar o encapsular los usos frágiles de `document.execCommand` y `\u200B` en resaltado.
  - Hacer *flush* del autoguardado antes de cambiar de nota o crear una nueva.
- `js/bible-data.js` + `js/bible-picker.js`:
  - Ampliar diccionario de alias (números romanos `I/II/III`, abreviaturas con punto, variantes como `Salmo`/`Salmos`, `Revelación`, `Cantar`, etc.).
  - Separar los datos puros (catálogo canónico, versículos offline) del parser/validador de referencias y de cualquier capa opcional de caché/red.
  - Validar entradas manuales en `BiblePickerModal` contra `getVerseCount(bookId, chapter)`.
- `js/storage.js`:
  - Preservar claves actuales (`teonotas_app_data_v3`, `teonotas_app_settings_v3`, `teonotas_user_name_v1`) con capa de migración segura.
  - Incluir `userName` en `exportBackup`, añadir opción de fusión (no solo sobrescritura destructiva) en `importBackup`, y manejar `QuotaExceededError`.
- `index.html` y `css/style.css`:
  - Separar CSS en módulos (`tokens.css`, `layout.css`, `home.css`, `editor.css`, `bible-ui.css`, `modals.css`, `print.css` o carga ordenada) reduciendo `!important` innecesarios.
  - Incorporar Service Worker (`sw.js`) para funcionamiento offline real de la aplicación y fuentes locales/fallback sin depender de CDN.

---

## 4. Problemas Técnicos Detectados en el Código Original

1. **Riesgos de XSS / HTML sin escapar en renderizado dinámico:**
   - `js/app.js` (`renderNotesList`, líneas ~1343–1350) interpola `note.title`, `note.speaker`, `note.keyScripture.ref` y `note.scriptures` directo en `innerHTML` sin `escapeHtml()` (a diferencia de `renderHomeRecents`).
   - `js/editor.js` (`renderCitedScriptures`, `buildQuoteCardElement`) y `js/bible-picker.js` (`renderBooks`) también interpolan cadenas en `innerHTML` sin sanitización.
2. **Pérdida potencial de los últimos 500ms al cambiar o crear nota:**
   - `NoteEditor` usa `setTimeout(..., 500)` en `saveTimeout`, pero `App.selectNote()` y `App.createNewNote()` cargan la nueva nota sin forzar `saveCurrentNote()` ni limpiar el timer pendiente de la nota anterior.
3. **Búsqueda defectuosa sobre HTML crudo y selectores sin escape:**
   - `App.renderNotesList()` busca `this.searchQuery` sobre `n.content` (HTML crudo con etiquetas/clases/atributos).
   - `NoteEditor.renderCitedScriptures()` localiza citas con `querySelector(\`[data-ref="${sc}"]\`)` sin `CSS.escape`, lo que puede lanzar `SyntaxError` ante caracteres especiales.
   - `App.renderScripturesCloud()` solo actualiza `#search-notes-input` (desktop) en lugar de invocar `setSearchQuery(ref)`.
4. **Offline incompleto:**
   - `manifest.json` existe, pero no hay Service Worker para cachear la app shell offline.
   - `css/style.css` importa Google Fonts por HTTPS.
   - `index.html` usa `<script type="module">`, lo cual falla al abrirse por `file://` (pese a que `README.md` sugiere esa opción).
   - `fetchVerseTextAsync` mezcla textos offline de TNM (`POPULAR_VERSES`) con descarga online de RV1960 (`bolls.life`), lo que además no funciona sin red para versículos nuevos.
5. **Inconsistencias de tipos de reunión y backups:**
   - `MEETING_TYPES.MEMORIAL` (`conmemoracion`) existe en `storage.js` y en el `<select>` del editor, pero no tiene filtro en el sidebar ni contador en `updateGlobalStats()`.
   - `exportBackup()` omite `userName`; `importBackup()` sobrescribe todas las notas sin fusión; `input-import-backup` no resetea `e.target.value`.
6. **Dependencia de APIs obsoletas y falta de motor de citas inline:**
   - `document.execCommand` en `editor.js` es obsoleto y propenso a diferencias entre navegadores móviles.
   - No existe reconocimiento ni validación automática de citas bíblicas escritas libremente en el editor (ej. `Mateo 5:3`, `Salmos 23`, `Génesis 1:1-5`, `Mateo 5:3; Juan 3:16`).

---

## 5. Propuesta de Arquitectura para TeoNotas 2.0

Principios: **JavaScript Vanilla (ES Modules), HTML5, CSS3, cero frameworks, Mobile-First, Offline-First y compatibilidad total con notas de v1.**

### Estructura de Carpetas Propuesta
```text
TeoNotas-2.0/
├── index.html
├── manifest.json
├── sw.js                          # Service Worker para caché offline de app shell
├── server.js / iniciar.bat
├── assets/
├── css/
│   ├── tokens.css                 # Variables de diseño y 3 temas (sepia, light, dark)
│   ├── base.css                   # Reset, tipografía, botones, utilidades
│   ├── layout.css                 # Header, sidebar, bottom-nav, responsive
│   ├── home.css                   # Splash, onboarding, dashboard de inicio
│   ├── editor.css                 # 4 secciones, toolbar, tarjetas/chips bíblicos, popover
│   ├── bible-picker.css           # Modal/Bottom-sheet selector bíblico
│   └── print.css                  # Estilos de impresión / PDF
└── js/
    ├── app.js                     # Bootstrap e integración de módulos
    ├── core/
    │   ├── event-bus.js           # Desacoplamiento entre editor, vistas y bandeja
    │   ├── storage.js             # Persistencia compatible v1->v2 + merge backup + cuota
    │   ├── sanitize.js            # escapeHtml y sanitización segura de HTML del editor
    │   └── theme-viewport.js      # Temas, tipografía, focus mode y visualViewport móvil
    ├── bible/
    │   ├── bible-data.js          # Catálogo canónico (66 libros, 1,189 caps., versículos offline)
    │   ├── bible-parser.js        # MOTOR PRIORITARIO: detección, normalización y validación
    │   └── bible-lookup.js        # Consulta offline (POPULAR_VERSES + caché local + biblioteca TNM)
    ├── editor/
    │   ├── note-editor.js         # Controlador del cuaderno en 4 secciones
    │   ├── formatting.js          # Formato moderno sobre Selection/Range + fallback seguro
    │   ├── reference-detector.js  # Integración no intrusiva del parser en contenteditable y Texto Base
    │   └── reference-popover.js   # Tarjeta/popover interactivo al tocar/clicar una referencia
    └── ui/
        ├── icons.js               # Iconos SVG vectoriales
        ├── home-view.js           # Vista Inicio, accesos rápidos y notas recientes
        ├── sidebar-catalog.js     # Filtros, búsqueda limpia (texto plano) y nube de citas
        ├── bible-picker.js        # Selector manual 3 pasos (opcional y complementario)
        ├── modals.js              # Guía, opciones de nota, edición de nombre, menú móvil
        └── exporter.js            # WhatsApp, Markdown, PDF y backup JSON
```

### Diseño del Motor de Reconocimiento Automático de Referencias Bíblicas (`bible-parser.js` + `reference-detector.js` + `reference-popover.js`)
1. **Gramática y Tokenización Offline:**
   - Reconoce libros con/sin tildes, abreviaturas con/sin punto (`Mt`, `Mt.`, `1 Co`, `1Co`, `Sal`, `Gén`), prefijos numéricos (`1`, `2`, `3`, `I`, `II`, `III`) y variantes (`Salmo`/`Salmos`, `Revelación`/`Apocalipsis`, `Cantar`).
   - Soporta formatos:
     - Simple: `Mateo 5:3`, `Juan 3:16`
     - Capítulo completo: `Salmos 23`
     - Rango de versículos: `Génesis 1:1-5`
     - Versículos discontinuos: `Mateo 28:19, 20` o `Juan 13:34,35`
     - Listas separadas por `;` (mismo libro o distinto libro): `Mateo 5:3; Juan 3:16`, `Mateo 5:3; 6:33`
2. **Validación Canónica Estricta:**
   - Verifica `1 <= chapter <= book.chapters`.
   - Verifica cada versículo o rango contra `getVerseCount(book.id, chapter)` (evita falsos positivos como `Juan 3:99` o `Mateo 30:1`).
   - Marca estado `valid` vs `invalid` (ej. capítulo o versículo fuera de rango) sin bloquear la escritura del usuario.
3. **Integración no intrusiva en el Editor:**
   - Al escribir espacio, `;`, `,`, `.` o Enter (o al pegar texto, con debounce ligero), detecta nodos de texto libres (sin tocar `.bible-quote-card` ni `.scripture-inline-chip`) y envuelve referencias válidas en `<span class="bible-ref-token" data-ref="..." data-book-id="..." data-chapter="..." data-verses="...">` manteniendo intacta la posición del cursor (`Selection`/`Range`) y sin interrumpir el teclado móvil ni la composición IME.
   - Sincroniza automáticamente las referencias detectadas con la **Bandeja de Textos Citados** y con `note.scriptures`.
4. **Consulta Interactiva (Tap/Click):**
   - Al tocar o hacer clic sobre cualquier referencia reconocida (en escritorio o móvil), abre un **popover / bottom-sheet contextual** (`reference-popover.js`) que muestra:
     - Cita normalizada (ej. `Juan 3:16 · TNM`) y estado de validación.
     - Texto bíblico offline disponible (de `POPULAR_VERSES` o caché local) + editor rápido para pegar/completar texto si está offline y no precargado + enlace directo a `getJwOrgLookupUrl(...)`.
     - Acciones rápidas: *Convertir en tarjeta de cita*, *Establecer como Texto Base*, *Copiar cita* o *Quitar enlace*.

---

## 6. Plan de Migración Progresiva

- **Fase 1 (Actual — Completada):** Análisis del proyecto base (`apuntes-reuniones`) y preparación limpia de `TeoNotas-2.0/` (estructura, activos y documentación).
- **Fase 2 — Núcleo, Persistencia Segura y Datos Bíblicos:**
  - Implementar `core/storage.js` (compatible 100% con `teonotas_app_data_v3`, backup completo y merge), `core/sanitize.js` y `bible/bible-data.js`.
  - Desarrollar y probar con casos unitarios `bible/bible-parser.js` y `bible/bible-lookup.js` (incluyendo los 5 casos clave y variantes).
- **Fase 3 — Base Visual Modular y Vistas Principales:**
  - Migrar `index.html`, `css/*.css`, `ui/icons.js`, `ui/home-view.js`, `ui/sidebar-catalog.js`, `ui/modals.js` y `ui/exporter.js` corrigiendo las brechas detectadas (escape HTML, búsqueda en texto plano, filtro Conmemoración, flush de autoguardado).
- **Fase 4 — Editor Mejorado + Motor de Referencias Automáticas:**
  - Migrar `editor/note-editor.js` y `editor/formatting.js`.
  - Integrar `editor/reference-detector.js` y `editor/reference-popover.js` tanto en Sección 3 como en Sección 2 (Texto Base), manteniendo `ui/bible-picker.js` como complemento opcional.
- **Fase 5 — Offline-First (PWA) y Verificación Integral:**
  - Implementar `sw.js` para caché offline completo de la app, eliminar dependencias obligatorias de red (fuentes con fallback local), pruebas en escritorio y viewport móvil (teclado virtual, bottom sheets, impresión PDF y migración desde backup de v1).
