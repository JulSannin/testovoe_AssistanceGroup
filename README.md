# Реестр контактов

Монорепозиторий на npm workspaces.

- `frontend/` — React, Vite, TypeScript и FSD. Стартовая страница `/contacts`.
- `backend/` — Express, TypeScript и SQLite через встроенный `node:sqlite`.

## Локальный запуск

Для запуска нужны Node.js 24.12 или новее и npm 11 или новее. Из корня репозитория выполните команды ниже.

```sh
npm install
npm run dev
```

Приложение доступно на `http://127.0.0.1:5173/contacts`. Базовый URL API — `http://127.0.0.1:3000/api`. Запрос `GET /api/health` проверяет соединение с базой и возвращает `{"status":"ok"}`. Vite проксирует запросы `/api` на Express.

SQLite создаёт файл `backend/data/contacts.sqlite` при первом запуске. Файл сохраняется между перезапусками и исключён из Git.

В Windows PowerShell используйте `npm.cmd` вместо `npm`, если выполнение `npm.ps1` отключено.

## Команды

Команды выполняются из корня репозитория.

| Команда | Назначение |
| --- | --- |
| `npm install` | Установить зависимости обоих пакетов |
| `npm ci` | Установить зависимости из корневого `package-lock.json` |
| `npm run dev` | Запустить frontend и backend с отслеживанием изменений |
| `npm run dev -w frontend` | Запустить Vite |
| `npm run dev -w backend` | Запустить Express |
| `npm run typecheck` | Проверить типы в обоих пакетах |
| `npm test` | Запустить автоматические тесты реестра |
| `npm run build` | Собрать оба пакета |
| `npm run preview -w frontend` | Просмотреть сборку фронтенда |
| `npm start -w backend` | Запустить собранный сервер |

### Просмотр сборки

Сначала выполните `npm run build`. Затем в отдельных терминалах запустите `npm start -w backend` и `npm run preview -w frontend`. По умолчанию страница доступна на `http://127.0.0.1:4173/contacts`. Для работы с данными оставьте бэкенд запущенным.

## API контактов

| Запрос | Успешный ответ |
| --- | --- |
| `GET /api/contacts` | `200`, массив контактов от новых к старым |
| `GET /api/contacts/:id` | `200`, контакт |
| `POST /api/contacts` | `201`, созданный контакт |
| `PUT /api/contacts/:id` | `200`, обновлённый контакт с новой версией |
| `DELETE /api/contacts/:id` | `204`, в том числе если контакт уже удалён |

Контакт содержит `id`, `fullName`, `company`, `email`, `status`, `createdAt` и `version`. В JSON для `POST` и `PUT` передаются `fullName`, `company`, `status` и необязательный `email`. В `PUT` также передаётся исходная `version`. Если email не указан, API возвращает `email: null`.

Ошибки валидации возвращаются с кодом HTTP `400` и сообщениями по полям в `fields`. `GET` и `PUT` возвращают `404` для отсутствующего контакта. При устаревшей версии `PUT` возвращает `409` и актуальный контакт в `current`.

[План разработки](docs/contacts-module-plan.md)
