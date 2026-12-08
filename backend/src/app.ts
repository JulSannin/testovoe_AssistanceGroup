import express from 'express';
import type { ErrorRequestHandler } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { createContactsRouter } from './contacts/routes.ts';

const handleApiError: ErrorRequestHandler = (error: unknown, _request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  const status = typeof error === 'object' && error !== null && 'status' in error
    ? error.status
    : undefined;

  switch (status) {
    case 400:
      response.status(400).json({ code: 'BAD_REQUEST', message: 'Некорректный запрос' });
      return;
    case 413:
      response.status(413).json({ code: 'PAYLOAD_TOO_LARGE', message: 'Слишком большой запрос' });
      return;
    case 415:
      response.status(415).json({ code: 'UNSUPPORTED_MEDIA_TYPE', message: 'Неподдерживаемый формат запроса' });
      return;
    default:
      console.error(error);
      response.status(500).json({ code: 'INTERNAL_ERROR', message: 'Внутренняя ошибка сервера' });
  }
};

export function createApp(database: DatabaseSync) {
  const app = express();
  const checkDatabase = database.prepare('SELECT 1 FROM contacts LIMIT 1');

  app.get('/api/health', (_request, response) => {
    checkDatabase.get();
    response.json({ status: 'ok' });
  });

  app.use('/api/contacts', createContactsRouter(database));
  app.use('/api', (_request, response) => {
    response.status(404).json({ code: 'NOT_FOUND', message: 'Маршрут не найден' });
  });
  app.use('/api', handleApiError);

  return app;
}
