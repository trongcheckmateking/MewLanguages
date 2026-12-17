import { DatabaseSync } from 'node:sqlite';
import { readdirSync, readFileSync } from 'node:fs';

export function openDatabase(file = ':memory:') {
  const db = new DatabaseSync(file);
  db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=4000;');
  db.exec('CREATE TABLE IF NOT EXISTS migrations (name TEXT PRIMARY KEY)');
  const folder = new URL('../drizzle/', import.meta.url);
  for (const file of readdirSync(folder)
    .filter((n) => n.endsWith('.sql'))
    .sort()) {
    if (db.prepare('SELECT name FROM migrations WHERE name=?').get(file)) continue;
    db.exec('BEGIN IMMEDIATE');
    try {
      db.exec(readFileSync(new URL(file, folder), 'utf8'));
      db.prepare('INSERT INTO migrations(name) VALUES (?)').run(file);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
  return { db, binding: sqliteBinding(db) };
}

export function sqliteBinding(db) {
  // The same query handlers run on SQLite in development and D1 in production.
  return {
    // Match D1's atomic write batches, including rollback on a late failure.
    batch(statements) {
      db.exec('BEGIN IMMEDIATE');
      try {
        const results = statements.map((stmt) => stmt.run());
        db.exec('COMMIT');
        return results;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
    prepare(sql) {
      const statement = db.prepare(sql);
      return {
        bind(...values) {
          return {
            first: () => statement.get(...values),
            all: () => ({ results: statement.all(...values) }),
            run: () => ({ meta: statement.run(...values) }),
          };
        },
      };
    },
  };
}
