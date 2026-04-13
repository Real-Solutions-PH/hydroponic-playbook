import type * as SQLite from 'expo-sqlite';

export async function createSchema(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS setups (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      capacity INTEGER NOT NULL,
      location TEXT NOT NULL,
      startDate TEXT NOT NULL,
      waterVolume TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'active',
      activePlants INTEGER NOT NULL DEFAULT 0,
      imageUrl TEXT
    );

    CREATE TABLE IF NOT EXISTS plant_batches (
      id TEXT PRIMARY KEY,
      cropId TEXT NOT NULL,
      cropName TEXT NOT NULL,
      setupId TEXT NOT NULL,
      setupName TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      plantingDate TEXT NOT NULL,
      expectedHarvestDate TEXT NOT NULL,
      growthStage TEXT NOT NULL DEFAULT 'germination',
      status TEXT NOT NULL DEFAULT 'active',
      notes TEXT NOT NULL DEFAULT '',
      daysToHarvest INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS inventory_items (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      currentQuantity REAL NOT NULL DEFAULT 0,
      unit TEXT NOT NULL,
      minimumStock REAL NOT NULL DEFAULT 0,
      lastRestocked TEXT NOT NULL,
      isLowStock INTEGER NOT NULL DEFAULT 0,
      notes TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS daily_tasks (
      id TEXT PRIMARY KEY,
      setupId TEXT NOT NULL,
      setupName TEXT NOT NULL,
      task TEXT NOT NULL,
      category TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      dueTime TEXT NOT NULL,
      estimatedMinutes INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      read INTEGER NOT NULL DEFAULT 0,
      actionRoute TEXT,
      actionParams TEXT
    );

    CREATE TABLE IF NOT EXISTS user_profile (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      farmName TEXT NOT NULL,
      location TEXT NOT NULL,
      email TEXT NOT NULL,
      avatarUrl TEXT,
      setupCount INTEGER NOT NULL DEFAULT 0,
      activeCrops INTEGER NOT NULL DEFAULT 0,
      memberSince TEXT NOT NULL,
      preferences TEXT NOT NULL DEFAULT '{}'
    );

    CREATE TABLE IF NOT EXISTS db_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_plant_batches_setupId ON plant_batches(setupId);
    CREATE INDEX IF NOT EXISTS idx_daily_tasks_setupId ON daily_tasks(setupId);

    CREATE TABLE IF NOT EXISTS seed_batches (
      id TEXT PRIMARY KEY,
      cropId TEXT NOT NULL,
      cropName TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      seedingDate TEXT NOT NULL,
      expectedHarvestDate TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'germinating',
      notes TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS seed_tasks (
      id TEXT PRIMARY KEY,
      seedBatchId TEXT NOT NULL,
      seedBatchName TEXT NOT NULL,
      cropId TEXT NOT NULL,
      task TEXT NOT NULL,
      taskType TEXT NOT NULL,
      dueDate TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      estimatedMinutes INTEGER NOT NULL DEFAULT 15,
      FOREIGN KEY (seedBatchId) REFERENCES seed_batches(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_seed_tasks_seedBatchId ON seed_tasks(seedBatchId);
    CREATE INDEX IF NOT EXISTS idx_seed_tasks_dueDate ON seed_tasks(dueDate);
  `);
}
