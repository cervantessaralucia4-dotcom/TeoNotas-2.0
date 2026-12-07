/**
 * Punto de entrada de TeoNotas 2.0 (Fase 3 — Dashboard funcional y repositorio local).
 */

import { EventBus } from './core/event-bus.js';
import { LocalStorageAdapter, NotesRepository } from './core/notes-repository.js';
import { UIState } from './core/ui-state.js';
import { ThemeViewportController } from './core/theme-viewport.js';
import { hydrateIcons } from './ui/icons.js';
import { ToastManager, ModalManager, DropdownManager, SaveIndicator } from './ui/components.js';
import { ViewsController } from './ui/views.js';

document.addEventListener('DOMContentLoaded', () => {
  hydrateIcons();

  const eventBus = new EventBus();
  const notesRepo = new NotesRepository(new LocalStorageAdapter(), eventBus);

  const prefs = UIState.loadPrefs();
  const themeController = new ThemeViewportController(prefs, (updatedPrefs) => {
    UIState.savePrefs(updatedPrefs);
  });
  themeController.init();

  const toast = new ToastManager();
  const modals = new ModalManager();
  new DropdownManager();
  const saveIndicator = new SaveIndicator();

  const views = new ViewsController({
    uiState: UIState,
    notesRepo,
    eventBus,
    themeController,
    toast,
    modals,
    saveIndicator
  });
  views.init();

  window.teonotasV2 = { views, notesRepo, eventBus, themeController, toast, modals };
});
