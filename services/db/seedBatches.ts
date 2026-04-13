import { getDb } from './database';
import type { SeedBatch } from '../../types/data';

function rowToBatch(row: Record<string, unknown>): SeedBatch {
  return {
    id: row.id as string,
    cropId: row.cropId as string,
    cropName: row.cropName as string,
    quantity: row.quantity as number,
    seedingDate: row.seedingDate as string,
    expectedHarvestDate: row.expectedHarvestDate as string,
    status: row.status as SeedBatch['status'],
    notes: row.notes as string,
  };
}

export const seedBatchesDb = {
  getAll: async (): Promise<SeedBatch[]> => {
    const db = await getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM seed_batches ORDER BY seedingDate DESC'
    );
    return rows.map(rowToBatch);
  },

  getActive: async (): Promise<SeedBatch[]> => {
    const db = await getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      "SELECT * FROM seed_batches WHERE status = 'germinating' ORDER BY seedingDate DESC"
    );
    return rows.map(rowToBatch);
  },

  getById: async (id: string): Promise<SeedBatch | undefined> => {
    const db = await getDb();
    const row = await db.getFirstAsync<Record<string, unknown>>(
      'SELECT * FROM seed_batches WHERE id = ?', id
    );
    return row ? rowToBatch(row) : undefined;
  },

  create: async (data: Omit<SeedBatch, 'id'>): Promise<SeedBatch> => {
    const db = await getDb();
    const id = crypto.randomUUID();
    await db.runAsync(
      `INSERT INTO seed_batches (id, cropId, cropName, quantity, seedingDate, expectedHarvestDate, status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      id, data.cropId, data.cropName, data.quantity, data.seedingDate,
      data.expectedHarvestDate, data.status, data.notes ?? ''
    );
    return { ...data, id };
  },

  updateStatus: async (id: string, status: SeedBatch['status']): Promise<SeedBatch> => {
    const db = await getDb();
    const existing = await seedBatchesDb.getById(id);
    if (!existing) throw new Error(`Seed batch ${id} not found`);
    await db.runAsync('UPDATE seed_batches SET status = ? WHERE id = ?', status, id);
    return { ...existing, status };
  },

  delete: async (id: string): Promise<void> => {
    const db = await getDb();
    await db.runAsync('DELETE FROM seed_batches WHERE id = ?', id);
  },
};
