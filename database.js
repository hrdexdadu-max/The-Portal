const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.resolve(__dirname, 'portal.db');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

function initDatabase() {
  const schema = `
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      passwordHash TEXT NOT NULL,
      role TEXT DEFAULT 'customer',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      userEmail TEXT NOT NULL,
      category TEXT NOT NULL,
      subcategory TEXT NOT NULL,
      deliveryAddress TEXT,
      notes TEXT,
      total REAL NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      status TEXT DEFAULT 'pending',
      FOREIGN KEY(userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS providers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL UNIQUE,
      storeName TEXT NOT NULL,
      category TEXT NOT NULL,
      rating REAL DEFAULT 0,
      totalEarnings REAL DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS provider_bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bookingId INTEGER NOT NULL,
      providerId INTEGER NOT NULL,
      status TEXT DEFAULT 'pending',
      earnings REAL,
      acceptedAt DATETIME,
      FOREIGN KEY(bookingId) REFERENCES bookings(id),
      FOREIGN KEY(providerId) REFERENCES providers(id)
    );

    CREATE TABLE IF NOT EXISTS admin_state (
      id INTEGER PRIMARY KEY,
      blockedUsers TEXT DEFAULT '[]'
    );
  `;

  schema.split(';').forEach(statement => {
    if (statement.trim()) {
      db.exec(statement);
    }
  });

  // Initialize admin state
  const adminCheck = db.prepare('SELECT * FROM admin_state WHERE id = 1').get();
  if (!adminCheck) {
    db.prepare('INSERT INTO admin_state (id, blockedUsers) VALUES (1, ?)').run('[]');
  }

  const admin = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@example.com');
  if (!admin) {
    const passwordHash = bcrypt.hashSync('admin123', 8);
    db.prepare('INSERT INTO users (email, passwordHash, role) VALUES (?, ?, ?)').run(
      'admin@example.com',
      passwordHash,
      'admin'
    );
  }

  console.log('Database initialized');
}

module.exports = { db, initDatabase };
