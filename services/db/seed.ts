import type * as SQLite from 'expo-sqlite';
import type { Setup, PlantBatch, InventoryItem, DailyTask, AppNotification, UserProfile } from '../../types/data';

import setupsJson from '../../data/setups.json';
import batchesJson from '../../data/plantBatches.json';
import inventoryJson from '../../data/inventory.json';
import tasksJson from '../../data/dailyTasks.json';
import notificationsJson from '../../data/notifications.json';
import userJson from '../../data/user.json';

const SEED_VERSION = '1';

export async function seedDatabase(db: SQLite.SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM db_meta WHERE key = ?',
    'seed_version'
  );

  if (row?.value === SEED_VERSION) return;

  await db.withTransactionAsync(async () => {
    const setups = setupsJson as Setup[];
    for (const s of setups) {
      await db.runAsync(
        `INSERT OR IGNORE INTO setups (id, name, type, capacity, location, startDate, waterVolume, notes, status, activePlants, imageUrl)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        s.id, s.name, s.type, s.capacity, s.location, s.startDate, s.waterVolume,
        s.notes ?? '', s.status, s.activePlants, s.imageUrl ?? null
      );
    }

    const batches = batchesJson as PlantBatch[];
    for (const b of batches) {
      await db.runAsync(
        `INSERT OR IGNORE INTO plant_batches (id, cropId, cropName, setupId, setupName, quantity, plantingDate, expectedHarvestDate, growthStage, status, notes, daysToHarvest)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        b.id, b.cropId, b.cropName, b.setupId, b.setupName, b.quantity,
        b.plantingDate, b.expectedHarvestDate, b.growthStage, b.status, b.notes ?? '', b.daysToHarvest
      );
    }

    const inventory = inventoryJson as InventoryItem[];
    for (const i of inventory) {
      await db.runAsync(
        `INSERT OR IGNORE INTO inventory_items (id, name, category, currentQuantity, unit, minimumStock, lastRestocked, isLowStock, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        i.id, i.name, i.category, i.currentQuantity, i.unit, i.minimumStock,
        i.lastRestocked, i.isLowStock ? 1 : 0, i.notes ?? ''
      );
    }

    const tasks = tasksJson as DailyTask[];
    for (const t of tasks) {
      await db.runAsync(
        `INSERT OR IGNORE INTO daily_tasks (id, setupId, setupName, task, category, status, dueTime, estimatedMinutes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        t.id, t.setupId, t.setupName, t.task, t.category, t.status, t.dueTime, t.estimatedMinutes
      );
    }

    const notifications = notificationsJson as AppNotification[];
    for (const n of notifications) {
      await db.runAsync(
        `INSERT OR IGNORE INTO notifications (id, type, title, message, timestamp, read, actionRoute, actionParams)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        n.id, n.type, n.title, n.message, n.timestamp, n.read ? 1 : 0,
        n.actionRoute ?? null, n.actionParams ? JSON.stringify(n.actionParams) : null
      );
    }

    const user = userJson as UserProfile;
    await db.runAsync(
      `INSERT OR IGNORE INTO user_profile (id, name, farmName, location, email, avatarUrl, setupCount, activeCrops, memberSince, preferences)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      user.id, user.name, user.farmName, user.location, user.email,
      user.avatarUrl ?? null, user.setupCount, user.activeCrops, user.memberSince,
      JSON.stringify(user.preferences)
    );

    await db.runAsync(
      `INSERT OR REPLACE INTO db_meta (key, value) VALUES (?, ?)`,
      'seed_version', SEED_VERSION
    );
  });
}
