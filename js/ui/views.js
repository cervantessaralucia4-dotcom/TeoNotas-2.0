/**
 * Controlador de navegación y pantallas funcionales de TeoNotas 2.0 (Fase 3).
 */

import { BIBLE_BOOKS, getVerseCount } from '../bible/bible-catalog.js';
import { getMeetingTypeMeta } from '../core/meeting-types.js';
import { PlatformBridge } from '../core/platform.js';
import { escapeHtml, formatRelativeDateTime, getLocalDateInputValue } from '../core/sanitize.js';
import { ICONS } from './icons.js';
import { createNoteCardElement } from './note-card.js';

const VIEW_TITLES = {
  home: 'Inicio',
  editor: 'Nueva nota',
  notes: 'Mis notas',
  bible: 'Consultar Biblia',
  settings: 'Configuración'
};

export class ViewsController {
  constructor({ uiState, notesRepo, eventBus, themeController, toast, modals, saveIndicator }) {
    this.uiState = uiState;
    this.notesRepo = notesRepo;
    this.eventBus = eventBus;
    this.themeController = themeController;
    this.toast = toast;
    this.modals = modals;
    this.saveIndicator = saveIndicator;

    this.currentView = 'home';
    this.activeNoteId = null;
    this.editorSaveTimer = null;
    this.hasPendingEditorChanges = false;
    this.isFavoriteDraft = false;
    this.homeSearchQuery = '';

    this.notesFilters = {
      search: '',
      category: 'all',
      date: 'all',
      sort: 'recent',
      favoritesOnly: false,
      layout: 'grid'
    };

    this.bibleState = {
      testament: 'ALL',
      search: '',
      selectedBook: BIBLE_BOOKS[0],
      selectedChapter: 1
    };
  }

