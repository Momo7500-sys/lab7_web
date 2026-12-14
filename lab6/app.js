const express = require('express');
const path = require('path');
const db = require('./db'); // Подключаем наш модуль БД

const app = express();
const PORT = 3000;

// Middleware для чтения JSON в теле запросов (POST, PUT)
app.use(express.json());

// Раздача статических файлов (если нужно оставить интерфейс из lab6)
app.use(express.static(path.join(__dirname, 'public')));

// Вспомогательная функция для проверки корректности даты
function isValidDate(dateString) {
    if (!dateString || typeof dateString !== 'string') return false;
    const timestamp = Date.parse(dateString);
    return !isNaN(timestamp);
}

// 1. GET /api/subscriptions (фильтр ?is_active=true и сортировка по start_date DESC)
app.get('/api/subscriptions', (req, res) => {
    const { is_active } = req.query;
    let filter;

    if (is_active !== undefined) {
        if (is_active !== 'true' && is_active !== 'false') {
            return res.status(400).json({ error: "Параметр is_active должен быть true или false" });
        }
        filter = is_active === 'true';
    }

    const subscriptions = db.getAllSubscriptions(filter);
    res.json(subscriptions);
});

// 2. POST /api/subscriptions (создание новой подписки)
app.post('/api/subscriptions', (req, res) => {
    const { user_id, plan_type, start_date, is_active } = req.body;

    if (!user_id || !plan_type) {
        return res.status(400).json({ error: "Поля user_id и plan_type обязательны" });
    }

    // Проверка даты -> при ошибке возвращаем 400
    if (!isValidDate(start_date)) {
        return res.status(400).json({ error: "Неверный формат даты start_date" });
    }

    const activeFlag = is_active !== undefined ? Boolean(is_active) : true;
    const newSubscription = db.createSubscription(user_id, plan_type, start_date, activeFlag);

    res.status(201).json(newSubscription);
});

// 3. PUT /api/subscriptions/:id (обновление is_active и установка end_date при деактивации)
app.put('/api/subscriptions/:id', (req, res) => {
    const id = Number(req.params.id);
    const { is_active } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Некорректный ID" });
    }

    if (typeof is_active !== 'boolean') {
        return res.status(400).json({ error: "Поле is_active должно быть boolean (true/false)" });
    }

    const updated = db.updateSubscriptionStatus(id, is_active);
    if (!updated) {
        return res.status(404).json({ error: "Подписка не найдена" });
    }

    res.json(updated);
});

// 4. DELETE /api/subscriptions/:id (удаление подписки)
app.delete('/api/subscriptions/:id', (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Некорректный ID" });
    }

    const deleted = db.deleteSubscription(id);
    if (!deleted) {
        return res.status(404).json({ error: "Подписка не найдена" });
    }

    res.json({ message: "Подписка успешно удалена" });
});

// Обработка несуществующих маршрутов (ошибка 404)
app.use((req, res) => {
    res.status(404).json({ error: "Not found" });
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});
