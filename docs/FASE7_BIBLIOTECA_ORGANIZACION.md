# FASE 7 — Biblioteca, Organización y Búsqueda Avanzada de Notas (TeoNotas 2.0)

## 1. Arquitectura de «Mi biblioteca»

La sección **Mi biblioteca** (`#view-notes`) centraliza la consulta, organización y administración de todas las notas del usuario sin duplicar almacenamientos ni perder compatibilidad con las notas creadas en fases anteriores.

- **Controlador principal:** `LibraryViewController` (`js/ui/library-view.js`).
- **Repositorio de colecciones:** `CollectionsRepository` (`js/core/collections-repository.js`) sobre la clave `teonotas_v2_collections`, separado de las notas (`teonotas_app_data_v3`) para evitar redundancia.
- **Repositorio de notas:** `NotesRepository` (`js/core/notes-repository.js`), ampliado con `folderId`, `categoryIds`, `tags`, operaciones seguras de organización (`moveNoteToFolder`, `updateNoteClassification`, `unassignFolder`, `detachCategory`) y búsqueda avanzada multi-campo.
- **Tarjeta reutilizable:** `createNoteCardElement` (`js/ui/note-card.js`) actualizada para mostrar carpeta, categorías, etiquetas, expositor y acciones rápidas en menú desplegable.

## 2. Sistema de Carpetas

- Cada carpeta posee `{ id, name, color, createdAt, updatedAt }`.
- Operaciones soportadas: crear, renombrar, cambiar color, filtrar notas por carpeta, ver conteo por carpeta y eliminar con confirmación.
- Validaciones: impide nombres vacíos o duplicados (ignorando mayúsculas y acentos mediante `normalizeText`).
- **Borrado seguro:** al eliminar una carpeta mediante `deleteFolder(id, notesRepo)`, las notas no se eliminan; pasan automáticamente a **Sin carpeta** (`folderId: null`) mediante `notesRepo.unassignFolder(id)`.

## 3. Modelo de Categorías y Etiquetas

- Al iniciar sin colecciones previas se sugieren 7 categorías editables (`Estudios bíblicos`, `Reuniones`, `Discursos`, `Reflexiones personales`, `Lectura bíblica`, `Congregación`, `Asambleas`).
- Todas las categorías pueden editarse, colorearse o eliminarse sin generar duplicados ni imponer taxonomías rígidas.
- Cada nota puede asociar múltiples `categoryIds` y múltiples `tags` (etiquetas libres normalizadas sin `#` duplicado) desde el modal **Editar clasificación** sin necesidad de abrir el editor completo.

## 4. Búsqueda Avanzada y Filtros Combinables

`NotesRepository.searchNotes(query, notesSource, { collectionsRepo })` evalúa 9 áreas de cada nota de forma local, insensible a mayúsculas y acentos, admitiendo palabras parciales y citas bíblicas normalizadas:
1. Título (`title`)
2. Contenido HTML depurado (`content`)
3. Resumen (`summary`)
4. Aplicación personal (`personalApplication`)
5. Predicador / expositor (`speaker`)
6. Texto bíblico principal (`mainBibleText.ref` y `mainBibleText.text`)
7. Referencias detectadas (`references`)
8. Categorías asociadas (`categoryIds` resueltas por nombre)
9. Etiquetas (`tags`) y tipo de reunión (`meetingType`)

Los filtros combinables cubren: subvista (`Todas`, `Recientes`, `Favoritas`, `Carpetas`, `Categorías`), fecha (`Hoy`, `Últimos 7 días`, `Este mes`, `Este año`), tipo de reunión, carpeta, categoría, etiqueta, predicador, cita bíblica y solo favoritas; junto con 5 modos de ordenamiento (`updated`, `recent`, `oldest`, `title`, `favorites_first`) y paginación progresiva (`PAGE_SIZE = 24`).

## 5. Preparación para SQLite y Capacitor

- `SQLITE_NOTES_SCHEMA` incluye `folder_id TEXT DEFAULT NULL`, `category_ids_json`, `tags_json` e índice `idx_notes_folder_id`.
- `SQLITE_COLLECTIONS_SCHEMA` define las tablas `folders` y `categories` para futura migración Android con `@capacitor-community/sqlite`.
- Toda la lógica opera 100% offline y conserva los filtros activos al abrir una nota y volver desde el editor (`previousView`).
