/**
 * Driver SQLite para entorno nativo Android mediante @capacitor-community/sqlite.
 * Usa exclusivamente consultas parametrizadas, integridad referencial (PRAGMA foreign_keys = ON),
 * migraciones incrementales (addUpgradeStatements) y transacciones nativas begin/commit/rollback.
 *
 * TeoNotas 2.0 — Fase 8.
 */

import { DB_NAME, DB_VERSION, SQLITE_UPGRADES, TABLE_NAMES } from './database-schema.js';
import { normalizeText } from '../sanitize.js';

export class CapacitorSQLiteDriver {
  constructor({ dbName = DB_NAME, version = DB_VERSION, sqlitePlugin = null } = {}) {
    this.dbName = dbName;
    this.version = version;
    this.injectedPlugin = sqlitePlugin;
    this.db = null;
    this.engineName = 'SQLite (Capacitor)';
  }

  getPlugin() {
    if (this.injectedPlugin) return this.injectedPlugin;
    if (typeof window !== 'undefined') {
      return window.Capacitor?.Plugins?.CapacitorSQLite || null;
    }
    return null;
  }

  isSupported() {
    const plugin = this.getPlugin();
    return Boolean(plugin && typeof plugin.createConnection === 'function');
  }

  async open() {
    if (this.db) return this.db;
    const plugin = this.getPlugin();
    if (!plugin) {
      throw new Error('El plugin CapacitorSQLite no está disponible en este entorno.');
    }

    if (typeof plugin.addUpgradeStatement === 'function') {
      await plugin.addUpgradeStatement({
        database: this.dbName,
        upgrade: SQLITE_UPGRADES
      });
    } else if (typeof plugin.addUpgradeStatements === 'function') {
      await plugin.addUpgradeStatements({
        database: this.dbName,
        upgrade: SQLITE_UPGRADES
      });
    }

    const conn = await plugin.createConnection({
      database: this.dbName,
      encrypted: false,
      mode: 'no-encryption',
      version: this.version,
      readonly: false
    });

    // Modo 1: Wrapper SQLiteDBConnection (tests o JS wrapper)
    if (conn && typeof conn.open === 'function') {
      await conn.open();
      if (typeof conn.execute === 'function') {
        await conn.execute('PRAGMA foreign_keys = ON;');
      }
      this.db = conn;
      return this.db;
    }

    // Modo 2: Plugin nativo Capacitor 9 (window.Capacitor.Plugins.CapacitorSQLite)
    if (typeof plugin.isDBOpen === 'function') {
      const openCheck = await plugin.isDBOpen({ database: this.dbName, readonly: false }).catch(() => ({ result: false }));
      if (!openCheck?.result && typeof plugin.open === 'function') {
        await plugin.open({ database: this.dbName, readonly: false });
      }
    } else if (typeof plugin.open === 'function') {
      await plugin.open({ database: this.dbName, readonly: false });
    }

    if (typeof plugin.execute === 'function') {
      await plugin.execute({
        database: this.dbName,
        statements: 'PRAGMA foreign_keys = ON;',
        transaction: false
      });
    }

    this.db = {
      beginTransaction: () => plugin.beginTransaction({ database: this.dbName }),
      commitTransaction: () => plugin.commitTransaction({ database: this.dbName }),
      rollbackTransaction: () => plugin.rollbackTransaction({ database: this.dbName }),
      run: (statement, values = []) =>
        plugin.run({ database: this.dbName, statement, values, transaction: false }),
      query: (statement, values = []) =>
        plugin.query({ database: this.dbName, statement, values })
    };
    return this.db;
  }

  async runInTransaction(workFn) {
    const db = await this.open();
    await db.beginTransaction();
    try {
      const res = await workFn(db);
      await db.commitTransaction();
      return res;
    } catch (err) {
      try {
        await db.rollbackTransaction();
      } catch {
        // Conservar error original
      }
      throw err;
    }
  }

  async query(sql, params = []) {
    const db = await this.open();
    const res = await db.query(sql, params);
    return Array.isArray(res?.values) ? res.values : [];
  }

