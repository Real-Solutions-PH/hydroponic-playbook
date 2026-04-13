import type { LifecycleStage, SeedTask, SeedTaskType, TaskStatus } from '../types/data';

function parseDuration(duration: string): { start: number; end: number } {
  const rangeMatch = duration.match(/Days?\s+(\d+)-(\d+)/i);
  if (rangeMatch) {
    return { start: parseInt(rangeMatch[1]), end: parseInt(rangeMatch[2]) };
  }
  const openMatch = duration.match(/Days?\s+(\d+)\+/i);
  if (openMatch) {
    const n = parseInt(openMatch[1]);
    return { start: n, end: n };
  }
  const singleMatch = duration.match(/Days?\s+(\d+)/i);
  if (singleMatch) {
    const n = parseInt(singleMatch[1]);
    return { start: n, end: n };
  }
  return { start: 0, end: 0 };
}

function parseHarvestDays(harvestCycle: string): number {
  const rangeMatch = harvestCycle.match(/(\d+)-(\d+)/);
  if (rangeMatch) {
    return Math.round((parseInt(rangeMatch[1]) + parseInt(rangeMatch[2])) / 2);
  }
  const singleMatch = harvestCycle.match(/(\d+)/);
  return singleMatch ? parseInt(singleMatch[1]) : 28;
}

export function computeHarvestDate(seedingDate: string, harvestCycle: string): string {
  const days = parseHarvestDays(harvestCycle);
  const d = new Date(seedingDate);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

interface StageTaskConfig {
  taskType: SeedTaskType;
  task: string;
  estimatedMinutes: number;
}

const STAGE_TASK_MAP: Record<string, StageTaskConfig> = {
  'Seedling': {
    taskType: 'move-to-sunlight',
    task: 'Seedling stage reached: move to indirect sunlight and begin dilute nutrient solution (EC 1.0)',
    estimatedMinutes: 10,
  },
  'Vegetative Growth': {
    taskType: 'transplant',
    task: 'Vegetative stage reached: transplant seedlings to hydroponic system and increase EC to target range',
    estimatedMinutes: 30,
  },
  'Harvest': {
    taskType: 'harvest-ready',
    task: 'Harvest ready: first harvest available — cut top 6-8 inches, leaving 3-4 inches for regrowth',
    estimatedMinutes: 20,
  },
};

export function generateSeedTasks(
  seedBatchId: string,
  cropName: string,
  cropId: string,
  seedingDate: string,
  lifecycle: LifecycleStage[]
): Omit<SeedTask, 'id'>[] {
  const tasks: Omit<SeedTask, 'id'>[] = [];

  for (const stage of lifecycle) {
    const config = STAGE_TASK_MAP[stage.stage];
    if (!config) continue;

    const { start } = parseDuration(stage.duration);
    const dueDate = addDays(seedingDate, start);

    tasks.push({
      seedBatchId,
      seedBatchName: cropName,
      cropId,
      task: `[${cropName}] ${config.task}`,
      taskType: config.taskType,
      dueDate,
      status: 'pending' as TaskStatus,
      estimatedMinutes: config.estimatedMinutes,
    });
  }

  return tasks;
}
