/**
 * Capa de repositorio y persistencia local única para las notas de TeoNotas 2.0.
 * Compatible con la clave original `teonotas_app_data_v3` sin duplicar almacenamientos.
 */

import { generateNoteId, getLocalDateInputValue, normalizeText, stripHtml } from './sanitize.js';
import { getMeetingTypeMeta } from './meeting-types.js';

export const NOTES_STORAGE_KEY = 'teonotas_app_data_v3';

/**
 * Esquema SQLite preparado para futura integración Android con @capacitor-community/sqlite.
 */
export const SQLITE_NOTES_SCHEMA = `
CREATE TABLE IF NOT EXISTS notes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL DEFAULT '',
  meeting_type TEXT NOT NULL DEFAULT 'fin_semana',
  speaker TEXT NOT NULL DEFAULT '',
  meeting_date TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  main_bible_ref TEXT NOT NULL DEFAULT '',
  main_bible_text TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  personal_application TEXT NOT NULL DEFAULT '',
  references_json TEXT NOT NULL DEFAULT '[]',
  is_favorite INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_notes_updated_at ON notes(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_notes_favorite ON notes(is_favorite);
`;

export function noteToSQLiteRow(note) {
  const n = normalizeNoteRecord(note);
  return {
    id: n.id,
    title: n.title,
    meeting_type: n.meetingType,
    speaker: n.speaker,
    meeting_date: n.meetingDate,
    location: n.location,
    main_bible_ref: n.mainBibleText.ref,
    main_bible_text: n.mainBibleText.text,
    content: n.content,
    summary: n.summary,
    personal_application: n.personalApplication,
    references_json: JSON.stringify(n.references || []),
    is_favorite: n.isFavorite ? 1 : 0,
    created_at: n.createdAt,
    updated_at: n.updatedAt
  };
}

export function sqliteRowToNote(row = {}) {
  let refs = [];
  try {
    const parsed = JSON.parse(row.references_json || '[]');
    if (Array.isArray(parsed)) refs = parsed;
  } catch {
    refs = [];
  }
  return normalizeNoteRecord({
    id: row.id,
    title: row.title,
    meetingType: row.meeting_type,
    speaker: row.speaker,
    meetingDate: row.meeting_date,
    location: row.location,
    mainBibleText: {
      ref: row.main_bible_ref || '',
      text: row.main_bible_text || ''
    },
    content: row.content,
    summary: row.summary,
    personalApplication: row.personal_application,
    references: refs,
    isFavorite: Boolean(row.is_favorite),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  });
}

/**
 * Normaliza un registro de nota (incluyendo notas legadas de v1) al modelo v2.
 */
export function normalizeNoteRecord(raw = {}) {
  const nowIso = new Date().toISOString();
  const mainRef =
    typeof raw.mainBibleText === 'string'
      ? raw.mainBibleText
      : (raw.mainBibleText?.ref ?? raw.keyScripture?.ref ?? '');
  const mainText =
    typeof raw.mainBibleText === 'object' && raw.mainBibleText !== null
      ? (raw.mainBibleText.text ?? '')
      : (raw.keyScripture?.text ?? '');

  const rawDate = raw.meetingDate ?? raw.date ?? getLocalDateInputValue();
  const normalizedDate = String(rawDate).includes('T') ? String(rawDate).slice(0, 10) : String(rawDate);

  const refsSource = Array.isArray(raw.references)
    ? raw.references
    : (Array.isArray(raw.scriptures) ? raw.scriptures : []);

  const references = Array.from(
    new Set(
      refsSource
        .map((r) => String(r || '').trim())
        .filter(Boolean)
    )
  );

  if (mainRef && !references.includes(mainRef.trim())) {
    references.unshift(mainRef.trim());
  }

  return {
    id: raw.id || generateNoteId(),
    title: typeof raw.title === 'string' ? raw.title : '',
    meetingType: raw.meetingType || raw.type || 'fin_semana',
    speaker: typeof raw.speaker === 'string' ? raw.speaker : '',
    meetingDate: normalizedDate,
    location: typeof raw.location === 'string' ? raw.location : '',
    mainBibleText: {
      ref: String(mainRef || '').trim(),
      text: String(mainText || '').trim()
    },
    content: typeof raw.content === 'string' ? raw.content : '',
    summary: typeof raw.summary === 'string' ? raw.summary : '',
    personalApplication: typeof raw.personalApplication === 'string'
      ? raw.personalApplication
      : (typeof raw.application === 'string' ? raw.application : ''),
    references,
    isFavorite: Boolean(raw.isFavorite ?? raw.pinned ?? false),
    createdAt: raw.createdAt || nowIso,
    updatedAt: raw.updatedAt || raw.createdAt || nowIso
  };
}

