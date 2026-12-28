# FASE 6 — Sistema de Consulta Bíblica con la Traducción del Nuevo Mundo (jw.org)

> **Carpeta de trabajo:** `TeoNotas-2.0/`  
> **Proyecto base (`apuntes-reuniones/`):** Intacto.

---

## 1. Fuente Bíblica y Cumplimiento de Derechos de Autor

- **Traducción predeterminada:** *La Biblia. Traducción del Nuevo Mundo (revisión del 2019)* en español (`pub=nwt`, índice oficial `https://www.jw.org/es/biblioteca/biblia/nwt/libros/`).
- **Edición alternativa:** *Traducción del Nuevo Mundo (Edición de estudio)* (`pub=nwtsty`, índice oficial `https://www.jw.org/es/biblioteca/biblia/biblia-estudio/libros/`), con acceso a notas de estudio, notas a pie de página, referencias marginales y material complementario en jw.org.
- **Mecanismo de integración:** Watch Tower Bible and Tract Society no ofrece una API pública abierta y sus términos de uso prohíben el scraping, duplicación o redistribución de textos completos. Por ello, `js/bible/tnm-service.js` enlaza directamente a los pasajes oficiales mediante `https://www.jw.org/finder?wtlocale=S&prefer=lang&bible=BBCCCVVV(-BBCCCVVV)&pub=nwt|nwtsty`, sin mezclar traducciones (como Reina-Valera) ni almacenar copias completas de los textos.

---

## 2. Módulos Implementados

- **`js/bible/tnm-service.js`:** Definición de `TNM_EDITIONS` (`nwt` y `nwtsty`), constructor oficial `buildJwOrgReferenceUrl()` (capítulo y rango de versículos) y validador `parseChapterVerseRange()`.
- **`js/bible/bible-history.js`:** `BibleHistoryRepository` (`teonotas_v2_bible_history`) para registrar referencia, fecha/hora y edición consultada (sin guardar textos bíblicos), con soporte para volver a consultar, eliminar o limpiar.
- **`js/ui/bible-view.js`:** `BibleViewController` reutilizando el motor de Fase 5 (`parseSingleReference()`), con selector de edición, buscador de referencias, catálogo de 66 libros, navegación libro/capítulo anterior y siguiente, filtro de versículos/rango, citas usadas en tus notas, historial reciente, detección de conexión y botón **Volver a la nota**.
- **`js/ui/reference-modal.js`:** Al pulsar una cita resaltada en Desarrollo, Resumen, Aplicación personal o Texto bíblico principal, permite abrir el pasaje oficial en jw.org o verlo en *Consultar Biblia* y regresar sin perder el contenido ni la posición del cursor.
- **`js/core/platform.js`:** `PlatformBridge.isOnline()` y `PlatformBridge.openExternalUrl()` (usa `@capacitor/browser` en Android nativo o pestaña segura en Web PWA).
