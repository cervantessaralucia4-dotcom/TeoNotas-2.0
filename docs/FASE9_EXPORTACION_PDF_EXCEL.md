# FASE 9 — Sistema de Exportación de Notas a PDF y Excel (TeoNotas 2.0)

## 1. Arquitectura y Enfoque Técnico

El sistema de exportación opera **100% en el dispositivo del usuario (offline)** sin enviar contenido a servidores externos ni requerir dependencias CDN o paquetes npm pesados:

- `js/export/export-helpers.js`: resolución de alcance (`single`, `selected`, `visible`, `all`, `folder`, `category`, `favorites`), saneamiento de nombres de archivo, parser HTML seguro (`parseRichHtmlToBlocks`, `richHtmlToReadableText`), detección de referencias bíblicas (reutilizando `findBibleReferences` de Fase 5 y `buildJwOrgReferenceUrl` de Fase 6) y validación de payload/límites.
- `js/export/pdf-generator.js`: generador nativo **PDF 1.4 vectorial**.
- `js/export/zip-store.js`: empaquetador PKZIP estándar (`STORE` + `CRC-32` IEEE 802.3 + UTF-8).
- `js/export/xlsx-generator.js`: generador OOXML `.xlsx` estándar compatible con Excel y LibreOffice Calc.
- `js/export/export-service.js`: coordina validación, generación y entrega mediante `PlatformBridge.saveAndShareFile()`.
- `js/ui/export-modal.js`: modal accesible `#modal-export` conectado desde Editor, tarjetas de notas, Biblioteca (incluyendo selección múltiple), Carpetas, Categorías y Favoritos.

## 2. Exportación PDF (`pdf-generator.js`)

- Formato A4 (`595.28 × 841.89 pt`), márgenes amplios, paleta editorial `#263B57` / `#C49A62`, portada opcional, encabezados, fecha de exportación y numeración `Página X de Y`.
- **Fuentes Type1 con `WinAnsiEncoding` (`cp1252`):** conserva correctamente tildes, `ñ`, `Ñ`, `ü`, `¿`, `¡`, `«`, `»` y caracteres españoles.
- **Formato enriquecido y paginación:** preserva negritas (`<b>`, `<strong>`), cursivas (`<i>`, `<em>`), subrayados (`<u>` con trazo vectorial), listas con viñetas, listas numeradas, párrafos y saltos de línea, dividiendo notas extensas automáticamente entre páginas sin cortar texto.
- **Referencias bíblicas:** muestra las citas detectadas e incluye la atribución oficial **Traducción del Nuevo Mundo, revisión de 2019** con anotaciones PDF interactivas (`/Subtype /Link /URI`) hacia `jw.org`, sin copiar textos completos de pasajes sin autorización.

## 3. Exportación Excel (`xlsx-generator.js`)

- Genera un contenedor OOXML `.xlsx` completo con `[Content_Types].xml`, `_rels/.rels`, `xl/workbook.xml`, `xl/_rels/workbook.xml.rels`, `xl/styles.xml` y hojas XML válidas.
- **Hoja principal «Notas»:** incluye las 16 columnas (`ID`, `Título`, `Fecha de reunión`, `Tipo de reunión`, `Predicador`, `Ubicación`, `Texto bíblico principal`, `Desarrollo`, `Resumen`, `Aplicación personal`, `Referencias bíblicas`, `Categorías`, `Etiquetas`, `Favorito`, `Fecha de creación`, `Última modificación`), encabezados destacados en `#263B57`, anchos configurados, primera fila inmovilizada, filtros automáticos (`<autoFilter>`), `wrapText="1"` para textos extensos y números seriales de fecha (`yyyy-mm-dd` y `yyyy-mm-dd hh:mm`).
- Cuando se exporta una nota individual (`notes.length === 1`), añade además la hoja vertical **`Detalle`** para lectura cómoda campo por campo.

## 4. Compatibilidad Web y Android (Capacitor)

- **Web / PWA:** descarga local directa con `Blob` + `URL.createObjectURL` y `<a download>`.
- **Android / Capacitor:** `PlatformBridge.saveAndShareFile()` guarda en ubicación permanente accesible (`Documents/TeoNotas/<archivo>` vía `@capacitor/filesystem`, gestionando permisos y errores) y abre el selector nativo de `@capacitor/share` para compartir o abrir con apps de PDF/hojas de cálculo.
