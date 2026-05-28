# Construction Work Log

Внутренний модуль фиксации выполненных строительных работ.

## Стек

- Frontend: Next.js, React, TypeScript
- Backend: NestJS, TypeScript
- Database: MySQL
- ORM/migrations: Prisma
- Local database: Docker Compose
- Backend tests: Jest

React и TypeScript взяты из обязательных требований тестового задания.
Next.js выбран как основа для react-приложения, чтобы не настраивать маршрутизацию и сборку вручную.
NestJS выбран для backend-части, чтобы сохранить единый TypeScript-стек и получить понятную структуру REST API, DTO и валидации.
MySQL выбран как реляционная база для журнала работ и справочника видов работ, где нужна простая табличная связь.
Prisma используется для описания схемы, миграций и типизированной работы с базой.

## Возможности

- просмотр списка записей журнала работ;
- добавление записи с проверкой обязательных полей;
- удаление записи;
- фильтр по диапазону дат;
- сортировка по дате;
- выбор вида работ из справочника;
- сохранение данных в MySQL.

## Для запуска необходимо

- Node.js 20+
- npm
- Docker и Docker Compose

## Подготовка к запуску проекта

Выполнить команды из корня проекта.

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local

docker compose up -d mysql
docker compose ps
```

Backend:

```bash
cd backend
npm ci
npm run db:generate
npm run db:migrate
npm run db:seed
```

Frontend:

```bash
cd frontend
npm ci
```

## Запуск backend

```bash
npm run start:dev
```

Backend будет доступен на `http://localhost:3001`.

Быстрая проверка API:

```bash
curl http://localhost:3001/health
curl http://localhost:3001/work-types
curl "http://localhost:3001/work-logs?sort=desc"
```

## Запуск frontend

Запустить в отдельном терминале из папки `frontend`:

```bash
npm run dev
```

Frontend будет доступен на `http://localhost:3000`.

## Команды проверки

Backend:

```bash
npm run test
npm run lint
npm run typecheck
npm run build
```

Frontend:

```bash
npm run lint
npm run typecheck
npm run build
```

## Ручная проверка

- открыть `http://localhost:3000`;
- выбрать вид работ;
- заполнить дату, объём и исполнителя;
- добавить запись;
- проверить, что запись появилась в таблице;
- применить фильтр по датам;
- изменить сортировку по дате;
- попробовать отправить форму с незаполненным обязательным полем;
- удалить запись;
- перезагрузить страницу и проверить, что изменения сохранились в базе данных.
