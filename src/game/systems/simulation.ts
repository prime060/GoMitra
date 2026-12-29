import {
  CropId,
  FarmPlotState,
  GokulAnimal,
  GokulSaveStateV1,
  ItemId,
} from '../types/gokul';
import { CROPS, ITEMS, LEVEL1_RECIPES } from '../data/items-and-recipes';
import { getSafeNow } from '../services/save-service';

export interface SimResult {
  save: GokulSaveStateV1;
  message: string;
  ok: boolean;
}

const clamp = (v: number, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(v)));

// Accelerated cooldown windows for engaging vertical slice playtesting
const MILK_COOLDOWN_MS = 60 * 1000; // 60s between scheduled collections
const DUNG_COOLDOWN_MS = 45 * 1000;
const GOMUTRA_COOLDOWN_MS = 55 * 1000;
const GROOM_COOLDOWN_MS = 30 * 1000;
const PUJA_COOLDOWN_MS = 60 * 1000;
const FOREST_COOLDOWN_MS = 45 * 1000;

function addItem(inv: Partial<Record<ItemId, number>>, itemId: ItemId, qty: number) {
  inv[itemId] = Math.max(0, (inv[itemId] || 0) + qty);
}

function consumeItem(inv: Partial<Record<ItemId, number>>, itemId: ItemId, qty: number): boolean {
  const cur = inv[itemId] || 0;
  if (cur < qty) return false;
  inv[itemId] = cur - qty;
  return true;
}

function unlockGrantha(save: GokulSaveStateV1, id: string): string[] {
  return save.unlockedGranthaIds.includes(id)
    ? save.unlockedGranthaIds
    : [...save.unlockedGranthaIds, id];
}

export function getAverageWelfare(save: GokulSaveStateV1): number {
  if (save.animals.length === 0) return 0;
  const total = save.animals.reduce(
    (sum, a) => sum + (a.health + a.hydration + a.nutrition + a.hygiene) / 4,
    0
  );
  return Math.round(total / save.animals.length);
}

export function getLevel2Checklist(save: GokulSaveStateV1) {
  const welfare = getAverageWelfare(save);
  const items = [
    { label: 'Accumulate 400 Panam', current: save.panam, target: 400, done: save.panam >= 400 },
    { label: 'Maintain Welfare ≥ 70%', current: welfare, target: 70, done: welfare >= 70 },
    {
      label: 'Harvest at least 1 Crop',
      current: save.stats.totalCropsHarvested,
      target: 1,
      done: save.stats.totalCropsHarvested >= 1,
    },
    {
      label: 'Craft Dung Cakes or Jeevamrita',
      current: save.stats.totalItemsCrafted,
      target: 1,
      done: save.stats.totalItemsCrafted >= 1,
    },
    {
      label: 'Complete 1 Bullock Training',
      current: save.stats.totalTrainingSessions,
      target: 1,
      done: save.stats.totalTrainingSessions >= 1,
    },
    {
      label: 'Complete 1 Gram Haat Sale',
      current: save.stats.totalSalesCount,
      target: 1,
      done: save.stats.totalSalesCount >= 1,
    },
    {
      label: 'Perform 1 Mandir Puja',
      current: save.stats.totalPujaCount,
      target: 1,
      done: save.stats.totalPujaCount >= 1,
    },
  ];
  return {
    items,
    welfare,
    ready: items.every(i => i.done),
  };
}

export function drawWellWater(save: GokulSaveStateV1): SimResult {
  const inv = { ...save.inventory };
  addItem(inv, 'water', 3);
  return {
    ok: true,
    save: { ...save, inventory: inv },
    message: 'Drew 3 buckets of clean water from the village well.',
  };
}

export function feedAnimal(save: GokulSaveStateV1, animalId: string): SimResult {
  const inv = { ...save.inventory };
  if (!consumeItem(inv, 'fodder', 1)) {
    return { ok: false, save, message: 'No fodder left! Harvest Napier/Jowar or buy at Gram Haat.' };
  }
  const animals = save.animals.map(a =>
    a.id === animalId
      ? {
          ...a,
          nutrition: clamp(a.nutrition + 22),
          energy: clamp(a.energy + 12),
          bond: clamp(a.bond + 4),
          health: clamp(a.health + 3),
        }
      : a
  );
  return {
    ok: true,
    save: { ...save, inventory: inv, animals, seva: save.seva + 2 },
    message: 'Fed fresh fodder! Nutrition and comfort improved.',
  };
}

