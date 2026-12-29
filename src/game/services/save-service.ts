import {
  DevataId,
  GokulSaveStateV1,
  StarterBullockBreedId,
  StarterCowBreedId,
} from '../types/gokul';
import { STARTER_BULLOCK_BREEDS, STARTER_COW_BREEDS } from '../data/breeds';

const SAVE_STORAGE_KEY = 'gomitra_gokul_save_v1';

export function createInitialGokulSave(params: {
  playerName: string;
  gokulName: string;
  cowBreedId: StarterCowBreedId;
  bullockBreedId: StarterBullockBreedId;
  devataId: DevataId;
}): GokulSaveStateV1 {
  const now = Date.now();
  const cowBreed = STARTER_COW_BREEDS.find(b => b.id === params.cowBreedId) || STARTER_COW_BREEDS[0];
  const bullBreed =
    STARTER_BULLOCK_BREEDS.find(b => b.id === params.bullockBreedId) || STARTER_BULLOCK_BREEDS[0];

  return {
    version: 1,
    createdAt: now,
    updatedAt: now,
    lastKnownNow: now,
    onboardingCompleted: true,
    player: {
      name: params.playerName.trim() || 'Gausevak',
      gokulName: params.gokulName.trim() || 'Ananda Gokul',
      x: 1008,
      y: 1120,
      direction: 'south',
    },
    gokulLevel: 1,
    panam: 250,
    seva: 0,
    samman: 0,
    selectedDevata: params.devataId,
    lastPujaAt: null,
    lastForestGatherAt: null,
    animals: [
      {
        id: 'animal-cow-1',
        name: cowBreed.id === 'gir_cow' ? 'Gauri' : 'Kaveri',
        breedId: cowBreed.id as StarterCowBreedId,
        breedName: cowBreed.name,
        sex: 'female',
        breedingStatus: 'lactating',
        ageYears: 4,
        health: 92,
        hydration: 72,
        nutrition: 68,
        energy: 86,
        bond: 40,
        hygiene: 74,
        milkPotentialLiters: cowBreed.milkPotentialLiters || 8,
        lastMilkedAt: null,
        lastDungAt: null,
        lastGomutraAt: null,
        lastGroomedAt: null,
        trainingSkills: {
          handling: 35,
          cartMovement: 0,
          ploughing: 0,
          ghaniReady: 0,
        },
        workSessionsCompleted: 0,
        spawnX: 1344,
        spawnY: 656,
        grade: 'A',
      },
      {
        id: 'animal-bullock-1',
        name: bullBreed.id === 'kangayam_bullock' ? 'Nandi' : 'Veera',
        breedId: bullBreed.id as StarterBullockBreedId,
        breedName: bullBreed.name,
        sex: 'male',
        breedingStatus: 'working_bullock',
        ageYears: 5,
        health: 94,
        hydration: 78,
        nutrition: 72,
        energy: 90,
        bond: 36,
        hygiene: 76,
        milkPotentialLiters: 0,
        lastMilkedAt: null,
        lastDungAt: null,
        lastGomutraAt: null,
        lastGroomedAt: null,
        trainingSkills: {
          handling: 30,
          cartMovement: 18,
          ploughing: 20,
          ghaniReady: 0,
        },
        workSessionsCompleted: 0,
        spawnX: 1472,
        spawnY: 688,
        grade: 'A',
      },
    ],
    farmPlots: [
      {
        plotId: 1,
        cropId: null,
        plantedAt: null,
        watered: false,
        jeevamritaApplied: false,
        soilHealth: 72,
        growthDurationSec: 0,
      },
      {
        plotId: 2,
        cropId: null,
        plantedAt: null,
        watered: false,
        jeevamritaApplied: false,
        soilHealth: 70,
        growthDurationSec: 0,
      },
      {
        plotId: 3,
        cropId: null,
        plantedAt: null,
        watered: false,
        jeevamritaApplied: false,
        soilHealth: 68,
        growthDurationSec: 0,
      },
    ],
    inventory: {
      fodder: 5,
      water: 4,
      jaggery: 1,
      pulse_flour: 1,
      soil: 1,
      seed_palak: 2,
      seed_jowar: 2,
      seed_napier: 2,
    },
    unlockedGranthaIds: ['grantha-desi-cow', 'grantha-bullock-shakti'],
    stats: {
      totalMilkCollected: 0,
      totalDungCollected: 0,
      totalCropsHarvested: 0,
      totalItemsCrafted: 0,
      totalSalesCount: 0,
      totalTrainingSessions: 0,
      totalPujaCount: 0,
      totalForestGathers: 0,
    },
    gameTimeMinutes: 420, // 7:00 AM warm morning sunlight!
  };
}

/** Safe monotonically bounded timestamp to prevent system clock rollback exploits */
export function getSafeNow(save: GokulSaveStateV1): number {
  const wall = Date.now();
  return Math.max(save.lastKnownNow || wall, wall);
}

export function loadGokulSave(): GokulSaveStateV1 | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GokulSaveStateV1>;
    if (parsed.version !== 1 || !parsed.onboardingCompleted || !Array.isArray(parsed.animals)) {
      return null;
    }
    return parsed as GokulSaveStateV1;
  } catch {
    return null;
  }
}

export function persistGokulSave(save: GokulSaveStateV1): void {
  if (typeof window === 'undefined') return;
  try {
    const safeNow = getSafeNow(save);
    const stamped: GokulSaveStateV1 = {
      ...save,
      updatedAt: safeNow,
      lastKnownNow: safeNow,
    };
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(stamped));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function clearGokulSave(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // ignore
  }
}
