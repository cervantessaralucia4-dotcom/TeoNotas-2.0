/**
 * Componente reutilizable de tarjeta de nota (Dashboard, Búsqueda rápida y Biblioteca).
 * Escapa todo contenido de usuario antes de renderizar.
 */

import { escapeHtml, formatRelativeDateTime, formatShortDate, stripHtml } from '../core/sanitize.js';
import { getMeetingTypeMeta } from '../core/meeting-types.js';
import { ICONS } from './icons.js';

export function buildNoteExcerpt(note, maxLen = 140) {
  const plainContent = stripHtml(note.content);
  const baseText = plainContent || note.summary || note.mainBibleText?.text || note.personalApplication || '';
  if (!baseText) return 'Sin contenido escrito todavía.';
  if (baseText.length <= maxLen) return baseText;
  return `${baseText.slice(0, maxLen).trim()}…`;
}

export function createNoteCardElement(note, { onOpen, onToggleFavorite, onDelete } = {}) {
  const meta = getMeetingTypeMeta(note.meetingType);
  const titleText = note.title?.trim() || 'Nota sin título';
  const excerptText = buildNoteExcerpt(note);
  const meetingDateLabel = formatShortDate(note.meetingDate);
  const updatedLabel = formatRelativeDateTime(note.updatedAt);
  const refBadge = note.mainBibleText?.ref
    ? `<span class="badge badge-accent">${escapeHtml(note.mainBibleText.ref)}</span>`
    : '';

  const card = document.createElement('article');
  card.className = 'recent-note-card';
  card.setAttribute('tabindex', '0');
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `Abrir nota: ${titleText}`);
  card.dataset.noteId = note.id;

  card.innerHTML = `
    <div class="recent-note-top">
      <div class="recent-note-badges">
        <span class="badge badge-primary">${escapeHtml(meta.shortLabel)}</span>
        ${refBadge}
      </div>
      <div style="display:flex;align-items:center;gap:4px;">
        <button type="button" class="favorite-toggle-btn ${note.isFavorite ? 'is-active' : ''}" aria-label="${note.isFavorite ? 'Quitar de favoritas' : 'Marcar como favorita'}" aria-pressed="${note.isFavorite ? 'true' : 'false'}" title="${note.isFavorite ? 'Quitar de favoritas' : 'Marcar como favorita'}">
          ${note.isFavorite ? ICONS.starFilled(16) : ICONS.star(16)}
        </button>
        ${onDelete ? `<button type="button" class="favorite-toggle-btn btn-delete-note-card" aria-label="Eliminar nota" title="Eliminar nota">${ICONS.trash(15)}</button>` : ''}
      </div>
    </div>
    <h4 class="recent-note-title">${escapeHtml(titleText)}</h4>
    <p class="recent-note-excerpt">${escapeHtml(excerptText)}</p>
    <div class="recent-note-footer">
      <span>Fecha: ${escapeHtml(meetingDateLabel)}</span>
      <span>Editado: ${escapeHtml(updatedLabel)}</span>
    </div>
  `;

  card.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    onOpen?.(note.id);
  });

  card.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('button')) {
      e.preventDefault();
      onOpen?.(note.id);
    }
  });

  const favBtn = card.querySelector('.favorite-toggle-btn');
  favBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    onToggleFavorite?.(note.id);
  });

  if (onDelete) {
    card.querySelector('.btn-delete-note-card')?.addEventListener('click', (e) => {
      e.stopPropagation();
      onDelete(note);
    });
  }

  return card;
}
