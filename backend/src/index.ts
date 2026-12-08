import express from 'express';
import { openDatabase } from './db.ts';

const app = express();
const host = '127.0.0.1';
const port = 3000;
const database = openDatabase();
const checkDatabase = database.prepare('SELECT 1 FROM contacts LIMIT 1');

app.get('/api/health', (_request, response) => {
  checkDatabase.get();
  response.json({ status: 'ok' });
});

app.listen(port, host).on('listening', () => {
  console.log(`API: http://${host}:${port}/api`);
});
