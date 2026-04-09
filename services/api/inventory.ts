import { DEV_MODE } from '../../config/env';
import { apiClient } from './client';
import type { InventoryItem } from '../../types/data';
import inventoryJson from '../../data/inventory.json';

const typedInventory = inventoryJson as InventoryItem[];

export const inventoryApi = {
  getAll: async (): Promise<InventoryItem[]> => {
    if (DEV_MODE) {
      return typedInventory;
    }
    return apiClient.get<InventoryItem[]>('/inventory');
  },

  getLowStock: async (): Promise<InventoryItem[]> => {
    if (DEV_MODE) {
      return typedInventory.filter((i) => i.isLowStock);
    }
    return apiClient.get<InventoryItem[]>('/inventory?lowStock=true');
  },

  getByCategory: async (category: string): Promise<InventoryItem[]> => {
    if (DEV_MODE) {
      return typedInventory.filter((i) => i.category === category);
    }
    return apiClient.get<InventoryItem[]>(`/inventory?category=${category}`);
  },

  getById: async (id: string): Promise<InventoryItem | undefined> => {
    if (DEV_MODE) {
      return typedInventory.find((i) => i.id === id);
    }
    return apiClient.get<InventoryItem>(`/inventory/${id}`);
  },

  create: async (data: Omit<InventoryItem, 'id'>): Promise<InventoryItem> => {
    if (DEV_MODE) {
      const newItem: InventoryItem = { ...data, id: `inv-${Date.now()}` };
      return newItem;
    }
    return apiClient.post<InventoryItem>('/inventory', data);
  },

  update: async (id: string, data: Partial<InventoryItem>): Promise<InventoryItem> => {
    if (DEV_MODE) {
      const existing = typedInventory.find((i) => i.id === id);
      if (!existing) throw new Error(`Inventory item ${id} not found`);
      return { ...existing, ...data };
    }
    return apiClient.put<InventoryItem>(`/inventory/${id}`, data);
  },
};
