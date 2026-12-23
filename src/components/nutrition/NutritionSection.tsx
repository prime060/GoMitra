'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { SAMPLE_NUTRITION_INGREDIENTS } from '@/lib/data/sample-nutrition';
import { offlineDB } from '@/lib/offline/db';
import { Calculator, Droplets, Leaf, Wheat, Sparkles, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { NutritionIngredient, Cow } from '@/lib/types';

export function NutritionSection() {
  const { language, t } = useApp();
  const [weight, setWeight] = useState<number>(380); // Desi cow weight in kg
  const [milkYield, setMilkYield] = useState<number>(8); // milk yield in litres
  const [selectedIngredient, setSelectedIngredient] = useState<NutritionIngredient | null>(null);
  const [herdCows, setHerdCows] = useState<Cow[]>([]);

  useEffect(() => {
    offlineDB.cows.toArray().then(list => setHerdCows(list)).catch(() => {});
  }, []);

  // Balanced Ration Calculations (NDRI standard formulas adapted for Indian cattle)
  const greenFodder = Math.round(weight * 0.04 + milkYield * 1.2);
  const dryFodder = Math.round(weight * 0.012);
  const concentrate = Math.max(1.5, Math.round((milkYield * 0.4) + 1.2 * 10) / 10);
  const mineralMixture = Math.round(50 + milkYield * 5); // grams
  const salt = 30; // grams
  const waterLiters = Math.round(35 + milkYield * 3.5);

  const unitKg = language === 'te' ? 'కిలోలు' : language === 'hi' ? 'किग्रा' : 'kg';
  const unitLiterShort = language === 'te' ? 'లీ' : language === 'hi' ? 'ली' : 'L';
  const unitGram = language === 'te' ? 'గ్రా' : language === 'hi' ? 'ग्राम' : 'g';

  return (
    <div className="w-full p-3 sm:p-5 lg:p-6 space-y-5 pb-24 md:pb-8">
      {/* Header */}
      <div className="bg-[#FFFAED] rounded-3xl p-5 border border-[#E9D4AE] shadow-card">
        <div className="inline-flex items-center space-x-1.5 text-[#B85A2B] text-xs font-bold uppercase tracking-wider mb-1">
          <Wheat className="w-3.5 h-3.5" />
          <span>{t.nutrition.title}</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-[#382820] leading-tight">
          {t.nutrition.headerHeading}
        </h2>
        <p className="text-xs sm:text-sm text-[#79513A] mt-1 leading-relaxed font-medium">
          {t.nutrition.subtitle}
        </p>
      </div>

      {/* Desktop 2-Column Split: Calculator Left + Ingredients Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Interactive Ration Calculator */}
      <div className="lg:col-span-5 bg-[#FFFAED] rounded-3xl border border-[#E9D4AE] p-5 shadow-card space-y-4 lg:sticky lg:top-[80px]">
        <div className="flex items-center justify-between gap-2 border-b border-[#E9D4AE] pb-2.5 flex-wrap">
          <div className="flex items-center space-x-2">
            <Calculator className="w-4 h-4 text-[#B85A2B]" />
            <h3 className="font-extrabold text-sm text-[#382820]">
              {t.nutrition.calculate}
            </h3>
          </div>
          {herdCows.length > 0 && (
            <div className="flex items-center gap-1 flex-wrap">
              {herdCows.slice(0, 3).map(cow => {
                const cName = language === 'te' ? cow.name_te || cow.name : language === 'hi' ? cow.name_hi || cow.name : cow.name_en || cow.name;
                return (
                  <button
                    key={cow.id}
                    type="button"
                    onClick={() => setMilkYield(cow.daily_milk_yield_liters ?? 8)}
                    className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-[#F5E1BA] hover:bg-[#FFBC4C] text-[#382820] border border-[#E9D4AE] transition"
                  >
                    {cName}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Sliders */}
        <div className="space-y-4">
          {/* Cow Weight Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs font-bold text-[#382820]">
              <span>{t.nutrition.bodyWeight}</span>
              <span className="text-[#24420A] font-extrabold text-sm bg-[#81ae46]/20 px-2.5 py-0.5 rounded-lg border border-[#81ae46]/30">
                {weight} {unitKg}
              </span>
            </div>
            <input
              type="range"
              min={200}
              max={650}
              step={10}
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
              className="w-full h-2 bg-[#E9D4AE] rounded-lg appearance-none cursor-pointer accent-[#B85A2B]"
            />
            <div className="flex justify-between text-[10px] text-[#79513A] font-medium">
              <span>{t.nutrition.weightRange.small}</span>
              <span>{t.nutrition.weightRange.desi}</span>
              <span>{t.nutrition.weightRange.crossbred}</span>
            </div>
          </div>

          {/* Milk Yield Slider */}
          <div className="space-y-1.5 pt-2 border-t border-[#E9D4AE]">
            <div className="flex justify-between items-center text-xs font-bold text-[#382820]">
              <span>{t.nutrition.milkYield}</span>
              <span className="text-[#24420A] font-extrabold text-sm bg-[#81ae46]/20 px-2.5 py-0.5 rounded-lg border border-[#81ae46]/30">
                {milkYield} {unitLiterShort} / {t.nutrition.dayUnit}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={25}
              step={1}
              value={milkYield}
              onChange={(e) => setMilkYield(Number(e.target.value))}
              className="w-full h-2 bg-[#E9D4AE] rounded-lg appearance-none cursor-pointer accent-[#B85A2B]"
            />
            <div className="flex justify-between text-[10px] text-[#79513A] font-medium">
              <span>{t.nutrition.yieldRange.dry}</span>
              <span>{t.nutrition.yieldRange.avg}</span>
              <span>{t.nutrition.yieldRange.high}</span>
            </div>
          </div>
        </div>

        {/* Result Cards Grid */}
        <div className="grid grid-cols-2 gap-2.5 pt-2">
          {/* Green Fodder */}
          <div className="bg-[#FFFDF7] border border-[#E9D4AE] rounded-2xl p-3 space-y-1">
            <div className="flex items-center space-x-1.5 text-[#2E7D32] text-xs font-bold">
              <Leaf className="w-3.5 h-3.5 text-[#2E7D32]" />
              <span>{t.nutrition.greenFodder}</span>
            </div>
            <div className="text-2xl font-black text-[#382820]">
              {greenFodder} <span className="text-xs font-semibold text-[#79513A]">{t.nutrition.kgPerDay}</span>
            </div>
            <p className="text-[10px] text-[#79513A]">
              {t.nutrition.greenFodderHint}
            </p>
          </div>

          {/* Dry Fodder */}
          <div className="bg-[#FFFDF7] border border-[#E9D4AE] rounded-2xl p-3 space-y-1">
            <div className="flex items-center space-x-1.5 text-[#B85A2B] text-xs font-bold">
              <Wheat className="w-3.5 h-3.5 text-[#B85A2B]" />
              <span>{t.nutrition.dryFodder}</span>
            </div>
            <div className="text-2xl font-black text-[#382820]">
              {dryFodder} <span className="text-xs font-semibold text-[#79513A]">{t.nutrition.kgPerDay}</span>
            </div>
            <p className="text-[10px] text-[#79513A]">
              {t.nutrition.dryFodderHint}
            </p>
          </div>

          {/* Concentrate Feed */}
          <div className="bg-[#FFFDF7] border border-[#E9D4AE] rounded-2xl p-3 space-y-1">
            <div className="flex items-center space-x-1.5 text-[#D76A2E] text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-[#D76A2E]" />
              <span>{t.nutrition.concentrate}</span>
            </div>
            <div className="text-2xl font-black text-[#382820]">
              {concentrate} <span className="text-xs font-semibold text-[#79513A]">{t.nutrition.kgPerDay}</span>
            </div>
            <p className="text-[10px] text-[#79513A]">
              {t.nutrition.concentrateHint}
            </p>
          </div>

          {/* Clean Water */}
          <div className="bg-[#FFFDF7] border border-[#E9D4AE] rounded-2xl p-3 space-y-1">
            <div className="flex items-center space-x-1.5 text-[#1976D2] text-xs font-bold">
              <Droplets className="w-3.5 h-3.5 text-[#1976D2]" />
              <span>{t.nutrition.cleanWater}</span>
            </div>
            <div className="text-2xl font-black text-[#382820]">
              {waterLiters} <span className="text-xs font-semibold text-[#79513A]">{t.nutrition.litersUnit}</span>
            </div>
            <p className="text-[10px] text-[#79513A]">
              {t.nutrition.waterHint}
            </p>
          </div>
        </div>

        {/* Minerals & Common Salt */}
        <div className="bg-[#F5E1BA]/60 rounded-2xl p-3 border border-[#E9D4AE] flex items-center justify-between text-xs">
          <div>
            <span className="font-bold text-[#382820] block">
              {t.nutrition.mineralMix}
            </span>
            <span className="text-[10px] text-[#79513A]">
              {t.nutrition.mineralDailyHint}
            </span>
          </div>
          <div className="text-right font-extrabold text-[#B85A2B]">
            {mineralMixture}{unitGram} {t.nutrition.mineralUnitLabel} + {salt}{unitGram} {t.nutrition.saltUnitLabel}
          </div>
        </div>
      </div>

      {/* Visual Ingredient Cards with Photographs, Nutrients & Book Citations */}
      <div className="lg:col-span-7 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-sm text-[#382820] flex items-center space-x-1.5">
            <Wheat className="w-4 h-4 text-[#B85A2B]" />
            <span>{t.nutrition.ingredientsTitle}</span>
          </h3>
          <span className="text-[10px] font-bold text-[#3B5E1A] bg-[#81ae46]/20 px-2 py-0.5 rounded-full border border-[#81ae46]/30">
            {SAMPLE_NUTRITION_INGREDIENTS.length} {t.nutrition.ingredientsCountSuffix}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3">
          {SAMPLE_NUTRITION_INGREDIENTS.map(item => {
            const isExpanded = selectedIngredient?.id === item.id;
            const name = language === 'te' ? item.name_te : language === 'hi' ? item.name_hi : item.name_en;
            const benefits = language === 'te' ? item.benefits_te : language === 'hi' ? item.benefits_hi : item.benefits_en;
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

            return (
              <div
                key={item.id}
                className="bg-[#FFFAED] rounded-3xl border border-[#E9D4AE] overflow-hidden shadow-card transition"
              >
                <div
                  onClick={() => setSelectedIngredient(isExpanded ? null : item)}
                  className="p-4 flex items-center space-x-3.5 cursor-pointer hover:bg-[#81ae46]/10 transition"
                >
                  {/* Ingredient Photograph */}
                  <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#F5E1BA] flex-shrink-0 border border-[#E9D4AE]">
                    <img
                      src={item.photo_url}
                      alt={name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Title & Benefits */}
                  <div className="flex-1 overflow-hidden">
                    <div className="flex items-center space-x-1.5 mb-0.5">
                      <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-[#F5E1BA] text-[#79513A] border border-[#E9D4AE]">
                        {categoryLabel}
                      </span>
                      <span className="text-[9px] font-bold text-[#3B5E1A] bg-[#81ae46]/20 border border-[#81ae46]/30 px-1.5 py-0.5 rounded">
                        {t.surabhi.pgPrefix} {item.book_reference.page_number}
                      </span>
                    </div>

                    <h4 className="font-extrabold text-sm text-[#382820] leading-snug truncate">
                      {name}
                    </h4>

                    <p className="text-[11px] text-[#79513A] line-clamp-1 mt-0.5 font-medium">
                      {benefits}
                    </p>
                  </div>

                  <div className="text-[#79513A]">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </div>

                {/* Expanded Nutrient & Book Reference Drawer */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-[#E9D4AE] bg-[#FFFDF7] space-y-3 text-xs">
                    <p className="text-[#5C3A27] leading-relaxed font-medium">
                      {benefits}
                    </p>

                    {/* Nutrient Profile Grid */}
                    <div className="p-3 bg-[#FFFAED] rounded-2xl border border-[#E9D4AE] space-y-1.5">
                      <span className="font-extrabold text-[10px] uppercase tracking-wider text-[#79513A] block">
                        {t.nutrition.nutrientProfile}:
                      </span>
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <strong className="text-[#382820]">{t.nutrition.crudeProtein}</strong> {item.nutrients.crude_protein}
                        </div>
                        <div>
                          <strong className="text-[#382820]">{t.nutrition.energyTdn}</strong> {item.nutrients.energy_tdn}
                        </div>
                        <div>
                          <strong className="text-[#382820]">{t.nutrition.crudeFiber}</strong> {item.nutrients.fiber}
                        </div>
                        <div>
                          <strong className="text-[#382820]">{t.nutrition.mineralsLabel}</strong> {minerals}
                        </div>
                      </div>
                    </div>

                    {/* Traditional Care Citation Box */}
                    <div className="p-3 bg-[#81ae46]/20 rounded-2xl border border-[#81ae46]/30 flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center space-x-2">
                        <BookOpen className="w-4 h-4 text-[#3B5E1A] flex-shrink-0" />
                        <div>
                          <span className="font-extrabold text-[#382820] block">
                            {bookTitle} ({t.library.page} {item.book_reference.page_number})
                          </span>
                          <span className="text-[10px] text-[#3B5E1A]">
                            {section}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-[#382820] bg-[#FFBC4C] px-2 py-1 rounded-lg shadow-sm text-right">
                        {t.nutrition.dailyPrefix} {dailyQty}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      </div>
    </div>
  );
}
