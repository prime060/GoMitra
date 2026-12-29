export type Direction = 'south' | 'west' | 'east' | 'north';
export type GokulMapId = 'gokulam' | 'forest' | 'marketplace';

export type StarterCowBreedId = 'gir_cow' | 'sahiwal_cow';
export type StarterBullockBreedId = 'kangayam_bullock' | 'hallikar_bullock';
export type DevataId = 'subramanya' | 'ganesha' | 'shiva' | 'vishnu';

export type AnimalSex = 'female' | 'male';
export type BreedingStatus = 'lactating' | 'dry' | 'working_bullock' | 'breeding_bull';

export type CropId =
  | 'napier'
  | 'jowar'
  | 'lucerne'
  | 'palak'
  | 'bhindi'
  | 'brinjal'
  | 'tomato'
  | 'pumpkin';

export type ItemId =
  | 'fodder'
  | 'water'
  | 'milk'
  | 'raw_dung'
  | 'gomutra'
  | 'dung_cake'
  | 'jeevamrita'
  | 'jaggery'
  | 'pulse_flour'
  | 'soil'
  | 'wood'
  | 'bamboo'
  | 'seed_napier'
  | 'seed_jowar'
  | 'seed_lucerne'
  | 'seed_palak'
  | 'seed_bhindi'
  | 'seed_brinjal'
  | 'seed_tomato'
  | 'seed_pumpkin'
  | 'palak'
  | 'bhindi'
  | 'brinjal'
  | 'tomato'
  | 'pumpkin';

export interface BreedDefinition {
  id: string;
  name: string;
  nativeTract: string;
  sex: AnimalSex;
  isStarter: boolean;
  spriteKey?: StarterCowBreedId | StarterBullockBreedId;
  summary: string;
  traits: string[];
  /** Illustrative gameplay balancing values (NOT official biological rankings) */
  milkPotentialLiters?: number;
  fatPercent?: number;
  power?: number;
  speed?: number;
  endurance?: number;
  agility?: number;
  utility?: number;
  referenceUrl: string;
}

export interface GokulAnimal {
  id: string;
  name: string;
  breedId: StarterCowBreedId | StarterBullockBreedId;
  breedName: string;
  sex: AnimalSex;
  breedingStatus: BreedingStatus;
  ageYears: number;
  health: number; // 0..100
  hydration: number; // 0..100
  nutrition: number; // 0..100
  energy: number; // 0..100
  bond: number; // 0..100
  hygiene: number; // 0..100
  milkPotentialLiters: number;
  lastMilkedAt: number | null; // epoch ms
  lastDungAt: number | null;
  lastGomutraAt: number | null;
  lastGroomedAt: number | null;
  trainingSkills: {
    handling: number; // 0..100
    cartMovement: number;
    ploughing: number;
    ghaniReady: number;
  };
  workSessionsCompleted: number;
  spawnX: number;
  spawnY: number;
  grade: 'A' | 'A+' | 'AA' | 'AA+';
}

export interface FarmPlotState {
  plotId: number;
  cropId: CropId | null;
  plantedAt: number | null; // epoch ms
  watered: boolean;
  jeevamritaApplied: boolean;
  soilHealth: number; // 0..100
  growthDurationSec: number;
}

export interface ItemDefinition {
  id: ItemId;
  name: string;
  iconFrame: string; // frame key in gokul-items atlas
  category: 'feed' | 'cattle_product' | 'crafted' | 'seed' | 'produce' | 'material';
  buyPrice?: number;
  sellPrice?: number;
  description: string;
}

export interface CropDefinition {
  id: CropId;
  name: string;
  seedItemId: ItemId;
  yieldItemId: ItemId;
  yieldQty: number;
  isFodder: boolean;
  seedPrice: number;
  /** Accelerated playtest duration in seconds */
  growthSec: number;
  youngFrame: string;
  matureFrame: string;
  note: string;
}

export interface CraftingRecipe {
  id: 'dung_cake' | 'jeevamrita';
  name: string;
  outputItemId: ItemId;
  outputQty: number;
  ingredients: { itemId: ItemId; qty: number }[];
  requiredGokulLevel: number;
  durationSec: number;
  description: string;
  granthaId: string;
}

export interface KnowledgeEntry {
  id: string;
  title: string;
  category: string;
  summary: string;
  evidenceLevel: 'Documented Traditional Knowledge' | 'Agricultural Practice' | 'Veterinary Standard' | 'Cultural Heritage';
  sourceLabel: string;
  appRoute?: string;
}

export interface GokulStats {
  totalMilkCollected: number;
  totalDungCollected: number;
  totalCropsHarvested: number;
  totalItemsCrafted: number;
  totalSalesCount: number;
  totalTrainingSessions: number;
  totalPujaCount: number;
  totalForestGathers: number;
}

export interface GokulSaveStateV1 {
  version: 1;
  createdAt: number;
  updatedAt: number;
  lastKnownNow: number; // anti-clock-rollback guard
  onboardingCompleted: boolean;
  player: {
    name: string;
    gokulName: string;
    x: number;
    y: number;
    direction: Direction;
    /** 3D world position in glTF Y-up metres (kept separate from legacy 2D pixel coords) */
    pos3d?: {
      x: number;
      z: number;
      direction: Direction;
    };
    /** Per-map 3D positions for multi-map world architecture */
    posByMap?: Partial<Record<GokulMapId, { x: number; z: number; direction: Direction }>>;
  };
  currentMap?: GokulMapId;
  pendingArrival?: {
    mapId: GokulMapId;
    x: number;
    z: number;
    direction: Direction;
  } | null;
  gokulLevel: number;
  panam: number;
  seva: number;
  samman: number;
  selectedDevata: DevataId;
  lastPujaAt: number | null;
  lastForestGatherAt: number | null;
  animals: GokulAnimal[];
  farmPlots: FarmPlotState[];
  inventory: Partial<Record<ItemId, number>>;
  unlockedGranthaIds: string[];
  stats: GokulStats;
  /** Compressed in-game clock in minutes past midnight (0..1439) */
  gameTimeMinutes: number;
}

export type InteractionKind =
  | 'gokul_sabha'
  | 'goshala'
  | 'cow'
  | 'bullock'
  | 'feeding_trough'
  | 'water_trough'
  | 'farm_plot'
  | 'shilpashala'
  | 'gram_haat'
  | 'mandir'
  | 'vanam'
  | 'village_well';

export interface ActiveInteractionPrompt {
  id: string;
  kind: InteractionKind;
  label: string;
  sublabel?: string;
  plotId?: number;
  animalId?: string;
}
