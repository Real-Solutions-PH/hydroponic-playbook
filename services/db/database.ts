import * as SQLite from 'expo-sqlite';
import { createSchema } from './schema';
import { seedDatabase } from './seed';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('hydroguide.db');
  return db;
}

export async function initDatabase(): Promise<void> {
  const database = await getDb();
  await createSchema(database);
  await seedDatabase(database);
}
