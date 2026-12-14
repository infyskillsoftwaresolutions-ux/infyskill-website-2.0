// Server code only (route handlers and server components).
import type { DatabaseSync } from 'node:sqlite';
import { openDatabase } from './schema.mjs';

// One connection per server process (kept on globalThis so hot reload in dev doesn't open more).
const g = globalThis as unknown as { __infyskillDb?: DatabaseSync };

export function db(): DatabaseSync {
  if (!g.__infyskillDb) g.__infyskillDb = openDatabase() as DatabaseSync;
  return g.__infyskillDb;
}

/** Runs fn inside one transaction (all or nothing). */
export function transaction<T>(fn: () => T): T {
  const d = db();
  d.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    d.exec('COMMIT');
    return result;
  } catch (error) {
    d.exec('ROLLBACK');
    throw error;
  }
}

export function logActivity(actor: string, action: string, detail = '') {
  db().prepare('INSERT INTO activity (actor, action, detail) VALUES (?, ?, ?)').run(actor, action, detail.slice(0, 500));
}
