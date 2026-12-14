const Database = require('better-sqlite3');
const db = new Database('subscriptions.db');

// Создание таблицы subscriptions (включая дополнительное поле end_date)
db.exec(`
  CREATE TABLE IF NOT EXISTS subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    plan_type TEXT NOT NULL,
    start_date TEXT NOT NULL,
    is_active INTEGER DEFAULT 1,
    end_date TEXT DEFAULT NULL
  )
`);

// 1. Получить все подписки (с фильтрацией по is_active и сортировкой по start_date DESC)
function getAllSubscriptions(isActiveFilter) {
    let query = 'SELECT * FROM subscriptions';
    const params = [];

    if (isActiveFilter !== undefined) {
        query += ' WHERE is_active = ?';
        params.push(isActiveFilter ? 1 : 0);
    }

    query += ' ORDER BY start_date DESC';
    return db.prepare(query).all(...params);
}

// 2. Создать новую подписку
function createSubscription(user_id, plan_type, start_date, is_active = 1) {
    const stmt = db.prepare(`
    INSERT INTO subscriptions (user_id, plan_type, start_date, is_active)
    VALUES (?, ?, ?, ?)
  `);
    const info = stmt.run(user_id, plan_type, start_date, is_active ? 1 : 0);
    return db.prepare('SELECT * FROM subscriptions WHERE id = ?').get(info.lastInsertRowid);
}

// 3. Обновить статус активности (при деактивации ставим end_date = NOW())
function updateSubscriptionStatus(id, is_active) {
    const endDate = is_active ? null : new Date().toISOString();

    const stmt = db.prepare(`
    UPDATE subscriptions
    SET is_active = ?, end_date = ?
    WHERE id = ?
  `);
    const info = stmt.run(is_active ? 1 : 0, endDate, id);

    if (info.changes === 0) return null;
    return db.prepare('SELECT * FROM subscriptions WHERE id = ?').get(id);
}

// 4. Удалить подписку по ID
function deleteSubscription(id) {
    const stmt = db.prepare('DELETE FROM subscriptions WHERE id = ?');
    const info = stmt.run(id);
    return info.changes > 0;
}

module.exports = {
    getAllSubscriptions,
    createSubscription,
    updateSubscriptionStatus,
    deleteSubscription
};
