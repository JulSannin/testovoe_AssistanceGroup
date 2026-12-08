import { mkdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { contactStatuses } from './contacts/model.ts';

const defaultDatabasePath = new URL('../data/contacts.sqlite', import.meta.url);
const statusLiterals = contactStatuses.map((status) => `'${status.replaceAll("'", "''")}'`);

export function openDatabase(path = defaultDatabasePath) {
  mkdirSync(new URL('.', path), { recursive: true });

  const database = new DatabaseSync(path, { timeout: 1000 });

  database.exec(`
    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      company TEXT NOT NULL,
      email TEXT,
      status TEXT NOT NULL CHECK (status IN (${statusLiterals.join(', ')})),
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      version INTEGER NOT NULL DEFAULT 1
    ) STRICT;
  `);

  return database;
}
