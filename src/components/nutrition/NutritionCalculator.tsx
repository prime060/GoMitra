'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { Calculator, Droplets, Leaf, Wheat, Sparkles } from 'lucide-react';

export function NutritionCalculator() {
  const { language, t } = useApp();
  const [weight, setWeight] = useState<number>(380); // default Desi cow weight in kg
  const [milkYield, setMilkYield] = useState<number>(8); // default milk yield in litres

  // Calculation formulas
  // Dry matter = (weight * 0.025) + (milkYield * 0.3)
  const dryMatter = (weight * 0.025) + (milkYield * 0.3);
  const greenFodder = Math.round(weight * 0.04 + milkYield * 1.2);
  const dryFodder = Math.round(weight * 0.012);
  const concentrate = Math.max(1.5, Math.round((milkYield * 0.4) + 1.2 * 10) / 10);
  const mineralMixture = Math.round(50 + milkYield * 5); // grams
  const salt = 30; // grams
  const waterLiters = Math.round(35 + milkYield * 3.5);

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4 pb-24">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-800 to-amber-700 text-white rounded-2xl p-4 shadow-sm">
        <div className="flex items-center space-x-2 text-amber-200 text-xs font-bold uppercase tracking-wider mb-1">
          <Calculator className="w-4 h-4" />
          <span>{t.nutrition.title}</span>
        </div>
        <h2 className="text-xl font-extrabold leading-tight">
          {language === 'te' ? 'సహజ మేత & పోషకాహార కాలిక్యులేటర్' : 'Natural Ration & Feeding Guide'}
        </h2>
        <p className="text-xs text-amber-100 mt-1">
          {t.nutrition.subtitle}
        </p>
      </div>

      {/* Input Sliders */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-4">
        {/* Cow Weight Slider */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-xs font-bold text-gray-700">
            <span>{t.nutrition.bodyWeight}</span>
            <span className="text-emerald-700 font-extrabold text-sm">{weight} kg</span>
          </div>
          <input
            type="range"
            min={200}
            max={650}
            step={10}
            value={weight}
            onChange={(e) => setWeight(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
          />
          <div className="flex justify-between text-[10px] text-gray-400 font-mono">
            <span>200 kg (Small / Punganur)</span>
            <span>380 kg (Ongole / Gir)</span>
            <span>550 kg (Heavy Desi / Buffalo)</span>
          </div>
        </div>

        {/* Milk Yield Slider */}
        <div className="space-y-1.5 pt-2 border-t border-gray-100">
          <div className="flex justify-between items-center text-xs font-bold text-gray-700">
            <span>{t.nutrition.milkYield}</span>
            <span className="text-emerald-700 font-extrabold text-sm">{milkYield} L / day</span>
          </div>
          <input
            type="range"
            min={0}
            max={25}
            step={1}
            value={milkYield}
            onChange={(e) => setMilkYield(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
          />
          <div className="flex justify-between text-[10px] text-gray-400 font-mono">
            <span>0 L (Dry Period)</span>
            <span>8 L (Average)</span>
            <span>25 L (High Yield)</span>
          </div>
        </div>
      </div>

      {/* Daily Ration Calculation Results */}
      <div className="grid grid-cols-2 gap-3">
        {/* Green Fodder */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 space-y-1">
          <div className="flex items-center space-x-1.5 text-emerald-800 text-xs font-bold">
            <Leaf className="w-4 h-4 text-emerald-600" />
            <span>{t.nutrition.greenFodder}</span>
          </div>
          <div className="text-2xl font-extrabold text-emerald-950">
            {greenFodder} <span className="text-sm font-semibold text-gray-600">kg/day</span>
          </div>
          <p className="text-[11px] text-gray-500">
            {language === 'te' ? 'నేపియర్, జొన్న, లూసర్న్ గడ్డి' : 'Napier, Sorghum, or Cowpea'}
          </p>
        </div>

        {/* Dry Fodder */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 space-y-1">
          <div className="flex items-center space-x-1.5 text-amber-800 text-xs font-bold">
            <Wheat className="w-4 h-4 text-amber-600" />
            <span>{t.nutrition.dryFodder}</span>
          </div>
          <div className="text-2xl font-extrabold text-amber-950">
            {dryFodder} <span className="text-sm font-semibold text-gray-600">kg/day</span>
          </div>
          <p className="text-[11px] text-gray-500">
            {language === 'te' ? 'వరి గడ్డి లేదా జొన్న చొప్ప' : 'Paddy or Wheat straw'}
          </p>
        </div>

        {/* Concentrate Feed */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3.5 space-y-1">
          <div className="flex items-center space-x-1.5 text-blue-800 text-xs font-bold">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>{t.nutrition.concentrate}</span>
          </div>
          <div className="text-2xl font-extrabold text-blue-950">
            {concentrate} <span className="text-sm font-semibold text-gray-600">kg/day</span>
          </div>
          <p className="text-[11px] text-gray-500">
            {language === 'te' ? 'గింజల పిండి, తవుడు, చెక్క' : 'Grain mix + oilcake + bran'}
          </p>
        </div>

        {/* Clean Water */}
        <div className="bg-cyan-50 border border-cyan-200 rounded-2xl p-3.5 space-y-1">
          <div className="flex items-center space-x-1.5 text-cyan-800 text-xs font-bold">
            <Droplets className="w-4 h-4 text-cyan-600" />
            <span>Clean Fresh Water</span>
          </div>
          <div className="text-2xl font-extrabold text-cyan-950">
            {waterLiters} <span className="text-sm font-semibold text-gray-600">Liters</span>
          </div>
          <p className="text-[11px] text-gray-500">
            {language === 'te' ? 'రోజులో 3-4 సార్లు స్వచ్ఛమైన నీరు' : 'Clean ad-libitum water'}
          </p>
        </div>
      </div>

      {/* Minerals and Salt */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm flex items-center justify-between text-xs">
        <div>
          <h4 className="font-bold text-gray-800">
            {language === 'te' ? 'ఖనిజ లవణాలు & ఉప్పు' : 'Mineral Mixture & Common Salt'}
          </h4>
          <p className="text-gray-500 text-[11px]">
            {language === 'te' ? 'ప్రతిరోజూ దాణాలో కలపవలసిన మోతాదు' : 'Daily supplement in concentrate'}
          </p>
        </div>
        <div className="text-right">
          <span className="font-black text-emerald-800 text-base">{mineralMixture}g</span> Mineral + <span className="font-black text-emerald-800 text-base">{salt}g</span> Salt
        </div>
      </div>

      {/* Traditional Galactagogue Highlight Card from Go Sanjeevani */}
      <div className="bg-gradient-to-br from-emerald-50 to-amber-50 border border-emerald-200 rounded-2xl p-4 shadow-sm space-y-2">
        <div className="flex items-center space-x-2 text-emerald-900 font-extrabold text-xs uppercase">
          <span>🌿</span>
          <span>
            {language === 'te' ? 'గో సంజీవని ప్రత్యేక సహజ పాల వృద్ధి సూత్రం' : 'Go Sanjeevani Traditional Milk Booster'}
          </span>
        </div>
        <p className="text-xs text-gray-800 leading-relaxed">
          {language === 'te'
            ? 'ఈనిన 15 రోజుల తర్వాత: మొలకెత్తిన మెంతులు (150 గ్రాములు) ఉడికించి, బెల్లం (100 గ్రాములు), శతావరి చూర్ణం (25 గ్రాములు) కలిపి బియ్యపు గంజిలో సాయంత్రం వేళ ఇవ్వడం వలన పాల నాణ్యత మరియు పరిమాణం సహజంగా మెరుగుపడుతుంది. (గో సంజీవని, పేజీ 95).'
            : 'Post-calving vitality: Sprouted Fenugreek seeds (150g) boiled soft with organic jaggery (100g) and Shatavari powder (25g) in rice gruel fed in the evening supports natural milk letdown and cow health. (Go Sanjeevani, Page 95).'}
        </p>
      </div>
    </div>
  );
}
