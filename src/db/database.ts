
import { SQLiteDatabase } from 'expo-sqlite';

export interface Expense {
    id: number;
    title: string;
    amount: number;
    category: string;
    date: string;
}

export const CATEGORIES = ['Food', 'Transport', 'Bills', 'Other'];

export async function initializeDatabase(db: SQLiteDatabase) {
    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS expenses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL CHECK(length(trim(title)) > 0),
            amount REAL NOT NULL CHECK(amount > 0),
            category TEXT NOT NULL
                CHECK(category IN ('Food', 'Transport', 'Bills', 'Other')),
            date TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
        );
    `);
}

// Add a new expense
export async function addExpense(
    db: SQLiteDatabase,
    title: string,
    amount: number,
    category: string
) {
    if (!title.trim() || !Number.isFinite(amount) || amount <= 0 ||
        !CATEGORIES.includes(category)) {
        throw new Error('Invalid expense details');
    }

    await db.runAsync(
        `INSERT INTO expenses (title, amount, category)
         VALUES (?, ?, ?)`,
        title.trim(),
        amount,
        category
    );
}

// Get expenses with category filter and search
export async function getFilteredExpenses(
    db: SQLiteDatabase,
    category: string,
    search: string
): Promise<Expense[]> {

    let sql = 'SELECT * FROM expenses WHERE 1 = 1';
    const params: (string | number)[] = [];

    if (category !== 'All') {
        sql += ' AND category = ?';
        params.push(category);
    }

    if (search.trim()) {
        sql += ' AND title LIKE ?';
        params.push(`%${search.trim()}%`);
    }

    sql += ' ORDER BY id DESC';

    return await db.getAllAsync<Expense>(sql, ...params);
}

// Update an existing expense
export async function updateExpense(
    db: SQLiteDatabase,
    id: number,
    title: string,
    amount: number,
    category: string
) {
    if (!title.trim() || !Number.isFinite(amount) || amount <= 0 ||
        !CATEGORIES.includes(category)) {
        throw new Error('Invalid expense details');
    }

    await db.runAsync(
        `UPDATE expenses
         SET title = ?, amount = ?, category = ?
         WHERE id = ?`,
        title.trim(),
        amount,
        category,
        id
    );
}

// Delete an expense
export async function deleteExpense(
    db: SQLiteDatabase,
    id: number
) {
    await db.runAsync(
        'DELETE FROM expenses WHERE id = ?',
        id
    );
}

// Calculate total according to category and search
export async function getFilteredTotal(
    db: SQLiteDatabase,
    category: string,
    search: string
): Promise<number> {

    let sql = 'SELECT SUM(amount) as total FROM expenses WHERE 1 = 1';
    const params: (string | number)[] = [];

    if (category !== 'All') {
        sql += ' AND category = ?';
        params.push(category);
    }

    if (search.trim()) {
        sql += ' AND title LIKE ?';
        params.push(`%${search.trim()}%`);
    }

    const result = await db.getFirstAsync<{ total: number | null }>(
        sql,
        ...params
    );

    return result?.total ?? 0;
}
