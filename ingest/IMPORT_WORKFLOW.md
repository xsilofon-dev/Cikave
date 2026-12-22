# Імпорт нового контенту в Cikave

## Мінімальний процес

1. Отримати відео / файл
2. Завантажити важкий файл на Google Drive
3. Зробити короткий опис
4. Визначити категорію
5. Додати запис у `data/items.json`
6. Перевірити, що елемент показався на сайті

## Поля запису

- `id` — унікальний id
- `title` — коротка назва
- `category` — одна головна категорія
- `summary` — короткий зміст
- `tags` — ключові слова
- `source_type` — video / image / article / tool / note
- `source_url` — якщо є оригінальне посилання
- `drive_file_url` — посилання на файл на Google Drive
- `thumbnail_url` — прев'ю
- `created_at` — дата
- `language` — мова контенту
- `status` — draft / ready
