# Ficha de Publicación — Google Play Store (TeoNotas)

> **Importante:** No publicar ni completar la ficha con datos ficticios. Reemplaza los campos entre corchetes (`[...]`) con tu información oficial antes de enviar a revisión en Google Play Console.

---

## 1. Datos principales de la ficha

- **Nombre de la aplicación:** `TeoNotas`
- **Identificador de paquete (Application ID):** `com.teonotas.app`
- **Categoría:** Productividad (`Productivity`)
- **Palabras clave / Etiquetas sugeridas:** notas, apuntes, estudio bíblico, reuniones, asambleas, organización, offline, PDF, Excel

### Descripción breve (máx. 80 caracteres — 77 caracteres)
`Cuaderno offline para notas de reuniones, estudio bíblico y exportación PDF.`

### Descripción completa
```text
TeoNotas es una aplicación serena, minimalista y 100 % offline diseñada para tomar apuntes organizados durante reuniones, discursos, asambleas y estudio personal.

FUNCIONES PRINCIPALES:

• Editor estructurado en 4 secciones
Registra el encabezado de la reunión o estudio (título, tipo, fecha, predicador, ubicación y texto bíblico principal), desarrollo con formato (negrita, cursiva, subrayado y listas), resumen y aplicación personal, con guardado automático continuo.

• Reconocimiento automático de referencias bíblicas
Escribe citas como «Mateo 5:3», «Salmos 23» o «1 Corintios 13:4-7» directamente en tus notas. TeoNotas las identifica y valida sin conexión para consultarlas con un toque.

• Consulta bíblica (Traducción del Nuevo Mundo, rev. 2019)
Busca capítulos o versículos por libro o cita directa y accede a los pasajes en la fuente oficial jw.org (incluyendo edición de estudio cuando dispongas de conexión).

• Mi biblioteca y organización avanzada
Organiza todos tus apuntes mediante carpetas con color, categorías personalizadas, etiquetas múltiples, notas favoritas, búsqueda avanzada instantánea y filtros combinables.

• Exportación local a PDF y Excel (.xlsx)
Convierte una nota individual, varias notas seleccionadas, carpetas o favoritas en documentos PDF con diseño editorial o libros de Excel listos para compartir e imprimir, generados localmente sin subir tus notas a Internet.

• Privacidad y diseño adaptable
Tus apuntes permanecen guardados en tu dispositivo (SQLite local en Android) sin registro ni cuentas externas. Incluye temas Claro, Oscuro y Sepia, ajuste de tipografía y compatibilidad optimizada para móviles y tabletas.
```

---

## 2. Contacto y Enlaces (Completar antes de enviar a Play Console)

- **Correo electrónico de contacto:** `[CORREO_DE_CONTACTO_PENDIENTE]`
- **Enlace a Política de Privacidad pública:** `[URL_POLITICA_DE_PRIVACIDAD_PENDIENTE]` *(publicar el contenido de `POLITICA_DE_PRIVACIDAD.md` en una URL HTTPS accesible)*

---

## 3. Recursos Gráficos Preparados (`docs/play-store/`)

- **Icono oficial (`512 × 512` px PNG):** `docs/play-store/icon-512x512.png`
- **Gráfico promocional / Feature Graphic (`1024 × 500` px PNG):** `docs/play-store/feature-graphic-1024x500.png`
- **Capturas de pantalla móviles (`1080 × 2400` px PNG, capturadas desde `app-release.apk` en emulador Android):**
  - `docs/play-store/screenshots/01-inicio.png` (Dashboard Inicio e indicador SQLite)
  - `docs/play-store/screenshots/02-biblioteca.png` (Mi biblioteca, filtros y exportación)
  - `docs/play-store/screenshots/03-biblia.png` (Consultar Biblia — Traducción del Nuevo Mundo 2019)
  - `docs/play-store/screenshots/04-editor.png` (Editor estructurado de nota y guardado automático)

---

## 4. Lista de Verificación de Cumplimiento Google Play (Para revisar en Play Console)

- **Seguridad de datos (Data Safety):** declarar que la app no recopila ni comparte datos de usuarios en servidores externos; las notas permanecen en el dispositivo.
- **Clasificación de contenido (IARC):** completar el cuestionario en Play Console (aplicación de productividad/notas sin violencia ni contenido restringido -> esperada clasificación Para todos / PEGI 3, sujeta al cuestionario oficial).
- **Público objetivo:** seleccionar público general / adultos y jóvenes según corresponda (si no está orientada específicamente a niños, no marcar diseño infantil para evitar requisitos Families adicionales).
- **Permisos:** únicamente `INTERNET` (justificado para enlaces voluntarios a `jw.org`).
- **Nivel de API objetivo (`targetSdkVersion`):** `37` (`android-37`), superior al mínimo vigente de Google Play (API 35+).
- **Requisitos de cuenta personal nueva en Play Console:** si es una cuenta personal creada recientemente, Google exige prueba cerrada con al menos 12 testers durante 14 días continuos antes de habilitar producción.
