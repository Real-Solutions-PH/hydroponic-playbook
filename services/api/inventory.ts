import { STORAGE_MODE } from '../../config/env';
import { apiClient } from './client';
import { inventoryDb } from '../db/inventory';
import type { InventoryItem } from '../../types/data';
import inventoryJson from '../../data/inventory.json';

const typedInventory = inventoryJson as InventoryItem[];

export const inventoryApi = {
  getAll: async (): Promise<InventoryItem[]> => {
    if (STORAGE_MODE === 'sqlite') return inventoryDb.getAll();
    if (STORAGE_MODE === 'local-json') return typedInventory;
    return apiClient.get<InventoryItem[]>('/inventory');
  },

  getLowStock: async (): Promise<InventoryItem[]> => {
    if (STORAGE_MODE === 'sqlite') return inventoryDb.getLowStock();
    if (STORAGE_MODE === 'local-json') return typedInventory.filter((i) => i.isLowStock);
    return apiClient.get<InventoryItem[]>('/inventory?lowStock=true');
  },

  getByCategory: async (category: string): Promise<InventoryItem[]> => {
    if (STORAGE_MODE === 'sqlite') return inventoryDb.getByCategory(category);
    if (STORAGE_MODE === 'local-json') return typedInventory.filter((i) => i.category === category);
    return apiClient.get<InventoryItem[]>(`/inventory?category=${category}`);
  },

  getById: async (id: string): Promise<InventoryItem | undefined> => {
    if (STORAGE_MODE === 'sqlite') return inventoryDb.getById(id);
    if (STORAGE_MODE === 'local-json') return typedInventory.find((i) => i.id === id);
    return apiClient.get<InventoryItem>(`/inventory/${id}`);
  },

  create: async (data: Omit<InventoryItem, 'id'>): Promise<InventoryItem> => {
    if (STORAGE_MODE === 'sqlite') return inventoryDb.create(data);
    if (STORAGE_MODE === 'local-json') {
      const newItem: InventoryItem = { ...data, id: `inv-${Date.now()}` };
      return newItem;
    }
    return apiClient.post<InventoryItem>('/inventory', data);
  },

  update: async (id: string, data: Partial<InventoryItem>): Promise<InventoryItem> => {
    if (STORAGE_MODE === 'sqlite') return inventoryDb.update(id, data);
    if (STORAGE_MODE === 'local-json') {
      const existing = typedInventory.find((i) => i.id === id);
      if (!existing) throw new Error(`Inventory item ${id} not found`);
      return { ...existing, ...data };
    }
    return apiClient.put<InventoryItem>(`/inventory/${id}`, data);
  },
};
