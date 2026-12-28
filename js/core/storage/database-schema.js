/**
 * Esquema relacional único para IndexedDB (Web/PWA) y SQLite (@capacitor-community/sqlite en Android).
 * TeoNotas 2.0 — Fase 8.
 */

export const DB_NAME = 'teonotas_v2_db';
export const DB_VERSION = 1;

export const TABLE_NAMES = Object.freeze({
  NOTES: 'notes',
  FOLDERS: 'folders',
  CATEGORIES: 'categories',
  NOTE_CATEGORIES: 'note_categories',
  TAGS: 'tags',
  NOTE_TAGS: 'note_tags',
  BIBLE_HISTORY: 'bible_history',
  APP_SETTINGS: 'app_settings',
  SCHEMA_MIGRATIONS: 'schema_migrations'
});

/**
 * Definición declarativa de stores e índices para IndexedDB.
 */
export const IDB_STORES_SPEC = [
  {
    name: TABLE_NAMES.FOLDERS,
    keyPath: 'id',
    indexes: [
      { name: 'idx_folders_name', keyPath: 'name', unique: false },
      { name: 'idx_folders_updated_at', keyPath: 'updatedAt', unique: false }
    ]
  },
  {
    name: TABLE_NAMES.CATEGORIES,
    keyPath: 'id',
    indexes: [
      { name: 'idx_categories_name', keyPath: 'name', unique: false },
      { name: 'idx_categories_updated_at', keyPath: 'updatedAt', unique: false }
    ]
  },
  {
    name: TABLE_NAMES.NOTES,
    keyPath: 'id',
    indexes: [
      { name: 'idx_notes_updated_at', keyPath: 'updatedAt', unique: false },
      { name: 'idx_notes_created_at', keyPath: 'createdAt', unique: false },
      { name: 'idx_notes_meeting_date', keyPath: 'meetingDate', unique: false },
      { name: 'idx_notes_folder_id', keyPath: 'folderId', unique: false },
      { name: 'idx_notes_is_favorite', keyPath: 'isFavorite', unique: false },
      { name: 'idx_notes_meeting_type', keyPath: 'meetingType', unique: false }
    ]
  },
  {
    name: TABLE_NAMES.NOTE_CATEGORIES,
    keyPath: 'key',
    indexes: [
      { name: 'idx_note_categories_note_id', keyPath: 'noteId', unique: false },
      { name: 'idx_note_categories_category_id', keyPath: 'categoryId', unique: false }
    ]
  },
  {
    name: TABLE_NAMES.TAGS,
    keyPath: 'id',
    indexes: [
      { name: 'idx_tags_normalized_name', keyPath: 'normalizedName', unique: true },
      { name: 'idx_tags_name', keyPath: 'name', unique: false }
    ]
  },
  {
    name: TABLE_NAMES.NOTE_TAGS,
    keyPath: 'key',
    indexes: [
      { name: 'idx_note_tags_note_id', keyPath: 'noteId', unique: false },
      { name: 'idx_note_tags_tag_id', keyPath: 'tagId', unique: false }
    ]
  },
  {
    name: TABLE_NAMES.BIBLE_HISTORY,
    keyPath: 'id',
    indexes: [
      { name: 'idx_bible_history_consulted_at', keyPath: 'consultedAt', unique: false },
      { name: 'idx_bible_history_reference', keyPath: 'canonicalRef', unique: false }
    ]
  },
  {
    name: TABLE_NAMES.APP_SETTINGS,
    keyPath: 'key',
    indexes: [
      { name: 'idx_app_settings_updated_at', keyPath: 'updatedAt', unique: false }
    ]
  },
  {
    name: TABLE_NAMES.SCHEMA_MIGRATIONS,
    keyPath: 'version',
    indexes: []
  }
];

/**
 * Sentencias SQL relacionales para @capacitor-community/sqlite en Android.
 * Incluye claves primarias, claves foráneas con integridad referencial e índices de consulta.
 */
export const SQLITE_MIGRATION_STATEMENTS_V1 = [
  'PRAGMA foreign_keys = ON;',
  `CREATE TABLE IF NOT EXISTS folders (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    color TEXT NOT NULL DEFAULT '#263B57',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );`,
  'CREATE INDEX IF NOT EXISTS idx_folders_name ON folders(name);',
  `CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    color TEXT NOT NULL DEFAULT '#263B57',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );`,
  'CREATE INDEX IF NOT EXISTS idx_categories_name ON categories(name);',
  `CREATE TABLE IF NOT EXISTS notes (
    id TEXT PRIMARY KEY NOT NULL,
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
    is_favorite INTEGER NOT NULL DEFAULT 0 CHECK (is_favorite IN (0, 1)),
    folder_id TEXT DEFAULT NULL REFERENCES folders(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );`,
  'CREATE INDEX IF NOT EXISTS idx_notes_updated_at ON notes(updated_at DESC);',
  'CREATE INDEX IF NOT EXISTS idx_notes_meeting_date ON notes(meeting_date DESC);',
  'CREATE INDEX IF NOT EXISTS idx_notes_folder_id ON notes(folder_id);',
  'CREATE INDEX IF NOT EXISTS idx_notes_is_favorite ON notes(is_favorite);',
  'CREATE INDEX IF NOT EXISTS idx_notes_meeting_type ON notes(meeting_type);',
  `CREATE TABLE IF NOT EXISTS note_categories (
    note_id TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
    category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    PRIMARY KEY (note_id, category_id)
  );`,
  'CREATE INDEX IF NOT EXISTS idx_note_categories_note_id ON note_categories(note_id);',
  'CREATE INDEX IF NOT EXISTS idx_note_categories_category_id ON note_categories(category_id);',
  `CREATE TABLE IF NOT EXISTS tags (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    normalized_name TEXT NOT NULL UNIQUE,
    color TEXT NOT NULL DEFAULT '#65758B',
    created_at TEXT NOT NULL
  );`,
  'CREATE INDEX IF NOT EXISTS idx_tags_normalized_name ON tags(normalized_name);',
  `CREATE TABLE IF NOT EXISTS note_tags (
    note_id TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
    tag_id TEXT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    PRIMARY KEY (note_id, tag_id)
  );`,
  'CREATE INDEX IF NOT EXISTS idx_note_tags_note_id ON note_tags(note_id);',
  'CREATE INDEX IF NOT EXISTS idx_note_tags_tag_id ON note_tags(tag_id);',
  `CREATE TABLE IF NOT EXISTS bible_history (
    id TEXT PRIMARY KEY NOT NULL,
    reference TEXT NOT NULL,
    book_id INTEGER NOT NULL,
    chapter INTEGER NOT NULL,
    verse_start INTEGER DEFAULT NULL,
    verse_end INTEGER DEFAULT NULL,
    verse_label TEXT NOT NULL DEFAULT 'Capítulo completo',
    translation TEXT NOT NULL DEFAULT 'nwt',
    edition_label TEXT NOT NULL DEFAULT 'TNM (rev. 2019)',
    consulted_at TEXT NOT NULL
  );`,
  'CREATE INDEX IF NOT EXISTS idx_bible_history_consulted_at ON bible_history(consulted_at DESC);',
  `CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY NOT NULL,
    value_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS schema_migrations (
    version INTEGER PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    applied_at TEXT NOT NULL
  );`
];

/**
 * Definición compatible con addUpgradeStatements() de @capacitor-community/sqlite.
 */
export const SQLITE_UPGRADES = [
  {
    toVersion: DB_VERSION,
    statements: SQLITE_MIGRATION_STATEMENTS_V1
  }
];
