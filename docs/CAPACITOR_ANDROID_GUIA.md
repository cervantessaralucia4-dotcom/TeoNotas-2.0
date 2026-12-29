# Integración Android con Capacitor (TeoNotas 2.0)

> **Estado:** Proyecto Capacitor 9 inicializado (`package.json`, `capacitor.config.json`, plataforma `android/`, iconos y plugins sincronizados). Para detalles completos de compilación, firma y permisos consulta [FASE10_CAPACITOR_ANDROID.md](FASE10_CAPACITOR_ANDROID.md).

## Comandos principales (dentro de `TeoNotas-2.0/`)

- `npm run build:web`: copia `index.html`, `manifest.json`, `sw.js`, `assets/`, `css/` y `js/` hacia `www/`.
- `npm run cap:sync`: reconstruye `www/` y ejecuta `npx cap sync android`.
- `npm run cap:open`: abre `TeoNotas-2.0/android` en Android Studio.
