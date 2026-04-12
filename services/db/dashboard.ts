import { getDb } from './database';
import type { DashboardData } from '../../types/data';

export const dashboardDb = {
  getData: async (): Promise<DashboardData> => {
    const db = await getDb();

    const [
      activeSetups,
      activeBatches,
      nearHarvest,
      lowStock,
      todayTotal,
      todayDone,
    ] = await Promise.all([
      db.getFirstAsync<{ count: number }>("SELECT COUNT(*) as count FROM setups WHERE status = 'active'"),
      db.getFirstAsync<{ count: number }>("SELECT COUNT(*) as count FROM plant_batches WHERE status = 'active'"),
      db.getFirstAsync<{ count: number }>("SELECT COUNT(*) as count FROM plant_batches WHERE status = 'active' AND daysToHarvest <= 7"),
      db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM inventory_items WHERE isLowStock = 1'),
      db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM daily_tasks'),
      db.getFirstAsync<{ count: number }>("SELECT COUNT(*) as count FROM daily_tasks WHERE status = 'done'"),
    ]);

    const total = todayTotal?.count ?? 0;
    const done = todayDone?.count ?? 0;
    const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;

    const upcomingRows = await db.getAllAsync<Record<string, unknown>>(
      "SELECT id, cropName, setupName, daysToHarvest, quantity FROM plant_batches WHERE status = 'active' AND daysToHarvest <= 14 ORDER BY daysToHarvest ASC LIMIT 5"
    );

    return {
      stats: {
        activeSetups: activeSetups?.count ?? 0,
        activePlantBatches: activeBatches?.count ?? 0,
        cropsNearHarvest: nearHarvest?.count ?? 0,
        lowStockItems: lowStock?.count ?? 0,
        taskCompletionRate: completionRate,
        todayTasksTotal: total,
        todayTasksDone: done,
      },
      recentActivity: [],
      upcomingHarvests: upcomingRows.map((r) => ({
        id: r.id as string,
        cropName: r.cropName as string,
        setupName: r.setupName as string,
        daysUntilHarvest: r.daysToHarvest as number,
        quantity: r.quantity as number,
      })),
      alerts: [],
    };
  },
};
