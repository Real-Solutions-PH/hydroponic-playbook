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

export interface TroubleshootItem {
  id: string;
  problem: string;
  cause: string;
  solution: string;
  system: string;
  severity: 'high' | 'medium' | 'low';
}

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