export function waterAnimal(save: GokulSaveStateV1, animalId: string): SimResult {
  const inv = { ...save.inventory };
  if (!consumeItem(inv, 'water', 1)) {
    return { ok: false, save, message: 'Need clean water — draw some from the village well!' };
  }
  const animals = save.animals.map(a =>
    a.id === animalId
      ? {
          ...a,
          hydration: clamp(a.hydration + 25),
          energy: clamp(a.energy + 6),
          bond: clamp(a.bond + 2),
        }
      : a
  );
  return {
    ok: true,
    save: { ...save, inventory: inv, animals, seva: save.seva + 1 },
    message: 'Provided clean drinking water. Hydration restored.',
  };
}

export function groomAnimal(save: GokulSaveStateV1, animalId: string): SimResult {
  const now = getSafeNow(save);
  const target = save.animals.find(a => a.id === animalId);
  if (!target) return { ok: false, save, message: 'Animal not found.' };
  if (target.lastGroomedAt && now - target.lastGroomedAt < GROOM_COOLDOWN_MS) {
    const wait = Math.ceil((GROOM_COOLDOWN_MS - (now - target.lastGroomedAt)) / 1000);
    return { ok: false, save, message: `${target.name} is freshly groomed. Try again in ${wait}s.` };
  }
  const animals = save.animals.map(a =>
    a.id === animalId
      ? {
          ...a,
          hygiene: clamp(a.hygiene + 18),
          bond: clamp(a.bond + 6),
          lastGroomedAt: now,
        }
      : a
  );
  return {
    ok: true,
    save: {
      ...save,
      animals,
      seva: save.seva + 3,
      unlockedGranthaIds: unlockGrantha(save, 'grantha-go-seva'),
    },
    message: `Gently groomed ${target.name}. Bond and hygiene improved!`,
  };
}

export function collectMilk(save: GokulSaveStateV1, animalId: string): SimResult {
  const now = getSafeNow(save);
  const target = save.animals.find(a => a.id === animalId);
  if (!target || target.sex !== 'female' || target.breedingStatus !== 'lactating') {
    return { ok: false, save, message: 'Only a healthy lactating cow can be milked.' };
  }
  if (target.lastMilkedAt && now - target.lastMilkedAt < MILK_COOLDOWN_MS) {
    const wait = Math.ceil((MILK_COOLDOWN_MS - (now - target.lastMilkedAt)) / 1000);
    return {
      ok: false,
      save,
      message: `Next scheduled milking for ${target.name} ready in ${wait}s (no over-milking!).`,
    };
  }
  const careFactor = (target.nutrition + target.hydration + target.health) / 300;
  // Reserve calf share conceptually; yield 2..4 litres per session based on real care state
  const qty = Math.max(2, Math.min(4, Math.round(target.milkPotentialLiters * 0.5 * Math.max(0.5, careFactor))));
  const inv = { ...save.inventory };
  addItem(inv, 'milk', qty);
  const animals = save.animals.map(a =>
    a.id === animalId ? { ...a, lastMilkedAt: now, energy: clamp(a.energy - 8) } : a
  );
  return {
    ok: true,
    save: {
      ...save,
      inventory: inv,
      animals,
      stats: { ...save.stats, totalMilkCollected: save.stats.totalMilkCollected + qty },
    },
    message: `Collected ${qty} L fresh milk from ${target.name} (calf share respected).`,
  };
}

export function collectDung(save: GokulSaveStateV1, animalId: string): SimResult {
  const now = getSafeNow(save);
  const target = save.animals.find(a => a.id === animalId);
  if (!target) return { ok: false, save, message: 'Animal not found.' };
  if (target.lastDungAt && now - target.lastDungAt < DUNG_COOLDOWN_MS) {
    const wait = Math.ceil((DUNG_COOLDOWN_MS - (now - target.lastDungAt)) / 1000);
    return { ok: false, save, message: `Goshala is already clean. Next Gomaya collection in ${wait}s.` };
  }
  const inv = { ...save.inventory };
  addItem(inv, 'raw_dung', 3);
  const animals = save.animals.map(a =>
    a.id === animalId ? { ...a, lastDungAt: now, hygiene: clamp(a.hygiene + 8) } : a
  );
  return {
    ok: true,
    save: {
      ...save,
      inventory: inv,
      animals,
      unlockedGranthaIds: unlockGrantha(save, 'grantha-gomaya'),
      stats: { ...save.stats, totalDungCollected: save.stats.totalDungCollected + 3 },
    },
    message: `Cleaned shelter and collected 3 kg fresh Gomaya.`,
  };
}

