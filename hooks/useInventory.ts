import { useCallback, useMemo } from 'react';
import { useApi } from './useApi';
import { inventoryApi } from '../services/api';
import type { InventoryItem, InventoryCategory } from '../types/data';

export function useInventory() {
  const fetcher = useCallback(() => inventoryApi.getAll(), []);
  const { data, loading, error, refetch } = useApi<InventoryItem[]>(fetcher);

  const items = data ?? [];
  const lowStockItems = useMemo(() => items.filter((i) => i.isLowStock), [items]);

  const byCategory = useMemo(() => {
    const grouped: Record<string, InventoryItem[]> = {};
    for (const item of items) {
      if (!grouped[item.category]) grouped[item.category] = [];
      grouped[item.category].push(item);
    }
    return grouped;
  }, [items]);

  const categories = useMemo(() => {
    const cats = [...new Set(items.map((i) => i.category))] as InventoryCategory[];
    return cats.sort();
  }, [items]);

  return {
    items,
    lowStockItems,
    byCategory,
    categories,
    loading,
    error,
    refetch,
  };
}
