import { getDb } from './database';
import type { InventoryItem } from '../../types/data';

function rowToItem(row: Record<string, unknown>): InventoryItem {
  return {
    id: row.id as string,
    name: row.name as string,
    category: row.category as InventoryItem['category'],
    currentQuantity: row.currentQuantity as number,
    unit: row.unit as string,
    minimumStock: row.minimumStock as number,
    lastRestocked: row.lastRestocked as string,
    isLowStock: (row.isLowStock as number) === 1,
    notes: row.notes as string,
  };
}

export const inventoryDb = {
  getAll: async (): Promise<InventoryItem[]> => {
    const db = await getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>('SELECT * FROM inventory_items ORDER BY name');
    return rows.map(rowToItem);
  },

  getLowStock: async (): Promise<InventoryItem[]> => {
    const db = await getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM inventory_items WHERE isLowStock = 1 ORDER BY name'
    );
    return rows.map(rowToItem);
  },

  getByCategory: async (category: string): Promise<InventoryItem[]> => {
    const db = await getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM inventory_items WHERE category = ? ORDER BY name',
      category
    );
    return rows.map(rowToItem);
  },

  getById: async (id: string): Promise<InventoryItem | undefined> => {
    const db = await getDb();
    const row = await db.getFirstAsync<Record<string, unknown>>('SELECT * FROM inventory_items WHERE id = ?', id);
    return row ? rowToItem(row) : undefined;
  },

  create: async (data: Omit<InventoryItem, 'id'>): Promise<InventoryItem> => {
    const db = await getDb();
    const id = crypto.randomUUID();
    const isLowStock = data.currentQuantity <= data.minimumStock;
    await db.runAsync(
      `INSERT INTO inventory_items (id, name, category, currentQuantity, unit, minimumStock, lastRestocked, isLowStock, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id, data.name, data.category, data.currentQuantity, data.unit,
      data.minimumStock, data.lastRestocked, isLowStock ? 1 : 0, data.notes ?? ''
    );
    return { ...data, id, isLowStock };
  },

  update: async (id: string, data: Partial<InventoryItem>): Promise<InventoryItem> => {
    const db = await getDb();
    const existing = await inventoryDb.getById(id);
    if (!existing) throw new Error(`Inventory item ${id} not found`);
    const merged = { ...existing, ...data };
    merged.isLowStock = merged.currentQuantity <= merged.minimumStock;
    await db.runAsync(
      `UPDATE inventory_items SET name=?, category=?, currentQuantity=?, unit=?, minimumStock=?, lastRestocked=?, isLowStock=?, notes=? WHERE id=?`,
      merged.name, merged.category, merged.currentQuantity, merged.unit,
      merged.minimumStock, merged.lastRestocked, merged.isLowStock ? 1 : 0, merged.notes, id
    );
    return merged;
  },
};