  init() {
    this.bindNavigation();
    this.bindRepoEvents();
    this.initHomeView();
    this.initEditorView();
    this.initNotesView();
    this.initBibleView();
    this.initSettingsView();
    this.initProfileModal();

    this.refreshDashboardData();
    this.renderNotesLibrary();

    // Actualización periódica de saludo y fecha
    setInterval(() => this.refreshGreetingAndDate(), 60000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        this.refreshGreetingAndDate();
      } else {
        this.flushPendingEditorSave();
      }
    });
    window.addEventListener('beforeunload', () => this.flushPendingEditorSave());

    PlatformBridge.registerBackHandler(() => {
      const openModal = document.querySelector('.modal-backdrop:not(.hidden)');
      if (openModal) {
        openModal.classList.add('hidden');
        return;
      }
      if (this.currentView !== 'home') {
        this.navigateTo('home');
      }
    });
  }

  bindRepoEvents() {
    this.eventBus?.on('notes:changed', () => {
      this.refreshDashboardData();
      this.renderNotesLibrary();
    });
  }

  /* ------------------------------------------------------------------------
     Navegación Principal
     ------------------------------------------------------------------------ */
  bindNavigation() {
    document.querySelectorAll('[data-nav]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const target = trigger.getAttribute('data-nav');
        if (!target) return;

        if (trigger.id === 'btn-sidebar-new-note') {
          this.createNewNote('fin_semana');
          return;
        }

        if (target === 'editor' && !this.activeNoteId) {
          const notes = this.notesRepo.listNotes().data;
          if (notes.length > 0) {
            this.openNoteInEditor(notes[0].id);
          } else {
            this.createNewNote('fin_semana');
          }
          return;
        }

        this.navigateTo(target);
      });
    });
  }

  navigateTo(viewName) {
    if (!VIEW_TITLES[viewName]) return;

    if (this.currentView === 'editor' && viewName !== 'editor') {
      this.flushPendingEditorSave();
    }

    this.currentView = viewName;

    document.querySelectorAll('.view-section').forEach((section) => {
      section.classList.toggle('is-active', section.id === `view-${viewName}`);
    });

    document.querySelectorAll('[data-nav]').forEach((navBtn) => {
      if (navBtn.classList.contains('nav-item') || navBtn.classList.contains('bottom-nav-btn')) {
        navBtn.classList.toggle('is-active', navBtn.getAttribute('data-nav') === viewName);
      }
    });

    const topbarTitle = document.getElementById('topbar-view-title');
    if (topbarTitle) {
      topbarTitle.textContent = VIEW_TITLES[viewName];
    }

    const scrollContainer = document.getElementById('app-views-container');
    if (scrollContainer) scrollContainer.scrollTop = 0;

    if (viewName === 'home') {
      this.refreshGreetingAndDate();
      this.refreshDashboardData();
    } else if (viewName === 'notes') {
      this.renderNotesLibrary();
    }

    if (viewName === 'editor' && this.themeController.prefs.autoFocus) {
      this.themeController.setFocusMode(true);
    } else if (viewName !== 'editor' && this.themeController.focusMode) {
      this.themeController.setFocusMode(false);
    }
  }

  /* ------------------------------------------------------------------------
     A. Inicio (Dashboard funcional)
     ------------------------------------------------------------------------ */
  initHomeView() {
    this.refreshGreetingAndDate();

    document.getElementById('btn-home-new-note')?.addEventListener('click', () => {
      this.createNewNote('fin_semana');
    });

    document.getElementById('btn-quick-new-note')?.addEventListener('click', () => {
      this.createNewNote('fin_semana');
    });

    document.getElementById('btn-home-bible')?.addEventListener('click', () => {
      this.navigateTo('bible');
    });

    document.getElementById('btn-quick-bible')?.addEventListener('click', () => {
      this.navigateTo('bible');
    });

    document.getElementById('btn-home-all-notes')?.addEventListener('click', () => {
      this.notesFilters.favoritesOnly = false;
      this.syncNotesFilterUI();
      this.navigateTo('notes');
    });

    document.getElementById('btn-home-header-settings')?.addEventListener('click', () => {
      this.navigateTo('settings');
    });

    document.getElementById('btn-home-favorites')?.addEventListener('click', () => {
      this.notesFilters.favoritesOnly = true;
      this.syncNotesFilterUI();
      this.renderNotesLibrary();
      this.navigateTo('notes');
    });

    document.getElementById('btn-home-personalize')?.addEventListener('click', () => {
      this.openProfileModal();
    });

    document.querySelectorAll('[data-start-template]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.getAttribute('data-start-template') || 'fin_semana';
        this.createNewNote(type);
      });
    });

    // Buscador rápido en Dashboard
    const homeSearchInput = document.getElementById('home-search-input');
    const homeSearchClear = document.getElementById('btn-home-search-clear');

    homeSearchInput?.addEventListener('input', (e) => {
      this.homeSearchQuery = e.target.value;
      homeSearchClear?.classList.toggle('hidden', !this.homeSearchQuery.trim());
      this.renderHomeSearchResults();
    });

    homeSearchClear?.addEventListener('click', () => {
      if (homeSearchInput) homeSearchInput.value = '';
      this.homeSearchQuery = '';
      homeSearchClear.classList.add('hidden');
      this.renderHomeSearchResults();
      homeSearchInput?.focus();
    });
  }

  refreshGreetingAndDate() {
    const userName = this.uiState.getUserName();
    const hour = new Date().getHours();
    let timeSalutation = 'Buenos días';
    if (hour >= 12 && hour < 19) timeSalutation = 'Buenas tardes';
    else if (hour >= 19 || hour < 6) timeSalutation = 'Buenas noches';

    const greetingEl = document.getElementById('home-greeting-text');
    if (greetingEl) {
      greetingEl.textContent = userName ? `${timeSalutation}, ${userName}` : `${timeSalutation} · TeoNotas`;
    }

    const dateEl = document.getElementById('home-current-date');
    if (dateEl) {
      try {
        const formatted = new Intl.DateTimeFormat('es-ES', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        }).format(new Date());
        dateEl.textContent = formatted.charAt(0).toUpperCase() + formatted.slice(1);
      } catch {
        dateEl.textContent = new Date().toLocaleDateString();
      }
    }
  }

  refreshDashboardData() {
    const loadingEl = document.getElementById('home-loading-indicator');
    loadingEl?.classList.remove('hidden');

    const storageStatus = this.notesRepo.getStorageStatus();
    const statusBadge = document.getElementById('home-storage-badge');
    const statusText = document.getElementById('home-storage-status-text');
    if (statusText) statusText.textContent = storageStatus.label;
    if (statusBadge) {
      statusBadge.classList.toggle('badge-success', storageStatus.available);
      statusBadge.classList.toggle('badge-accent', !storageStatus.available);
    }

    const listRes = this.notesRepo.listNotes();
    const errorBanner = document.getElementById('home-storage-error');
    if (errorBanner) {
      if (!listRes.ok && listRes.error) {
        errorBanner.textContent = listRes.error;
        errorBanner.classList.remove('hidden');
      } else {
        errorBanner.classList.add('hidden');
      }
    }

    const notes = listRes.data;
    const stats = this.notesRepo.getStats();

    const sidebarCount = document.getElementById('sidebar-notes-count');
    if (sidebarCount) sidebarCount.textContent = String(stats.totalNotes);

    const totalEl = document.getElementById('stat-total-notes');
    const monthEl = document.getElementById('stat-month-notes');
    const favEl = document.getElementById('stat-favorite-notes');
    const lastTitleEl = document.getElementById('stat-last-note-title');
    const lastTimeEl = document.getElementById('stat-last-note-time');

    if (totalEl) totalEl.textContent = String(stats.totalNotes);
    if (monthEl) monthEl.textContent = String(stats.notesThisMonth);
    if (favEl) favEl.textContent = String(stats.favoriteNotes);

    if (lastTitleEl && lastTimeEl) {
      if (stats.lastModifiedNote) {
        lastTitleEl.textContent = stats.lastModifiedNote.title?.trim() || 'Nota sin título';
        lastTimeEl.textContent = formatRelativeDateTime(stats.lastModifiedNote.updatedAt);
      } else {
        lastTitleEl.textContent = 'Sin notas aún';
        lastTimeEl.textContent = '—';
      }
    }

    this.renderHomeRecentNotes(notes);
    this.renderHomeSearchResults(notes);

    loadingEl?.classList.add('hidden');
  }

  renderHomeRecentNotes(notesList = null) {
    const slot = document.getElementById('home-recent-notes-slot');
    if (!slot) return;

    const notes = notesList || this.notesRepo.listNotes().data;
    slot.innerHTML = '';

    if (notes.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.innerHTML = `
        <div class="empty-state-icon">${ICONS.note(24)}</div>
        <h4 class="empty-state-title">Tu cuaderno está listo para empezar</h4>
        <p class="empty-state-desc">
          Aún no tienes apuntes guardados en este dispositivo. Crea tu primera nota para verla aquí y retomar tus puntos cuando quieras.
        </p>
        <button type="button" class="btn btn-primary" id="btn-empty-home-create">
          ${ICONS.plus(16)}
          <span>Crear primera nota</span>
        </button>
      `;
      slot.appendChild(empty);
      slot.querySelector('#btn-empty-home-create')?.addEventListener('click', () => {
        this.createNewNote('fin_semana');
      });
      return;
    }

    const listWrap = document.createElement('div');
    listWrap.className = 'recent-notes-list';

    notes.slice(0, 5).forEach((note) => {
      listWrap.appendChild(
        createNoteCardElement(note, {
          onOpen: (id) => this.openNoteInEditor(id),
          onToggleFavorite: (id) => this.handleToggleFavorite(id)
        })
      );
    });

    slot.appendChild(listWrap);
  }

  renderHomeSearchResults(notesList = null) {
    const panel = document.getElementById('home-search-results');
    if (!panel) return;

    const query = this.homeSearchQuery.trim();
    if (!query) {
      panel.classList.add('hidden');
      panel.innerHTML = '';
      return;
    }

    panel.classList.remove('hidden');
    const matches = this.notesRepo.searchNotes(query, notesList);
    panel.innerHTML = '';

    const header = document.createElement('div');
    header.className = 'section-header';
    header.style.marginBottom = '0';
    header.innerHTML = `
      <span class="field-label">${matches.length} resultado(s) para «${escapeHtml(query)}»</span>
      <button type="button" class="btn btn-ghost btn-sm" id="btn-home-search-reset">Cerrar resultados</button>
    `;
    panel.appendChild(header);
    header.querySelector('#btn-home-search-reset')?.addEventListener('click', () => {
      const input = document.getElementById('home-search-input');
      if (input) input.value = '';
      document.getElementById('btn-home-search-clear')?.classList.add('hidden');
      this.homeSearchQuery = '';
      this.renderHomeSearchResults();
    });

    if (matches.length === 0) {
      const empty = document.createElement('p');
      empty.style.cssText = 'font-size:0.875rem;color:var(--text-secondary);padding:0.5rem 0;';
      empty.textContent = 'No se encontraron notas por título, contenido, tipo de reunión o referencia bíblica.';
      panel.appendChild(empty);
      return;
    }

    const list = document.createElement('div');
    list.className = 'recent-notes-list';
    matches.slice(0, 8).forEach((note) => {
      list.appendChild(
        createNoteCardElement(note, {
          onOpen: (id) => this.openNoteInEditor(id),
          onToggleFavorite: (id) => this.handleToggleFavorite(id)
        })
      );
    });
    panel.appendChild(list);
  }

  /* ------------------------------------------------------------------------
     Creación, Apertura y Favoritos
     ------------------------------------------------------------------------ */
  createNewNote(meetingType = 'fin_semana') {
    this.flushPendingEditorSave();
    const res = this.notesRepo.createEmptyNote(meetingType);
    if (!res.ok || !res.data) {
      this.toast.show(res.error || 'No se pudo crear la nota', 'accent');
      return null;
    }

    this.loadNoteIntoEditor(res.data);
    this.saveIndicator.setState('saved', 'Nueva nota creada');
    this.navigateTo('editor');

    const titleEl = document.getElementById('editor-title-input');
    setTimeout(() => titleEl?.focus(), 60);

    this.toast.show(`Nueva nota lista (${getMeetingTypeMeta(meetingType).shortLabel})`);
    return res.data;
  }

  openNoteInEditor(noteId) {
    this.flushPendingEditorSave();
    const note = this.notesRepo.getById(noteId);
    if (!note) {
      this.toast.show('La nota seleccionada no está disponible', 'accent');
      return;
    }

    this.loadNoteIntoEditor(note);
    this.saveIndicator.setState('saved', 'Nota cargada');
    this.navigateTo('editor');
  }

  handleToggleFavorite(noteId) {
    const res = this.notesRepo.toggleFavorite(noteId);
    if (!res.ok || !res.data) {
      this.toast.show(res.error || 'No se pudo actualizar favoritos', 'accent');
      return;
    }

    if (this.activeNoteId === noteId) {
      this.syncEditorFavoriteButton(res.data.isFavorite);
    }

    this.toast.show(res.data.isFavorite ? 'Añadida a favoritas' : 'Quitada de favoritas');
  }

  /* ------------------------------------------------------------------------
     B. Editor (Conectado al repositorio sin perder cambios al salir)
     ------------------------------------------------------------------------ */
  initEditorView() {
    const meetingSelect = document.getElementById('editor-meeting-type');
    const dateInput = document.getElementById('editor-date-input');
    const favBtn = document.getElementById('btn-editor-favorite');
    const writingArea = document.getElementById('editor-writing-area');

    if (dateInput && !dateInput.value) {
      dateInput.value = getLocalDateInputValue();
    }

    meetingSelect?.addEventListener('change', (e) => {
      this.updateEditorTypeBadge(e.target.value);
      this.scheduleEditorSave();
    });

    [
      'editor-title-input',
      'editor-date-input',
      'editor-speaker-input',
      'editor-location-input',
      'editor-base-ref',
      'editor-base-text',
      'editor-summary-input',
      'editor-application-input'
    ].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', () => this.scheduleEditorSave());
    });

    writingArea?.addEventListener('input', () => this.scheduleEditorSave());

    favBtn?.addEventListener('click', () => {
      if (!this.activeNoteId) {
        this.isFavoriteDraft = !this.isFavoriteDraft;
        this.syncEditorFavoriteButton(this.isFavoriteDraft);
        this.scheduleEditorSave();
        return;
      }
      this.flushPendingEditorSave();
      this.handleToggleFavorite(this.activeNoteId);
    });

    document.getElementById('btn-editor-save')?.addEventListener('click', () => {
      const saved = this.saveActiveEditorNote();
      if (saved) {
        this.toast.show('Nota guardada localmente');
      }
    });

    document.getElementById('btn-editor-open-bible')?.addEventListener('click', () => {
      this.navigateTo('bible');
    });

    document.getElementById('btn-editor-focus-action')?.addEventListener('click', () => {
      const enabled = this.themeController.toggleFocusMode();
      this.toast.show(enabled ? 'Modo enfoque activado' : 'Modo enfoque desactivado');
    });

    document.getElementById('btn-editor-print-action')?.addEventListener('click', () => {
      this.flushPendingEditorSave();
      const res = PlatformBridge.printDocument();
      if (!res.supported && res.reason) {
        this.toast.show(res.reason, 'accent');
      }
    });

    document.getElementById('btn-editor-clear-action')?.addEventListener('click', () => {
      this.modals.confirm({
        title: 'Limpiar campos de la nota',
        subtitle: 'Acción reversible antes de guardar o editable',
        message: '¿Deseas vaciar el contenido actual de los campos de esta nota?',
        confirmLabel: 'Limpiar campos',
        onConfirm: () => this.clearEditorFields()
      });
    });

    document.getElementById('btn-editor-delete-action')?.addEventListener('click', () => {
      if (!this.activeNoteId) return;
      const note = this.notesRepo.getById(this.activeNoteId);
      const label = note?.title?.trim() || 'Nota sin título';
      this.modals.confirm({
        title: 'Eliminar nota',
        subtitle: 'Esta acción no se puede deshacer',
        message: `¿Seguro que deseas eliminar permanentemente «${label}» de tu dispositivo?`,
        confirmLabel: 'Eliminar',
        onConfirm: () => {
          const res = this.notesRepo.deleteNote(this.activeNoteId);
          if (res.ok) {
            this.activeNoteId = null;
            this.hasPendingEditorChanges = false;
            this.clearEditorFields(false);
            this.toast.show('Nota eliminada');
            this.navigateTo('home');
          } else {
            this.toast.show(res.error || 'No se pudo eliminar la nota', 'accent');
          }
        }
      });
    });

    // Barra de formato básica
    document.querySelectorAll('[data-editor-cmd]').forEach((btn) => {
      btn.addEventListener('mousedown', (e) => e.preventDefault());
      btn.addEventListener('click', () => {
        const cmd = btn.getAttribute('data-editor-cmd');
        if (!cmd || !writingArea) return;
        writingArea.focus();
        document.execCommand(cmd, false, null);
        this.scheduleEditorSave();
      });
    });

    document.querySelectorAll('[data-editor-block]').forEach((btn) => {
      btn.addEventListener('mousedown', (e) => e.preventDefault());
      btn.addEventListener('click', () => {
        const tag = btn.getAttribute('data-editor-block');
        if (!tag || !writingArea) return;
        writingArea.focus();
        document.execCommand('formatBlock', false, tag);
        this.scheduleEditorSave();
      });
    });
  }

  loadNoteIntoEditor(note) {
    this.activeNoteId = note.id;
    this.hasPendingEditorChanges = false;
    clearTimeout(this.editorSaveTimer);

    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val ?? '';
    };

    setVal('editor-title-input', note.title);
    setVal('editor-meeting-type', note.meetingType || 'fin_semana');
    setVal('editor-date-input', note.meetingDate || getLocalDateInputValue());
    setVal('editor-speaker-input', note.speaker);
    setVal('editor-location-input', note.location);
    setVal('editor-base-ref', note.mainBibleText?.ref || '');
    setVal('editor-base-text', note.mainBibleText?.text || '');
    setVal('editor-summary-input', note.summary);
    setVal('editor-application-input', note.personalApplication);

    const writingArea = document.getElementById('editor-writing-area');
    if (writingArea) {
      writingArea.innerHTML = note.content || '';
    }

    this.updateEditorTypeBadge(note.meetingType || 'fin_semana');
    this.syncEditorFavoriteButton(Boolean(note.isFavorite));
  }

  collectEditorPayload() {
    const existing = this.activeNoteId ? this.notesRepo.getById(this.activeNoteId) : null;
    const getVal = (id) => document.getElementById(id)?.value || '';
    const writingArea = document.getElementById('editor-writing-area');

    const baseRef = getVal('editor-base-ref').trim();
    const refs = new Set(existing?.references || []);
    if (baseRef) refs.add(baseRef);

    return {
      ...(existing || {}),
      id: this.activeNoteId || undefined,
      title: getVal('editor-title-input').trim(),
      meetingType: getVal('editor-meeting-type') || 'fin_semana',
      meetingDate: getVal('editor-date-input') || getLocalDateInputValue(),
      speaker: getVal('editor-speaker-input').trim(),
      location: getVal('editor-location-input').trim(),
      mainBibleText: {
        ref: baseRef,
        text: getVal('editor-base-text').trim()
      },
      content: writingArea ? writingArea.innerHTML : '',
      summary: getVal('editor-summary-input').trim(),
      personalApplication: getVal('editor-application-input').trim(),
      references: Array.from(refs),
      isFavorite: existing ? Boolean(existing.isFavorite) : this.isFavoriteDraft,
      createdAt: existing?.createdAt || new Date().toISOString()
    };
  }

  scheduleEditorSave() {
    this.hasPendingEditorChanges = true;
    if (this.themeController.prefs.autoSaveVisual) {
      this.saveIndicator.setState('editing', 'Guardando cambios...');
    }
    clearTimeout(this.editorSaveTimer);
    this.editorSaveTimer = setTimeout(() => {
      this.saveActiveEditorNote();
    }, 350);
  }

  flushPendingEditorSave() {
    clearTimeout(this.editorSaveTimer);
    if (this.hasPendingEditorChanges || (this.currentView === 'editor' && this.activeNoteId)) {
      this.saveActiveEditorNote();
    }
  }

  saveActiveEditorNote() {
    if (!this.activeNoteId && !this.hasPendingEditorChanges) return null;

    const payload = this.collectEditorPayload();
    const res = this.notesRepo.saveNote(payload);
    if (!res.ok || !res.data) {
      this.saveIndicator.setState('idle', 'Error al guardar');
      this.toast.show(res.error || 'No se pudo guardar la nota', 'accent');
      return null;
    }

    this.activeNoteId = res.data.id;
    this.hasPendingEditorChanges = false;
    this.saveIndicator.setState('saved', 'Guardado localmente');
    return res.data;
  }

  syncEditorFavoriteButton(isFav) {
    this.isFavoriteDraft = Boolean(isFav);
    const favBtn = document.getElementById('btn-editor-favorite');
    if (!favBtn) return;
    favBtn.setAttribute('aria-pressed', String(this.isFavoriteDraft));
    favBtn.classList.toggle('is-active', this.isFavoriteDraft);
    favBtn.innerHTML = this.isFavoriteDraft ? ICONS.starFilled(18) : ICONS.star(18);
  }

  updateEditorTypeBadge(type) {
    const badge = document.getElementById('editor-type-badge');
    if (badge) {
      badge.textContent = getMeetingTypeMeta(type).shortLabel;
    }
  }

  clearEditorFields(persist = true) {
    [
      'editor-title-input',
      'editor-speaker-input',
      'editor-location-input',
      'editor-base-ref',
      'editor-base-text',
      'editor-summary-input',
      'editor-application-input'
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });

    const writingArea = document.getElementById('editor-writing-area');
    if (writingArea) writingArea.innerHTML = '';

    if (persist && this.activeNoteId) {
      this.saveActiveEditorNote();
      this.toast.show('Campos limpiados');
    } else {
      this.saveIndicator.setState('idle', 'Borrador limpio');
    }
  }

  /* ------------------------------------------------------------------------
     C. Mis notas (Biblioteca conectada a NotesRepository)
     ------------------------------------------------------------------------ */
  initNotesView() {
    const searchInput = document.getElementById('notes-search-input');
    const clearBtn = document.getElementById('btn-notes-search-clear');
    const categorySelect = document.getElementById('notes-category-select');
    const dateSelect = document.getElementById('notes-date-select');
    const sortSelect = document.getElementById('notes-sort-select');
    const favToggle = document.getElementById('btn-notes-favorites-toggle');
    const resetBtn = document.getElementById('btn-notes-reset-filters');

    document.getElementById('btn-notes-new-note')?.addEventListener('click', () => {
      this.createNewNote('fin_semana');
    });

    searchInput?.addEventListener('input', (e) => {
      this.notesFilters.search = e.target.value.trim();
      clearBtn?.classList.toggle('hidden', !this.notesFilters.search);
      this.syncNotesFilterUI();
      this.renderNotesLibrary();
    });

    clearBtn?.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      this.notesFilters.search = '';
      clearBtn.classList.add('hidden');
      this.syncNotesFilterUI();
      this.renderNotesLibrary();
    });

    categorySelect?.addEventListener('change', (e) => {
      this.notesFilters.category = e.target.value;
      this.syncNotesFilterUI();
      this.renderNotesLibrary();
    });

    dateSelect?.addEventListener('change', (e) => {
      this.notesFilters.date = e.target.value;
      this.syncNotesFilterUI();
      this.renderNotesLibrary();
    });

    sortSelect?.addEventListener('change', (e) => {
      this.notesFilters.sort = e.target.value;
      this.syncNotesFilterUI();
      this.renderNotesLibrary();
    });

    favToggle?.addEventListener('click', () => {
      this.notesFilters.favoritesOnly = !this.notesFilters.favoritesOnly;
      this.syncNotesFilterUI();
      this.renderNotesLibrary();
    });

    document.querySelectorAll('[data-notes-layout]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.notesFilters.layout = btn.getAttribute('data-notes-layout');
        this.syncNotesFilterUI();
        this.renderNotesLibrary();
      });
    });

    resetBtn?.addEventListener('click', () => {
      this.notesFilters = {
        search: '',
        category: 'all',
        date: 'all',
        sort: 'recent',
        favoritesOnly: false,
        layout: this.notesFilters.layout
      };
      if (searchInput) searchInput.value = '';
      clearBtn?.classList.add('hidden');
      if (categorySelect) categorySelect.value = 'all';
      if (dateSelect) dateSelect.value = 'all';
      if (sortSelect) sortSelect.value = 'recent';
      this.syncNotesFilterUI();
      this.renderNotesLibrary();
      this.toast.show('Filtros restablecidos');
    });

    this.syncNotesFilterUI();
  }

  getFilteredLibraryNotes() {
    const { search, category, date, sort, favoritesOnly } = this.notesFilters;
    let notes = this.notesRepo.listNotes().data;

    if (search) {
      notes = this.notesRepo.searchNotes(search, notes);
    }

    if (category !== 'all') {
      notes = notes.filter((n) => n.meetingType === category);
    }

    if (favoritesOnly) {
      notes = notes.filter((n) => n.isFavorite);
    }

    if (date !== 'all') {
      const now = new Date();
      notes = notes.filter((n) => {
        const d = new Date(n.meetingDate ? `${n.meetingDate}T12:00:00` : n.createdAt);
        if (Number.isNaN(d.getTime())) return false;
        if (date === 'today') {
          return d.toDateString() === now.toDateString();
        }
        if (date === 'week') {
          return now.getTime() - d.getTime() <= 7 * 86400000;
        }
        if (date === 'month') {
          return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        }
        if (date === 'year') {
          return d.getFullYear() === now.getFullYear();
        }
        return true;
      });
    }

    if (sort === 'oldest') {
      notes = [...notes].sort((a, b) => new Date(a.updatedAt) - new Date(b.updatedAt));
    } else if (sort === 'title') {
      notes = [...notes].sort((a, b) =>
        (a.title || 'Nota sin título').localeCompare(b.title || 'Nota sin título', 'es')
      );
    } else {
      notes = [...notes].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    }

    return notes;
  }

  renderNotesLibrary() {
    const container = document.getElementById('notes-library-container');
    const summaryEl = document.getElementById('notes-filter-summary');
    if (!container) return;

    const filtered = this.getFilteredLibraryNotes();
    if (summaryEl) {
      summaryEl.textContent = `Mostrando ${filtered.length} nota(s)`;
    }

    container.innerHTML = '';
    if (filtered.length === 0) {
      const hasActiveFilters = Boolean(
        this.notesFilters.search ||
        this.notesFilters.category !== 'all' ||
        this.notesFilters.date !== 'all' ||
        this.notesFilters.favoritesOnly
      );

      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.innerHTML = `
        <div class="empty-state-icon">${ICONS.notesList(24)}</div>
        <h3 class="empty-state-title">${hasActiveFilters ? 'Sin coincidencias con los filtros actuales' : 'No hay notas guardadas todavía'}</h3>
        <p class="empty-state-desc">
          ${hasActiveFilters
            ? 'Prueba cambiando los criterios de búsqueda o limpia los filtros para ver todas tus notas.'
            : 'Crea tu primer apunte y quedará guardado automáticamente en el almacenamiento local de tu dispositivo.'}
        </p>
        <button type="button" class="btn btn-primary" id="btn-library-empty-action">
          ${ICONS.plus(16)}
          <span>Crear nueva nota</span>
        </button>
      `;
      container.appendChild(empty);
      container.querySelector('#btn-library-empty-action')?.addEventListener('click', () => {
        this.createNewNote('fin_semana');
      });
      return;
    }

    const grid = document.createElement('div');
    grid.className = `notes-grid ${this.notesFilters.layout === 'list' ? 'is-list-mode' : ''}`;

    filtered.forEach((note) => {
      grid.appendChild(
        createNoteCardElement(note, {
          onOpen: (id) => this.openNoteInEditor(id),
          onToggleFavorite: (id) => this.handleToggleFavorite(id),
          onDelete: (targetNote) => {
            const label = targetNote.title?.trim() || 'Nota sin título';
            this.modals.confirm({
              title: 'Eliminar nota',
              subtitle: 'Confirmación requerida',
              message: `¿Deseas eliminar definitivamente «${label}»?`,
              confirmLabel: 'Eliminar',
              onConfirm: () => {
                const res = this.notesRepo.deleteNote(targetNote.id);
                if (res.ok) {
                  if (this.activeNoteId === targetNote.id) {
                    this.activeNoteId = null;
                    this.hasPendingEditorChanges = false;
                    this.clearEditorFields(false);
                  }
                  this.toast.show('Nota eliminada');
                } else {
                  this.toast.show(res.error || 'No se pudo eliminar', 'accent');
                }
              }
            });
          }
        })
      );
    });

    container.appendChild(grid);
  }

  syncNotesFilterUI() {
    const { search, category, date, favoritesOnly, layout } = this.notesFilters;
    const favToggle = document.getElementById('btn-notes-favorites-toggle');
    const resetBtn = document.getElementById('btn-notes-reset-filters');
    const badgeEl = document.getElementById('notes-active-filters-badge');

    if (favToggle) {
      favToggle.classList.toggle('is-active', favoritesOnly);
      favToggle.setAttribute('aria-pressed', String(favoritesOnly));
    }

    document.querySelectorAll('[data-notes-layout]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-notes-layout') === layout);
    });

    const activeCount = [
      Boolean(search),
      category !== 'all',
      date !== 'all',
      favoritesOnly
    ].filter(Boolean).length;

    resetBtn?.classList.toggle('hidden', activeCount === 0);

    if (badgeEl) {
      badgeEl.textContent = activeCount > 0 ? `${activeCount} filtro(s) activo(s)` : 'Sin filtros activos';
      badgeEl.classList.toggle('badge-primary', activeCount > 0);
    }
  }

  /* ------------------------------------------------------------------------
     D. Consultar Biblia
     ------------------------------------------------------------------------ */
  initBibleView() {
    const searchInput = document.getElementById('bible-book-search');
    const clearBtn = document.getElementById('btn-bible-search-clear');

    searchInput?.addEventListener('input', (e) => {
      this.bibleState.search = e.target.value.trim();
      clearBtn?.classList.toggle('hidden', !this.bibleState.search);
      this.renderBibleBooks();
    });

    clearBtn?.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      this.bibleState.search = '';
      clearBtn.classList.add('hidden');
      this.renderBibleBooks();
    });

    document.querySelectorAll('[data-bible-testament]').forEach((tab) => {
      tab.addEventListener('click', () => {
        this.bibleState.testament = tab.getAttribute('data-bible-testament');
        document.querySelectorAll('[data-bible-testament]').forEach((t) => {
          t.classList.toggle('is-active', t === tab);
        });
        this.renderBibleBooks();
      });
    });

    document.getElementById('btn-bible-prev-chapter')?.addEventListener('click', () => {
      this.stepBibleChapter(-1);
    });

    document.getElementById('btn-bible-next-chapter')?.addEventListener('click', () => {
      this.stepBibleChapter(1);
    });

    this.renderBibleBooks();
    this.renderBibleChapters();
    this.renderBibleReaderHeader();
  }

  renderBibleBooks() {
    const container = document.getElementById('bible-books-list');
    if (!container) return;

    const queryNorm = this.bibleState.search
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    const filtered = BIBLE_BOOKS.filter((book) => {
      if (this.bibleState.testament !== 'ALL' && book.testament !== this.bibleState.testament) {
        return false;
      }
      if (!queryNorm) return true;
      const nameNorm = book.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const abbrevNorm = book.abbrev.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      return nameNorm.includes(queryNorm) || abbrevNorm.includes(queryNorm);
    });

    container.innerHTML = '';
    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'grid-column: 1 / -1; padding: 0.75rem; font-size: 0.8rem; color: var(--text-secondary); text-align: center;';
      empty.textContent = 'No se encontraron libros con esa búsqueda.';
      container.appendChild(empty);
      return;
    }

    filtered.forEach((book) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `bible-book-btn ${this.bibleState.selectedBook.id === book.id ? 'is-active' : ''}`;
      btn.textContent = book.name;
      btn.title = `${book.name} (${book.chapters} capítulos)`;
      btn.addEventListener('click', () => {
        this.bibleState.selectedBook = book;
        this.bibleState.selectedChapter = 1;
        this.renderBibleBooks();
        this.renderBibleChapters();
        this.renderBibleReaderHeader();
      });
      container.appendChild(btn);
    });
  }

  renderBibleChapters() {
    const grid = document.getElementById('bible-chapters-grid');
    const label = document.getElementById('bible-chapters-label');
    if (!grid) return;

    const book = this.bibleState.selectedBook;
    if (label) {
      label.textContent = `Capítulos de ${book.name} (${book.chapters})`;
    }

    grid.innerHTML = '';
    for (let ch = 1; ch <= book.chapters; ch += 1) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `bible-chapter-btn ${this.bibleState.selectedChapter === ch ? 'is-active' : ''}`;
      btn.textContent = String(ch);
      btn.addEventListener('click', () => {
        this.bibleState.selectedChapter = ch;
        this.renderBibleChapters();
        this.renderBibleReaderHeader();
      });
      grid.appendChild(btn);
    }
  }

  stepBibleChapter(delta) {
    const book = this.bibleState.selectedBook;
    const next = this.bibleState.selectedChapter + delta;
    if (next >= 1 && next <= book.chapters) {
      this.bibleState.selectedChapter = next;
      this.renderBibleChapters();
      this.renderBibleReaderHeader();
      return;
    }

    const currentIdx = BIBLE_BOOKS.findIndex((b) => b.id === book.id);
    if (delta > 0 && currentIdx < BIBLE_BOOKS.length - 1) {
      this.bibleState.selectedBook = BIBLE_BOOKS[currentIdx + 1];
      this.bibleState.selectedChapter = 1;
    } else if (delta < 0 && currentIdx > 0) {
      const prevBook = BIBLE_BOOKS[currentIdx - 1];
      this.bibleState.selectedBook = prevBook;
      this.bibleState.selectedChapter = prevBook.chapters;
    } else {
      return;
    }

    this.renderBibleBooks();
    this.renderBibleChapters();
    this.renderBibleReaderHeader();
  }

  renderBibleReaderHeader() {
    const book = this.bibleState.selectedBook;
    const chapter = this.bibleState.selectedChapter;
    const versesCount = getVerseCount(book.id, chapter);
    const refText = `${book.name} ${chapter}`;

    const titleEl = document.getElementById('bible-reader-title');
    const subEl = document.getElementById('bible-reader-subtitle');
    const testBadge = document.getElementById('bible-book-testament-badge');
    const abbrevBadge = document.getElementById('bible-book-abbrev-badge');
    const refPreview = document.getElementById('bible-reader-ref-preview');

    if (titleEl) titleEl.textContent = refText;
    if (subEl) subEl.textContent = `${versesCount} versículos en este capítulo`;
    if (testBadge) testBadge.textContent = book.testament === 'AT' ? 'Escrituras Hebreas' : 'Escrituras Griegas';
    if (abbrevBadge) abbrevBadge.textContent = book.abbrev;
    if (refPreview) refPreview.textContent = refText;

    const prevBtn = document.getElementById('btn-bible-prev-chapter');
    const nextBtn = document.getElementById('btn-bible-next-chapter');
    if (prevBtn) prevBtn.disabled = book.id === 1 && chapter === 1;
    if (nextBtn) nextBtn.disabled = book.id === 66 && chapter === book.chapters;
  }

  /* ------------------------------------------------------------------------
     E. Configuración
     ------------------------------------------------------------------------ */
  initSettingsView() {
    document.querySelectorAll('[data-theme-select]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const theme = btn.getAttribute('data-theme-select');
        this.themeController.applyTheme(theme);
        const names = { light: 'Tema claro', dark: 'Tema oscuro', sepia: 'Tema sepia' };
        this.toast.show(`${names[theme] || 'Tema'} aplicado`);
      });
    });

    document.getElementById('settings-font-family')?.addEventListener('change', (e) => {
      this.themeController.applyFontFamily(e.target.value);
      this.toast.show('Fuente de lectura actualizada');
    });

    document.getElementById('btn-font-dec')?.addEventListener('click', () => {
      this.themeController.applyFontSize(this.themeController.prefs.fontSize - 1);
      this.toast.show(`Tamaño de letra: ${this.themeController.prefs.fontSize} px`);
    });

    document.getElementById('btn-font-inc')?.addEventListener('click', () => {
      this.themeController.applyFontSize(this.themeController.prefs.fontSize + 1);
      this.toast.show(`Tamaño de letra: ${this.themeController.prefs.fontSize} px`);
    });

    const autoSaveToggle = document.getElementById('pref-autosave');
    if (autoSaveToggle) {
      autoSaveToggle.checked = this.themeController.prefs.autoSaveVisual;
      autoSaveToggle.addEventListener('change', (e) => {
        this.themeController.prefs.autoSaveVisual = e.target.checked;
        this.uiState.savePrefs(this.themeController.prefs);
        this.toast.show(e.target.checked ? 'Indicador automático activado' : 'Indicador automático desactivado');
      });
    }

    const autoFocusToggle = document.getElementById('pref-focus-auto');
    if (autoFocusToggle) {
      autoFocusToggle.checked = this.themeController.prefs.autoFocus;
      autoFocusToggle.addEventListener('change', (e) => {
        this.themeController.prefs.autoFocus = e.target.checked;
        this.uiState.savePrefs(this.themeController.prefs);
        this.toast.show(e.target.checked ? 'Modo enfoque automático activado' : 'Modo enfoque automático desactivado');
      });
    }

    document.getElementById('btn-toggle-focus')?.addEventListener('click', () => {
      const enabled = this.themeController.toggleFocusMode();
      this.toast.show(enabled ? 'Modo enfoque activado' : 'Modo enfoque desactivado');
    });

    document.getElementById('btn-settings-export')?.addEventListener('click', () => {
      this.openInfoModal(
        'Exportar respaldo local',
        'Preparado en repositorio',
        'Las notas ya están almacenadas en el repositorio local unificado. La descarga y restauración avanzada de archivos JSON se completará en la fase de biblioteca.'
      );
    });

    document.getElementById('btn-settings-import')?.addEventListener('click', () => {
      this.openInfoModal(
        'Restaurar respaldo local',
        'Preparado en repositorio',
        'La importación y fusión de respaldos JSON se habilitará en la fase de biblioteca, manteniendo compatibilidad con notas previas.'
      );
    });
  }

  /* ------------------------------------------------------------------------
     Modales
     ------------------------------------------------------------------------ */
  initProfileModal() {
    document.getElementById('btn-open-profile-modal')?.addEventListener('click', () => {
      this.openProfileModal();
    });

    document.getElementById('form-profile-name')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('input-profile-name');
      const saved = this.uiState.saveUserName(input?.value || '');
      this.refreshGreetingAndDate();
      this.modals.close('modal-profile');
      this.toast.show(saved ? `Saludo actualizado para ${saved}` : 'Saludo neutro restaurado');
    });
  }

  openProfileModal() {
    const input = document.getElementById('input-profile-name');
    if (input) input.value = this.uiState.getUserName();
    this.modals.open('modal-profile');
  }

  openInfoModal(title, subtitle, message) {
    const titleEl = document.getElementById('modal-info-title');
    const subEl = document.getElementById('modal-info-subtitle');
    const msgEl = document.getElementById('modal-info-message');
    if (titleEl) titleEl.textContent = title;
    if (subEl) subEl.textContent = subtitle;
    if (msgEl) msgEl.textContent = message;
    this.modals.open('modal-info');
  }
}
