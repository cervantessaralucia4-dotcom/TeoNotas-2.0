# Política de Privacidad de TeoNotas

**Última actualización:** 29 de diciembre de 2026  
**Aplicación:** TeoNotas (`com.teonotas.app`)  
**Contacto:** `[CORREO_DE_CONTACTO_PENDIENTE]` *(completar con el correo oficial del titular antes de publicar)*

---

## 1. Principio general de privacidad

**TeoNotas** está diseñada bajo un enfoque **local y sin servidores propios**. No requiere registro, inicio de sesión, cuentas en la nube ni recopila analíticas o telemetría de uso.

---

## 2. Qué información almacena la aplicación

Toda la información introducida por el usuario permanece únicamente en su propio dispositivo:
- Notas creadas (título, tipo de reunión o estudio, fecha, predicador, ubicación, texto bíblico principal, contenido, resumen, aplicación personal y referencias detectadas).
- Carpetas, categorías personalizadas, etiquetas y estado de favoritos.
- Historial local de referencias bíblicas consultadas.
- Preferencias visuales de la interfaz (tema claro, oscuro o sepia, tamaño y tipo de letra, nombre opcional para el saludo).

---

## 3. Dónde se almacena la información

- **En Android:** en la base de datos SQLite privada dentro del almacenamiento interno protegido de la aplicación (`allowBackup="false"`).
- **En navegador Web / PWA:** localmente en IndexedDB (`teonotas_v2_db`) y almacenamiento local del navegador del usuario.

---

## 4. Transmisión de datos a terceros y uso de jw.org

- **TeoNotas no transmite notas ni datos personales a servidores propios ni de terceros.**
- Cuando el usuario decide pulsar una referencia bíblica o abrir un pasaje desde **Consultar Biblia**, la aplicación abre la fuente oficial **jw.org** (*Traducción del Nuevo Mundo de las Santas Escrituras, revisión de 2019*) mediante el navegador integrado del sistema. Al visitar `jw.org`, la conexión se rige directamente por la política de privacidad y términos de uso de `jw.org`.
- Si no hay conexión a Internet, toda la gestión de notas y el reconocimiento de referencias continúan funcionando localmente sin acceso externo.

---

## 5. Archivos exportados

- Cuando el usuario genera un archivo **PDF** o **Excel (.xlsx)**, el documento se crea íntegramente en el dispositivo sin enviar información a Internet.
- En Android, los archivos generados se guardan localmente (en Documentos o directorio de la aplicación) únicamente cuando el usuario lo solicita y solo se comparten con otras aplicaciones si el usuario selecciona explícitamente la acción **Compartir** del sistema.

---

## 6. Eliminación de información

El usuario tiene control total para eliminar en cualquier momento:
- Notas individuales, carpetas, categorías o historial de consultas desde la propia interfaz de TeoNotas.
- Todos los datos de la aplicación eliminando el almacenamiento de la app en los ajustes de Android, desinstalando la aplicación o borrando los datos del sitio en su navegador.

---

## 7. Permisos solicitados en Android

TeoNotas solicita únicamente el permiso mínimo indispensable:
- `android.permission.INTERNET`: utilizado exclusivamente para abrir enlaces a pasajes bíblicos oficiales en `jw.org` cuando el usuario lo solicita.

La aplicación **no solicita** acceso a contactos, ubicación, cámara, micrófono ni llamadas.
