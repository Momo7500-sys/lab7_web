# Лабораторная работа №7: Работа с базой данных (SQLite) и CRUD-операции

Вариант 19:Тема «Подписки пользователей» (активность и дата)

REST-подобное API на базе Node.js, Express и SQLite (`better-sqlite3`) для управления подписками пользователей с поддержкой фильтрации, сортировки и валидации дат.



## Структура проекта

```text
├── app.js              # Express-сервер, маршруты API, валидация и обработка ошибок
├── db.js               # Модуль инициализации SQLite и CRUD-функций
├── subscriptions.db    # Файл базы данных SQLite (создаётся автоматически при запуске)
├── package.json        # Зависимости и конфигурация проекта
└── README.md           # Документация проекта
```


## Установка и запуск

1. Установите зависимости:
   ```bash
   npm install
   ```

2. Запустите сервер:
   ```bash
   node app.js
   ```
   Сервер будет доступен по адресу: `http://localhost:3000`


## Структура таблицы `subscriptions`

| Поле | Тип SQLite | Описание |
| :--- | :--- | :--- |
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | Уникальный идентификатор подписки |
| `user_id` | `INTEGER NOT NULL` | Идентификатор пользователя |
| `plan_type` | `TEXT NOT NULL` | Тип тарифного плана (например, `basic`, `pro`) |
| `start_date` | `TEXT NOT NULL` | Дата начала подписки (формат ISO 8601) |
| `is_active` | `INTEGER DEFAULT 1` | Статус активности (`1` — активна, `0` — неактивна) |
| `end_date` | `TEXT DEFAULT NULL` | Дата деактивации (заполняется автоматически при `is_active = false`) |

---

## Доступные маршруты (API Endpoints)

### 1. Получить список подписок
Метод и URL: `GET /api/subscriptions`
Query-параметры:
   `?is_active=true` или `?is_active=false` — фильтрация по активности подписки (необязательный).
Логика: Возвращает массив подписок, отсортированный по `start_date DESC` (новые сверху).

### 2. Создать новую подписку
Метод и URL: `POST /api/subscriptions`
ело запроса (JSON):
  ```json
  {
    "user_id": 1,
    "plan_type": "pro",
    "start_date": "2026-12-14",
    "is_active": true
  }
  ```
Валидация и ответы:
`201 Created` — возвращает созданный объект подписки.
`400 Bad Request` — если отсутствуют обязательные поля или `start_date` имеет некорректный формат.

### 3. Обновить статус активности подписки
Метод и URL: `PUT /api/subscriptions/:id`
Тело запроса (JSON):
  ```json
  {
    "is_active": false
  }
  ```
Логика: При деактивации (`is_active: false`) автоматически записывает текущую дату и время в поле `end_date`.
Ответы:
   `200 OK` — возвращает обновлённую подписку.
   `400 Bad Request` — некорректный ID или тип поля `is_active`.
   `404 Not Found` — подписка с указанным `id` не найдена.

### 4. Удалить подписку
Метод и URL:`DELETE /api/subscriptions/:id`
Ответы:
   `200 OK` — подписка успешно удалена.
   `404 Not Found` — подписка с указанным `id` не найдена.



## Примеры тестирования (PowerShell)

```powershell
# Создание подписки
Invoke-RestMethod -Uri "http://localhost:3000/api/subscriptions" -Method Post -ContentType "application/json" -Body '{"user_id": 1, "plan_type": "pro", "start_date": "2026-12-14"}'

# Получение только активных подписок
Invoke-RestMethod -Uri "http://localhost:3000/api/subscriptions?is_active=true" -Method Get

# Деактивация подписки (устанавливает end_date)
Invoke-RestMethod -Uri "http://localhost:3000/api/subscriptions/1" -Method Put -ContentType "application/json" -Body '{"is_active": false}'

# Удаление подписки
Invoke-RestMethod -Uri "http://localhost:3000/api/subscriptions/1" -Method Delete
```
