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
    <div className="max-w-2xl mx-auto p-4 space-y-5 pb-28">
      {/* Header */}
      <div className="bg-ivory-100 rounded-3xl p-5 border border-earth-200 shadow-card">
        <div className="inline-flex items-center space-x-1.5 text-terracotta-700 text-xs font-bold uppercase tracking-wider mb-1">
          <span>🌾</span>
          <span>{t.nutrition.title}</span>
        </div>
        <h2 className="text-xl font-black text-charcoal-900 leading-tight">
          {language === 'te' ? 'సహజ మేత పోషణ & దాణా చార్ట్' : 'Agricultural Nutrition & Feed Management'}
        </h2>
        <p className="text-xs text-charcoal-600 mt-1 leading-relaxed">
          {t.nutrition.subtitle}
        </p>
      </div>

      {/* Interactive Ration Calculator */}
      <div className="bg-white rounded-3xl border border-earth-200 p-5 shadow-card space-y-4">
        <div className="flex items-center space-x-2 border-b border-earth-100 pb-2.5">
          <Calculator className="w-4 h-4 text-nature-700" />
          <h3 className="font-extrabold text-sm text-charcoal-900">
            {t.nutrition.calculate}
          </h3>
        </div>

        {/* Sliders */}
        <div className="space-y-4">
          {/* Cow Weight Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs font-bold text-charcoal-700">
              <span>{t.nutrition.bodyWeight}</span>
              <span className="text-nature-800 font-extrabold text-sm bg-nature-50 px-2.5 py-0.5 rounded-lg border border-nature-200">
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
              className="w-full h-2 bg-earth-200 rounded-lg appearance-none cursor-pointer accent-nature-700"
            />
            <div className="flex justify-between text-[10px] text-charcoal-400 font-medium">
              <span>200 kg (Small)</span>
              <span>380 kg (Desi Indigenous)</span>
              <span>650 kg (Crossbred)</span>
            </div>
          </div>

          {/* Milk Yield Slider */}
          <div className="space-y-1.5 pt-2 border-t border-earth-100">
            <div className="flex justify-between items-center text-xs font-bold text-charcoal-700">
              <span>{t.nutrition.milkYield}</span>
              <span className="text-nature-800 font-extrabold text-sm bg-nature-50 px-2.5 py-0.5 rounded-lg border border-nature-200">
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
              className="w-full h-2 bg-earth-200 rounded-lg appearance-none cursor-pointer accent-nature-700"
            />
            <div className="flex justify-between text-[10px] text-charcoal-400 font-medium">
              <span>0 L (Dry Period)</span>
              <span>8 L (Average Yield)</span>
              <span>25 L (High Yield)</span>
            </div>
          </div>
        </div>

        {/* Result Cards Grid */}
        <div className="grid grid-cols-2 gap-2.5 pt-2">
          {/* Green Fodder */}
          <div className="bg-nature-50/70 border border-nature-200 rounded-2xl p-3 space-y-1">
            <div className="flex items-center space-x-1.5 text-nature-800 text-xs font-bold">
              <Leaf className="w-3.5 h-3.5 text-nature-600" />
              <span>{t.nutrition.greenFodder}</span>
            </div>
            <div className="text-2xl font-black text-nature-950">
              {greenFodder} <span className="text-xs font-semibold text-charcoal-500">kg/day</span>
            </div>
            <p className="text-[10px] text-charcoal-500">
              {language === 'te' ? 'నేపియర్ లేదా జొన్న గడ్డి' : 'Napier, Sorghum, or Lucerne'}
            </p>
          </div>

          {/* Dry Fodder */}
          <div className="bg-earth-50 border border-earth-300 rounded-2xl p-3 space-y-1">
            <div className="flex items-center space-x-1.5 text-earth-800 text-xs font-bold">
              <Wheat className="w-3.5 h-3.5 text-earth-700" />
              <span>{t.nutrition.dryFodder}</span>
            </div>
            <div className="text-2xl font-black text-charcoal-900">
              {dryFodder} <span className="text-xs font-semibold text-charcoal-500">kg/day</span>
            </div>
            <p className="text-[10px] text-charcoal-500">
              {language === 'te' ? 'వరి గడ్డి లేదా జొన్న చొప్ప' : 'Paddy or wheat dry straw'}
            </p>
          </div>

          {/* Concentrate Feed */}
          <div className="bg-ivory-100 border border-earth-200 rounded-2xl p-3 space-y-1">
            <div className="flex items-center space-x-1.5 text-terracotta-700 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-terracotta-500" />
              <span>{t.nutrition.concentrate}</span>
            </div>
            <div className="text-2xl font-black text-charcoal-900">
              {concentrate} <span className="text-xs font-semibold text-charcoal-500">kg/day</span>
            </div>
            <p className="text-[10px] text-charcoal-500">
              {language === 'te' ? 'తవుడు, గింజల పిండి & చెక్క' : 'De-oiled cake + grain mash'}
            </p>
          </div>

          {/* Clean Water */}
          <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-3 space-y-1">
            <div className="flex items-center space-x-1.5 text-blue-800 text-xs font-bold">
              <Droplets className="w-3.5 h-3.5 text-blue-600" />
              <span>Clean Water</span>
            </div>
            <div className="text-2xl font-black text-blue-950">
              {waterLiters} <span className="text-xs font-semibold text-charcoal-500">Liters</span>
            </div>
            <p className="text-[10px] text-charcoal-500">
              {language === 'te' ? 'స్వచ్ఛమైన తాగునీరు' : 'Fresh ad-libitum water'}
            </p>
          </div>
        </div>

        {/* Minerals & Common Salt */}
        <div className="bg-earth-100/60 rounded-2xl p-3 border border-earth-200 flex items-center justify-between text-xs">
          <div>
            <span className="font-bold text-charcoal-800 block">
              {t.nutrition.mineralMix}
            </span>
            <span className="text-[10px] text-charcoal-500">
              Daily dietary mineral supplement
            </span>
          </div>
          <div className="text-right font-extrabold text-nature-800">
            {mineralMixture}g Mineral + {salt}g Salt
          </div>
        </div>
      </div>

      {/* Visual Ingredient Cards with Photographs, Nutrients & Book Citations */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-sm text-charcoal-900 flex items-center space-x-1.5">
            <span>🌿</span>
            <span>{t.nutrition.ingredientsTitle}</span>
          </h3>
          <span className="text-[10px] font-bold text-nature-800 bg-nature-100 px-2 py-0.5 rounded-full border border-nature-200">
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
                className="bg-white rounded-3xl border border-earth-200 overflow-hidden shadow-card transition"
              >
                <div
                  onClick={() => setSelectedIngredient(isExpanded ? null : item)}
                  className="p-4 flex items-center space-x-3.5 cursor-pointer hover:bg-ivory-50 transition"
                >
                  {/* Ingredient Photograph */}
                  <div className="w-16 h-16 rounded-2xl overflow-hidden bg-earth-100 flex-shrink-0 border border-earth-200">
                    <img
                      src={item.photo_url}
                      alt={item.name_en}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Title & Benefits */}
                  <div className="flex-1 overflow-hidden">
                    <div className="flex items-center space-x-1.5 mb-0.5">
                      <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-earth-100 text-charcoal-700">
                        {item.category.replace('_', ' ')}
                      </span>
                      <span className="text-[9px] font-bold text-nature-800 bg-nature-50 border border-nature-200 px-1.5 py-0.5 rounded">
                        Pg {item.book_reference.page_number}
                      </span>
                    </div>

                    <h4 className="font-extrabold text-sm text-charcoal-900 leading-snug truncate">
                      {name}
                    </h4>

                    <p className="text-[11px] text-charcoal-500 line-clamp-1 mt-0.5">
                      {benefits}
                    </p>
                  </div>

                  <div className="text-charcoal-400">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </div>

                {/* Expanded Nutrient & Book Reference Drawer */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-earth-100 bg-ivory-50/70 space-y-3 text-xs">
                    <p className="text-charcoal-700 leading-relaxed">
                      {benefits}
                    </p>

                    {/* Nutrient Profile Grid */}
                    <div className="p-3 bg-white rounded-2xl border border-earth-200 space-y-1.5">
                      <span className="font-extrabold text-[10px] uppercase tracking-wider text-charcoal-500 block">
                        {t.nutrition.nutrientProfile}:
                      </span>
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <strong className="text-charcoal-700">Crude Protein:</strong> {item.nutrients.crude_protein}
                        </div>
                        <div>
                          <strong className="text-charcoal-700">Energy (TDN):</strong> {item.nutrients.energy_tdn}
                        </div>
                        <div>
                          <strong className="text-charcoal-700">Crude Fiber:</strong> {item.nutrients.fiber}
                        </div>
                        <div>
                          <strong className="text-charcoal-700">Minerals:</strong> {item.nutrients.minerals}
                        </div>
                      </div>
                    </div>

                    {/* Go Sanjeevani Citation Box */}
                    <div className="p-3 bg-nature-50/80 rounded-2xl border border-nature-200 flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2">
                        <BookOpen className="w-4 h-4 text-nature-700 flex-shrink-0" />
                        <div>
                          <span className="font-extrabold text-nature-900 block">
                            {item.book_reference.book_title} (Page {item.book_reference.page_number})
                          </span>
                          <span className="text-[10px] text-charcoal-500">
                            {item.book_reference.section}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-nature-800 bg-nature-100 px-2 py-1 rounded-lg">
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