export function collectGomutra(save: GokulSaveStateV1, animalId: string): SimResult {
  const now = getSafeNow(save);
  const target = save.animals.find(a => a.id === animalId);
  if (!target) return { ok: false, save, message: 'Animal not found.' };
  if (target.lastGomutraAt && now - target.lastGomutraAt < GOMUTRA_COOLDOWN_MS) {
    const wait = Math.ceil((GOMUTRA_COOLDOWN_MS - (now - target.lastGomutraAt)) / 1000);
    return { ok: false, save, message: `Next Gomutra collection ready in ${wait}s.` };
  }
  const inv = { ...save.inventory };
  addItem(inv, 'gomutra', 2);
  const animals = save.animals.map(a =>
    a.id === animalId ? { ...a, lastGomutraAt: now } : a
  );
  return {
    ok: true,
    save: {
      ...save,
      inventory: inv,
      animals,
    },
    message: 'Collected 2 units of Gomutra for Jeevamrita preparation.',
  };
}

export function trainBullock(
  save: GokulSaveStateV1,
  animalId: string,
  skill: keyof GokulAnimal['trainingSkills']
): SimResult {
  const target = save.animals.find(a => a.id === animalId);
  if (!target || target.sex !== 'male') {
    return { ok: false, save, message: 'Bullock training applies to male working cattle.' };
  }
  if (target.energy < 25 || target.health < 50) {
    return { ok: false, save, message: `${target.name} needs rest, food, or water before training.` };
  }
  const animals = save.animals.map(a => {
    if (a.id !== animalId) return a;
    const nextSkills = {
      ...a.trainingSkills,
      [skill]: clamp(a.trainingSkills[skill] + 12),
    };
    const avgSkill =
      (nextSkills.handling + nextSkills.cartMovement + nextSkills.ploughing) / 3;
    return {
      ...a,
      trainingSkills: nextSkills,
      energy: clamp(a.energy - 18),
      hydration: clamp(a.hydration - 8),
      bond: clamp(a.bond + 5),
      workSessionsCompleted: a.workSessionsCompleted + 1,
      grade: (avgSkill >= 65 ? 'AA' : avgSkill >= 40 ? 'A+' : 'A') as GokulAnimal['grade'],
    };
  });
  return {
    ok: true,
    save: {
      ...save,
      animals,
      seva: save.seva + 4,
      stats: { ...save.stats, totalTrainingSessions: save.stats.totalTrainingSessions + 1 },
      unlockedGranthaIds: unlockGrantha(save, 'grantha-bullock-shakti'),
    },
    message: `Trained ${target.name} safely! Respect his rest & water needs.`,
  };
}

export function plantCrop(save: GokulSaveStateV1, plotId: number, cropId: CropId): SimResult {
  const crop = CROPS[cropId];
  const plot = save.farmPlots.find(p => p.plotId === plotId);
  if (!plot || plot.cropId) return { ok: false, save, message: 'Plot already has a growing crop.' };
  const inv = { ...save.inventory };
  if (!consumeItem(inv, crop.seedItemId, 1)) {
    return { ok: false, save, message: `Need ${ITEMS[crop.seedItemId].name}. Buy at Gram Haat!` };
  }
  const now = getSafeNow(save);
  const farmPlots: FarmPlotState[] = save.farmPlots.map(p =>
    p.plotId === plotId
      ? {
          ...p,
          cropId,
          plantedAt: now,
          watered: false,
          growthDurationSec: crop.growthSec,
        }
      : p
  );
  return {
    ok: true,
    save: {
      ...save,
      inventory: inv,
      farmPlots,
      unlockedGranthaIds:
        cropId === 'lucerne' ? unlockGrantha(save, 'grantha-legume-fodder') : save.unlockedGranthaIds,
    },
    message: `Planted ${crop.name} on Plot #${plotId}. Water it to speed growth!`,
  };
}

