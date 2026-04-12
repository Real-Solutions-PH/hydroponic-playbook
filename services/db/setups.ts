import { getDb } from './database';
import type { Setup } from '../../types/data';

function rowToSetup(row: Record<string, unknown>): Setup {
  return {
    id: row.id as string,
    name: row.name as string,
    type: row.type as Setup['type'],
    capacity: row.capacity as number,
    location: row.location as string,
    startDate: row.startDate as string,
    waterVolume: row.waterVolume as string,
    notes: row.notes as string,
    status: row.status as Setup['status'],
    activePlants: row.activePlants as number,
    imageUrl: (row.imageUrl as string | null) ?? null,
  };
}

export const setupsDb = {
  getAll: async (): Promise<Setup[]> => {
    const db = await getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>('SELECT * FROM setups ORDER BY startDate DESC');
    return rows.map(rowToSetup);
  },

  getActive: async (): Promise<Setup[]> => {
    const db = await getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM setups WHERE status = ? ORDER BY startDate DESC', 'active'
    );
    return rows.map(rowToSetup);
  },

  getById: async (id: string): Promise<Setup | undefined> => {
    const db = await getDb();
    const row = await db.getFirstAsync<Record<string, unknown>>('SELECT * FROM setups WHERE id = ?', id);
    return row ? rowToSetup(row) : undefined;
  },

  create: async (data: Omit<Setup, 'id'>): Promise<Setup> => {
    const db = await getDb();
    const id = crypto.randomUUID();
    await db.runAsync(
      `INSERT INTO setups (id, name, type, capacity, location, startDate, waterVolume, notes, status, activePlants, imageUrl)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id, data.name, data.type, data.capacity, data.location, data.startDate,
      data.waterVolume, data.notes ?? '', data.status, data.activePlants, data.imageUrl ?? null
    );
    return { ...data, id };
  },

  update: async (id: string, data: Partial<Setup>): Promise<Setup> => {
    const db = await getDb();
    const existing = await setupsDb.getById(id);
    if (!existing) throw new Error(`Setup ${id} not found`);
    const updated = { ...existing, ...data };
    await db.runAsync(
      `UPDATE setups SET name=?, type=?, capacity=?, location=?, startDate=?, waterVolume=?, notes=?, status=?, activePlants=?, imageUrl=? WHERE id=?`,
      updated.name, updated.type, updated.capacity, updated.location, updated.startDate,
      updated.waterVolume, updated.notes, updated.status, updated.activePlants, updated.imageUrl ?? null, id
    );
    return updated;
  },

  archive: async (id: string): Promise<Setup> => {
    return setupsDb.update(id, { status: 'archived' });
  },
};
