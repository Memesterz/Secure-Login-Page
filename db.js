const Database = require('better-sqlite3')
const db = new Database('app.db')

db.pragma('journal_mode = wal')

db.exec(`
    CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL
    )
`)

module.exports = db