export function waterPlot(save: GokulSaveStateV1, plotId: number): SimResult {
  const plot = save.farmPlots.find(p => p.plotId === plotId);
  if (!plot || !plot.cropId) return { ok: false, save, message: 'Plant a crop first.' };
  if (plot.watered) return { ok: false, save, message: 'This plot is already watered.' };
  const inv = { ...save.inventory };
  if (!consumeItem(inv, 'water', 1)) {
    return { ok: false, save, message: 'Need clean water — visit the village well!' };
  }
  const farmPlots = save.farmPlots.map(p =>
    p.plotId === plotId
      ? { ...p, watered: true, growthDurationSec: Math.max(15, Math.round(p.growthDurationSec * 0.78)) }
      : p
  );
  return {
    ok: true,
    save: { ...save, inventory: inv, farmPlots },
    message: `Watered Plot #${plotId}. Growth boosted naturally!`,
  };
}

export function applyJeevamrita(save: GokulSaveStateV1, plotId: number): SimResult {
  const plot = save.farmPlots.find(p => p.plotId === plotId);
  if (!plot) return { ok: false, save, message: 'Plot not found.' };
  if (plot.jeevamritaApplied) return { ok: false, save, message: 'Jeevamrita already applied this cycle.' };
  const inv = { ...save.inventory };
  if (!consumeItem(inv, 'jeevamrita', 1)) {
    return { ok: false, save, message: 'Craft a Jeevamrita batch at the Shilpashala first!' };
  }
  const farmPlots = save.farmPlots.map(p =>
    p.plotId === plotId
      ? { ...p, jeevamritaApplied: true, soilHealth: clamp(p.soilHealth + 18) }
      : p
  );
  return {
    ok: true,
    save: {
      ...save,
      inventory: inv,
      farmPlots,
      unlockedGranthaIds: unlockGrantha(save, 'grantha-jeevamrita'),
    },
    message: `Applied Jeevamrita to Plot #${plotId}! Soil microbes enriched (+1 bonus yield).`,
  };
}

export function getPlotProgress(plot: FarmPlotState, now = Date.now()): { ready: boolean; remainingSec: number; pct: number } {
  if (!plot.cropId || !plot.plantedAt) return { ready: false, remainingSec: 0, pct: 0 };
  const elapsedSec = Math.max(0, (now - plot.plantedAt) / 1000);
  const pct = Math.min(100, Math.round((elapsedSec / Math.max(1, plot.growthDurationSec)) * 100));
  const remainingSec = Math.max(0, Math.ceil(plot.growthDurationSec - elapsedSec));
  return { ready: remainingSec <= 0, remainingSec, pct };
}

export function harvestPlot(save: GokulSaveStateV1, plotId: number): SimResult {
  const plot = save.farmPlots.find(p => p.plotId === plotId);
  if (!plot || !plot.cropId) return { ok: false, save, message: 'Nothing planted here.' };
  const now = getSafeNow(save);
  const prog = getPlotProgress(plot, now);
  if (!prog.ready) {
    return { ok: false, save, message: `Still growing — ready in ${prog.remainingSec}s.` };
  }
  const crop = CROPS[plot.cropId];
  const bonus = plot.jeevamritaApplied ? 1 : 0;
  const yieldQty = crop.yieldQty + bonus;
  const inv = { ...save.inventory };
  addItem(inv, crop.yieldItemId, yieldQty);
  const farmPlots = save.farmPlots.map(p =>
    p.plotId === plotId
      ? {
          ...p,
          cropId: null,
          plantedAt: null,
          watered: false,
          jeevamritaApplied: false,
          growthDurationSec: 0,
        }
      : p
  );
  return {
    ok: true,
    save: {
      ...save,
      inventory: inv,
      farmPlots,
      stats: { ...save.stats, totalCropsHarvested: save.stats.totalCropsHarvested + 1 },
    },
    message: `Harvested ${yieldQty} × ${ITEMS[crop.yieldItemId].name}!`,
  };
}

export function craftRecipe(save: GokulSaveStateV1, recipeId: 'dung_cake' | 'jeevamrita'): SimResult {
  const recipe = LEVEL1_RECIPES.find(r => r.id === recipeId);
  if (!recipe) return { ok: false, save, message: 'Recipe not found.' };
  const inv = { ...save.inventory };
  for (const ing of recipe.ingredients) {
    if ((inv[ing.itemId] || 0) < ing.qty) {
      return { ok: false, save, message: `Missing ${ing.qty} × ${ITEMS[ing.itemId].name}.` };
    }
  }
  for (const ing of recipe.ingredients) {
    consumeItem(inv, ing.itemId, ing.qty);
  }
  addItem(inv, recipe.outputItemId, recipe.outputQty);
  return {
    ok: true,
    save: {
      ...save,
      inventory: inv,
      seva: save.seva + 3,
      unlockedGranthaIds: unlockGrantha(save, recipe.granthaId),
      stats: { ...save.stats, totalItemsCrafted: save.stats.totalItemsCrafted + 1 },
    },
    message: `Crafted ${recipe.outputQty} × ${ITEMS[recipe.outputItemId].name}!`,
  };
}

