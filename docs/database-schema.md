# Схема базы данных «Виртуальный музей»

Веб-приложение «Музей» (курсовой проект «Разработка веб-приложений»).

СУБД: **MySQL / MariaDB** (utf8mb4). ORM: **TypeORM**.

## Таблицы (9 связанных таблиц)

| Таблица | Назначение | Ключевые поля |
|---|---|---|
| `users` | Пользователи | `id` (PK), `email` (UNIQUE), `name`, `password_hash`, `role` enum(`visitor`,`keeper`), `created_at` |
| `collections` | Коллекции музея | `id`, `keeper_id` (FK → `users.id`), `name`, `description` |
| `categories` | Категории экспонатов | `id`, `name` |
| `halls` | Залы музея | `id`, `name`, `floor`, `description` |
| `exhibits` | Экспонаты | `id`, `collection_id` (FK), `category_id` (FK), `hall_id` (FK), `inventory_number`, `title`, `description`, `author`, `creation_year`, `material`, `status` enum(`available`,`exhibition`,`restoration`), `created_at` |
| `exhibitions` | Выставки | `id`, `hall_id` (FK), `title`, `description`, `starts_at`, `ends_at`, `poster_url` |
| `exhibition_exhibits` | Связь выставок и экспонатов (м-м) | `exhibition_id` (FK), `exhibit_id` (FK) — составной PK `(exhibition_id, exhibit_id)` |
| `exhibit_images` | Изображения экспонатов | `id`, `exhibit_id` (FK), `file_url`, `mime_type`, `size_bytes`, `is_main` |
| `favorites` | Избранное посетителей | `user_id` (FK), `exhibit_id` (FK), `created_at` — составной PK `(user_id, exhibit_id)` |

## Связи

```
users 1 ──── ∞ collections (хранитель ведёт коллекции)
users ∞ ──── ∞ exhibits    (через favorites)
categories 1 ──── ∞ exhibits
collections 1 ──── ∞ exhibits
halls 1 ──── ∞ exhibits
halls 1 ──── ∞ exhibitions
exhibits ∞ ──── ∞ exhibitions (через exhibition_exhibits, составной PK)
exhibits 1 ──── ∞ exhibit_images
```

### Детали связей и каскады

- `collections.keeper_id → users.id` — `ON DELETE CASCADE`
- `exhibits.collection_id → collections.id` — `ON DELETE CASCADE`
- `exhibits.category_id → categories.id` — `ON DELETE CASCADE`
- `exhibits.hall_id → halls.id` — `ON DELETE CASCADE`
- `exhibitions.hall_id → halls.id` — `ON DELETE CASCADE`
- `exhibition_exhibits.exhibition_id → exhibitions.id` — `ON DELETE CASCADE`
- `exhibition_exhibits.exhibit_id → exhibits.id` — `ON DELETE CASCADE`
- `exhibit_images.exhibit_id → exhibits.id` — `ON DELETE CASCADE`
- `favorites.user_id → users.id` — `ON DELETE CASCADE`
- `favorites.exhibit_id → exhibits.id` — `ON DELETE CASCADE`

## Соответствие теме

- **Ключевая функция — виртуальный каталог экспонатов с фильтрами** реализована на таблицах `exhibits`, `collections`, `categories`, `halls`: фильтрация по коллекции (`collection_id`), категории (`category_id`), залу (`hall_id`), статусу и диапазону годов (`creation_year`), поиск по названию/автору/материалу/инвентарному номеру, сортировка и пагинация.
- **Роли пользователей** — `users.role` (`visitor`/`keeper`), права проверяются на сервере.
- **Связь «многие-ко-многим»** — `exhibition_exhibits` (составной первичный ключ) между `exhibits` и `exhibitions`; избранное посетителей — `favorites` (составной PK `user_id` + `exhibit_id`).

## Диаграмма (текстовая ER)

```
users ──< collections
users >──< favorites >──< exhibits
categories >──< exhibits >── collections
halls <── exhibits >── exhibit_images
halls <── exhibitions >──< exhibition_exhibits >──< exhibits
```