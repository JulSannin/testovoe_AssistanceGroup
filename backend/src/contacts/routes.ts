import { json, Router } from 'express';
import type { Response } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { readContactVersion, validateContactInput } from './model.ts';
import type { ContactFieldErrors } from './model.ts';
import { createContactRepository } from './repository.ts';

function readContactId(parameter: string, response: Response) {
  const id = Number(parameter);
  if (!/^\d+$/.test(parameter) || !Number.isSafeInteger(id) || id < 1) {
    response.status(400).json({ code: 'INVALID_ID', message: 'Некорректный ID контакта' });
    return undefined;
  }

  return id;
}

function sendValidationError(response: Response, fields: ContactFieldErrors) {
  response.status(400).json({
    code: 'VALIDATION_ERROR',
    message: 'Проверьте поля контакта',
    fields,
  });
}

function sendNotFound(response: Response) {
  response.status(404).json({ code: 'NOT_FOUND', message: 'Контакт не найден' });
}

export function createContactsRouter(database: DatabaseSync) {
  const router = Router();
  const contacts = createContactRepository(database);
  const parseJson = json();

  router.get('/', (_request, response) => {
    response.json(contacts.list());
  });

  router.get('/:id', (request, response) => {
    const id = readContactId(request.params.id, response);
    if (id === undefined) return;

    const contact = contacts.find(id);
    if (!contact) {
      sendNotFound(response);
      return;
    }

    response.json(contact);
  });

  router.post('/', parseJson, (request, response) => {
    const result = validateContactInput(request.body);
    if (!result.ok) {
      sendValidationError(response, result.fields);
      return;
    }

    const contact = contacts.create(result.input);
    response.status(201).location(`/api/contacts/${contact.id}`).json(contact);
  });

  router.put('/:id', parseJson, (request, response) => {
    const id = readContactId(request.params.id, response);
    if (id === undefined) return;

    const result = validateContactInput(request.body);
    const version = readContactVersion(request.body);
    if (!result.ok || version === undefined) {
      sendValidationError(response, {
        ...(result.ok ? {} : result.fields),
        version: version === undefined ? 'Укажите исходную версию контакта' : undefined,
      });
      return;
    }

    const contact = contacts.update(id, version, result.input);
    if (contact) {
      response.json(contact);
      return;
    }

    const current = contacts.find(id);
    if (!current) {
      sendNotFound(response);
      return;
    }

    response.status(409).json({
      code: 'VERSION_CONFLICT',
      message: 'Контакт уже изменён. Сверьте данные с актуальной версией',
      current,
    });
  });

  router.delete('/:id', (request, response) => {
    const id = readContactId(request.params.id, response);
    if (id === undefined) return;

    contacts.remove(id);
    response.status(204).end();
  });

  return router;
}
