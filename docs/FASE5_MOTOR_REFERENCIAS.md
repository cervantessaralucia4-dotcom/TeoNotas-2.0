# FASE 5 — Motor de Reconocimiento Automático de Referencias Bíblicas (TeoNotas 2.0)

> **Carpeta de trabajo:** `TeoNotas-2.0/`  
> **Proyecto base (`apuntes-reuniones/`):** Intacto.

---

## 1. Arquitectura Modular Implementada

- **`js/bible/bible-catalog.js`:** Catálogo único de los **66 libros** (AT y NT) con `id`, `name`, `normalizedName`, `abbrev`, `aliases`, `chapters` y `VERSE_COUNTS` (1,189 capítulos).
- **`js/bible/reference-normalizer.js`:** Normalización de tildes, puntos, ordinales romanos/pegados (`1Corintios`, `I Juan`, `Mt.`) y formato canónico (`formatCanonicalReference()`).
- **`js/bible/reference-validator.js`:** Validador canónico (`validateBibleReference()`) contra límites reales de capítulos y versículos (evita capítulos inexistentes, versículos fuera de rango y rangos invertidos).
- **`js/bible/reference-parser.js`:** Analizador estructurado en etapas (`findBibleReferences()`, `parseSingleReference()`, `extractUniqueCanonicalRefs()`).
- **`js/editor/reference-highlighter.js`:** Integración no destructiva en el editor (`BibleReferenceHighlighter` y `stripBibleReferenceMarkup()`).
- **`js/ui/reference-modal.js`:** Panel de consulta (`BibleReferenceModal` sobre `#modal-bible-ref`) con libro, capítulo, versículos identificados, referencia completa y acceso directo a *Consultar Biblia*.

---

## 2. Estrategia No Destructiva y Estabilidad del Editor

- En el **Desarrollo (`#editor-writing-area`)**, `BibleReferenceHighlighter` procesa únicamente los bloques modificados tras un breve *debounce* (`260 ms`), respeta la composición IME (`compositionstart`/`compositionend`), no interrumpe selecciones activas de copia/formato y preserva la posición exacta del cursor por offset de texto dentro del bloque.
- Antes de guardar en `NotesRepository` o registrar estados en `HistoryStack`, `stripBibleReferenceMarkup()` elimina las marcas visuales `<span data-ref-token="true">`, asegurando que el contenido almacenado permanezca **100% intacto sin etiquetas HTML permanentes**.
- En **Texto bíblico principal**, **Resumen** y **Aplicación personal**, los campos nativos (`<input>`/`<textarea>`) se mantienen sin alteración y muestran debajo tiras de chips interactivos (`.detected-refs-strip`) con las citas válidas reconocidas.