  async getAll(tableName) {
    switch (tableName) {
      case TABLE_NAMES.FOLDERS:
        return (await this.query('SELECT id, name, color, created_at, updated_at FROM folders ORDER BY name ASC;')).map((r) => ({
          id: r.id,
          name: r.name,
          color: r.color,
          createdAt: r.created_at,
          updatedAt: r.updated_at
        }));
      case TABLE_NAMES.CATEGORIES:
        return (await this.query('SELECT id, name, color, created_at, updated_at FROM categories ORDER BY name ASC;')).map((r) => ({
          id: r.id,
          name: r.name,
          color: r.color,
          createdAt: r.created_at,
          updatedAt: r.updated_at
        }));
      case TABLE_NAMES.TAGS:
        return (await this.query('SELECT id, name, normalized_name, color, created_at FROM tags ORDER BY name ASC;')).map((r) => ({
          id: r.id,
          name: r.name,
          normalizedName: r.normalized_name,
          color: r.color,
          createdAt: r.created_at
        }));
      case TABLE_NAMES.NOTE_CATEGORIES:
        return (await this.query('SELECT note_id, category_id, created_at FROM note_categories;')).map((r) => ({
          key: `${r.note_id}::${r.category_id}`,
          noteId: r.note_id,
          categoryId: r.category_id,
          createdAt: r.created_at
        }));
      case TABLE_NAMES.NOTE_TAGS:
        return (await this.query('SELECT note_id, tag_id, created_at FROM note_tags;')).map((r) => ({
          key: `${r.note_id}::${r.tag_id}`,
          noteId: r.note_id,
          tagId: r.tag_id,
          createdAt: r.created_at
        }));
      case TABLE_NAMES.NOTES:
        return (await this.query('SELECT * FROM notes ORDER BY updated_at DESC;')).map((r) => {
          let refs = [];
          try {
            refs = JSON.parse(r.references_json || '[]');
          } catch {
            refs = [];
          }
          return {
            id: r.id,
            title: r.title,
            meetingType: r.meeting_type,
            speaker: r.speaker,
            meetingDate: r.meeting_date,
            location: r.location,
            mainBibleText: {
              ref: r.main_bible_ref || '',
              text: r.main_bible_text || ''
            },
            content: r.content,
            summary: r.summary,
            personalApplication: r.personal_application,
            references: Array.isArray(refs) ? refs : [],
            folderId: r.folder_id || null,
            isFavorite: Boolean(r.is_favorite),
            createdAt: r.created_at,
            updatedAt: r.updated_at
          };
        });
      case TABLE_NAMES.BIBLE_HISTORY:
        return (await this.query('SELECT * FROM bible_history ORDER BY consulted_at DESC;')).map((r) => ({
          id: r.id,
          canonicalRef: r.reference,
          bookId: Number(r.book_id),
          chapter: Number(r.chapter),
          verseStart: r.verse_start ? Number(r.verse_start) : null,
          verseEnd: r.verse_end ? Number(r.verse_end) : null,
          verseLabel: r.verse_label || 'Capítulo completo',
          edition: r.translation || 'nwt',
          editionLabel: r.edition_label || 'TNM (rev. 2019)',
          consultedAt: r.consulted_at
        }));
      case TABLE_NAMES.APP_SETTINGS:
        return (await this.query('SELECT key, value_json, updated_at FROM app_settings;')).map((r) => {
          let parsed = null;
          try {
            parsed = JSON.parse(r.value_json);
          } catch {
            parsed = r.value_json;
          }
          return { key: r.key, value: parsed, updatedAt: r.updated_at };
        });
      case TABLE_NAMES.SCHEMA_MIGRATIONS:
        return (await this.query('SELECT version, name, applied_at FROM schema_migrations ORDER BY version ASC;')).map((r) => ({
          version: Number(r.version),
          name: r.name,
          appliedAt: r.applied_at
        }));
      default:
        return [];
    }
  }

