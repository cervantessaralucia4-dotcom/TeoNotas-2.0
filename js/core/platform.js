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

  setStatusBarTheme(theme, colorHex) {
    if (typeof document !== 'undefined') {
      const metaTheme = document.getElementById('meta-theme-color');
      if (metaTheme) metaTheme.setAttribute('content', colorHex);
    }

    // Hook preparado para @capacitor/status-bar en integración Android
    const statusBar = typeof window !== 'undefined' ? window.Capacitor?.Plugins?.StatusBar : null;
    if (statusBar && typeof statusBar.setBackgroundColor === 'function') {
      statusBar.setBackgroundColor({ color: colorHex }).catch(() => {});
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
  }
};
