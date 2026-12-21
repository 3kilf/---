# Виртуальный музей — курсовой проект «Разработка веб-приложений»

Полноценное веб-приложение **«Музей»**: виртуальный каталог экспонатов с поиском, фильтрами и пагинацией. Два типа пользователей — **посетитель** и **хранитель** — с разными правами, проверяемыми на сервере.

**Тема:** Музей (Культура и досуг)
**Ключевая функция:** виртуальный каталог экспонатов с фильтрами
**Роли:** посетитель (visitor), хранитель (keeper)

## Технологический стек

| Слой | Технологии |
|---|---|
| Сервер (REST API) | NestJS, TypeScript, TypeORM |
| Клиент | Vue 3, TypeScript, Vite, Pinia, Vue Router, Axios |
| База данных | MySQL / MariaDB |
| Аутентификация | JWT (passport-jwt) + bcryptjs |
| Документация | Swagger (`/api/docs`), Postman-коллекция с автотестами |
| Загрузка файлов | Multer (изображения: JPG/PNG/WEBP, до 5 МБ) |

## Структура проекта

```
museum/
├── server/          # NestJS REST API
│   └── src/
│       ├── main.ts
│       ├── app.module.ts
│       ├── common/          # фильтры, гварды, декораторы
│       └── modules/         # auth, users, collections, categories, halls,
│                            # exhibits, exhibitions, favorites, files, seed
├── client/          # Vue 3 + Vite (SPA)
│   └── src/
│       ├── api/             # axios-клиент с интерцепторами
│       ├── composables/     # переиспользуемая логика
│       ├── stores/          # Pinia (auth)
│       ├── router/          # Vue Router с защитой маршрутов
│       ├── types/           # TypeScript-типы
│       ├── views/           # страницы (включая панель хранителя views/admin)
│       └── components/      # переиспользуемые компоненты
├── coursework/      # курсовая работа в LaTeX (записка + схема БД в img/)
├── database/
│   └── museum_dump.sql      # дамп БД со схемой и тестовыми данными
├── docs/
│   ├── database-schema.md   # описание схемы БД
│   └── Museum.postman_collection.json
├── .gitignore
└── README.md
```

## Требования для запуска

- Node.js 18+ и npm
- MySQL или MariaDB (например, из состава XAMPP)

## Запуск

### 1. База данных

Создайте базу и импортируйте дамп (он содержит схему, связи и тестовые данные):

```bash
mysql -u root -e "CREATE DATABASE IF NOT EXISTS museum CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root museum < database/museum_dump.sql
```

Пользователь и пароль для БД указываются в `server/.env` (по умолчанию: `root` без пароля).

### 2. Сервер (порт 3000)

```bash
cd server
cp .env.example .env   # при необходимости поправьте параметры БД
npm install
npm run start:dev      # http://localhost:3000
```

Сервер автоматически создаёт таблицы (synchronize) и, если база пуста, наполняет её тестовыми данными через сид-модуль.

- Swagger-документация: http://localhost:3000/api/docs
- Статические изображения: http://localhost:3000/uploads/...

### 3. Клиент (порт 5173)

```bash
cd client
npm install
npm run dev            # http://localhost:5173
```

Dev-сервер Vite проксирует запросы `/api` и `/uploads` на NestJS.

## Тестовые пользователи

| Роль | Email | Пароль |
|---|---|---|
| Хранитель | keeper@museum.ru | keeper123 |
| Посетитель | visitor@museum.ru | visitor123 |

## Основные возможности

- **Посетитель:** просмотр каталога (поиск, фильтры по категории/коллекции/залу/статусу/году, сортировка, пагинация), карточка экспоната, список выставок, добавление экспонатов в избранное.
- **Хранитель:** панель управления — CRUD экспонатов (с загрузкой изображений), категорий, коллекций, залов, выставок; привязка экспонатов к выставкам.
- **Права на сервере:** `AuthGuard` проверяет JWT, `RolesGuard` + `@Roles('keeper')` ограничивают запись; подделанный запрос возвращает `403`.

## Скрипты

- Сервер: `npm run lint`, `npm run typecheck`, `npm run build`
- Клиент: `npm run build` (vue-tsc + vite build), `npm run typecheck`

## Postman

Импортируйте коллекцию из `docs/Museum.postman_collection.json`. Скрипты на вкладке **Tests** автоматически проверяют статус-коды, наличие токена и структуру ответа каталога.

## Ссылка на github
https://github.com/3kilf/---
