'use client';

import React from 'react';
import Link from 'next/link';
import {
  X,
  Droplets,
  Leaf,
  Sparkles,
  Milk,
  Hammer,
  ShoppingBag,
  Sun,
  Trees,
  BookOpen,
  Check,
  Award,
  ExternalLink,
  RotateCcw,
  ArrowLeft,
} from 'lucide-react';
import {
  CropId,
  GokulAnimal,
  GokulSaveStateV1,
  ItemId,
} from '../types/gokul';
import {
  CROPS,
  ITEMS,
  LEVEL1_RECIPES,
  MARKET_BUY_IDS,
  MARKET_SELL_IDS,
} from '../data/items-and-recipes';
import { DEVATA_OPTIONS } from '../data/breeds';
import { GRANTHA_ENTRIES } from '../data/knowledge-entries';
import {
  getLevel2Checklist,
  getPlotProgress,
} from '../systems/simulation';
import {
  GRAPHICS_PRESETS,
  GraphicsPresetId,
} from '../engine3d/GraphicsConfig';

export type GokulModalState =
  | { type: 'none' }
  | { type: 'animal'; animalId: string }
  | { type: 'goshala' }
  | { type: 'farm_plot'; plotId: number }
  | { type: 'shilpashala' }
  | { type: 'gram_haat' }
  | { type: 'mandir' }
  | { type: 'gokul_sabha' }
  | { type: 'vanam' }
  | { type: 'inventory' }
  | { type: 'map' }
  | { type: 'grantha' }
  | { type: 'pause' };

interface GokulPanelsProps {
  modal: GokulModalState;
  save: GokulSaveStateV1;
  graphicsPreset?: GraphicsPresetId;
  onGraphicsPresetChange?: (preset: GraphicsPresetId) => void;
  onClose: () => void;
  onAction: (action: () => void) => void;
  handlers: {
    feed: (animalId: string) => void;
    water: (animalId: string) => void;
    groom: (animalId: string) => void;
    milk: (animalId: string) => void;
    dung: (animalId: string) => void;
    gomutra: (animalId: string) => void;
    train: (animalId: string, skill: keyof GokulAnimal['trainingSkills']) => void;
    drawWater: () => void;
    plant: (plotId: number, cropId: CropId) => void;
    waterPlot: (plotId: number) => void;
    applyJeevamrita: (plotId: number) => void;
    harvest: (plotId: number) => void;
    craft: (recipeId: 'dung_cake' | 'jeevamrita') => void;
    buy: (itemId: ItemId) => void;
    sell: (itemId: ItemId) => void;
    puja: () => void;
    gatherForest: () => void;
    upgrade: () => void;
    selectAnimalModal: (animalId: string) => void;
    resetGame: () => void;
  };
}

function MeterBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[11px] font-bold text-[#4A3528]">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="h-2 w-full rounded-full bg-[#F5E1BA] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${Math.max(0, Math.min(100, value))}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

function ItemIcon({ itemId, className = 'w-6 h-6' }: { itemId: ItemId; className?: string }) {
  const def = ITEMS[itemId];
  return (
    <img
      src={`/gokul-assets/items/${def.iconFrame}.png`}
      alt={def.name}
      className={`${className} object-contain flex-shrink-0`}
      style={{ imageRendering: 'pixelated' }}
    />
  );
}

export function GokulPanels({
  modal,
  save,
  graphicsPreset = 'balanced',
  onGraphicsPresetChange,
  onClose,
  handlers,
}: GokulPanelsProps) {
  if (modal.type === 'none') return null;

  const panelFrame =
    'fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#261A14]/55 backdrop-blur-[2px] overflow-y-auto';
  const card =
    'w-full max-w-2xl max-h-[82vh] my-auto overflow-y-auto bg-[#FDF8EE] border-2 border-[#C8A46D] rounded-3xl shadow-2xl text-[#382820]';

  // Ensure modal height stays strictly bounded even with browser zoom / Tailwind arbitrary cache
  const cardStyle: React.CSSProperties = { maxHeight: '82vh' };

  const headerBar = (title: string, subtitle?: string) => (
    <div className="sticky top-0 z-10 flex items-start justify-between gap-3 px-5 py-4 bg-[#614337] text-[#FFFAED] border-b border-[#4E352B]">
      <div>
        <h2 className="font-serif text-xl sm:text-2xl leading-tight text-[#FFFAED]">{title}</h2>
        {subtitle && <p className="text-xs text-[#F5E1BA] mt-0.5">{subtitle}</p>}
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close panel"
        className="p-2 rounded-xl bg-[#4E352B] hover:bg-[#FFBC4C] text-[#FFFAED] hover:text-[#382820] transition flex-shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );

  // ANIMAL CARE / BULLOCK TRAINING
  if (modal.type === 'animal') {
    const animal = save.animals.find(a => a.id === modal.animalId) || save.animals[0];
    if (!animal) return null;
    const isCow = animal.sex === 'female';
    return (
      <div className={panelFrame} onClick={onClose}>
        <div className={card} style={cardStyle} onClick={e => e.stopPropagation()}>
          {headerBar(
            `${animal.name} — ${animal.breedName}`,
            isCow
              ? `Indigenous Cow · Grade ${animal.grade} · Lactating`
              : `Working Bullock (Non-Breeding) · Grade ${animal.grade}`
          )}
          <div className="p-5 space-y-5">
            <div className="flex flex-col sm:flex-row gap-4 items-center bg-[#FFFAED] p-4 rounded-2xl border border-[#E9D4AE]">
              <img
                src={`/gokul-assets/sprites/${animal.breedId}_south.png`}
                alt={animal.breedName}
                className="w-28 h-24 object-contain flex-shrink-0"
                style={{ imageRendering: 'pixelated' }}
              />
              <div className="flex-1 w-full grid grid-cols-2 gap-3">
                <MeterBar label="Health" value={animal.health} color="#2F6B3F" />
                <MeterBar label="Nutrition" value={animal.nutrition} color="#C86428" />
                <MeterBar label="Hydration" value={animal.hydration} color="#3B7EA1" />
                <MeterBar label="Hygiene" value={animal.hygiene} color="#81AE46" />
                <MeterBar label="Energy" value={animal.energy} color="#D99B26" />
                <MeterBar label="Bond" value={animal.bond} color="#B85A2B" />
              </div>
            </div>

            {/* Care Actions */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#614337]">Daily Go Seva Actions</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handlers.feed(animal.id)}
                  className="p-3 rounded-2xl bg-[#FFFAED] hover:bg-[#EAF3DF] border border-[#E9D4AE] text-xs font-bold flex items-center justify-center gap-2 transition"
                >
                  <Leaf className="w-4 h-4 text-[#2F6B3F]" />
                  <span>Feed ({save.inventory.fodder || 0})</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlers.water(animal.id)}
                  className="p-3 rounded-2xl bg-[#FFFAED] hover:bg-[#E7F3FA] border border-[#E9D4AE] text-xs font-bold flex items-center justify-center gap-2 transition"
                >
                  <Droplets className="w-4 h-4 text-[#3B7EA1]" />
                  <span>Water ({save.inventory.water || 0})</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlers.groom(animal.id)}
                  className="p-3 rounded-2xl bg-[#FFFAED] hover:bg-[#FFBC4C]/25 border border-[#E9D4AE] text-xs font-bold flex items-center justify-center gap-2 transition"
                >
                  <Sparkles className="w-4 h-4 text-[#C86428]" />
                  <span>Groom</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlers.dung(animal.id)}
                  className="p-3 rounded-2xl bg-[#FFFAED] hover:bg-[#F5E1BA] border border-[#E9D4AE] text-xs font-bold flex items-center justify-center gap-2 transition"
                >
                  <ItemIcon itemId="raw_dung" className="w-5 h-5" />
                  <span>Collect Gomaya</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlers.gomutra(animal.id)}
                  className="p-3 rounded-2xl bg-[#FFFAED] hover:bg-[#F5E1BA] border border-[#E9D4AE] text-xs font-bold flex items-center justify-center gap-2 transition"
                >
                  <ItemIcon itemId="gomutra" className="w-5 h-5" />
                  <span>Collect Gomutra</span>
                </button>
                {isCow && (
                  <button
                    type="button"
                    onClick={() => handlers.milk(animal.id)}
                    className="p-3 rounded-2xl bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] border border-[#D89B42] text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition"
                  >
                    <Milk className="w-4 h-4" />
                    <span>Collect Milk</span>
                  </button>
                )}
              </div>
              {isCow && (
                <p className="text-[11px] text-[#79513A]">
                  Calf share is always respected before surplus milk is collected. Scheduled cooldown prevents over-milking.
                </p>
              )}
            </div>

            {/* Bullock Work Skill Training */}
            {!isCow && (
              <div className="space-y-2.5 pt-3 border-t border-[#E9D4AE]">
                <h3 className="text-sm font-bold text-[#614337]">
                  Working Bullock Training (Go Shakti)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(
                    [
                      { key: 'handling', label: 'Basic Handling' },
                      { key: 'cartMovement', label: 'Cart Movement' },
                      { key: 'ploughing', label: 'Ploughing Skill' },
                    ] as const
                  ).map(sk => (
                    <button
                      key={sk.key}
                      type="button"
                      onClick={() => handlers.train(animal.id, sk.key)}
                      className="p-3 rounded-2xl bg-[#FFFAED] hover:bg-[#FFBC4C]/30 border border-[#E9D4AE] text-left space-y-1.5 transition"
                    >
                      <div className="flex justify-between text-xs font-bold">
                        <span>{sk.label}</span>
                        <span>{animal.trainingSkills[sk.key]}%</span>
                      </div>
                      <div className="h-1.5 bg-[#F5E1BA] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#C86428]"
                          style={{ width: `${animal.trainingSkills[sk.key]}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-[#2F6B3F] font-bold">Train safely (+12%)</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // GOSHALA OVERVIEW
  if (modal.type === 'goshala') {
    return (
      <div className={panelFrame} onClick={onClose}>
        <div className={card} style={cardStyle} onClick={e => e.stopPropagation()}>
          {headerBar('Goshala Sanctuary', `${save.animals.length} cattle sheltered · Level ${save.gokulLevel}`)}
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {save.animals.map(a => (
              <button
                key={a.id}
                type="button"
                onClick={() => handlers.selectAnimalModal(a.id)}
                className="p-4 rounded-2xl bg-[#FFFAED] hover:border-[#C86428] border border-[#E9D4AE] text-left flex items-center gap-3 transition"
              >
                <img
                  src={`/gokul-assets/sprites/${a.breedId}_south.png`}
                  alt={a.breedName}
                  className="w-20 h-16 object-contain flex-shrink-0"
                  style={{ imageRendering: 'pixelated' }}
                />
                <div className="min-w-0">
                  <h3 className="text-base font-bold">{a.name}</h3>
                  <p className="text-xs text-[#79513A]">
                    {a.breedName} · {a.sex === 'female' ? 'Cow' : 'Working Bullock'}
                  </p>
                  <p className="text-[11px] font-bold text-[#2F6B3F] mt-1">
                    Health {a.health}% · Grade {a.grade}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // FARM PLOT
  if (modal.type === 'farm_plot') {
    const plot = save.farmPlots.find(p => p.plotId === modal.plotId);
    if (!plot) return null;
    const prog = getPlotProgress(plot, Date.now());
    const cropDef = plot.cropId ? CROPS[plot.cropId] : null;
    return (
      <div className={panelFrame} onClick={onClose}>
        <div className={card} style={cardStyle} onClick={e => e.stopPropagation()}>
          {headerBar(`Farm Plot #${plot.plotId}`, `Soil Health: ${plot.soilHealth}%`)}
          <div className="p-5 space-y-4">
            {cropDef ? (
              <div className="bg-[#FFFAED] border border-[#E9D4AE] rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-4">
                  <img
                    src={`/gokul-assets/crops/${prog.ready ? cropDef.matureFrame : cropDef.youngFrame}.png`}
                    alt={cropDef.name}
                    className="w-16 h-16 object-contain"
                    style={{ imageRendering: 'pixelated' }}
                  />
                  <div className="flex-1 space-y-1">
                    <h3 className="text-lg font-bold">{cropDef.name}</h3>
                    <p className="text-xs text-[#79513A]">{cropDef.note}</p>
                    <div className="h-2.5 bg-[#F5E1BA] rounded-full overflow-hidden mt-2">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${prog.pct}%`,
                          backgroundColor: prog.ready ? '#2F6B3F' : '#D99B26',
                        }}
                      />
                    </div>
                    <p className="text-xs font-bold text-[#614337]">
                      {prog.ready ? 'Ready to harvest!' : `Growing… ${prog.remainingSec}s remaining`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {!plot.watered && !prog.ready && (
                    <button
                      type="button"
                      onClick={() => handlers.waterPlot(plot.plotId)}
                      className="px-4 py-2.5 rounded-2xl bg-[#E7F3FA] hover:bg-[#CBE5F4] text-[#1D5473] border border-[#9BCBE4] text-xs font-bold"
                    >
                      Water Plot ({save.inventory.water || 0} water)
                    </button>
                  )}
                  {!plot.jeevamritaApplied && (
                    <button
                      type="button"
                      onClick={() => handlers.applyJeevamrita(plot.plotId)}
                      className="px-4 py-2.5 rounded-2xl bg-[#EAF3DF] hover:bg-[#D5E9BE] text-[#24420A] border border-[#81AE46] text-xs font-bold"
                    >
                      Apply Jeevamrita ({save.inventory.jeevamrita || 0})
                    </button>
                  )}
                  {prog.ready && (
                    <button
                      type="button"
                      onClick={() => handlers.harvest(plot.plotId)}
                      className="px-5 py-2.5 rounded-2xl bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] border border-[#D89B42] text-xs font-bold shadow-xs"
                    >
                      Harvest (+{cropDef.yieldQty + (plot.jeevamritaApplied ? 1 : 0)})
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-[#79513A]">Choose a seed from your inventory to sow on Plot #{plot.plotId}:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(Object.keys(CROPS) as CropId[]).map(cId => {
                    const c = CROPS[cId];
                    const seedCount = save.inventory[c.seedItemId] || 0;
                    return (
                      <button
                        key={cId}
                        type="button"
                        disabled={seedCount <= 0}
                        onClick={() => handlers.plant(plot.plotId, cId)}
                        className="p-3 rounded-2xl bg-[#FFFAED] hover:bg-[#EAF3DF] disabled:opacity-45 disabled:hover:bg-[#FFFAED] border border-[#E9D4AE] flex items-center gap-3 text-left transition"
                      >
                        <img
                          src={`/gokul-assets/crops/${c.matureFrame}.png`}
                          alt={c.name}
                          className="w-11 h-11 object-contain"
                          style={{ imageRendering: 'pixelated' }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold truncate">{c.name}</div>
                          <div className="text-[11px] text-[#79513A]">
                            {c.growthSec}s · Yield {c.yieldQty} · Seeds: {seedCount}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // SHILPASHALA CRAFTING
  if (modal.type === 'shilpashala') {
    return (
      <div className={panelFrame} onClick={onClose}>
        <div className={card} style={cardStyle} onClick={e => e.stopPropagation()}>
          {headerBar('Shilpashala Workshop', 'Craft sustainable cow-based products')}
          <div className="p-5 space-y-3">
            {LEVEL1_RECIPES.map(rec => {
              const canCraft = rec.ingredients.every(
                ing => (save.inventory[ing.itemId] || 0) >= ing.qty
              );
              return (
                <div
                  key={rec.id}
                  className="p-4 rounded-2xl bg-[#FFFAED] border border-[#E9D4AE] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <ItemIcon itemId={rec.outputItemId} className="w-10 h-10" />
                    <div>
                      <h3 className="text-base font-bold">{rec.name}</h3>
                      <p className="text-xs text-[#79513A]">{rec.description}</p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {rec.ingredients.map(ing => {
                          const have = save.inventory[ing.itemId] || 0;
                          const enough = have >= ing.qty;
                          return (
                            <span
                              key={ing.itemId}
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                enough
                                  ? 'bg-[#EAF3DF] text-[#24420A] border-[#81AE46]/40'
                                  : 'bg-[#FDEDEC] text-[#922B21] border-[#F5B7B1]'
                              }`}
                            >
                              {ITEMS[ing.itemId].name}: {have}/{ing.qty}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canCraft}
                    onClick={() => handlers.craft(rec.id)}
                    className="px-4 py-2.5 rounded-2xl bg-[#FFBC4C] hover:bg-[#FFB033] disabled:opacity-40 disabled:cursor-not-allowed text-[#382820] text-xs font-bold flex items-center justify-center gap-1.5 flex-shrink-0"
                  >
                    <Hammer className="w-4 h-4" />
                    <span>Craft (+{rec.outputQty})</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // GRAM HAAT MARKETPLACE
  if (modal.type === 'gram_haat') {
    return (
      <div className={panelFrame} onClick={onClose}>
        <div className={card} style={cardStyle} onClick={e => e.stopPropagation()}>
          {headerBar('Gram Haat Marketplace', `Available Balance: ${save.panam} Panam`)}
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#2F6B3F] flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4" />
                <span>Sell Produce &amp; Crafts</span>
              </h3>
              <div className="space-y-1.5">
                {MARKET_SELL_IDS.map(id => {
                  const def = ITEMS[id];
                  const qty = save.inventory[id] || 0;
                  return (
                    <div
                      key={id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FFFAED] border border-[#E9D4AE]"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <ItemIcon itemId={id} />
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">{def.name}</div>
                          <div className="text-[10px] text-[#79513A]">Owned: {qty}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={qty <= 0}
                        onClick={() => handlers.sell(id)}
                        className="px-3 py-1.5 rounded-xl bg-[#2F6B3F] hover:bg-[#245331] disabled:opacity-35 text-white text-[11px] font-bold flex-shrink-0"
                      >
                        +{def.sellPrice} P
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#C86428] flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4" />
                <span>Buy Seeds &amp; Inputs</span>
              </h3>
              <div className="space-y-1.5">
                {MARKET_BUY_IDS.map(id => {
                  const def = ITEMS[id];
                  const canAfford = save.panam >= (def.buyPrice || 9999);
                  return (
                    <div
                      key={id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FFFAED] border border-[#E9D4AE]"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <ItemIcon itemId={id} />
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">{def.name}</div>
                          <div className="text-[10px] text-[#79513A]">
                            Owned: {save.inventory[id] || 0}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => handlers.buy(id)}
                        className="px-3 py-1.5 rounded-xl bg-[#FFBC4C] hover:bg-[#FFB033] disabled:opacity-35 text-[#382820] text-[11px] font-bold flex-shrink-0"
                      >
                        {def.buyPrice} P
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // MANDIR
  if (modal.type === 'mandir') {
    const devata = DEVATA_OPTIONS.find(d => d.id === save.selectedDevata) || DEVATA_OPTIONS[0];
    return (
      <div className={panelFrame} onClick={onClose}>
        <div className={card} style={cardStyle} onClick={e => e.stopPropagation()}>
          {headerBar('Gokul Mandir', 'Daily Puja & Go Seva — Equal Devata Respect')}
          <div className="p-6 text-center space-y-4">
            <div className="w-36 h-36 mx-auto rounded-3xl bg-[#FFFAED] border-2 border-[#D99B26] p-2 shadow-md flex items-center justify-center">
              <img
                src={devata.imagePath}
                alt={devata.name}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#382820]">{devata.name}</h3>
              <p className="text-xs text-[#79513A]">{devata.subtitle}</p>
            </div>
            <p className="text-xs text-[#614337] max-w-md mx-auto leading-relaxed">
              Puja nurtures Seva, routine, gratitude, and Samskriti. All Devatas hold equal value with no competitive stat bonuses.
            </p>
            <button
              type="button"
              onClick={handlers.puja}
              className="px-6 py-3 rounded-2xl bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] font-bold text-sm inline-flex items-center gap-2 shadow-xs"
            >
              <Sun className="w-4 h-4" />
              <span>Offer Deepam &amp; Perform Puja</span>
            </button>
            <div className="text-xs font-bold text-[#2F6B3F]">
              Total Pujas: {save.stats.totalPujaCount} · Seva: {save.seva} · Samman: {save.samman}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // GOKUL SABHA (Town Hall & Upgrades)
  if (modal.type === 'gokul_sabha') {
    const check = getLevel2Checklist(save);
    return (
      <div className={panelFrame} onClick={onClose}>
        <div className={card} style={cardStyle} onClick={e => e.stopPropagation()}>
          {headerBar(
            `Gokul Sabha — ${save.player.gokulName}`,
            `Level ${save.gokulLevel} (${save.gokulLevel === 1 ? 'Go Seva' : 'Go Poshanam'}) · Avg Welfare ${check.welfare}%`
          )}
          <div className="p-5 space-y-4">
            <h3 className="text-sm font-bold text-[#614337] flex items-center gap-2">
              <Award className="w-4 h-4 text-[#D99B26]" />
              <span>Gokul Level 2 (Go Poshanam) Checklist</span>
            </h3>
            <div className="space-y-2">
              {check.items.map(it => (
                <div
                  key={it.label}
                  className={`p-3 rounded-2xl border flex items-center justify-between gap-2 text-xs ${
                    it.done
                      ? 'bg-[#EAF3DF] border-[#81AE46]/50 text-[#24420A]'
                      : 'bg-[#FFFAED] border-[#E9D4AE] text-[#382820]'
                  }`}
                >
                  <span className="flex items-center gap-2 font-bold">
                    {it.done ? (
                      <Check className="w-4 h-4 text-[#2F6B3F]" />
                    ) : (
                      <span className="w-4 h-4 rounded-full border-2 border-[#C8A46D] inline-block" />
                    )}
                    <span>{it.label}</span>
                  </span>
                  <span className="font-mono font-bold">
                    {it.current}/{it.target}
                  </span>
                </div>
              ))}
            </div>
            {save.gokulLevel === 1 ? (
              <button
                type="button"
                disabled={!check.ready}
                onClick={handlers.upgrade}
                className="w-full py-3 rounded-2xl bg-[#2F6B3F] hover:bg-[#245331] disabled:opacity-40 text-white font-bold text-sm transition"
              >
                {check.ready
                  ? 'Upgrade to Gokul Level 2 — Go Poshanam!'
                  : 'Complete requirements above to unlock Level 2'}
              </button>
            ) : (
              <div className="p-3 rounded-2xl bg-[#EAF3DF] text-[#24420A] text-center text-xs font-bold">
                Gokul Level 2 (Go Poshanam) Unlocked! More phases coming next.
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // VANAM FOREST GATHERING
  if (modal.type === 'vanam') {
    return (
      <div className={panelFrame} onClick={onClose}>
        <div className={card} style={cardStyle} onClick={e => e.stopPropagation()}>
          {headerBar('Vanam Forest Trail', 'Responsible sustainable resource gathering')}
          <div className="p-6 text-center space-y-4">
            <Trees className="w-12 h-12 text-[#2F6B3F] mx-auto" />
            <p className="text-xs sm:text-sm text-[#4A3528] max-w-md mx-auto leading-relaxed">
              Gather only fallen wood, renewable bamboo, and microbe-rich forest soil. Wild domestic cattle capture is never part of GOKUL.
            </p>
            <button
              type="button"
              onClick={handlers.gatherForest}
              className="px-6 py-3 rounded-2xl bg-[#2F6B3F] hover:bg-[#245331] text-white font-bold text-sm transition"
            >
              Gather Fallen Wood, Bamboo &amp; Soil
            </button>
          </div>
        </div>
      </div>
    );
  }

  // INVENTORY
  if (modal.type === 'inventory') {
    const entries = (Object.keys(save.inventory) as ItemId[]).filter(
      k => (save.inventory[k] || 0) > 0
    );
    return (
      <div className={panelFrame} onClick={onClose}>
        <div className={card} style={cardStyle} onClick={e => e.stopPropagation()}>
          {headerBar('Satchel & Inventory', `${entries.length} item types`)}
          <div className="p-5 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {entries.length === 0 ? (
              <p className="text-xs text-[#79513A] col-span-full text-center py-6">
                Your satchel is currently empty.
              </p>
            ) : (
              entries.map(id => (
                <div
                  key={id}
                  className="p-3 rounded-2xl bg-[#FFFAED] border border-[#E9D4AE] flex items-center gap-2.5"
                >
                  <ItemIcon itemId={id} className="w-8 h-8" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{ITEMS[id].name}</div>
                    <div className="text-xs font-mono text-[#2F6B3F] font-bold">
                      ×{save.inventory[id]}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  // VILLAGE & REALMS MAP
  if (modal.type === 'map') {
    const realms = [
      {
        name: 'Gokulam Sanctuary (/gokul)',
        size: '120 × 120m',
        info: 'Gokul Sabha, Goshala, Mandir, Well, Jalashaya Pond, Shilpashala & Krishi Kshetra',
        href: '/gokul',
      },
      {
        name: 'Sacred Forest (/gokul/forest)',
        size: '300 × 300m',
        info: 'Enter via Gokulam North Gate — rivers, footbridges, cave trails & gathering',
        href: '/gokul/forest',
      },
      {
        name: 'Gram Haat Marketplace (/gokul/marketplace)',
        size: '70 × 65m',
        info: 'Enter via Gokulam South Gate — 10 village shops & cattle trading paddock',
        href: '/gokul/marketplace',
      },
    ];
    const landmarks = [
      { name: 'Forest Gateway (North Trail)', dir: 'Gokulam North (z = -53)' },
      { name: 'Marketplace Gateway (South Arch)', dir: 'Gokulam South (z = +53)' },
      { name: 'Gokul Sabha (Town Hall)', dir: 'West of Center' },
      { name: 'Mandir & Sacred Courtyard', dir: 'North-West' },
      { name: 'Goshala, Cattle & Troughs', dir: 'North-East' },
      { name: 'Shilpashala (Crafting Workshop)', dir: 'East' },
      { name: 'Krishi Kshetra (Farm Plots)', dir: 'South-East' },
      { name: 'Jalashaya (Pond) & Village Well', dir: 'South-West / Center' },
    ];
    return (
      <div className={panelFrame} onClick={onClose}>
        <div className={card} style={cardStyle} onClick={e => e.stopPropagation()}>
          {headerBar('Gokul World Atlas', 'Walk to the golden gateway arches to travel between realms')}
          <div className="p-5 space-y-4">
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#614337]">Three Connected Realms</h3>
              <div className="space-y-2">
                {realms.map(r => (
                  <div
                    key={r.name}
                    className="p-3.5 rounded-2xl bg-[#FFFAED] border border-[#E9D4AE] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs font-bold text-[#382820]">{r.name}</div>
                      <p className="text-[11px] text-[#79513A]">{r.info}</p>
                    </div>
                    <span className="text-[10px] font-bold bg-[#EAF3DF] text-[#2F6B3F] px-2.5 py-1 rounded-full self-start sm:self-center flex-shrink-0">
                      {r.size}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#614337]">Gokulam Landmarks</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {landmarks.map(l => (
                  <div
                    key={l.name}
                    className="p-3 rounded-2xl bg-[#FFFAED] border border-[#E9D4AE] flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-bold">{l.name}</span>
                    <span className="text-[10px] font-bold text-[#79513A] bg-[#F5E1BA] px-2 py-0.5 rounded-full flex-shrink-0">
                      {l.dir}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // GO VIGYANA GRANTHA
  if (modal.type === 'grantha') {
    return (
      <div className={panelFrame} onClick={onClose}>
        <div className={card} style={cardStyle} onClick={e => e.stopPropagation()}>
          {headerBar(
            'Go Vigyana Grantha',
            `${save.unlockedGranthaIds.length} / ${GRANTHA_ENTRIES.length} discoveries unlocked`
          )}
          <div className="p-5 space-y-3">
            {GRANTHA_ENTRIES.map(entry => {
              const unlocked = save.unlockedGranthaIds.includes(entry.id);
              return (
                <div
                  key={entry.id}
                  className={`p-4 rounded-2xl border space-y-1.5 ${
                    unlocked
                      ? 'bg-[#FFFAED] border-[#E9D4AE]'
                      : 'bg-[#F5E1BA]/40 border-dashed border-[#C8A46D] opacity-70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-[#2F6B3F] flex-shrink-0" />
                      <span>{unlocked ? entry.title : 'Locked Discovery'}</span>
                    </h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EAF3DF] text-[#24420A] flex-shrink-0">
                      {entry.evidenceLevel}
                    </span>
                  </div>
                  <p className="text-xs text-[#4A3528] leading-relaxed">
                    {unlocked
                      ? entry.summary
                      : 'Keep caring for cattle, crafting, farming, and visiting the Mandir / Vanam to unlock.'}
                  </p>
                  {unlocked && (
                    <div className="flex items-center justify-between pt-1 text-[11px] text-[#79513A]">
                      <span>Source: {entry.sourceLabel}</span>
                      {entry.appRoute && (
                        <Link
                          href={entry.appRoute}
                          className="inline-flex items-center gap-1 font-bold text-[#C86428] hover:underline"
                        >
                          <span>Open in GoMitra</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // PAUSE MENU
  return (
    <div className={panelFrame} onClick={onClose}>
      <div className="w-full max-w-sm bg-[#FDF8EE] border-2 border-[#C8A46D] rounded-3xl shadow-2xl p-6 text-center space-y-4">
        <h2 className="font-serif text-2xl text-[#382820]">Paused</h2>
        <p className="text-xs text-[#79513A]">
          Progress saves automatically in this browser (`{save.player.gokulName}`).
        </p>

        {onGraphicsPresetChange && (
          <div className="bg-[#FFFAED] border border-[#E9D4AE] rounded-2xl p-3 space-y-2 text-left">
            <div className="text-[11px] font-bold text-[#614337]">Graphics Quality</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(['performance', 'balanced', 'cinematic'] as GraphicsPresetId[]).map(pid => (
                <button
                  key={pid}
                  type="button"
                  onClick={() => onGraphicsPresetChange(pid)}
                  className={`py-1.5 px-1 rounded-xl text-[11px] font-bold border transition ${
                    graphicsPreset === pid
                      ? 'bg-[#2F6B3F] text-white border-[#2F6B3F]'
                      : 'bg-[#FFFDF7] text-[#4A3528] border-[#E9D4AE] hover:bg-[#F5E1BA]'
                  }`}
                >
                  {GRAPHICS_PRESETS[pid].label}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-[#79513A] leading-snug">
              {GRAPHICS_PRESETS[graphicsPreset].description}
            </p>
          </div>
        )}

        <div className="space-y-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-2xl bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] font-bold text-sm"
          >
            Resume Playing
          </button>
          <Link
            href="/"
            className="w-full py-2.5 rounded-2xl bg-[#614337] hover:bg-[#4E352B] text-[#FFFAED] font-bold text-sm inline-flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Exit to GoMitra Home</span>
          </Link>
          <button
            type="button"
            onClick={handlers.resetGame}
            className="w-full py-2 rounded-2xl bg-[#FDEDEC] hover:bg-[#FADBD8] text-[#922B21] border border-[#F5B7B1] font-bold text-xs inline-flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart New Gokul</span>
          </button>
        </div>
      </div>
    </div>
  );
}
