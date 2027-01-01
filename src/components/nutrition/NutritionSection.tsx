'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { SAMPLE_NUTRITION_INGREDIENTS } from '@/lib/data/sample-nutrition';
import { offlineDB } from '@/lib/offline/db';
import {
  Droplets,
  Leaf,
  Wheat,
  Sparkles,
  BookOpen,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { NutritionIngredient, Cow } from '@/lib/types';

interface NutritionSectionProps {
  embedded?: boolean;
}

export function NutritionSection({ embedded = false }: NutritionSectionProps) {
  const { language, t } = useApp();
  const [weight, setWeight] = useState<number>(380);
  const [milkYield, setMilkYield] = useState<number>(8);
  const [selectedCowId, setSelectedCowId] = useState<string | null>(null);
  const [selectedIngredientId, setSelectedIngredientId] = useState<string | null>(null);
  const [herdCows, setHerdCows] = useState<Cow[]>([]);

  useEffect(() => {
    offlineDB.cows.toArray().then(list => setHerdCows(list)).catch(() => {});
  }, []);

  // Preserved NDRI balanced ration formulas adapted for Indian cattle
  const greenFodder = Math.round(weight * 0.04 + milkYield * 1.2);
  const dryFodder = Math.round(weight * 0.012);
  const concentrate = Math.max(1.5, Math.round(milkYield * 0.4 + 1.2 * 10) / 10);
  const mineralMixture = Math.round(50 + milkYield * 5);
  const salt = 30;
  const waterLiters = Math.round(35 + milkYield * 3.5);

  const unitKg = language === 'te' ? 'కిలోలు' : language === 'hi' ? 'किग्रा' : 'kg';
  const unitLiterShort = language === 'te' ? 'లీ' : language === 'hi' ? 'ली' : 'L';
  const unitGram = language === 'te' ? 'గ్రా' : language === 'hi' ? 'ग्राम' : 'g';

  const weightPct = Math.round(((weight - 200) / (650 - 200)) * 100);
  const yieldPct = Math.round((milkYield / 25) * 100);

  const getCategoryIcon = (category: NutritionIngredient['category']) => {
    if (category === 'green_fodder') return Leaf;
    if (category === 'dry_roughage') return Wheat;
    if (category === 'concentrate') return Sparkles;
    return Leaf;
  };

  return (
    <div
      className={
        embedded
          ? 'w-full space-y-5'
          : 'gm-page-enter w-full px-4 sm:px-6 lg:px-8 py-5 sm:py-6 pb-28 md:pb-10 space-y-5'
      }
    >
      {/* Clean Header (only when standalone, omitted when embedded inside Gau Vigyana tab) */}
      {!embedded && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
          <div className="space-y-1">
            <h1 className="gm-page-title">Nutrition &amp; Feeding</h1>
            <p className="text-[15px] font-medium text-[#70685E]">
              Plan daily nourishment for your cattle.
            </p>
          </div>

          <img
            src="/images/redesign/nutrition-basket.jpg"
            alt="Traditional woven bamboo basket with fresh green Napier fodder and grains"
            className="w-[150px] sm:w-[180px] h-[115px] sm:h-[135px] object-contain flex-shrink-0 mix-blend-multiply"
          />
        </div>
      )}

      {/* Desktop 42% Calculator / 58% Ingredient Library */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,42%)_minmax(0,58%)] gap-5 items-start">
        {/* Left: Daily Ration Calculator (42%) */}
        <section className="gm-card p-6 space-y-5 lg:sticky lg:top-[92px]">
          <h2 className="gm-section-title">Daily Ration Calculator</h2>

          {/* Selectable Cattle Profile Buttons with Actual Circular Photographs */}
          {herdCows.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {herdCows.slice(0, 4).map(cow => {
                const cName =
                  language === 'te'
                    ? cow.name_te || cow.name
                    : language === 'hi'
                    ? cow.name_hi || cow.name
                    : cow.name_en || cow.name;
                const isSelected = selectedCowId === cow.id;
                const photo =
                  cow.photo_url && cow.photo_url !== '/images/logo.png'
                    ? cow.photo_url
                    : cow.id === 'cow-1'
                    ? '/images/cows/gauri.jpg'
                    : cow.id === 'cow-2'
                    ? '/images/cows/kamadhenu.jpg'
                    : '';

                return (
                  <button
                    key={cow.id}
                    type="button"
                    onClick={() => {
                      setSelectedCowId(cow.id);
                      setMilkYield(cow.daily_milk_yield_liters ?? 8);
                    }}
                    className={`h-10 pl-1.5 pr-3.5 rounded-full inline-flex items-center gap-2 border text-[13px] font-semibold gm-btn-press ${
                      isSelected
                        ? 'bg-[#E9F0E1] border-[#214D3C] text-[#214D3C]'
                        : 'bg-[#FAF7EF] border-[#E7E0D3] text-[#30271F] hover:border-[#64835B]'
                    }`}
                  >
                    {photo ? (
                      <img
                        src={photo}
                        alt={cName}
                        className="w-7 h-7 rounded-full object-cover border border-[#E7E0D3]"
                      />
                    ) : (
                      <span className="w-7 h-7 rounded-full bg-[#214D3C] text-white text-[11px] font-bold flex items-center justify-center">
                        {cName.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <span>{cName}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Green Sliders with Editable Numeric Values */}
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="nut-weight" className="text-[14px] font-semibold text-[#30271F]">
                  {t.nutrition.bodyWeight}
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    id="nut-weight"
                    type="number"
                    min={200}
                    max={650}
                    value={weight}
                    onChange={e =>
                      setWeight(Math.min(650, Math.max(200, Number(e.target.value) || 200)))
                    }
                    className="w-20 h-9 px-2.5 text-right rounded-[10px] bg-[#FAF7EF] border border-[#E7E0D3] text-[15px] font-bold text-[#214D3C] focus:outline-none focus:border-[#214D3C]"
                  />
                  <span className="text-[13px] font-medium text-[#70685E]">{unitKg}</span>
                </div>
              </div>
              <input
                type="range"
                min={200}
                max={650}
                step={10}
                value={weight}
                onChange={e => setWeight(Number(e.target.value))}
                aria-label={t.nutrition.bodyWeight}
                className="gm-slider w-full cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #214D3C 0%, #214D3C ${weightPct}%, #E7E0D3 ${weightPct}%, #E7E0D3 100%)`,
                }}
              />
            </div>

            <div className="space-y-2 pt-3 border-t border-[#E7E0D3]">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="nut-yield" className="text-[14px] font-semibold text-[#30271F]">
                  {t.nutrition.milkYield}
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    id="nut-yield"
                    type="number"
                    min={0}
                    max={25}
                    value={milkYield}
                    onChange={e =>
                      setMilkYield(Math.min(25, Math.max(0, Number(e.target.value) || 0)))
                    }
                    className="w-20 h-9 px-2.5 text-right rounded-[10px] bg-[#FAF7EF] border border-[#E7E0D3] text-[15px] font-bold text-[#214D3C] focus:outline-none focus:border-[#214D3C]"
                  />
                  <span className="text-[13px] font-medium text-[#70685E]">
                    {unitLiterShort}/{t.nutrition.dayUnit}
                  </span>
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={25}
                step={1}
                value={milkYield}
                onChange={e => setMilkYield(Number(e.target.value))}
                aria-label={t.nutrition.milkYield}
                className="gm-slider w-full cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #214D3C 0%, #214D3C ${yieldPct}%, #E7E0D3 ${yieldPct}%, #E7E0D3 100%)`,
                }}
              />
            </div>
          </div>

          {/* 2x2 Visual Ration Result Cards */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            {/* Green Forage */}
            <div className="rounded-[18px] bg-[#FAF7EF] border border-[#E7E0D3] overflow-hidden">
              <div className="h-[88px] w-full overflow-hidden bg-[#E9F0E1]">
                <img
                  src="/images/surabhi/card-food.jpg"
                  alt="Green forage"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3.5 space-y-0.5">
                <div className="text-[13px] font-semibold text-[#64835B]">Green Forage</div>
                <div className="text-[28px] font-bold text-[#30271F] leading-tight">
                  {greenFodder} <span className="text-[13px] font-medium text-[#70685E]">{t.nutrition.kgPerDay}</span>
                </div>
              </div>
            </div>

            {/* Dry Roughage */}
            <div className="rounded-[18px] bg-[#FAF7EF] border border-[#E7E0D3] overflow-hidden">
              <div className="h-[88px] w-full bg-[#FFF0D0]/65 flex flex-col items-center justify-center gap-1 text-[#9E6B24]">
                <Wheat className="w-7 h-7" strokeWidth={1.6} />
                <span className="text-[11px] font-medium text-[#70685E]">Photo pending</span>
              </div>
              <div className="p-3.5 space-y-0.5">
                <div className="text-[13px] font-semibold text-[#B96942]">Dry Roughage</div>
                <div className="text-[28px] font-bold text-[#30271F] leading-tight">
                  {dryFodder} <span className="text-[13px] font-medium text-[#70685E]">{t.nutrition.kgPerDay}</span>
                </div>
              </div>
            </div>

            {/* Concentrate */}
            <div className="rounded-[18px] bg-[#FAF7EF] border border-[#E7E0D3] overflow-hidden">
              <div className="h-[88px] w-full bg-[#F5EFE2] flex flex-col items-center justify-center gap-1 text-[#8C5B32]">
                <Sparkles className="w-7 h-7" strokeWidth={1.6} />
                <span className="text-[11px] font-medium text-[#70685E]">Photo pending</span>
              </div>
              <div className="p-3.5 space-y-0.5">
                <div className="text-[13px] font-semibold text-[#B96942]">Concentrate</div>
                <div className="text-[28px] font-bold text-[#30271F] leading-tight">
                  {concentrate} <span className="text-[13px] font-medium text-[#70685E]">{t.nutrition.kgPerDay}</span>
                </div>
              </div>
            </div>

            {/* Clean Water */}
            <div className="rounded-[18px] bg-[#FAF7EF] border border-[#E7E0D3] overflow-hidden">
              <div className="h-[88px] w-full bg-[#E6F1FA] flex flex-col items-center justify-center gap-1 text-[#2B6496]">
                <Droplets className="w-7 h-7" strokeWidth={1.6} />
                <span className="text-[11px] font-medium text-[#70685E]">Photo pending</span>
              </div>
              <div className="p-3.5 space-y-0.5">
                <div className="text-[13px] font-semibold text-[#2B6496]">Clean Water</div>
                <div className="text-[28px] font-bold text-[#30271F] leading-tight">
                  {waterLiters} <span className="text-[13px] font-medium text-[#70685E]">{t.nutrition.litersUnit}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Minerals & Salt Strip */}
          <div className="rounded-[16px] bg-[#E9F0E1] p-3.5 flex items-center justify-between gap-2 text-[13px]">
            <div>
              <span className="font-bold text-[#214D3C] block">{t.nutrition.mineralMix}</span>
              <span className="text-[12px] text-[#64835B]">{t.nutrition.mineralDailyHint}</span>
            </div>
            <div className="font-bold text-[#214D3C] text-right whitespace-nowrap">
              {mineralMixture}
              {unitGram} + {salt}
              {unitGram} {t.nutrition.saltUnitLabel}
            </div>
          </div>
        </section>

        {/* Right: Ingredient Library (58%) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="gm-section-title">Ingredient Library</h2>
            <span className="text-[13px] font-semibold text-[#64835B]">
              {SAMPLE_NUTRITION_INGREDIENTS.length} ingredients
            </span>
          </div>

          <div className="space-y-4">
            {SAMPLE_NUTRITION_INGREDIENTS.map(item => {
              const isExpanded = selectedIngredientId === item.id;
              const name =
                language === 'te' ? item.name_te : language === 'hi' ? item.name_hi : item.name_en;
              const benefits =
                language === 'te'
                  ? item.benefits_te
                  : language === 'hi'
                  ? item.benefits_hi
                  : item.benefits_en;
              const minerals =
                language === 'te'
                  ? item.nutrients.minerals_te || item.nutrients.minerals
                  : language === 'hi'
                  ? item.nutrients.minerals_hi || item.nutrients.minerals
                  : item.nutrients.minerals;
              const bookTitle =
                language === 'te'
                  ? item.book_reference.book_title_te || t.bookTitle
                  : language === 'hi'
                  ? item.book_reference.book_title_hi || t.bookTitle
                  : item.book_reference.book_title;
              const section =
                language === 'te'
                  ? item.book_reference.section_te || item.book_reference.section
                  : language === 'hi'
                  ? item.book_reference.section_hi || item.book_reference.section
                  : item.book_reference.section;
              const dailyQty =
                language === 'te'
                  ? item.recommended_daily_quantity_te || item.recommended_daily_quantity
                  : language === 'hi'
                  ? item.recommended_daily_quantity_hi || item.recommended_daily_quantity
                  : item.recommended_daily_quantity;
              const categoryLabel = t.nutrition.categories[item.category] || item.category;
              const FallbackIcon = getCategoryIcon(item.category);

              return (
                <div
                  key={item.id}
                  className="group gm-card gm-card-interactive overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedIngredientId(isExpanded ? null : item.id)}
                    className="w-full p-4 flex items-center gap-4 text-left"
                  >
                    {/* 110px square ingredient photograph */}
                    <div className="w-[110px] h-[110px] rounded-[16px] overflow-hidden bg-[#FAF7EF] border border-[#E7E0D3] flex-shrink-0 flex items-center justify-center">
                      {item.photo_url ? (
                        <img
                          src={item.photo_url}
                          alt={name}
                          className="w-full h-full object-cover object-center gm-photo-zoom"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center gap-1.5 text-[#64835B] px-2 text-center">
                          <FallbackIcon className="w-7 h-7" strokeWidth={1.6} />
                          <span className="text-[11px] font-medium text-[#70685E]">
                            Photo pending
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#E9F0E1] text-[#214D3C] text-[12px] font-semibold">
                          {categoryLabel}
                        </span>
                        <span className="text-[12px] font-medium text-[#70685E]">
                          Care Reference • p. {item.book_reference.page_number}
                        </span>
                      </div>

                      <h3 className="text-[18px] font-bold text-[#30271F] leading-snug">
                        {name}
                      </h3>

                      <p className="text-[14px] text-[#70685E] line-clamp-2 leading-relaxed">
                        {benefits}
                      </p>
                    </div>

                    <div className="text-[#70685E] flex-shrink-0 pr-1">
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5" strokeWidth={1.8} />
                      ) : (
                        <ChevronDown className="w-5 h-5" strokeWidth={1.8} />
                      )}
                    </div>
                  </button>

                  {/* Smooth expandable details */}
                  <div className="gm-accordion-grid" data-open={isExpanded}>
                    <div className="gm-accordion-inner">
                      <div className="px-5 pb-5 pt-3 border-t border-[#E7E0D3] bg-[#FAF7EF]/55 space-y-3 text-[14px]">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          <div className="p-3 rounded-[12px] bg-[#FFFEFA] border border-[#E7E0D3]">
                            <span className="text-[12px] text-[#70685E] block">Crude Protein</span>
                            <strong className="text-[#30271F]">{item.nutrients.crude_protein}</strong>
                          </div>
                          <div className="p-3 rounded-[12px] bg-[#FFFEFA] border border-[#E7E0D3]">
                            <span className="text-[12px] text-[#70685E] block">Energy (TDN)</span>
                            <strong className="text-[#30271F]">{item.nutrients.energy_tdn}</strong>
                          </div>
                          <div className="p-3 rounded-[12px] bg-[#FFFEFA] border border-[#E7E0D3]">
                            <span className="text-[12px] text-[#70685E] block">Crude Fiber</span>
                            <strong className="text-[#30271F]">{item.nutrients.fiber}</strong>
                          </div>
                          <div className="p-3 rounded-[12px] bg-[#FFFEFA] border border-[#E7E0D3]">
                            <span className="text-[12px] text-[#70685E] block">Daily Qty</span>
                            <strong className="text-[#214D3C] text-[13px]">{dailyQty}</strong>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[13px] text-[#70685E]">
                          <span className="inline-flex items-center gap-1.5">
                            <BookOpen className="w-4 h-4 text-[#B96942]" strokeWidth={1.8} />
                            <span>
                              <strong className="text-[#30271F]">{bookTitle}</strong> • {section}
                            </span>
                          </span>
                          <span>Minerals: {minerals}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
