import { mkdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

export function openDatabase() {
  const dataDirectory = new URL('../data/', import.meta.url);
  mkdirSync(dataDirectory, { recursive: true });

  const database = new DatabaseSync(new URL('contacts.sqlite', dataDirectory));

  database.exec(`
    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      company TEXT NOT NULL,
      email TEXT,
      status TEXT NOT NULL CHECK (status IN ('Новый', 'В работе', 'Активный', 'Архивный')),
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      version INTEGER NOT NULL DEFAULT 1
    ) STRICT;
  `);

  return database;
}
