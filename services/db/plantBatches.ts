import { getDb } from './database';
import type { PlantBatch } from '../../types/data';

function rowToBatch(row: Record<string, unknown>): PlantBatch {
  return {
    id: row.id as string,
    cropId: row.cropId as string,
    cropName: row.cropName as string,
    setupId: row.setupId as string,
    setupName: row.setupName as string,
    quantity: row.quantity as number,
    plantingDate: row.plantingDate as string,
    expectedHarvestDate: row.expectedHarvestDate as string,
    growthStage: row.growthStage as PlantBatch['growthStage'],
    status: row.status as PlantBatch['status'],
    notes: row.notes as string,
    daysToHarvest: row.daysToHarvest as number,
  };
}

export const plantBatchesDb = {
  getAll: async (): Promise<PlantBatch[]> => {
    const db = await getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>('SELECT * FROM plant_batches ORDER BY plantingDate DESC');
    return rows.map(rowToBatch);
  },

  getActive: async (): Promise<PlantBatch[]> => {
    const db = await getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM plant_batches WHERE status = ? ORDER BY plantingDate DESC', 'active'
    );
    return rows.map(rowToBatch);
  },

  getBySetup: async (setupId: string): Promise<PlantBatch[]> => {
    const db = await getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM plant_batches WHERE setupId = ? ORDER BY plantingDate DESC',
      setupId
    );
    return rows.map(rowToBatch);
  },

  getById: async (id: string): Promise<PlantBatch | undefined> => {
    const db = await getDb();
    const row = await db.getFirstAsync<Record<string, unknown>>('SELECT * FROM plant_batches WHERE id = ?', id);
    return row ? rowToBatch(row) : undefined;
  },

  create: async (data: Omit<PlantBatch, 'id'>): Promise<PlantBatch> => {
    const db = await getDb();
    const id = crypto.randomUUID();
    await db.runAsync(
      `INSERT INTO plant_batches (id, cropId, cropName, setupId, setupName, quantity, plantingDate, expectedHarvestDate, growthStage, status, notes, daysToHarvest)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id, data.cropId, data.cropName, data.setupId, data.setupName, data.quantity,
      data.plantingDate, data.expectedHarvestDate, data.growthStage, data.status, data.notes ?? '', data.daysToHarvest
    );
    return { ...data, id };
  },

  update: async (id: string, data: Partial<PlantBatch>): Promise<PlantBatch> => {
    const db = await getDb();
    const existing = await plantBatchesDb.getById(id);
    if (!existing) throw new Error(`Plant batch ${id} not found`);
    const updated = { ...existing, ...data };
    await db.runAsync(
      `UPDATE plant_batches SET cropId=?, cropName=?, setupId=?, setupName=?, quantity=?, plantingDate=?, expectedHarvestDate=?, growthStage=?, status=?, notes=?, daysToHarvest=? WHERE id=?`,
      updated.cropId, updated.cropName, updated.setupId, updated.setupName, updated.quantity,
      updated.plantingDate, updated.expectedHarvestDate, updated.growthStage, updated.status,
      updated.notes, updated.daysToHarvest, id
    );
    return updated;
  },
};
