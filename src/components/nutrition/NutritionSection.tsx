'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { SAMPLE_NUTRITION_INGREDIENTS } from '@/lib/data/sample-nutrition';
import { Calculator, Droplets, Leaf, Wheat, Sparkles, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { NutritionIngredient } from '@/lib/types';

export function NutritionSection() {
  const { language, t } = useApp();
  const [weight, setWeight] = useState<number>(380); // Desi cow weight in kg
  const [milkYield, setMilkYield] = useState<number>(8); // milk yield in litres
  const [selectedIngredient, setSelectedIngredient] = useState<NutritionIngredient | null>(null);

  // Balanced Ration Calculations (NDRI standard formulas adapted for Indian cattle)
  const greenFodder = Math.round(weight * 0.04 + milkYield * 1.2);
  const dryFodder = Math.round(weight * 0.012);
  const concentrate = Math.max(1.5, Math.round((milkYield * 0.4) + 1.2 * 10) / 10);
  const mineralMixture = Math.round(50 + milkYield * 5); // grams
  const salt = 30; // grams
  const waterLiters = Math.round(35 + milkYield * 3.5);

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-5 pb-28">
      {/* Header */}
      <div className="bg-[#FAF3E1] rounded-3xl p-5 border border-[#E7D6B5] shadow-card">
        <div className="inline-flex items-center space-x-1.5 text-[#8B6E33] text-xs font-bold uppercase tracking-wider mb-1">
          <Wheat className="w-3.5 h-3.5" />
          <span>{t.nutrition.title}</span>
        </div>
        <h2 className="font-serif font-black text-2xl text-[#194A2A] leading-tight">
          {language === 'te' ? 'సహజ మేత పోషణ & దాణా చార్ట్' : 'Agricultural Nutrition & Feed Management'}
        </h2>
        <p className="text-xs text-[#5D6B60] mt-1 leading-relaxed">
          {t.nutrition.subtitle}
        </p>
      </div>

      {/* Interactive Ration Calculator */}
      <div className="bg-[#FAF3E1] rounded-3xl border border-[#E7D6B5] p-5 shadow-card space-y-4">
        <div className="flex items-center space-x-2 border-b border-[#E7D6B5] pb-2.5">
          <Calculator className="w-4 h-4 text-[#194A2A]" />
          <h3 className="font-serif font-bold text-sm text-[#194A2A]">
            {t.nutrition.calculate}
          </h3>
        </div>

        {/* Sliders */}
        <div className="space-y-4">
          {/* Cow Weight Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs font-bold text-[#194A2A]">
              <span>{t.nutrition.bodyWeight}</span>
              <span className="text-[#194A2A] font-extrabold text-sm bg-[#F3E5C7] px-3 py-0.5 rounded-full border border-[#DFC89E]">
                {weight} kg
              </span>
            </div>
            <input
              type="range"
              min={200}
              max={650}
              step={10}
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
              className="w-full h-2 bg-[#DFC89E] rounded-lg appearance-none cursor-pointer accent-[#194A2A]"
            />
            <div className="flex justify-between text-[10px] text-[#8B6E33] font-medium">
              <span>200 kg (Small / Punganur)</span>
              <span>380 kg (Ongole / Gir)</span>
              <span>550 kg (Heavy Desi / Kankrej)</span>
            </div>
          </div>

          {/* Milk Yield Slider */}
          <div className="space-y-1.5 pt-2 border-t border-[#E7D6B5]">
            <div className="flex justify-between items-center text-xs font-bold text-[#194A2A]">
              <span>{t.nutrition.milkYield}</span>
              <span className="text-[#194A2A] font-extrabold text-sm bg-[#F3E5C7] px-3 py-0.5 rounded-full border border-[#DFC89E]">
                {milkYield} L / day
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={25}
              step={1}
              value={milkYield}
              onChange={(e) => setMilkYield(Number(e.target.value))}
              className="w-full h-2 bg-[#DFC89E] rounded-lg appearance-none cursor-pointer accent-[#194A2A]"
            />
            <div className="flex justify-between text-[10px] text-[#8B6E33] font-medium">
              <span>0 L (Dry Period)</span>
              <span>8 L (Average Yield)</span>
              <span>25 L (High Yield)</span>
            </div>
          </div>
        </div>

        {/* Result Cards Grid */}
        <div className="grid grid-cols-2 gap-2.5 pt-2">
          {/* Green Fodder */}
          <div className="bg-[#FAF5E7] border border-[#E7D6B5] rounded-2xl p-3 space-y-1">
            <div className="flex items-center space-x-1.5 text-[#194A2A] text-xs font-bold">
              <Leaf className="w-3.5 h-3.5 text-[#26603A]" />
              <span>{t.nutrition.greenFodder}</span>
            </div>
            <div className="text-2xl font-black text-[#194A2A]">
              {greenFodder} <span className="text-xs font-semibold text-[#8B6E33]">kg/day</span>
            </div>
            <p className="text-[10px] text-[#5D6B60]">
              {language === 'te' ? 'నేపియర్ లేదా జొన్న గడ్డి' : 'Napier, Sorghum, or Lucerne'}
            </p>
          </div>

          {/* Dry Fodder */}
          <div className="bg-[#FAF5E7] border border-[#E7D6B5] rounded-2xl p-3 space-y-1">
            <div className="flex items-center space-x-1.5 text-[#8B6E33] text-xs font-bold">
              <Wheat className="w-3.5 h-3.5 text-[#D4A346]" />
              <span>{t.nutrition.dryFodder}</span>
            </div>
            <div className="text-2xl font-black text-[#194A2A]">
              {dryFodder} <span className="text-xs font-semibold text-[#8B6E33]">kg/day</span>
            </div>
            <p className="text-[10px] text-[#5D6B60]">
              {language === 'te' ? 'వరి గడ్డి లేదా జొన్న చొప్ప' : 'Paddy or wheat dry straw'}
            </p>
          </div>

          {/* Concentrate Feed */}
          <div className="bg-[#FAF5E7] border border-[#E7D6B5] rounded-2xl p-3 space-y-1">
            <div className="flex items-center space-x-1.5 text-[#8B6E33] text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-[#D4A346]" />
              <span>{t.nutrition.concentrate}</span>
            </div>
            <div className="text-2xl font-black text-[#194A2A]">
              {concentrate} <span className="text-xs font-semibold text-[#8B6E33]">kg/day</span>
            </div>
            <p className="text-[10px] text-[#5D6B60]">
              {language === 'te' ? 'తవుడు, గింజల పిండి & చెక్క' : 'De-oiled cake + grain mash'}
            </p>
          </div>

          {/* Clean Water */}
          <div className="bg-[#FAF5E7] border border-[#E7D6B5] rounded-2xl p-3 space-y-1">
            <div className="flex items-center space-x-1.5 text-[#2980B9] text-xs font-bold">
              <Droplets className="w-3.5 h-3.5 text-[#3498DB]" />
              <span>Clean Water</span>
            </div>
            <div className="text-2xl font-black text-[#194A2A]">
              {waterLiters} <span className="text-xs font-semibold text-[#8B6E33]">Liters</span>
            </div>
            <p className="text-[10px] text-[#5D6B60]">
              {language === 'te' ? 'స్వచ్ఛమైన తాగునీరు' : 'Fresh ad-libitum water'}
            </p>
          </div>
        </div>

        {/* Minerals & Common Salt */}
        <div className="bg-[#FAF5E7] rounded-2xl p-3 border border-[#E7D6B5] flex items-center justify-between text-xs">
          <div>
            <span className="font-bold text-[#194A2A] block">
              {t.nutrition.mineralMix}
            </span>
            <span className="text-[10px] text-[#8B6E33]">
              Daily dietary mineral supplement
            </span>
          </div>
          <div className="text-right font-black text-[#194A2A]">
            {mineralMixture}g Mineral + {salt}g Salt
          </div>
        </div>
      </div>

      {/* Visual Ingredient Cards with Photographs, Nutrients & Book Citations */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-serif font-bold text-sm text-[#194A2A] flex items-center space-x-1.5">
            <span>🌿</span>
            <span>{t.nutrition.ingredientsTitle}</span>
          </h3>
          <span className="text-[10px] font-bold text-[#194A2A] bg-[#F3E5C7] px-2.5 py-0.5 rounded-full border border-[#DFC89E]">
            {SAMPLE_NUTRITION_INGREDIENTS.length} Ingredients
          </span>
        </div>

        <div className="space-y-3">
          {SAMPLE_NUTRITION_INGREDIENTS.map(item => {
            const isExpanded = selectedIngredient?.id === item.id;
            const name = language === 'te' ? item.name_te : language === 'hi' ? item.name_hi : item.name_en;
            const benefits = language === 'te' ? item.benefits_te : language === 'hi' ? item.benefits_hi : item.benefits_en;

            return (
              <div
                key={item.id}
                className="bg-[#FAF3E1] rounded-3xl border border-[#E7D6B5] overflow-hidden shadow-card transition"
              >
                <div
                  onClick={() => setSelectedIngredient(isExpanded ? null : item)}
                  className="p-4 flex items-center space-x-3.5 cursor-pointer hover:bg-[#FAF5E7] transition"
                >
                  {/* Ingredient Photograph */}
                  <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#F3E5C7] flex-shrink-0 border border-[#DFC89E]">
                    <img
                      src={item.photo_url}
                      alt={item.name_en}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Title & Benefits */}
                  <div className="flex-1 overflow-hidden">
                    <div className="flex items-center space-x-1.5 mb-0.5">
                      <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#EEDCB9] text-[#194A2A]">
                        {item.category.replace('_', ' ')}
                      </span>
                      <span className="text-[9px] font-bold text-[#194A2A] bg-[#F3E5C7] border border-[#DFC89E] px-2 py-0.5 rounded-full">
                        Pg {item.book_reference.page_number}
                      </span>
                    </div>

                    <h4 className="font-serif font-bold text-sm text-[#194A2A] leading-snug truncate">
                      {name}
                    </h4>

                    <p className="text-[11px] text-[#5D6B60] line-clamp-1 mt-0.5">
                      {benefits}
                    </p>
                  </div>

                  <div className="text-[#8B6E33]">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </div>

                {/* Expanded Nutrient & Book Reference Drawer */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-[#E7D6B5] bg-[#FAF5E7] space-y-3 text-xs">
                    <p className="text-[#3E4A40] leading-relaxed">
                      {benefits}
                    </p>

                    {/* Nutrient Profile Grid */}
                    <div className="p-3 bg-[#FAF3E1] rounded-2xl border border-[#E7D6B5] space-y-1.5">
                      <span className="font-extrabold text-[10px] uppercase tracking-wider text-[#8B6E33] block">
                        {t.nutrition.nutrientProfile}:
                      </span>
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <strong className="text-[#194A2A]">Crude Protein:</strong> {item.nutrients.crude_protein}
                        </div>
                        <div>
                          <strong className="text-[#194A2A]">Energy (TDN):</strong> {item.nutrients.energy_tdn}
                        </div>
                        <div>
                          <strong className="text-[#194A2A]">Crude Fiber:</strong> {item.nutrients.fiber}
                        </div>
                        <div>
                          <strong className="text-[#194A2A]">Minerals:</strong> {item.nutrients.minerals}
                        </div>
                      </div>
                    </div>

                    {/* Go Sanjeevani Citation Box */}
                    <div className="p-3 bg-[#EEDCB9] rounded-2xl border border-[#DFC89E] flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2">
                        <BookOpen className="w-4 h-4 text-[#194A2A] flex-shrink-0" />
                        <div>
                          <span className="font-serif font-bold text-[#194A2A] block">
                            {item.book_reference.book_title} (Page {item.book_reference.page_number})
                          </span>
                          <span className="text-[10px] text-[#6E5D3F]">
                            {item.book_reference.section}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-[#194A2A] bg-[#FDF8EE] px-2.5 py-1 rounded-full shadow-sm">
                        Daily: {item.recommended_daily_quantity}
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
  );
}
