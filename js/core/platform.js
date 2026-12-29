/**
 * Capa de abstracción de plataforma (Web PWA / futuro Capacitor Android).
 * Separa capacidades dependientes de navegador o APIs nativas sin acoplar la UI.
 */

export const PlatformBridge = {
  isNative() {
    return Boolean(
      typeof window !== 'undefined' &&
      window.Capacitor &&
      typeof window.Capacitor.isNativePlatform === 'function' &&
      window.Capacitor.isNativePlatform()
    );
  },

  getPlatformName() {
    if (typeof window !== 'undefined' && window.Capacitor?.getPlatform) {
      return window.Capacitor.getPlatform();
    }
    return 'web';
  },

  isOnline() {
    if (typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean') {
      return navigator.onLine;
    }
    return true;
  },

  async openExternalUrl(url) {
    if (!url) return { opened: false, mode: 'none', reason: 'Enlace no válido.' };

    // En Android Capacitor, @capacitor/browser abre Chrome Custom Tabs integrado sin sacar al usuario de la app
    const capBrowser = typeof window !== 'undefined' ? window.Capacitor?.Plugins?.Browser : null;
    if (capBrowser && typeof capBrowser.open === 'function') {
      try {
        await capBrowser.open({ url, presentationStyle: 'popover' });
        return { opened: true, mode: 'capacitor-browser', reason: null };
      } catch (err) {
        return { opened: false, mode: 'capacitor-browser', reason: err?.message || 'No se pudo abrir el navegador integrado.' };
      }
    }

    if (typeof window !== 'undefined' && typeof window.open === 'function') {
      const win = window.open(url, '_blank', 'noopener,noreferrer');
      return { opened: Boolean(win) || true, mode: 'web-tab', reason: null };
    }

    return { opened: false, mode: 'unsupported', reason: 'No es posible abrir enlaces externos en este entorno.' };
  },

  setStatusBarTheme(theme, colorHex) {
    if (typeof document !== 'undefined') {
      const metaTheme = document.getElementById('meta-theme-color');
      if (metaTheme) metaTheme.setAttribute('content', colorHex);
    }

    // Hook para @capacitor/status-bar en integración Android
    const statusBar = typeof window !== 'undefined' ? window.Capacitor?.Plugins?.StatusBar : null;
    if (statusBar) {
      if (typeof statusBar.setOverlaysWebView === 'function') {
        statusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
      }
      if (typeof statusBar.setBackgroundColor === 'function') {
        statusBar.setBackgroundColor({ color: colorHex }).catch(() => {});
      }
      if (typeof statusBar.setStyle === 'function') {
        statusBar.setStyle({ style: theme === 'dark' ? 'DARK' : 'LIGHT' }).catch(() => {});
      }
    }
  },

  async copyText(text) {
    const clean = String(text || '');
    const capClipboard = typeof window !== 'undefined' ? window.Capacitor?.Plugins?.Clipboard : null;
    if (capClipboard && typeof capClipboard.write === 'function') {
      await capClipboard.write({ string: clean });
      return true;
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(clean);
      return true;
    }
    return false;
  },

  async shareText({ title, text }) {
    const capShare = typeof window !== 'undefined' ? window.Capacitor?.Plugins?.Share : null;
    if (capShare && typeof capShare.share === 'function') {
      await capShare.share({ title, text });
      return true;
    }

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      await navigator.share({ title, text });
      return true;
    }
    return false;
  },

  printDocument() {
    if (this.isNative()) {
      // En WebView Android nativo, la exportación PDF/impresión usará Share o plugin nativo en fase Android
      return { supported: false, reason: 'La impresión directa de navegador se adaptará mediante Share/PDF nativo en Android.' };
    }
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
      return { supported: true, reason: null };
    }
    return { supported: false, reason: 'Impresión no disponible en este entorno.' };
  },

  registerBackHandler(handler) {
    if (typeof window === 'undefined' || typeof handler !== 'function') return () => {};

    const capApp = window.Capacitor?.Plugins?.App;
    if (capApp && typeof capApp.addListener === 'function') {
      const listenerPromise = capApp.addListener('backButton', () => handler());
      return () => {
        Promise.resolve(listenerPromise).then((handle) => handle?.remove?.()).catch(() => {});
      };
    }

    return () => {};
  },

  minimizeApp() {
    if (typeof window === 'undefined') return;
    const capApp = window.Capacitor?.Plugins?.App;
    if (capApp && typeof capApp.minimizeApp === 'function') {
      capApp.minimizeApp().catch(() => {});
    }
  },

  registerKeyboardHandlers({ onShow, onHide } = {}) {
    if (typeof window === 'undefined') return () => {};
    const kb = window.Capacitor?.Plugins?.Keyboard;
    if (!kb || typeof kb.addListener !== 'function') return () => {};

    const handles = [];
    if (typeof onShow === 'function') {
      handles.push(kb.addListener('keyboardWillShow', (info) => onShow(info)));
      handles.push(kb.addListener('keyboardDidShow', (info) => onShow(info)));
    }
    if (typeof onHide === 'function') {
      handles.push(kb.addListener('keyboardDidHide', () => onHide()));
    }

    return () => {
      handles.forEach((p) => {
        Promise.resolve(p).then((h) => h?.remove?.()).catch(() => {});
      });
    };
  },

  uint8ToBase64(bytes) {
    if (!(bytes instanceof Uint8Array)) return '';
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const slice = bytes.subarray(i, i + chunkSize);
      binary += String.fromCharCode(...slice);
    }
    if (typeof btoa === 'function') {
      return btoa(binary);
    }
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(bytes).toString('base64');
    }
    return '';
  },

  /**
   * Guarda y entrega un documento exportado (PDF o Excel) en Web/PWA o en Android Capacitor.
   * En Android usa @capacitor/filesystem (Directory.Documents) + @capacitor/share.
   */
  async saveAndShareFile({ bytes, blob, filename, mimeType, shareTitle = '', shareText = '' }) {
    const cleanName = filename || 'TeoNotas_Exportacion';

    // 1. Entorno Android / Capacitor nativo
    if (this.isNative()) {
      const fsPlugin = window.Capacitor?.Plugins?.Filesystem;
      const sharePlugin = window.Capacitor?.Plugins?.Share;

      if (!fsPlugin || typeof fsPlugin.writeFile !== 'function') {
        return {
          ok: false,
          canceled: false,
          mode: 'capacitor-unavailable',
          error: 'El complemento de archivos nativo (@capacitor/filesystem) no está disponible.'
        };
      }

      try {
        if (typeof fsPlugin.checkPermissions === 'function' && typeof fsPlugin.requestPermissions === 'function') {
          const perm = await fsPlugin.checkPermissions();
          if (perm?.publicStorage === 'denied' || perm?.publicStorage === 'prompt') {
            const req = await fsPlugin.requestPermissions();
            if (req?.publicStorage === 'denied') {
              return {
                ok: false,
                canceled: false,
                mode: 'capacitor-permission-denied',
                error: 'Permiso de almacenamiento denegado en Android. Habilítalo en ajustes para guardar documentos.'
              };
            }
          }
        }

        const base64Data = this.uint8ToBase64(bytes);
        const targetPath = `TeoNotas/${cleanName}`;
        let usedDirectory = 'DOCUMENTS';
        let writeRes;

        try {
          writeRes = await fsPlugin.writeFile({
            path: targetPath,
            data: base64Data,
            directory: 'DOCUMENTS',
            recursive: true
          });
        } catch {
          // Respaldo seguro en directorio privado de la app si Documents públicos está restringido
          usedDirectory = 'DATA';
          writeRes = await fsPlugin.writeFile({
            path: targetPath,
            data: base64Data,
            directory: 'DATA',
            recursive: true
          });
        }

        let fileUri = writeRes?.uri || '';
        if (!fileUri && typeof fsPlugin.getUri === 'function') {
          const uriRes = await fsPlugin.getUri({ path: targetPath, directory: usedDirectory });
          fileUri = uriRes?.uri || '';
        }

        if (sharePlugin && typeof sharePlugin.share === 'function' && fileUri) {
          try {
            await sharePlugin.share({
              title: shareTitle || cleanName,
              text: shareText || cleanName,
              url: fileUri,
              files: [fileUri],
              dialogTitle: 'Compartir o abrir documento'
            });
          } catch (shareErr) {
            const msg = String(shareErr?.message || '');
            if (/cancel/i.test(msg)) {
              return {
                ok: true,
                canceled: true,
                mode: 'capacitor-saved-canceled-share',
                path: targetPath
              };
            }
            // Aunque falle compartir, el archivo quedó guardado permanentemente en Documents/TeoNotas
            return {
              ok: true,
              canceled: false,
              mode: 'capacitor-saved-only',
              path: targetPath
            };
          }
        }

        return {
          ok: true,
          canceled: false,
          mode: 'capacitor-filesystem',
          path: targetPath
        };
      } catch (err) {
        return {
          ok: false,
          canceled: false,
          mode: 'capacitor-error',
          error: `No se pudo guardar el archivo en el dispositivo (${err?.message || 'error de escritura'}).`
        };
      }
    }

    // 2. Navegador Web / PWA: descarga local directa vía Blob
    try {
      const targetBlob = blob || (typeof Blob !== 'undefined' ? new Blob([bytes], { type: mimeType }) : null);
      if (!targetBlob || typeof URL === 'undefined' || typeof document === 'undefined') {
        return {
          ok: false,
          canceled: false,
          mode: 'unsupported',
          error: 'La descarga de archivos no está disponible en este entorno.'
        };
      }

      const objectUrl = URL.createObjectURL(targetBlob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = cleanName;
      link.rel = 'noopener noreferrer';
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);

      return { ok: true, canceled: false, mode: 'web-download', path: cleanName };
    } catch (err) {
      return {
        ok: false,
        canceled: false,
        mode: 'web-error',
        error: `No se pudo descargar el documento (${err?.message || 'error de navegador'}).`
      };
    }
  }
};
