import { z } from 'zod';
import { contactSchema, type ContactFields } from '../model/contact';
import { requestContactData } from './contactHttp';

const contactsSchema = z.array(contactSchema);

export function getContacts(signal: AbortSignal) {
  return requestContactData('', contactsSchema, { signal });
}

export function getContact(id: number, signal: AbortSignal) {
  return requestContactData(`/${id}`, contactSchema, { signal });
}

export function saveContact(fields: ContactFields, target: { id: number; version: number } | null) {
  return requestContactData(target ? `/${target.id}` : '', contactSchema, {
    method: target ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(target ? { ...fields, version: target.version } : fields),
  });
}