  /**
   * Escribe el snapshot relacional completo usando consultas parametrizadas dentro de una transacción.
   * Respeta el orden de claves foráneas: folders/categories/tags -> notes -> note_categories/note_tags.
   */
  async writeAllRelationalSnapshot(snapshot, { replaceExisting = false } = {}) {
    await this.runInTransaction(async (db) => {
      if (replaceExisting) {
        // Borrado en orden inverso a las FK
        for (const tbl of [
          TABLE_NAMES.NOTE_TAGS,
          TABLE_NAMES.NOTE_CATEGORIES,
          TABLE_NAMES.NOTES,
          TABLE_NAMES.TAGS,
          TABLE_NAMES.CATEGORIES,
          TABLE_NAMES.FOLDERS,
          TABLE_NAMES.BIBLE_HISTORY,
          TABLE_NAMES.APP_SETTINGS
        ]) {
          if (snapshot[tbl]) {
            await db.run(`DELETE FROM ${tbl};`, []);
          }
        }
      }

      if (Array.isArray(snapshot.folders)) {
        for (const f of snapshot.folders) {
          await db.run(
            `INSERT OR REPLACE INTO folders (id, name, color, created_at, updated_at) VALUES (?, ?, ?, ?, ?);`,
            [f.id, f.name, f.color || '#263B57', f.createdAt, f.updatedAt]
          );
        }
      }

      if (Array.isArray(snapshot.categories)) {
        for (const c of snapshot.categories) {
          await db.run(
            `INSERT OR REPLACE INTO categories (id, name, color, created_at, updated_at) VALUES (?, ?, ?, ?, ?);`,
            [c.id, c.name, c.color || '#263B57', c.createdAt, c.updatedAt]
          );
        }
      }

      if (Array.isArray(snapshot.tags)) {
        for (const t of snapshot.tags) {
          await db.run(
            `INSERT OR REPLACE INTO tags (id, name, normalized_name, color, created_at) VALUES (?, ?, ?, ?, ?);`,
            [t.id, t.name, t.normalizedName || normalizeText(t.name), t.color || '#65758B', t.createdAt]
          );
        }
      }

      if (Array.isArray(snapshot.notes)) {
        for (const n of snapshot.notes) {
          await db.run(
            `INSERT OR REPLACE INTO notes (
              id, title, meeting_type, speaker, meeting_date, location,
              main_bible_ref, main_bible_text, content, summary, personal_application,
              references_json, is_favorite, folder_id, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
            [
              n.id,
              n.title || '',
              n.meetingType || 'fin_semana',
              n.speaker || '',
              n.meetingDate || '',
              n.location || '',
              n.mainBibleText?.ref || '',
              n.mainBibleText?.text || '',
              n.content || '',
              n.summary || '',
              n.personalApplication || '',
              JSON.stringify(n.references || []),
              n.isFavorite ? 1 : 0,
              n.folderId || null,
              n.createdAt,
              n.updatedAt
            ]
          );
        }
      }

      if (Array.isArray(snapshot.note_categories)) {
        for (const nc of snapshot.note_categories) {
          await db.run(
            `INSERT OR REPLACE INTO note_categories (note_id, category_id, created_at) VALUES (?, ?, ?);`,
            [nc.noteId, nc.categoryId, nc.createdAt || new Date().toISOString()]
          );
        }
      }

      if (Array.isArray(snapshot.note_tags)) {
        for (const nt of snapshot.note_tags) {
          await db.run(
            `INSERT OR REPLACE INTO note_tags (note_id, tag_id, created_at) VALUES (?, ?, ?);`,
            [nt.noteId, nt.tagId, nt.createdAt || new Date().toISOString()]
          );
        }
      }

      if (Array.isArray(snapshot.bible_history)) {
        for (const h of snapshot.bible_history) {
          await db.run(
            `INSERT OR REPLACE INTO bible_history (
              id, reference, book_id, chapter, verse_start, verse_end,
              verse_label, translation, edition_label, consulted_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
            [
              h.id,
              h.canonicalRef,
              Number(h.bookId),
              Number(h.chapter),
              h.verseStart ?? null,
              h.verseEnd ?? null,
              h.verseLabel || 'Capítulo completo',
              h.edition || 'nwt',
              h.editionLabel || 'TNM (rev. 2019)',
              h.consultedAt
            ]
          );
        }
      }

      if (Array.isArray(snapshot.app_settings)) {
        for (const s of snapshot.app_settings) {
          await db.run(
            `INSERT OR REPLACE INTO app_settings (key, value_json, updated_at) VALUES (?, ?, ?);`,
            [s.key, JSON.stringify(s.value), s.updatedAt]
          );
        }
      }

      if (Array.isArray(snapshot.schema_migrations)) {
        for (const m of snapshot.schema_migrations) {
          await db.run(
            `INSERT OR REPLACE INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?);`,
            [Number(m.version), m.name, m.appliedAt]
          );
        }
      }
    });
  }

  async getEstimatedBytes() {
    try {
      const notes = await this.getAll(TABLE_NAMES.NOTES);
      return JSON.stringify(notes).length * 2;
    } catch {
      return 0;
    }
  }
}
