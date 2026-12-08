import { createApp } from './app.ts';
import { openDatabase } from './db.ts';

const host = '127.0.0.1';
const port = 3000;
const app = createApp(openDatabase());

app.listen(port, host).on('listening', () => {
  console.log(`API: http://${host}:${port}/api`);
});
