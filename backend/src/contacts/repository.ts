import type { DatabaseSync } from 'node:sqlite';
import type { Contact, ContactInput } from './model.ts';

const contactColumns = 'id, full_name AS fullName, company, email, status, created_at AS createdAt, version';

export function createContactRepository(database: DatabaseSync) {
  const selectAll = database.prepare(`
    SELECT ${contactColumns} FROM contacts ORDER BY created_at DESC, id DESC
  `);
  const selectById = database.prepare(`SELECT ${contactColumns} FROM contacts WHERE id = ?`);
  const insert = database.prepare(`
    INSERT INTO contacts (full_name, company, email, status)
    VALUES (?, ?, ?, ?)
    RETURNING ${contactColumns}
  `);
  const update = database.prepare(`
    UPDATE contacts
    SET full_name = ?, company = ?, email = ?, status = ?, version = version + 1
    WHERE id = ? AND version = ?
    RETURNING ${contactColumns}
  `);
  const deleteById = database.prepare('DELETE FROM contacts WHERE id = ?');

  return {
    list() {
      return selectAll.all() as Contact[];
    },
    find(id: number) {
      return selectById.get(id) as Contact | undefined;
    },
    create({ fullName, company, email, status }: ContactInput) {
      return insert.get(fullName, company, email, status) as Contact;
    },
    update(id: number, version: number, { fullName, company, email, status }: ContactInput) {
      return update.get(fullName, company, email, status, id, version) as Contact | undefined;
    },
    remove(id: number) {
      deleteById.run(id);
    },
  };
}
