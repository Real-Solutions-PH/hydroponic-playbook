// ─── Existing Crop Types ───

export interface Range {
  min: number;
  max: number;
  unit?: string;
}

export interface Germination {
  method: string;
  needsLight: boolean;
  daysToSprout: string;
  tempRange: string;
}

export interface LifecycleStage {
  stage: string;
  duration: string;
  steps: string[];
}

export interface HarvestAndStorage {
  harvestMethod: string;
  postHarvest: string;
  storage: string;
  shelfLife: string;
  tips: string;
}

export interface Risk {
  risk: string;
  severity: 'high' | 'medium' | 'low';
  symptoms: string;
  treatment: string;
  prevention: string;
  adjustment: string;
}

export interface Crop {
  id: string;
  name: string;
  altName: string;
  system: 'NFT' | 'Dutch Bucket';
  icon: string;
  image: string | null;
  recommendedSystems: string[];
  harvestCycle: string;
  yieldPerPlant: string;
  localPrice: string;
  ph: Range;
  ec: Range;
  ecSeedling: Range | null;
  sunlight: string;
  temperature: Range;
  humidity: string;
  germination: Germination;
  growthNotes: string;
  pests: string[];
  suitability: string;
  propagation: string;
  avoidNotes: string | null;
  lifecycle: LifecycleStage[] | null;
  harvestAndStorage: HarvestAndStorage | null;
  risks: Risk[] | null;
}

export interface CropsData {
  nft: Crop[];
  dutchBucket: Crop[];
}

// ─── Checklist Types ───

export interface ChecklistItem {
  id: string;
  task: string;
  system: string;
  time: string;
}

export interface ChecklistData {
  daily: ChecklistItem[];
  every2to3Days: ChecklistItem[];
  weekly: ChecklistItem[];
  biweekly: ChecklistItem[];
  monthly: ChecklistItem[];
}

// ─── Troubleshooting Types ───

export interface TroubleshootItem {
  id: string;
  problem: string;
  cause: string;
  solution: string;
  system: string;
  severity: 'high' | 'medium' | 'low';
}

// ─── SOP Types ───

export interface SOPSection {
  title: string;
  steps: string[];
}

export interface SOP {
  id: string;
  title: string;
  sopNumber: string;
  estimatedTime: string;
  sections: SOPSection[];
}

// ─── Quick Reference Types ───

export interface SystemParams {
  name: string;
  purpose: string;
  phTarget: string;
  ecSeedling: string;
  ecMature: string;
  reservoirSize: string;
  pumpCycle: string;
  topUpFrequency: string;
  fullReservoirChange: string;
  maxSolutionTemp: string;
  harvestCycle: string;
  dailyTime: string;
}

export interface ScalePathYear {
  year: number;
  nftUnits: number | string;
  dutchBuckets: number;
  totalCapEx?: number;
  annualNet: number;
  cumulativeNet: number;
}

export interface RevenueChannel {
  channel: string;
  percent: number;
  bestFor: string;
  pricing: string;
}

export interface QuickReferenceData {
  systemComparison: {
    nft: SystemParams;
    dutchBucket: SystemParams;
  };
  financials: {
    year1: {
      nftInvestment: number;
      nftAnnualGross: number;
      nftAnnualOpEx: number;
      nftAnnualNet: number;
      nftROI: string;
      dutchInvestment: number;
      dutchAnnualGross: number;
      dutchAnnualOpEx: number;
      dutchAnnualNet: number;
      dutchROI: string;
      combinedInvestment: number;
      combinedAnnualGross: number;
      combinedAnnualOpEx: number;
      combinedAnnualNet: number;
      combinedROI: string;
    };
    scalePath: ScalePathYear[];
  };
  nutrientMixing: {
    steps: string[];
  };
  revenueChannels: RevenueChannel[];
}

// ─── Setup Management Types ───

export type SetupType = 'NFT' | 'DFT' | 'Dutch Bucket' | 'Kratky' | 'Aeroponics' | 'Wick';
export type SetupStatus = 'active' | 'archived';

export interface Setup {
  id: string;
  name: string;
  type: SetupType;
  capacity: number;
  location: string;
  startDate: string;
  waterVolume: string;
  notes: string;
  status: SetupStatus;
  activePlants: number;
  imageUrl: string | null;
}

// ─── Plant Batch Types ───

export type GrowthStage = 'germination' | 'seedling' | 'vegetative' | 'flowering' | 'fruiting' | 'harvest-ready';
export type PlantStatus = 'active' | 'harvested' | 'failed' | 'discarded';

export interface PlantBatch {
  id: string;
  cropId: string;
  cropName: string;
  setupId: string;
  setupName: string;
  quantity: number;
  plantingDate: string;
  expectedHarvestDate: string;
  growthStage: GrowthStage;
  status: PlantStatus;
  notes: string;
  daysToHarvest: number;
}

// ─── Inventory Types ───

export type InventoryCategory = 'seeds' | 'media' | 'nutrients' | 'equipment' | 'packaging' | 'other';

export interface InventoryItem {
  id: string;
  name: string;
  category: InventoryCategory;
  currentQuantity: number;
  unit: string;
  minimumStock: number;
  lastRestocked: string;
  isLowStock: boolean;
  notes: string;
}

// ─── Daily Task Types ───

export type TaskStatus = 'pending' | 'done' | 'skipped' | 'delayed';

export interface DailyTask {
  id: string;
  setupId: string;
  setupName: string;
  task: string;
  category: string;
  status: TaskStatus;
  dueTime: string;
  estimatedMinutes: number;
}

// ─── Notification Types ───

export type NotificationType = 'harvest' | 'low-stock' | 'checklist' | 'measurement' | 'maintenance' | 'alert';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionRoute?: string;
  actionParams?: Record<string, string>;
}

// ─── User Profile Types ───

export interface UserProfile {
  id: string;
  name: string;
  farmName: string;
  location: string;
  email: string;
  avatarUrl: string | null;
  setupCount: number;
  activeCrops: number;
  memberSince: string;
  preferences: {
    notifications: boolean;
    dailyReminder: string;
    measurementUnit: 'metric' | 'imperial';
    theme: 'dark' | 'light';
  };
}

// ─── Seed Tracking Types ───

export type SeedBatchStatus = 'germinating' | 'transplanted' | 'failed';

export interface SeedBatch {
  id: string;
  cropId: string;
  cropName: string;
  quantity: number;
  seedingDate: string;
  expectedHarvestDate: string;
  status: SeedBatchStatus;
  notes: string;
}

export type SeedTaskType = 'transplant' | 'move-to-sunlight' | 'harvest-ready';

export interface SeedTask {
  id: string;
  seedBatchId: string;
  seedBatchName: string;
  cropId: string;
  task: string;
  taskType: SeedTaskType;
  dueDate: string;
  status: TaskStatus;
  estimatedMinutes: number;
}

// ─── Dashboard Types ───

export interface DashboardStats {
  activeSetups: number;
  activePlantBatches: number;
  cropsNearHarvest: number;
  lowStockItems: number;
  taskCompletionRate: number;
  todayTasksTotal: number;
  todayTasksDone: number;
}

export interface DashboardData {
  stats: DashboardStats;
  recentActivity: {
    id: string;
    action: string;
    detail: string;
    timestamp: string;
    icon: string;
  }[];
  upcomingHarvests: {
    id: string;
    cropName: string;
    setupName: string;
    daysUntilHarvest: number;
    quantity: number;
  }[];
  alerts: {
    id: string;
    type: 'warning' | 'danger' | 'info';
    message: string;
    timestamp: string;
  }[];
}