/**
 * Adaptador por defecto sobre Web LocalStorage (intercambiable por IndexedDB u otro).
 */
export class LocalStorageAdapter {
  constructor(storageKey = NOTES_STORAGE_KEY, storageRef = typeof localStorage !== 'undefined' ? localStorage : null) {
    this.storageKey = storageKey;
    this.storage = storageRef;
  }

  isAvailable() {
    if (!this.storage) return false;
    try {
      const probe = '__teonotas_probe__';
      this.storage.setItem(probe, '1');
      this.storage.removeItem(probe);
      return true;
    } catch {
      return false;
    }
  }

  readAll() {
    if (!this.storage) {
      return { ok: false, data: [], error: 'El almacenamiento local no está disponible en este navegador.' };
    }
    try {
      const raw = this.storage.getItem(this.storageKey);
      if (!raw) return { ok: true, data: [], error: null };
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return { ok: false, data: [], error: 'El formato de notas almacenado no es válido.' };
      }
      return { ok: true, data: parsed.map(normalizeNoteRecord), error: null };
    } catch (err) {
      return {
        ok: false,
        data: [],
        error: `No se pudieron leer las notas locales (${err?.message || 'error de lectura'}).`
      };
    }
  }

  writeAll(notes) {
    if (!this.storage) {
      return { ok: false, error: 'El almacenamiento local no está disponible en este entorno.' };
    }
    try {
      this.storage.setItem(this.storageKey, JSON.stringify(notes));
      return { ok: true, error: null };
    } catch (err) {
      const isQuota = err && (err.name === 'QuotaExceededError' || err.code === 22);
      return {
        ok: false,
        error: isQuota
          ? 'Memoria local llena. Libera espacio o exporta un respaldo antes de guardar más notas.'
          : `Error al guardar en almacenamiento local (${err?.message || 'error desconocido'}).`
      };
    }
  }

  getEstimatedSizeBytes() {
    if (!this.storage) return 0;
    try {
      const raw = this.storage.getItem(this.storageKey) || '';
      return raw.length * 2;
    } catch {
      return 0;
    }
  }
}

/**
 * Repositorio de notas desacoplado de la UI.
 */
export class NotesRepository {
  constructor(adapter = new LocalStorageAdapter(), eventBus = null) {
    this.adapter = adapter;
    this.eventBus = eventBus;
  }

  getStorageStatus() {
    const available = this.adapter.isAvailable();
    const bytes = this.adapter.getEstimatedSizeBytes();
    const kb = Math.round((bytes / 1024) * 10) / 10;
    return {
      available,
      bytes,
      label: available ? `Local activo · ${kb} KB` : 'Almacenamiento restringido'
    };
  }

  listNotes() {
    const res = this.adapter.readAll();
    const sorted = [...res.data].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    return { ...res, data: sorted };
  }

  getById(id) {
    if (!id) return null;
    const { data } = this.listNotes();
    return data.find((n) => n.id === id) || null;
  }

  createEmptyNote(meetingType = 'fin_semana') {
    const nowIso = new Date().toISOString();
    const note = normalizeNoteRecord({
      id: generateNoteId(),
      title: '',
      meetingType,
      speaker: '',
      meetingDate: getLocalDateInputValue(),
      location: '',
      mainBibleText: { ref: '', text: '' },
      content: '',
      summary: '',
      personalApplication: '',
      references: [],
      isFavorite: false,
      createdAt: nowIso,
      updatedAt: nowIso
    });
    return this.saveNote(note);
  }