export function buyItem(save: GokulSaveStateV1, itemId: ItemId, qty = 1): SimResult {
  const def = ITEMS[itemId];
  if (!def.buyPrice || qty <= 0) return { ok: false, save, message: 'Item not available for purchase.' };
  const cost = def.buyPrice * qty;
  if (save.panam < cost) return { ok: false, save, message: `Need ${cost} Panam.` };
  const inv = { ...save.inventory };
  addItem(inv, itemId, qty);
  return {
    ok: true,
    save: { ...save, panam: save.panam - cost, inventory: inv },
    message: `Bought ${qty} × ${def.name} for ${cost} Panam.`,
  };
}

export function sellItem(save: GokulSaveStateV1, itemId: ItemId, qty = 1): SimResult {
  const def = ITEMS[itemId];
  if (!def.sellPrice || qty <= 0) return { ok: false, save, message: 'Item cannot be sold here.' };
  const inv = { ...save.inventory };
  if (!consumeItem(inv, itemId, qty)) {
    return { ok: false, save, message: `Not enough ${def.name} in inventory.` };
  }
  const earn = def.sellPrice * qty;
  return {
    ok: true,
    save: {
      ...save,
      panam: save.panam + earn,
      inventory: inv,
      stats: { ...save.stats, totalSalesCount: save.stats.totalSalesCount + 1 },
    },
    message: `Sold ${qty} × ${def.name} for +${earn} Panam!`,
  };
}

export function performMandirPuja(save: GokulSaveStateV1): SimResult {
  const now = getSafeNow(save);
  if (save.lastPujaAt && now - save.lastPujaAt < PUJA_COOLDOWN_MS) {
    const wait = Math.ceil((PUJA_COOLDOWN_MS - (now - save.lastPujaAt)) / 1000);
    return { ok: false, save, message: `Daily Puja completed. Next serene offering in ${wait}s.` };
  }
  return {
    ok: true,
    save: {
      ...save,
      lastPujaAt: now,
      seva: save.seva + 10,
      samman: save.samman + 2,
      unlockedGranthaIds: unlockGrantha(save, 'grantha-go-seva'),
      stats: { ...save.stats, totalPujaCount: save.stats.totalPujaCount + 1 },
    },
    message: 'Offered Deepam & Puja. +10 Seva, +2 Samman.',
  };
}

export function gatherForestResources(save: GokulSaveStateV1): SimResult {
  const now = getSafeNow(save);
  if (save.lastForestGatherAt && now - save.lastForestGatherAt < FOREST_COOLDOWN_MS) {
    const wait = Math.ceil((FOREST_COOLDOWN_MS - (now - save.lastForestGatherAt)) / 1000);
    return { ok: false, save, message: `Forest trail regenerating responsibly — wait ${wait}s.` };
  }
  const inv = { ...save.inventory };
  addItem(inv, 'wood', 2);
  addItem(inv, 'bamboo', 1);
  addItem(inv, 'soil', 1);
  return {
    ok: true,
    save: {
      ...save,
      inventory: inv,
      lastForestGatherAt: now,
      unlockedGranthaIds: unlockGrantha(save, 'grantha-vanam'),
      stats: { ...save.stats, totalForestGathers: save.stats.totalForestGathers + 1 },
    },
    message: 'Gathered fallen wood (2), bamboo (1), and living soil (1) responsibly from Vanam.',
  };
}

export function upgradeToLevel2(save: GokulSaveStateV1): SimResult {
  if (save.gokulLevel >= 2) {
    return { ok: false, save, message: 'Already at Gokul Level 2 — Go Poshanam!' };
  }
  const check = getLevel2Checklist(save);
  if (!check.ready) {
    return { ok: false, save, message: 'Complete all Go Poshanam requirements first.' };
  }
  return {
    ok: true,
    save: {
      ...save,
      gokulLevel: 2,
      samman: save.samman + 25,
      seva: save.seva + 25,
    },
    message: 'Congratulations! Your sanctuary reached Gokul Level 2 — Go Poshanam!',
  };
}