  saveNote(noteInput) {
    const readRes = this.adapter.readAll();
    if (!readRes.ok && !this.adapter.isAvailable()) {
      return { ok: false, data: null, error: readRes.error };
    }

    const notes = readRes.data;
    const normalized = normalizeNoteRecord({
      ...noteInput,
      updatedAt: new Date().toISOString()
    });

    // Sincronizar referencias detectables básicas desde Texto Base y contenido
    const refs = new Set(normalized.references);
    if (normalized.mainBibleText.ref) {
      refs.add(normalized.mainBibleText.ref);
    }
    normalized.references = Array.from(refs);

    const existingIdx = notes.findIndex((n) => n.id === normalized.id);
    if (existingIdx >= 0) {
      notes[existingIdx] = normalized;
    } else {
      notes.unshift(normalized);
    }

    const writeRes = this.adapter.writeAll(notes);
    if (!writeRes.ok) {
      return { ok: false, data: null, error: writeRes.error };
    }

    this.eventBus?.emit('notes:changed', { action: 'save', note: normalized });
    return { ok: true, data: normalized, error: null };
  }

  toggleFavorite(id) {
    const readRes = this.adapter.readAll();
    if (!readRes.ok) return { ok: false, data: null, error: readRes.error };

    const notes = readRes.data;
    const idx = notes.findIndex((n) => n.id === id);
    if (idx < 0) {
      return { ok: false, data: null, error: 'No se encontró la nota solicitada.' };
    }

    notes[idx] = {
      ...notes[idx],
      isFavorite: !notes[idx].isFavorite,
      updatedAt: new Date().toISOString()
    };

    const writeRes = this.adapter.writeAll(notes);
    if (!writeRes.ok) {
      return { ok: false, data: null, error: writeRes.error };
    }

    this.eventBus?.emit('notes:changed', { action: 'favorite', note: notes[idx] });
    return { ok: true, data: notes[idx], error: null };
  }

  deleteNote(id) {
    const readRes = this.adapter.readAll();
    if (!readRes.ok) return { ok: false, error: readRes.error };

    const filtered = readRes.data.filter((n) => n.id !== id);
    const writeRes = this.adapter.writeAll(filtered);
    if (!writeRes.ok) return { ok: false, error: writeRes.error };

    this.eventBus?.emit('notes:changed', { action: 'delete', id });
    return { ok: true, error: null };
  }

  getStats() {
    const { data: notes } = this.listNotes();
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    const notesThisMonth = notes.filter((n) => {
      const refDate = new Date(n.createdAt || n.meetingDate);
      return !Number.isNaN(refDate.getTime()) &&
        refDate.getFullYear() === currentYear &&
        refDate.getMonth() === currentMonth;
    }).length;

    const favoriteNotes = notes.filter((n) => n.isFavorite).length;
    const lastModifiedNote = notes[0] || null;

    return {
      totalNotes: notes.length,
      notesThisMonth,
      favoriteNotes,
      lastModifiedNote
    };
  }

  /**
   * Búsqueda local por título, contenido, tipo de reunión y referencias bíblicas.
   */
  searchNotes(query, notesSource = null) {
    const notes = notesSource || this.listNotes().data;
    const clean = normalizeText(query);
    if (!clean) return notes;

    return notes.filter((note) => {
      const typeMeta = getMeetingTypeMeta(note.meetingType);
      const plainContent = normalizeText(stripHtml(note.content));
      const title = normalizeText(note.title);
      const speaker = normalizeText(note.speaker);
      const summary = normalizeText(note.summary);
      const app = normalizeText(note.personalApplication);
      const mainRef = normalizeText(note.mainBibleText?.ref);
      const refsText = normalizeText((note.references || []).join(' '));
      const typeLabels = normalizeText(`${note.meetingType} ${typeMeta.label} ${typeMeta.shortLabel}`);

      return (
        title.includes(clean) ||
        plainContent.includes(clean) ||
        typeLabels.includes(clean) ||
        mainRef.includes(clean) ||
        refsText.includes(clean) ||
        speaker.includes(clean) ||
        summary.includes(clean) ||
        app.includes(clean)
      );
    });
  }
}
